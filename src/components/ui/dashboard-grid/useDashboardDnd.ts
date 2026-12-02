import * as React from 'react'
export type ColSpan = 1 | 2 | 4 | number // Allow any number, but usually 1, 2, or 4

export interface DashboardGridItem {
  id: string
  colSpan: ColSpan
}

/**
 * Port 1:1 dari logic drag/resize di Design/CMS Dashboard.dc.html
 * (startDrag/startResize/handlePointerMove/handlePointerUp/FLIP animation).
 * BUKAN dnd-kit -- raw pointer tracking custom, dipilih 2026-07-26 supaya
 * animasi persis sama desain (dnd-kit filosofinya beda, tidak cocok untuk
 * niru drop-settle bounce + resize dead-zone + FLIP reflow).
 *
 * PENTING (bug ditemukan 2026-07-26, "drag/resize kerasa macet"): listener
 * mousemove/mouseup HARUS di-attach SEKALI SAJA (mount), bukan re-subscribe
 * tiap kali state drag/resize/widgets berubah -- versi awal punya
 * useEffect(..., [drag, resize, widgets]) yang bikin addEventListener
 * dipanggil ulang di SETIAP pixel gerakan mouse (drag/resize trigger setState
 * puluhan kali/detik), itu penyebab macetnya. Fix: state terbaru dibaca dari
 * ref (selalu fresh, tanpa re-subscribe), persis seperti pola `this.state`
 * di class component asli (Design/CMS Dashboard.dc.html) yang otomatis fresh
 * tanpa perlu effect dependency apapun.
 *
 * Referensi baris asli (untuk cross-check kalau ada penyesuaian lagi):
 * - startDrag/startResize: baris ~1986-2024
 * - handlePointerMove (dead-zone resize 5%, swap-on-hover drag): ~2033-2072
 * - handlePointerUp (dropSettle animation, commit resize): ~2073-2106
 * - FLIP getSnapshotBeforeUpdate/componentDidUpdate: ~1946-1984
 */

const GRID_GAP = 16 // gap-4 Tailwind = 1rem = var(--spacing) di desain

interface DragState {
  draggingId: string | null
  dragOffsetX: number
  dragOffsetY: number
  dragX: number
  dragY: number
  dragWidth: number
  dragHeight: number
  dropping: boolean
}

interface ResizeState {
  resizingId: string | null
  resizeStartX: number
  resizeStartSpan: ColSpan
  resizeStartWidth: number
  resizeStartLeft: number
  resizeStartTop: number
  resizeHeight: number
  resizeLiveWidth: number
  resizeEstSpan: ColSpan
}

const INITIAL_DRAG: DragState = {
  draggingId: null,
  dragOffsetX: 0,
  dragOffsetY: 0,
  dragX: 0,
  dragY: 0,
  dragWidth: 0,
  dragHeight: 0,
  dropping: false,
}

const INITIAL_RESIZE: ResizeState = {
  resizingId: null,
  resizeStartX: 0,
  resizeStartSpan: 1,
  resizeStartWidth: 0,
  resizeStartLeft: 0,
  resizeStartTop: 0,
  resizeHeight: 0,
  resizeLiveWidth: 0,
  resizeEstSpan: 1,
}

