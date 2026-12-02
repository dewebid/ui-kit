import { useState } from 'react'
import { GripVertical } from 'lucide-react'
import { getBlockFields, getColSpanClass, resolveResponsive, ButtonIcon, Select } from "../../index"
import { useSpanResize } from "../../index"
import { Badge } from "../ui/badge"
import { WidgetFieldsForm } from './WidgetFieldsForm'
import type { Breakpoint, BlockDefinition, LayoutItem } from "../../index"

interface BlockDragState {
  dragMode: 'move' | 'place' | null
  draggingId: string | null
  placingBlockId: string | null
  dragX: number
  dragY: number
  offsetX: number
  offsetY: number
  width: number
  height: number
  dropTargetKey: string | null
  dropBeforeId: string | null
}

interface GridRowProps {
  /** Drop-target key -- "top" (item lepas Zone) atau "top:sec-abc123" (Section). */
  dropTargetKey: string
  items: LayoutItem[]
  blocks: Record<string, BlockDefinition>
  activeBp: Breakpoint
  onChange: (items: LayoutItem[]) => void
  onRemoveItem: (index: number) => void
  onReassignBlock: (index: number, blockId: string) => void
  onToggleVisible: (index: number) => void
  blockDrag: BlockDragState
  onStartBlockDrag: (itemId: string) => (e: React.PointerEvent) => void
  /** true kalau row ini dirender di dalam wrapper yang sudah punya background sendiri
   * (mis. dalam SectionRow, yang sudah di dalam box Zone) -- skip bg/border ganda. */
  bare?: boolean
  /** true selagi Section drag aktif -- GridRow tidak boleh tampil sebagai drop-target
   * Block (highlight/insertion-line-nya) karena drag yang sedang jalan itu level Section,
   * bukan level Block. Tanpa ini, GridRow tetap match blockDrag.dropTargetKey (leftover
   * dari drag Block sebelumnya) dan ikut ter-highlight walau yang di-drag sekarang Section. */
  suppressHighlight?: boolean
}

