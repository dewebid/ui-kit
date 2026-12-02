import * as React from 'react'
import type { LayoutSchema, LayoutZone } from './types'

/**
 * Drag-to-move Section ITU SENDIRI (dengan semua Block isinya) -- reorder dalam 1 Zone
 * ATAU pindah ke Zone lain. Pola SAMA PERSIS useKanbanDnd.ts/useBlockDrag.ts: ref-mirrored
 * state, listener pointermove/pointerup window-level dipasang sekali, drop-target
 * di-resolve via document.elementFromPoint() + data-* attribute.
 *
 * BEDA dari useBlockDrag (yang granularity-nya 1 LayoutItem, drop-target-nya 1 row/GridRow):
 * hook ini granularity-nya 1 LayoutSection UTUH (id + name + container + semua items di
 * dalamnya ikut pindah bersama), drop-target-nya adalah ZONE ITU SENDIRI (data-section-zone),
 * bukan row individual. Sumbu before/after dihitung VERTIKAL (Section stack vertikal dalam 1
 * Zone), beda dari useBlockDrag yang horizontal (Block berjajar dalam 1 row).
 */

interface DragState {
  draggingId: string | null
  dragX: number
  dragY: number
  offsetX: number
  offsetY: number
  width: number
  height: number
  dropZoneKey: string | null
  dropBeforeId: string | null
}

const INITIAL_DRAG: DragState = {
  draggingId: null,
  dragX: 0,
  dragY: 0,
  offsetX: 0,
  offsetY: 0,
  width: 0,
  height: 0,
  dropZoneKey: null,
  dropBeforeId: null,
}

type ZoneName = 'top' | 'main' | 'bottom' | 'offcanvas'
const ZONE_NAMES: ZoneName[] = ['top', 'main', 'bottom', 'offcanvas']

function findSectionZone(layout: LayoutSchema, sectionId: string): ZoneName | null {
  for (const zoneName of ZONE_NAMES) {
    if (layout[zoneName]?.sections.some((s) => s.id === sectionId)) return zoneName
  }
  return null
}

export function useSectionDrag(layout: LayoutSchema, onChange: (layout: LayoutSchema) => void) {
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

  const startSectionDrag = (sectionId: string) => (e: React.PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const sectionEl = (e.currentTarget as HTMLElement).closest<HTMLElement>('[data-section-id]')
    const rect = sectionEl ? sectionEl.getBoundingClientRect() : ({ left: e.clientX, top: e.clientY, width: 300, height: 80 } as DOMRect)
    document.body.style.cursor = 'grabbing'
    document.body.style.userSelect = 'none'
    setDrag({
      draggingId: sectionId,
      dragX: e.clientX,
      dragY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      dropZoneKey: null,
      dropBeforeId: null,
    })
  }

  React.useEffect(() => {
    function handleMove(e: PointerEvent) {
      const current = dragRef.current
      if (!current.draggingId) return

      setDrag((s) => ({ ...s, dragX: e.clientX, dragY: e.clientY }))

      const el = document.elementFromPoint(e.clientX, e.clientY)
      const zoneEl = el && (el as HTMLElement).closest<HTMLElement>('[data-section-zone]')
      const zoneKey = zoneEl ? zoneEl.getAttribute('data-section-zone') : null
      if (!zoneKey) {
        if (current.dropZoneKey !== null || current.dropBeforeId !== null) {
          setDrag((s) => ({ ...s, dropZoneKey: null, dropBeforeId: null }))
        }
        return
      }

      const sectionEl = el && (el as HTMLElement).closest<HTMLElement>('[data-section-id]')
      let beforeId: string | null = null
      if (sectionEl) {
        const overId = sectionEl.getAttribute('data-section-id')
        const overRect = sectionEl.getBoundingClientRect()
        const isBefore = e.clientY < overRect.top + overRect.height / 2
        if (overId && overId !== current.draggingId) {
          beforeId = isBefore ? overId : null
          if (!isBefore) {
            const siblings = Array.from(zoneEl!.querySelectorAll<HTMLElement>('[data-section-id]'))
            const idx = siblings.findIndex((s) => s.getAttribute('data-section-id') === overId)
            const next = siblings[idx + 1]
            beforeId = next ? next.getAttribute('data-section-id') : null
          }
        }
      }

      if (current.dropZoneKey !== zoneKey || current.dropBeforeId !== beforeId) {
        setDrag((s) => ({ ...s, dropZoneKey: zoneKey, dropBeforeId: beforeId }))
      }
    }

    function handleUp() {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      const current = dragRef.current
      if (!current.draggingId) return

      const draggingId = current.draggingId
      const targetZoneKey = current.dropZoneKey as ZoneName | null
      const beforeId = current.dropBeforeId

      if (targetZoneKey) {
        const layoutNow = layoutRef.current
        const sourceZoneKey = findSectionZone(layoutNow, draggingId)
        if (sourceZoneKey) {
          const sourceZone = layoutNow[sourceZoneKey] as LayoutZone
          const draggedSection = sourceZone.sections.find((s) => s.id === draggingId)!
          const sourceSections = sourceZone.sections.filter((s) => s.id !== draggingId)

          const isSameZone = sourceZoneKey === targetZoneKey
          // Zone target bisa belum ada di schema sama sekali (mis. `offcanvas` -- preset
          // default tidak selalu mendefinisikannya) -- fallback { sections: [] }.
          const targetZone: LayoutZone = isSameZone ? { ...sourceZone, sections: sourceSections } : (layoutNow[targetZoneKey] ?? { sections: [] })
          const targetSections = isSameZone ? sourceSections : [...targetZone.sections]

          const insertIdx = beforeId ? targetSections.findIndex((s) => s.id === beforeId) : -1
          if (insertIdx !== -1) targetSections.splice(insertIdx, 0, draggedSection)
          else targetSections.push(draggedSection)

          const nextLayout: LayoutSchema = { ...layoutNow }
          if (isSameZone) {
            nextLayout[targetZoneKey] = { ...targetZone, sections: targetSections }
          } else {
            nextLayout[sourceZoneKey] = { ...sourceZone, sections: sourceSections }
            nextLayout[targetZoneKey] = { ...targetZone, sections: targetSections }
          }
          onChange(nextLayout)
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

  return { drag, startSectionDrag }
}
