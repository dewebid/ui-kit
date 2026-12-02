import * as React from 'react'
import { createSection } from './engine'
import type { LayoutItem, LayoutSchema, LayoutSection, LayoutZone } from './types'

/**
 * Drag-to-move block antar posisi (reorder dalam 1 row) ATAU antar Section (LINTAS Zone
 * Top/Main/Bottom) -- pola SAMA PERSIS dengan useKanbanDnd.ts (Pages Kit): ref-mirrored
 * state, listener pointermove/pointerup window-level dipasang sekali saat mount,
 * drop-target di-resolve via document.elementFromPoint() + data-* attribute -- BUKAN
 * library drag-and-drop.
 *
 * DROP-TARGET KEY -- string yang mengidentifikasi 1 Section tempat item bisa di-drop:
 *   "top:sec-abc123"  -> Section dengan id "sec-abc123" di dalam Zone Top
 * SELALU ada bagian Section-nya (2026-08-03) -- Zone TIDAK PUNYA item lepas lagi, SETIAP
 * Block wajib berada di dalam 1 Section (lihat LayoutZone di types.ts). Encoding ini
 * dipasang di attribute `data-zone-key` pada elemen row (GridRow), di-parse balik oleh
 * hook ini saat resolve drop position.
 *
 * DUA MODE DRAG:
 * 1) MOVE -- drag item YANG SUDAH ADA di grid (dari GridRow, grip handle existing item)
 *    -- pola sama dengan versi sebelumnya (reorder + pindah lintas Zone/Section).
 * 2) PLACE -- drag block DARI Blocks Palette (belum ada LayoutItem sama sekali) --
 *    startDragFromPalette() dipakai, saat drop, LayoutItem BARU dibuat (id random,
 *    span default 1) lalu disisipkan ke posisi yang di-resolve. Ini yang menggantikan
 *    tombol "+ Add Block" lama yang auto-pick block index 0 -- sekarang user EKSPLISIT
 *    pilih block mana yang mau ditaruh, lewat card mana yang di-drag. Kalau target Zone
 *    BELUM punya Section sama sekali (drop langsung ke box Zone kosong), Section baru
 *    di-auto-create dulu (createSection()) baru Block ditaruh di dalamnya -- supaya user
 *    tetap bisa mulai isi Zone kosong lewat drag tanpa wajib klik "+ New Section" dulu.
 */

interface DragState {
  dragMode: 'move' | 'place' | null
  draggingId: string | null       // LayoutItem.id, hanya utk mode 'move'
  placingBlockId: string | null   // BlockDefinition key, hanya utk mode 'place'
  dragX: number
  dragY: number
  offsetX: number
  offsetY: number
  width: number
  height: number
  dropTargetKey: string | null
  dropBeforeId: string | null
}

const INITIAL_DRAG: DragState = {
  dragMode: null,
  draggingId: null,
  placingBlockId: null,
  dragX: 0,
  dragY: 0,
  offsetX: 0,
  offsetY: 0,
  width: 0,
  height: 0,
  dropTargetKey: null,
  dropBeforeId: null,
}

type ZoneName = 'top' | 'main' | 'bottom' | 'offcanvas'
const ZONE_NAMES: ZoneName[] = ['top', 'main', 'bottom', 'offcanvas']

/** Parse "top" -> { zoneName: 'top', sectionId: null } (drop LANGSUNG ke box Zone, belum
 * ada Section -- trigger auto-create), "top:sec-x" -> { zoneName: 'top', sectionId: 'sec-x' }. */
function parseDropTargetKey(key: string): { zoneName: ZoneName; sectionId: string | null } | null {
  const [zoneName, sectionId] = key.split(':')
  if (!ZONE_NAMES.includes(zoneName as ZoneName)) return null
  return { zoneName: zoneName as ZoneName, sectionId: sectionId ?? null }
}

function getItemsAt(layout: LayoutSchema, zoneName: ZoneName, sectionId: string): LayoutItem[] | null {
  const zone = layout[zoneName]
  if (!zone) return null
  return zone.sections.find((s) => s.id === sectionId)?.items ?? null
}

