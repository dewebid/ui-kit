import * as React from 'react'
import { GripVertical, X } from 'lucide-react'
import { Button } from "../../../index"
import type { ColSpan } from './useDashboardDnd'

/**
 * Widget card -- port style computation persis dari Design/CMS Dashboard.dc.html
 * baris ~2593-2634 (posMode/floatLeft/floatTop/dragTransform/dragShadow/
 * wrapperTransition/bounceAnimation). State drag/resize datang dari
 * useDashboardDnd (raw pointer tracking, BUKAN dnd-kit).
 */
/**
 * React.memo -- widget yang TIDAK sedang di-drag/resize props-nya tidak
 * berubah tiap mousemove (isDragging/isResizing/dragPos/resizeInfo semua
 * tetap false/null untuknya), jadi memo mencegah widget lain ikut re-render
 * ratusan kali/detik selama drag berlangsung (perf fix bareng dengan fix
 * listener re-subscription di useDashboardDnd.ts, sama-sama penyebab macet).
 */
export const DashboardWidgetCard = React.memo(function DashboardWidgetCard({
  id,
  label,
  colSpan,
  isDragging,
  isResizing,
  isDropping,
  isJustDropped,
  dragPos,
  resizeInfo,
  onDragStart,
  onResizeStart,
  onRemove,
  children,
}: {
  id: string
  label: string
  colSpan: ColSpan
  isDragging: boolean
  isResizing: boolean
  isDropping: boolean
  isJustDropped: boolean
  dragPos: { x: number; y: number; width: number; height: number; offsetX: number; offsetY: number } | null
  resizeInfo: { liveWidth: number; height: number; left: number; top: number; estSpan: ColSpan } | null
  onDragStart: (e: React.PointerEvent) => void
  onResizeStart: (e: React.PointerEvent) => void
  onRemove: () => void
  children: React.ReactNode
}) {
  const floating = isDragging || isResizing

  const style: React.CSSProperties = {
    gridColumn: floating ? undefined : `span ${colSpan}`,
    position: floating ? 'fixed' : 'relative',
    left: isResizing && resizeInfo ? resizeInfo.left : isDragging && dragPos ? dragPos.x - dragPos.offsetX : 'auto',
    top: isResizing && resizeInfo ? resizeInfo.top : isDragging && dragPos ? dragPos.y - dragPos.offsetY : 'auto',
    width: isResizing && resizeInfo ? resizeInfo.liveWidth : isDragging && dragPos ? dragPos.width : 'auto',
    height: isResizing && resizeInfo ? resizeInfo.height : 'auto',
    zIndex: floating ? 100 : 'auto',
    transform: isDragging && !isDropping ? 'scale(1.03)' : 'scale(1)',
    transformOrigin: 'left center',
    boxShadow: floating ? '0 22px 48px rgba(24,24,27,0.20)' : undefined,
    pointerEvents: floating ? 'none' : 'auto',
    transition: isDragging
      ? isDropping
        ? 'left 240ms cubic-bezier(0.4,0,0.2,1), top 240ms cubic-bezier(0.4,0,0.2,1), transform 240ms cubic-bezier(0.4,0,0.2,1), box-shadow 240ms ease'
        : 'transform 160ms ease, box-shadow 160ms ease'
      : isResizing
        ? 'box-shadow 160ms ease'
        : 'opacity 120ms ease',
    animation: isJustDropped ? 'dropSettle 300ms cubic-bezier(0.34, 1.56, 0.64, 1)' : undefined,
  }

  return (
    <div
      data-widget-id={id}
      style={style}
      className="box-border rounded-xl border border-border bg-card shadow-sm"
    >
      <div className="flex items-center justify-between px-3.5 pb-1 pt-3">
        <div
          onPointerDown={onDragStart}
          style={{ touchAction: 'none' }}
          className="flex cursor-grab items-center gap-2 text-text-color active:cursor-grabbing"
          title="Tarik untuk mengatur ulang urutan"
        >
          <GripVertical size={13} />
          <span className="text-[11px] font-bold uppercase tracking-wide">{label}</span>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
          title="Hapus widget"
        >
          <X size={13} />
        </Button>
      </div>

      <div className="px-4.5 pb-5 pt-2.5">{children}</div>

      <div
        onPointerDown={onResizeStart}
        style={{ touchAction: 'none' }}
        title="Tarik untuk ubah lebar"
        className="group absolute bottom-0 right-[-8px] top-0 z-[5] flex w-4 cursor-col-resize items-center justify-center"
      >
        <div className={`h-9 w-1 rounded-full transition-colors ${isResizing ? 'bg-zinc-900' : 'bg-border group-hover:bg-zinc-500'}`} />
      </div>
    </div>
  )
})
