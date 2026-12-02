import * as React from 'react'
import type { Breakpoint, LayoutItem } from './types'

/** Bentuk minimal yang dibutuhkan hook ini -- items saja (bukan LayoutZone penuh),
 * supaya dipakai baik utk item lepas Zone maupun item di dalam 1 Section. */
interface ItemsHolder {
  items: LayoutItem[]
}

/**
 * Drag-to-resize span di GridRow -- pola SAMA PERSIS dengan useKanbanDnd.ts (Pages Kit):
 * ref-mirrored state supaya pointermove handler selalu baca nilai terbaru tanpa
 * re-subscribe listener tiap pixel gerakan, listener window-level dipasang SEKALI saat
 * mount (bukan per-item), Pointer Events (bukan mouse) supaya konsisten touch+mouse.
 *
 * BEDA dari useKanbanDnd: ini RESIZE, bukan reorder-lintas-kolom -- tidak ada drop-zone/
 * collision detection, cuma clamp span baru ke [1,12] lalu commit. Overflow row (total
 * span > 12) SENGAJA tidak di-cascade-shrink ke sibling (v1 simplification) -- CSS grid
 * otomatis wrap ke baris baru, builder cuma kasih hint teks kalau total > 12.
 */

interface DragState {
  draggingItemId: string | null
  startX: number
  startSpan: number
  columnWidthPx: number
  liveSpan: number
}

const INITIAL_DRAG: DragState = {
  draggingItemId: null,
  startX: 0,
  startSpan: 0,
  columnWidthPx: 0,
  liveSpan: 0,
}

export function useSpanResize(zone: ItemsHolder, activeBp: Breakpoint, onChange: (zone: ItemsHolder) => void) {
  const rowRef = React.useRef<HTMLDivElement | null>(null)
  const [drag, setDragState] = React.useState<DragState>(INITIAL_DRAG)

  const dragRef = React.useRef(drag)
  const zoneRef = React.useRef(zone)
  dragRef.current = drag
  zoneRef.current = zone

  function setDrag(next: DragState | ((s: DragState) => DragState)) {
    setDragState((s) => {
      const value = typeof next === 'function' ? (next as (s: DragState) => DragState)(s) : next
      dragRef.current = value
      return value
    })
  }

  const startResize = (itemId: string) => (e: React.PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const rowEl = rowRef.current
    if (!rowEl) return
    const rowWidth = rowEl.getBoundingClientRect().width
    const columnWidthPx = rowWidth / 12
    const item = zoneRef.current.items.find((i) => i.id === itemId)
    if (!item) return
    const startSpan = item.grid.span[activeBp] ?? item.grid.span.base

    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'

    setDrag({
      draggingItemId: itemId,
      startX: e.clientX,
      startSpan,
      columnWidthPx,
      liveSpan: startSpan,
    })
  }

  React.useEffect(() => {
    function handleMove(e: PointerEvent) {
      const current = dragRef.current
      if (!current.draggingItemId || !current.columnWidthPx) return

      const deltaX = e.clientX - current.startX
      const deltaSpan = Math.round(deltaX / current.columnWidthPx)
      const nextSpan = Math.min(12, Math.max(1, current.startSpan + deltaSpan))

      if (nextSpan !== current.liveSpan) {
        setDrag((s) => ({ ...s, liveSpan: nextSpan }))
      }
    }

    function handleUp() {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      const current = dragRef.current
      if (!current.draggingItemId) return

      const items = zoneRef.current.items.map((item) =>
        item.id === current.draggingItemId
          ? { ...item, grid: { ...item.grid, span: { ...item.grid.span, [activeBp]: current.liveSpan } } }
          : item
      )
      onChange({ ...zoneRef.current, items })
      setDrag(INITIAL_DRAG)
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBp, onChange])

  return { rowRef, drag, startResize }
}