export function useDashboardDnd<T extends DashboardGridItem>(items: T[], setItems: (next: T[]) => void, onPersist?: (next: T[]) => void) {
  const gridRef = React.useRef<HTMLDivElement | null>(null)
  const [drag, setDragState] = React.useState<DragState>(INITIAL_DRAG)
  const [resize, setResizeState] = React.useState<ResizeState>(INITIAL_RESIZE)
  const [justDroppedId, setJustDroppedId] = React.useState<string | null>(null)
  const dropTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const dropTimer2Ref = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  // Refs selalu-fresh -- listener mount sekali (lihat useEffect di bawah), jadi
  // TIDAK BOLEH baca `drag`/`resize`/`widgets` langsung dari closure (stale).
  const dragRef = React.useRef(drag)
  const resizeRef = React.useRef(resize)
  const itemsRef = React.useRef(items)
  dragRef.current = drag
  resizeRef.current = resize
  itemsRef.current = items

  function setDrag(next: DragState | ((s: DragState) => DragState)) {
    setDragState((s) => {
      const value = typeof next === 'function' ? (next as (s: DragState) => DragState)(s) : next
      dragRef.current = value
      return value
    })
  }

  function setResize(next: ResizeState | ((s: ResizeState) => ResizeState)) {
    setResizeState((s) => {
      const value = typeof next === 'function' ? (next as (s: ResizeState) => ResizeState)(s) : next
      resizeRef.current = value
      return value
    })
  }

  // FLIP snapshot: posisi widget SEBELUM widgets/resize berubah, diambil sinkron di handler.
  const rectsBeforeRef = React.useRef<Record<string, DOMRect> | null>(null)

  function snapshotRects() {
    if (!gridRef.current) return null
    const rects: Record<string, DOMRect> = {}
    gridRef.current.querySelectorAll<HTMLElement>('[data-widget-id]').forEach((el) => {
      const id = el.getAttribute('data-widget-id')
      if (id) rects[id] = el.getBoundingClientRect()
    })
    return rects
  }

  function playFlip(excludeId: string | null) {
    const before = rectsBeforeRef.current
    if (!before || !gridRef.current) return
    gridRef.current.querySelectorAll<HTMLElement>('[data-widget-id]').forEach((el) => {
      const id = el.getAttribute('data-widget-id')
      if (!id || id === excludeId) return
      const oldRect = before[id]
      if (!oldRect) return
      const newRect = el.getBoundingClientRect()
      const dx = oldRect.left - newRect.left
      const dy = oldRect.top - newRect.top
      const dw = oldRect.width - newRect.width
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(dw) < 0.5) return

      el.style.transition = 'none'
      el.style.transform = `translate(${dx}px, ${dy}px)`
      if (Math.abs(dw) > 0.5) el.style.width = `${oldRect.width}px`
      // force reflow
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      el.getBoundingClientRect()
      requestAnimationFrame(() => {
        el.style.transition = 'transform 340ms cubic-bezier(0.34, 1.55, 0.5, 1), width 340ms cubic-bezier(0.34, 1.55, 0.5, 1)'
        el.style.transform = ''
        el.style.width = ''
      })
    })
  }

  function gridMetrics() {
    const grid = gridRef.current
    if (!grid) return null
    const rect = grid.getBoundingClientRect()
    const colWidth = (rect.width - GRID_GAP * 3) / 4
    return { gridWidth: rect.width, colWidth }
  }

  const startDrag = (id: string) => (e: React.PointerEvent) => {
    e.preventDefault()
    const wrapper = (e.currentTarget as HTMLElement).closest<HTMLElement>('[data-widget-id]')
    const rect = wrapper ? wrapper.getBoundingClientRect() : ({ left: e.clientX, top: e.clientY, width: 300, height: 200 } as DOMRect)
    document.body.style.cursor = 'grabbing'
    document.body.style.userSelect = 'none'
    setDrag({
      draggingId: id,
      dragOffsetX: e.clientX - rect.left,
      dragOffsetY: e.clientY - rect.top,
      dragX: e.clientX,
      dragY: e.clientY,
      dragWidth: rect.width,
      dragHeight: rect.height,
      dropping: false,
    })
    setJustDroppedId(null)
  }

  const startResize = (id: string) => (e: React.PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const w = itemsRef.current.find((x) => x.id === id)
    if (!w) return
    const wrapper = (e.currentTarget as HTMLElement).closest<HTMLElement>('[data-widget-id]')
    const rect = wrapper ? wrapper.getBoundingClientRect() : ({ left: 0, top: 0, width: 300, height: 200 } as DOMRect)
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
    setResize({
      resizingId: id,
      resizeStartX: e.clientX,
      resizeStartSpan: w.colSpan,
      resizeStartWidth: rect.width,
      resizeStartLeft: rect.left,
      resizeStartTop: rect.top,
      resizeHeight: rect.height,
      resizeLiveWidth: rect.width,
      resizeEstSpan: w.colSpan,
    })
  }

  // Mount SEKALI SAJA -- baca state terbaru lewat ref, bukan closure. Ini yang
  // menghindari re-subscribe listener di tiap gerakan mouse (lihat komentar atas).
  React.useEffect(() => {
    function handleMove(e: PointerEvent) {
      const currentResize = resizeRef.current
      const currentDrag = dragRef.current
      const currentItems = itemsRef.current

      if (currentResize.resizingId) {
        const m = gridMetrics()
        if (!m) return
        const { gridWidth, colWidth } = m
        const minW = colWidth
        const maxW = gridWidth
        const deltaX = e.clientX - currentResize.resizeStartX
        const liveWidth = Math.max(minW, Math.min(maxW, currentResize.resizeStartWidth + deltaX))
        const exactCols = (liveWidth + GRID_GAP) / (colWidth + GRID_GAP)
        const deltaCols = exactCols - currentResize.resizeStartSpan

        // 5% dead-zone: cuma commit ke span berikutnya kalau ditarik >5% dari 1 kolom
        let est: number
        if (deltaCols >= 0.05) est = currentResize.resizeStartSpan + Math.floor(deltaCols + 0.95)
        else if (deltaCols <= -0.05) est = currentResize.resizeStartSpan - Math.floor(-deltaCols + 0.95)
        else est = currentResize.resizeStartSpan
        est = Math.max(1, Math.min(4, est))

        if (currentResize.resizeLiveWidth !== liveWidth || currentResize.resizeEstSpan !== est) {
          setResize((s) => ({ ...s, resizeLiveWidth: liveWidth, resizeEstSpan: est as ColSpan }))
        }
        return
      }

      if (currentDrag.draggingId && !currentDrag.dropping) {
        setDrag((s) => ({ ...s, dragX: e.clientX, dragY: e.clientY }))
        const el = document.elementFromPoint(e.clientX, e.clientY)
        const wrapper = el && (el as HTMLElement).closest<HTMLElement>('[data-widget-id]')
        const overId = wrapper ? wrapper.getAttribute('data-widget-id') : null
        if (overId && overId !== currentDrag.draggingId) {
          const from = currentItems.findIndex((w) => w.id === currentDrag.draggingId)
          const to = currentItems.findIndex((w) => w.id === overId)
          if (from !== -1 && to !== -1 && from !== to) {
            rectsBeforeRef.current = snapshotRects()
            const next = [...currentItems]
            const [moved] = next.splice(from, 1)
            next.splice(to, 0, moved)
            itemsRef.current = next
            setItems(next)
          }
        }
      }
    }

    function handleUp() {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''

      const currentResize = resizeRef.current
      const currentDrag = dragRef.current
      const currentItems = itemsRef.current

      if (currentResize.resizingId) {
        const est = currentResize.resizeEstSpan
        const resizingId = currentResize.resizingId
        rectsBeforeRef.current = snapshotRects()
        const next = currentItems.map((w) => (w.id === resizingId ? { ...w, colSpan: est } : w))
        itemsRef.current = next
        setItems(next)
        if (onPersist) onPersist(next)
        setResize(INITIAL_RESIZE)
        requestAnimationFrame(() => playFlip(null))
        return
      }

      if (currentDrag.draggingId) {
        const draggingId = currentDrag.draggingId
        const slotEl = gridRef.current?.querySelector<HTMLElement>('[data-drop-slot="true"]')
        const slot = slotEl ? slotEl.getBoundingClientRect() : null

        if (slot) {
          setDrag((s) => ({ ...s, dropping: true, dragX: slot.left + s.dragOffsetX, dragY: slot.top + s.dragOffsetY }))
          if (dropTimerRef.current) clearTimeout(dropTimerRef.current)
          dropTimerRef.current = setTimeout(() => {
            setDrag(INITIAL_DRAG)
            setJustDroppedId(draggingId)
            if (onPersist) onPersist(itemsRef.current)
            if (dropTimer2Ref.current) clearTimeout(dropTimer2Ref.current)
            dropTimer2Ref.current = setTimeout(() => {
              setJustDroppedId((cur) => (cur === draggingId ? null : cur))
            }, 320)
          }, 240)
        } else {
          setDrag(INITIAL_DRAG)
          if (onPersist) onPersist(currentItems)
        }
      }
    }

    // pointermove/pointerup (BUKAN mousemove/mouseup) -- konsisten dengan
    // onPointerDown di WidgetCard. Mencampur Pointer Events (start) dengan
    // Mouse Events (move/up) adalah penyebab "harus diklik dulu baru jalan"
    // yang dilaporkan 2026-07-26 -- browser bisa deley sinkronisasi antara
    // dua sistem event yang berbeda di gerakan pertama.
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    return () => {
      if (dropTimerRef.current) clearTimeout(dropTimerRef.current)
      if (dropTimer2Ref.current) clearTimeout(dropTimer2Ref.current)
    }
  }, [])

  return { gridRef, drag, resize, justDroppedId, startDrag, startResize }
}