function setItemsAt(layout: LayoutSchema, zoneName: ZoneName, sectionId: string, items: LayoutItem[]): LayoutSchema {
  const zone = layout[zoneName] as LayoutZone
  const sections = zone.sections.map((s): LayoutSection => (s.id === sectionId ? { ...s, items } : s))
  return { ...layout, [zoneName]: { ...zone, sections } }
}

function findItemLocation(layout: LayoutSchema, itemId: string): { zoneName: ZoneName; sectionId: string } | null {
  for (const zoneName of ZONE_NAMES) {
    const zone = layout[zoneName]
    if (!zone) continue
    for (const section of zone.sections) {
      if (section.items.some((i) => i.id === itemId)) return { zoneName, sectionId: section.id }
    }
  }
  return null
}

export function useBlockDrag(layout: LayoutSchema, onChange: (layout: LayoutSchema) => void) {
  const [drag, setDragState] = React.useState<DragState>(INITIAL_DRAG)

  const dragRef = React.useRef(drag)
  const layoutRef = React.useRef(layout)
  dragRef.current = drag
  layoutRef.current = layout

  function setDrag(next: DragState | ((s: DragState) => DragState)) {
    setDragState((s) => {
      const value = typeof next === 'function' ? (next as (s: DragState) => DragState)(s) : next
      dragRef.current = value
      return value
    })
  }

  const startDrag = (itemId: string) => (e: React.PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const itemEl = (e.currentTarget as HTMLElement).closest<HTMLElement>('[data-item-id]')
    const rect = itemEl ? itemEl.getBoundingClientRect() : ({ left: e.clientX, top: e.clientY, width: 160, height: 60 } as DOMRect)
    document.body.style.cursor = 'grabbing'
    document.body.style.userSelect = 'none'
    setDrag({
      ...INITIAL_DRAG,
      dragMode: 'move',
      draggingId: itemId,
      dragX: e.clientX,
      dragY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    })
  }

  const startDragFromPalette = (blockId: string) => (e: React.PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const cardEl = (e.currentTarget as HTMLElement).closest<HTMLElement>('[data-palette-card]')
    const rect = cardEl ? cardEl.getBoundingClientRect() : ({ left: e.clientX, top: e.clientY, width: 140, height: 50 } as DOMRect)
    document.body.style.cursor = 'grabbing'
    document.body.style.userSelect = 'none'
    setDrag({
      ...INITIAL_DRAG,
      dragMode: 'place',
      placingBlockId: blockId,
      dragX: e.clientX,
      dragY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    })
  }

  React.useEffect(() => {
    function handleMove(e: PointerEvent) {
      const current = dragRef.current
      if (!current.dragMode) return

      setDrag((s) => ({ ...s, dragX: e.clientX, dragY: e.clientY }))

      const el = document.elementFromPoint(e.clientX, e.clientY)
      const targetEl = el && (el as HTMLElement).closest<HTMLElement>('[data-zone-key]')
      const dropTargetKey = targetEl ? targetEl.getAttribute('data-zone-key') : null
      if (!dropTargetKey) {
        if (current.dropTargetKey !== null || current.dropBeforeId !== null) {
          setDrag((s) => ({ ...s, dropTargetKey: null, dropBeforeId: null }))
        }
        return
      }

      const itemEl = el && (el as HTMLElement).closest<HTMLElement>('[data-item-id]')
      let beforeId: string | null = null
      if (itemEl) {
        const overId = itemEl.getAttribute('data-item-id')
        const overRect = itemEl.getBoundingClientRect()
        const isBefore = e.clientX < overRect.left + overRect.width / 2
        if (overId && overId !== current.draggingId) {
          beforeId = isBefore ? overId : null
          if (!isBefore) {
            const siblings = Array.from(targetEl!.querySelectorAll<HTMLElement>('[data-item-id]'))
            const idx = siblings.findIndex((s) => s.getAttribute('data-item-id') === overId)
            const next = siblings[idx + 1]
            beforeId = next ? next.getAttribute('data-item-id') : null
          }
        }
      }

      if (current.dropTargetKey !== dropTargetKey || current.dropBeforeId !== beforeId) {
        setDrag((s) => ({ ...s, dropTargetKey, dropBeforeId: beforeId }))
      }
    }

    function handleUp() {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      const current = dragRef.current
      if (!current.dragMode) return

      const targetKey = current.dropTargetKey
      const beforeId = current.dropBeforeId

      if (targetKey) {
        const target = parseDropTargetKey(targetKey)
        if (target) {
          let layoutNow = layoutRef.current

          // Drop langsung ke box Zone (belum ada Section) -- auto-create Section baru
          // dulu supaya user bisa mulai isi Zone kosong lewat drag tanpa wajib klik
          // "+ New Section" duluan.
          let targetSectionId = target.sectionId
          if (!targetSectionId) {
            const newSection = createSection()
            // Zone bisa belum ada sama sekali di schema (mis. `offcanvas` -- preset
            // default tidak selalu mendefinisikannya) -- fallback ke { sections: [] }
            // supaya drop pertama ke Zone kosong-tak-berinisialisasi tidak crash.
            const zone: LayoutZone = layoutNow[target.zoneName] ?? { sections: [] }
            layoutNow = { ...layoutNow, [target.zoneName]: { ...zone, sections: [...zone.sections, newSection] } }
            targetSectionId = newSection.id
          }

          if (current.dragMode === 'move' && current.draggingId) {
            const draggingId = current.draggingId
            const source = findItemLocation(layoutNow, draggingId)
            if (source) {
              const sourceItems = getItemsAt(layoutNow, source.zoneName, source.sectionId)!
              const draggedItem = sourceItems.find((i) => i.id === draggingId)!
              const sourceItemsWithout = sourceItems.filter((i) => i.id !== draggingId)

              const isSameTarget = source.zoneName === target.zoneName && source.sectionId === targetSectionId
              const targetItems = isSameTarget ? sourceItemsWithout : [...(getItemsAt(layoutNow, target.zoneName, targetSectionId) ?? [])]

              const insertIdx = beforeId ? targetItems.findIndex((i) => i.id === beforeId) : -1
              if (insertIdx !== -1) targetItems.splice(insertIdx, 0, draggedItem)
              else targetItems.push(draggedItem)

              let nextLayout = setItemsAt(layoutNow, source.zoneName, source.sectionId, sourceItemsWithout)
              nextLayout = setItemsAt(nextLayout, target.zoneName, targetSectionId, targetItems)
              onChange(nextLayout)
            } else {
              // Sumber tidak ketemu tapi Section baru sempat dibuat (kasus drop ke Zone
              // kosong) -- tetap commit Section barunya supaya tidak silently discarded.
              onChange(layoutNow)
            }
          } else if (current.dragMode === 'place' && current.placingBlockId) {
            const targetItems = [...(getItemsAt(layoutNow, target.zoneName, targetSectionId) ?? [])]
            const newItem: LayoutItem = {
              id: `item-${crypto.randomUUID()}`,
              blockId: current.placingBlockId,
              // Span 12 (full row) by default -- span 1 dulu bikin block baru render
              // sempit/kepotong sebelum di-resize; full-width langsung kebaca, user
              // tinggal drag resize-handle kalau mau dibagi kolom dengan block lain.
              grid: { span: { base: 12 } },
            }
            const insertIdx = beforeId ? targetItems.findIndex((i) => i.id === beforeId) : -1
            if (insertIdx !== -1) targetItems.splice(insertIdx, 0, newItem)
            else targetItems.push(newItem)

            const nextLayout = setItemsAt(layoutNow, target.zoneName, targetSectionId, targetItems)
            onChange(nextLayout)
          }
        }
      }

      setDrag(INITIAL_DRAG)
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onChange])

  return { drag, startDrag, startDragFromPalette }
}