export function GridRow({ dropTargetKey, items, blocks, activeBp, onChange, onRemoveItem, onReassignBlock, onToggleVisible, blockDrag, onStartBlockDrag, bare, suppressHighlight }: GridRowProps) {
  const { rowRef, drag, startResize } = useSpanResize({ items }, activeBp, (zone) => onChange(zone.items))
  const blockKeys = Object.keys(blocks)
  // Item mana yang popover "Edit Props"-nya lagi kebuka -- cuma 1 pada satu waktu, ID
  // LayoutItem (bukan blockId) supaya 2 instance Widget yang sama bisa dibuka independen.
  const [openFieldsFor, setOpenFieldsFor] = useState<string | null>(null)

  function updateItemSetting(index: number, key: string, value: unknown) {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], settings: { ...newItems[index].settings, [key]: value } }
    onChange(newItems)
  }

  const totalSpan = items.reduce((sum, item) => {
    const span = item.id === drag.draggingItemId ? drag.liveSpan : resolveResponsive({ ...item.grid.span, base: item.grid.span.base ?? 12 }, activeBp)
    return sum + span
  }, 0)

  const isDropTarget = !suppressHighlight && blockDrag.dropTargetKey === dropTargetKey

  return (
    <div className="space-y-2">
      <div
        ref={rowRef}
        data-zone-key={dropTargetKey}
        className={`relative grid grid-cols-12 gap-2 p-3.5 rounded-xs min-h-[105px] transition-colors ${bare ? '' : 'bg-muted/40 border-2 border-dashed border-border'} ${isDropTarget ? 'border-primary bg-primary/10 ring-2 ring-primary/20' : ''}`}
      >
        {/* Grid ruler -- 12 kolom nyata yang jelas terlihat sebagai lintasan grid */}
        <div className="absolute inset-3.5 grid grid-cols-12 gap-2 pointer-events-none z-0">
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className="h-full rounded-xs border-2 border-dashed border-primary/20 bg-primary/[0.04] flex items-center justify-center transition-colors"
            >
              <span className="text-[10px] font-mono font-bold text-primary/40 select-none">{i + 1}</span>
            </div>
          ))}
        </div>

        {items.map((item, i) => {
          const isResizing = item.id === drag.draggingItemId
          const isMoveDragging = blockDrag.dragMode === 'move' && item.id === blockDrag.draggingId
          const span = isResizing ? drag.liveSpan : resolveResponsive({ ...item.grid.span, base: item.grid.span.base ?? 12 }, activeBp)
          const block = blocks[item.blockId]
          const showInsertionBefore = isDropTarget && blockDrag.dropBeforeId === item.id
          // Resolusi visible di breakpoint AKTIF (bukan cek 1 nilai literal) -- sama
          // cascade mobile-first dgn span/order/align, supaya "hidden mulai base,
          // ditampilkan lagi di md" kebaca benar sebagai visible=true saat activeBp lg.
          const isHiddenHere = item.grid.visible ? resolveResponsive({ ...item.grid.visible, base: item.grid.visible.base ?? true }, activeBp) === false : false

          return (
            <div key={item.id} className={`${getColSpanClass(span)} relative flex min-w-0`}>
              {showInsertionBefore && (
                <div className="absolute -left-1 top-0 bottom-0 w-0.5 rounded-full bg-primary z-20" />
              )}
              <div
                data-item-id={item.id}
                className={`w-full relative z-10 bg-card border-2 border-border/80 rounded-xs flex flex-col group overflow-visible transition-all min-w-0 p-3 shadow-xs hover:border-primary hover:shadow-sm ${isMoveDragging ? 'opacity-30' : ''} ${isHiddenHere ? 'bg-amber-500/5 border-dashed border-amber-400' : isResizing ? 'border-primary ring-2 ring-primary/20 shadow-md z-20' : ''}`}
              >
                {/* Floating Controls Tab -- bergaya bubble terpisah murni */}
                <div className="absolute bottom-[calc(100%+6px)] left-0 z-30 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                  <div className="h-[36px] flex items-center gap-1.5 px-2 bg-card rounded-md min-w-max border border-border shadow-md z-30">
                    {/* Grip handle */}
                    <div
                      onPointerDown={onStartBlockDrag(item.id)}
                      className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground touch-none flex items-center p-1"
                    >
                      <GripVertical size={13} />
                    </div>

                    <Select
                      size="xs"
                      className="w-[160px]"
                      value={item.blockId}
                      onChange={(val) => onReassignBlock(i, val)}
                      options={blockKeys.map(key => ({ value: key, name: blocks[key].name }))}
                    />

                    <ButtonIcon
                      size="xs"
                      variant="ghost"
                      icon={isHiddenHere ? 'eyeOff' : 'eye'}
                      onClick={() => onToggleVisible(i)}
                      title={isHiddenHere ? `Sembunyi di ${activeBp} -- klik utk tampilkan` : `Tampil di ${activeBp} -- klik utk sembunyikan`}
                      className={`shrink-0 ${isHiddenHere ? 'text-amber-500' : 'text-muted-foreground hover:text-foreground'}`}
                    />

                    {Object.keys(getBlockFields(item.blockId)).length > 0 && (
                      <ButtonIcon
                        size="xs"
                        variant="ghost"
                        icon="settings"
                        onClick={() => setOpenFieldsFor(openFieldsFor === item.id ? null : item.id)}
                        title="Edit Props"
                        className={`shrink-0 ${openFieldsFor === item.id ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                      />
                    )}

                    <ButtonIcon
                      size="xs"
                      variant="ghost"
                      icon="trash"
                      onClick={() => onRemoveItem(i)}
                      title="Hapus Block"
                      className="text-destructive hover:bg-destructive/10 shrink-0"
                    />
                  </div>

                  {/* Popover form Edit Props -- auto-generate dari WidgetFieldSchema,
                      simpan ke item.settings (override PER-INSTANCE, lihat DynamicLayout
                      yg menggabung defaultProps GLOBAL + item.settings saat render). */}
                  {openFieldsFor === item.id && (
                    <div className="mt-1 w-64 p-3 bg-card rounded-xl border border-border shadow-xl">
                      <WidgetFieldsForm
                        fields={getBlockFields(item.blockId)}
                        values={item.settings ?? {}}
                        onChange={(key, value) => updateItemSetting(i, key, value)}
                      />
                    </div>
                  )}
                </div>

                {/* Inner Content Wrapper (dimmed when hidden) */}
                <div className={isHiddenHere ? 'opacity-40' : ''}>
                  {/* Indikator Komponen di dalam card (disembunyikan kalau sempit agar tidak meluap) */}
                  {block && (block.components?.length ?? 0) > 0 && span > 1 && (
                    <div className="flex flex-wrap gap-1 overflow-hidden h-[22px]">
                      {block.components!.slice(0, 3).map((comp, idx) => (
                        <Badge key={idx} variant="soft" color="primary" size="xs">
                          {comp}
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  {/* Fallback text kalau span terlalu kecil untuk pill dan bukan trigger block */}
                  {span <= 1 && block?.componentKey !== 'OffCanvasTriggerBlock' && (
                    <div className="text-[10px] text-muted-foreground truncate w-full text-center mt-1">...</div>
                  )}
                </div>

                  {/* Off-canvas Target Select (HANYA muncul untuk OffCanvasTriggerBlock) -- Dipindah ke body agar card tidak terlalu kosong/kerempeng */}
                  {block?.componentKey === 'OffCanvasTriggerBlock' && (
                    <div className="mt-1.5">
                      <Select
                        size="xs"
                        className="w-full"
                        placeholder="-- Pilih Laci --"
                        value={item.settings?.targetSectionId || ''}
                        onChange={(val) => {
                          const newItems = [...items]
                          newItems[i] = { ...newItems[i], settings: { ...newItems[i].settings, targetSectionId: val } }
                          onChange(newItems)
                        }}
                        options={[
                          { value: 'left-drawer', name: 'Left Drawer' },
                          { value: 'right-drawer', name: 'Right Drawer' },
                          { value: 'top-drawer', name: 'Top Drawer' },
                          { value: 'bottom-drawer', name: 'Bottom Drawer' },
                        ]}
                      />
                    </div>
                  )}

                  {/* Fallback text kalau span terlalu kecil untuk pill dan bukan trigger block */}
                  {span <= 1 && block?.componentKey !== 'OffCanvasTriggerBlock' && (
                    <div className="text-[10px] text-muted-foreground truncate w-full text-center mt-1">...</div>
                  )}

                {/* Drag handle -- tepi kanan, resize span dengan drag */}
                <div
                  onPointerDown={startResize(item.id)}
                  className="absolute top-0 right-[-4px] bottom-0 w-3 flex items-center justify-center cursor-col-resize touch-none group/handle z-20"
                >
                  <div className="w-1 h-6 rounded-full bg-border group-hover/handle:bg-primary transition-colors shadow-xs" />
                </div>

                {isResizing && (
                  <div className="absolute -top-7 right-0 bg-foreground text-background text-[10px] font-bold px-2 py-0.5 rounded-md shadow-lg whitespace-nowrap">
                    Span {span}
                  </div>
                )}
              </div>
            </div>
          )
        })}

        {isDropTarget && blockDrag.dropBeforeId === null && items.length > 0 && (
          <div className="absolute right-3 top-3 bottom-3 w-0.5 rounded-full bg-primary z-20" />
        )}

        {items.length === 0 && (
          <div className="col-span-12 flex items-center justify-center text-xs text-muted-foreground">
            {isDropTarget ? 'Lepas di sini' : 'Kosong -- drag block dari palette'}
          </div>
        )}
      </div>

      {totalSpan > 12 && (
        <p className="text-[11px] text-amber-600 font-medium">
          Total span {totalSpan}/12 -- kelebihan akan turun ke baris baru.
        </p>
      )}
    </div>
  )
}

