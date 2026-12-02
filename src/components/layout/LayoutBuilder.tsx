import { Fragment, useEffect, useState } from 'react'
import { ChevronDown, ChevronUp, Eye, EyeOff, GripVertical, Maximize2, Minimize2, Pencil, Redo2, Undo2 } from 'lucide-react'
import { Button } from "../../index"
import { Tooltip } from "../../index"
import {
  BREAKPOINT_PX,
  createSection,
  exportLayoutConfig,
  getBlocks,
  getLayout,
  getLayoutPresets,
  registerLayoutPreset,
  resolveSectionZone,
  restoreLayoutFromLocalStorage,
  saveLayoutToLocalStorage,
  sectionHtmlId,
  setLayout,
  resolveResponsive,
} from "../../index"
import { useBlockDrag } from "../../index"
import { useSectionDrag } from "../../index"
import { useUndoRedo } from "../../index"
import type { Breakpoint, BlockDefinition, ContainerSetting, ContainerType, LayoutItem, LayoutSchema, LayoutSection, LayoutZone, OffCanvasPosition } from "../../index"
import { ContainerBox } from './DynamicLayout'
import { GridRow } from './GridRow'
import { BlockPalette } from './BlockPalette'
import { Icon, Input, Checkbox, InputColor, Select, ButtonIcon, SelectGroup } from "../../index"

const BREAKPOINTS: { key: Breakpoint; label: string }[] = [
  { key: 'base', label: 'Base' },
  { key: 'sm', label: 'SM' },
  { key: 'md', label: 'MD' },
  { key: 'lg', label: 'LG' },
  { key: 'xl', label: 'XL' },
]

/** Segmented control Desktop/Tablet/Mobile -- 3 pintasan paling umum dipakai (mirip
 * Webflow/Elementor). `key` = breakpoint yang di-SET saat tombol diklik, `group` =
 * SEMUA breakpoint yang dianggap termasuk kategori ini utk keperluan highlight aktif
 * (mis. "Desktop" mencakup lg DAN xl -- keduanya sama2 "layar besar", cuma xl beda
 * cap lebar. Klik "Desktop" tetap set ke lg (paling umum), tapi tombolnya TETAP
 * nyala aktif kalau activeBp sedang xl -- user tidak perlu bingung xl "hilang" dari
 * kategori manapun, sesuai screenshot: LG & XL sama2 masuk "Desktop"). 'sm' tetap
 * bisa dipilih lewat baris switcher penuh di bawahnya (tidak masuk grup manapun --
 * dianggap transisi Tablet/Mobile, tidak butuh tombol besar sendiri). */
const DEVICE_PRESETS: { key: Breakpoint; label: string; icon: string; group: Breakpoint[] }[] = [
  { key: 'lg', label: 'Desktop', icon: 'monitor', group: ['lg', 'xl'] },
  { key: 'md', label: 'Tablet', icon: 'tablet', group: ['md'] },
  { key: 'base', label: 'Mobile', icon: 'smartphone', group: ['base', 'sm'] },
]

/**
 * Sebelumnya cuma label abstrak (Base/SM/MD/LG) tanpa konteks ukuran -- user tidak
 * paham bedanya apa ("fungsi dari Base sm md lg aku sama sekali ga paham"). Sekarang
 * SETIAP tombol nunjukin angka px asli (dari BREAKPOINT_PX, Tailwind v4 default,
 * tidak di-override di css/ui-kit.css) supaya breakpoint = ukuran layar nyata yang
 * bisa langsung dibayangkan, bukan kode abstrak. Segmented control Desktop/Tablet/
 * Mobile di atas jadi jalan pintas paling umum; baris breakpoint penuh di bawahnya
 * tetap ada utk SM/XL yang lebih jarang dipakai tapi tetap bisa diakses.
 */
function BreakpointSwitcher({ active, onChange }: { active: Breakpoint; onChange: (bp: Breakpoint) => void }) {
  const currentDevice = DEVICE_PRESETS.find(d => d.group.includes(active))?.key || 'lg'

  return (
    <div className="flex flex-row items-center gap-2">
      <SelectGroup
        size="md"
        options={DEVICE_PRESETS.map(d => ({
          value: d.key,
          label: (
            <span className="flex items-center gap-1.5 font-medium">
              <Icon name={d.icon} size={15} />
              <span>{d.label}</span>
            </span>
          )
        }))}
        value={currentDevice}
        onChange={(val) => onChange(val as Breakpoint)}
      />
      <SelectGroup
        size="md"
        options={BREAKPOINTS.map(bp => ({
          value: bp.key,
          label: (
            <span className="flex flex-col items-center justify-center leading-none py-0.5">
              <span className="text-[11px] font-bold tracking-tight">{bp.label}</span>
              <span className="text-[9px] opacity-70 mt-0.5 font-mono">{BREAKPOINT_PX[bp.key]}px</span>
            </span>
          )
        }))}
        value={active}
        onChange={(val) => onChange(val as Breakpoint)}
      />
    </div>
  )
}

/**
 * Kontrol Container lengkap -- dropdown 4 mode + (kalau 'custom') input angka px lebar
 * konten manual, + input warna latar (backgroundColor) supaya perbedaan bleed/capped
 * antar mode benar-benar kelihatan LANGSUNG di editor (SectionRow render pakai
 * ContainerBox asli, lihat DynamicLayout.tsx -- 2026-08-03, tidak perlu panel
 * Live Preview terpisah lagi).
 */
function ContainerControls({
  setting,
  backgroundColor,
  onChangeSetting,
  onChangeBackgroundColor,
}: {
  setting: ContainerSetting
  backgroundColor: string | undefined
  onChangeSetting: (setting: ContainerSetting) => void
  onChangeBackgroundColor: (color: string) => void
}) {
  return (
    <div className="flex items-center gap-3">
      <label className="flex items-center gap-1.5 shrink-0">
        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Style</span>
        <Select
          size="sm"
          className="w-[160px]"
          options={[
            { value: 'wrapper', name: 'Wrapper' },
            { value: 'full-width-wrapper', name: 'Full Width Wrapper' },
            { value: 'full-width', name: 'Full Width' },
            { value: 'custom', name: 'Custom' },
          ]}
          value={setting.type}
          onChange={(val) => onChangeSetting({ ...setting, type: val as ContainerType })}
        />
        {setting.type === 'custom' && (
          <Input
            type="number"
            min={0}
            placeholder="px"
            inputSize="sm"
            inputClassName="w-16"
            value={setting.customWidthPx ?? ''}
            onChange={(e) => onChangeSetting({ ...setting, customWidthPx: e.target.value ? Number(e.target.value) : undefined })}
          />
        )}
      </label>
      <label className="flex items-center gap-1.5 shrink-0">
        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Bg</span>
        <InputColor
          size="sm"
          hideInput
          value={backgroundColor ?? 'transparent'}
          onChange={(val) => onChangeBackgroundColor(val === 'transparent' ? undefined! : val)}
          allowTransparent
          alpha
        />
      </label>
    </div>
  )
}

function SectionRow({
  zoneKey,
  section,
  blocks,
  activeBp,
  simulatedMaxWidth,
  onChange,
  onRemove,
  blockDrag,
  onStartBlockDrag,
  sectionDrag,
  onStartSectionDrag,
}: {
  zoneKey: 'top' | 'main' | 'bottom' | 'offcanvas'
  section: LayoutSection
  blocks: Record<string, BlockDefinition>
  activeBp: Breakpoint
  simulatedMaxWidth?: number
  onChange: (section: LayoutSection) => void
  onRemove: () => void
  blockDrag: ReturnType<typeof useBlockDrag>['drag']
  onStartBlockDrag: ReturnType<typeof useBlockDrag>['startDrag']
  sectionDrag: ReturnType<typeof useSectionDrag>['drag']
  onStartSectionDrag: ReturnType<typeof useSectionDrag>['startSectionDrag']
}) {
  const dropTargetKey = `${zoneKey}:${section.id}`
  const isDropTarget = !sectionDrag.draggingId && blockDrag.dropTargetKey === dropTargetKey

  const setItems = (items: LayoutItem[]) => onChange({ ...section, items })
  const removeItem = (index: number) => setItems(section.items.filter((_, i) => i !== index))
  const reassignBlock = (index: number, blockId: string) => {
    const newItems = [...section.items]
    // `settings` (override per-instance dari WidgetFieldsForm/OffCanvasTriggerBlock)
    // WAJIB direset saat ganti Widget -- field dengan nama sama (mis. "title") bisa punya
    // arti beda antar Widget, membawa nilai lama bisa nyasar ke prop Widget baru yang
    // tidak diminta (lihat DynamicLayout: {...defaultProps} {...item.settings}).
    newItems[index] = { ...newItems[index], blockId, settings: undefined }
    setItems(newItems)
  }
  const toggleVisible = (index: number) => {
    const newItems = [...section.items]
    const item = newItems[index]
    // Resolusi nilai EFEKTIF di activeBp (cascade mobile-first), toggle itu -- BUKAN
    // toggle nilai literal di breakpoint ini (yang bisa undefined walau efektifnya
    // false dari breakpoint lebih kecil), supaya klik selalu berlawanan dgn apa yang
    // KELIHATAN saat ini di editor.
    const currentlyVisible = item.grid.visible ? resolveResponsive({ ...item.grid.visible, base: item.grid.visible.base ?? true }, activeBp) : true
    newItems[index] = { ...item, grid: { ...item.grid, visible: { ...item.grid.visible, base: item.grid.visible?.base ?? true, [activeBp]: !currentlyVisible } } }
    setItems(newItems)
  }
  const setContainerSetting = (setting: ContainerSetting) => onChange({ ...section, container: { ...section.container, [activeBp]: setting } })
  const setBackgroundColor = (color: string) => onChange({ ...section, backgroundColor: color })
  const setName = (name: string) => onChange({ ...section, name })
  const setOffCanvasPosition = (position: OffCanvasPosition) => onChange({ ...section, offcanvasPosition: position })
  // Zone AKTIF Section ini di breakpoint yang lagi di-edit builder -- default ke
  // zoneKey (Zone rumah) kalau belum ada override. Dropdown ini mengubah HANYA
  // breakpoint AKTIF (activeBp), tidak menyentuh Zone rumah/struktural (yang tetap
  // dikontrol lewat drag/drop Section spt biasa).
  const resolvedZone = resolveSectionZone(section, zoneKey, activeBp)
  // 2 flag ON/OFF independen (2026-08-03, revisi dari dropdown "Render: Top/
  // Main/Bottom/Off Canvas" per-breakpoint yang cascade-nya bug -- lihat catatan
  // panjang di LayoutSection.offcanvasOnMobile). TIDAK ADA cascade: tiap
  // checkbox HANYA berlaku di breakpoint spesifiknya sendiri (Mobile=base,
  // Tablet=md -- resolveSectionZone sudah handle itu), breakpoint lain
  // (termasuk Desktop) tidak pernah terpengaruh oleh salah satu nilai ini.
  const setOffCanvasOnMobile = (checked: boolean) => onChange({ ...section, offcanvasOnMobile: checked })
  const setOffCanvasOnTablet = (checked: boolean) => onChange({ ...section, offcanvasOnTablet: checked })
  // Visibility SELURUH Section per breakpoint (2026-08-03) -- pola SAMA PERSIS
  // dgn toggleVisible per-item di atas (cascade mobile-first, resolve nilai
  // EFEKTIF di activeBp lalu toggle itu, BUKAN toggle literal breakpoint ini).
  // Section yang hidden TETAP di-render di editor (blur/dim, lihat isHiddenHere
  // di bawah) -- production (DynamicLayout) yang benar2 skip render via CSS.
  const isSectionHiddenHere = section.visible ? resolveResponsive({ ...section.visible, base: section.visible.base ?? true }, activeBp) === false : false
  const toggleSectionVisible = () => {
    const currentlyVisible = !isSectionHiddenHere
    onChange({ ...section, visible: { ...section.visible, base: section.visible?.base ?? true, [activeBp]: !currentlyVisible } })
  }

  const isMoveDragging = sectionDrag.draggingId === section.id
  const showInsertionBefore = sectionDrag.dropZoneKey === zoneKey && sectionDrag.dropBeforeId === section.id

  return (
    <div className="relative">
      {showInsertionBefore && (
        <div className="absolute -top-2 left-0 right-0 h-0.5 rounded-full bg-indigo-500 z-20" />
      )}
      <div
        data-section-id={section.id}
        data-zone-key={dropTargetKey}
        className={`group/section space-y-2 p-2.5 rounded-xs border-2 border-dashed transition-all ${isSectionHiddenHere ? 'border-amber-400/50 bg-amber-500/5 opacity-60 blur-[1.5px] hover:blur-none' : isDropTarget ? 'border-primary bg-primary/10 ring-4 ring-primary/20' : 'border-border bg-card shadow-xs'} ${isMoveDragging ? 'opacity-30' : ''}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 mr-auto shrink-0">
            <div
              onPointerDown={onStartSectionDrag(section.id)}
              className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground touch-none shrink-0 p-1"
            >
              <GripVertical size={14} />
            </div>
            <span className="text-[11px] font-semibold text-primary uppercase tracking-wider shrink-0">Section</span>
            <Input
              inputSize="sm"
              value={section.name ?? ''}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama section (mis. slider, footer)"
              inputClassName="w-48 text-xs font-medium"
            />
            <ButtonIcon
              size="xs"
              variant="ghost"
              icon={isSectionHiddenHere ? 'eyeOff' : 'eye'}
              onClick={toggleSectionVisible}
              title={isSectionHiddenHere ? `Sembunyi di ${activeBp} -- klik utk tampilkan` : `Tampil di ${activeBp} -- klik utk sembunyikan`}
              className={`shrink-0 ${isSectionHiddenHere ? 'text-amber-500' : 'text-muted-foreground opacity-0 group-hover/section:opacity-100 hover:text-foreground'}`}
            />
            <ButtonIcon
              size="xs"
              variant="ghost"
              icon="trash"
              onClick={onRemove}
              title="Hapus Section"
              className="text-destructive hover:bg-destructive/10 opacity-0 group-hover/section:opacity-100 shrink-0"
            />
          </div>
          {zoneKey !== 'offcanvas' && (
            <label
              className={`flex items-center gap-2 border rounded-lg px-2.5 h-[32px] text-xs shrink-0 cursor-pointer transition-colors ${section.offcanvasOnMobile ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400 font-semibold' : 'bg-background border-border text-muted-foreground hover:text-foreground'}`}
              title="Kalau dicentang, Section ini pindah render ke Off Canvas KHUSUS saat breakpoint Mobile -- Desktop/Tablet TETAP di Zone rumahnya, tidak terpengaruh sama sekali."
            >
              <Checkbox
                checked={section.offcanvasOnMobile ?? false}
                onChange={(e) => setOffCanvasOnMobile(e.target.checked)}
              />
              <span className="flex items-center gap-1.5 font-medium">
                <Icon name="smartphone" size={13} /> Off Canvas di Mobile
              </span>
            </label>
          )}
          {zoneKey !== 'offcanvas' && (
            <label
              className={`flex items-center gap-2 border rounded-lg px-2.5 h-[32px] text-xs shrink-0 cursor-pointer transition-colors ${section.offcanvasOnTablet ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400 font-semibold' : 'bg-background border-border text-muted-foreground hover:text-foreground'}`}
              title="Kalau dicentang, Section ini pindah render ke Off Canvas KHUSUS saat breakpoint Tablet (md) -- Desktop/Mobile TETAP di Zone rumahnya, tidak terpengaruh sama sekali. Independen dari checkbox Mobile."
            >
              <Checkbox
                checked={section.offcanvasOnTablet ?? false}
                onChange={(e) => setOffCanvasOnTablet(e.target.checked)}
              />
              <span className="flex items-center gap-1.5 font-medium">
                <Icon name="tablet" size={13} /> Off Canvas di Tablet
              </span>
            </label>
          )}
          {resolvedZone === 'offcanvas' && (
            <div className="flex items-center gap-1.5 shrink-0">
              <Select
                size="sm"
                className="w-[110px]"
                options={[
                  { value: 'left', name: 'Left' },
                  { value: 'right', name: 'Right' },
                  { value: 'top', name: 'Top' },
                  { value: 'bottom', name: 'Bottom' },
                ]}
                value={section.offcanvasPosition ?? 'left'}
                onChange={(val) => setOffCanvasPosition(val as OffCanvasPosition)}
              />
              <Tooltip content={`Off Canvas akan muncul dari: ${section.offcanvasPosition ?? 'left'}. Di sini dirender inline untuk editing, aslinya tersembunyi.`} position="top">
                <Icon name="info" className="w-3.5 h-3.5 text-[color:var(--color-text-color)] hover:text-[color:var(--color-primary)] transition-colors" />
              </Tooltip>
            </div>
          )}
          <ContainerControls
            setting={resolveResponsive(section.container, activeBp)}
            backgroundColor={section.backgroundColor}
            onChangeSetting={setContainerSetting}
            onChangeBackgroundColor={setBackgroundColor}
          />
        </div>
        <p className="text-[10px] text-indigo-400 font-mono px-0.5 hidden">id: {sectionHtmlId(section)}</p>

        {/* ContainerBox ASLI. simulatedMaxWidth dikembalikan tapi dengan batas minimal (misal 600/640px) 
            agar editor tidak terlalu kecil (seperti 375px) tapi juga tidak terlalu lebar (full-width desktop) 
            yang membuat elemen merenggang tidak wajar. */}
        <div style={{ maxWidth: simulatedMaxWidth, marginLeft: simulatedMaxWidth ? 'auto' : undefined, marginRight: simulatedMaxWidth ? 'auto' : undefined }} className="pt-2 rounded-lg transition-[max-width] duration-200">
          <ContainerBox container={section.container} backgroundColor={section.backgroundColor} resolveBp={activeBp}>
            <GridRow
              dropTargetKey={dropTargetKey}
              items={section.items}
              blocks={blocks}
              activeBp={activeBp}
              onChange={setItems}
              onRemoveItem={removeItem}
              onReassignBlock={reassignBlock}
              onToggleVisible={toggleVisible}
              blockDrag={blockDrag}
              onStartBlockDrag={onStartBlockDrag}
              bare
              suppressHighlight={!!sectionDrag.draggingId}
            />
          </ContainerBox>
        </div>
      </div>
    </div>
  )
}

function ZoneEditor({
  title,
  zoneKey,
  zone,
  blocks,
  activeBp,
  simulatedMaxWidth,
  onChange,
  blockDrag,
  onStartBlockDrag,
  sectionDrag,
  onStartSectionDrag,
}: {
  title: string
  zoneKey: 'top' | 'main' | 'bottom' | 'offcanvas'
  zone: LayoutZone | undefined
  blocks: Record<string, BlockDefinition>
  activeBp: Breakpoint
  simulatedMaxWidth?: number
  onChange: (zone: LayoutZone) => void
  blockDrag: ReturnType<typeof useBlockDrag>['drag']
  onStartBlockDrag: ReturnType<typeof useBlockDrag>['startDrag']
  sectionDrag: ReturnType<typeof useSectionDrag>['drag']
  onStartSectionDrag: ReturnType<typeof useSectionDrag>['startSectionDrag']
}) {
  const sections = zone?.sections ?? []

  const addSection = () => onChange({ sections: [...sections, createSection()] })
  const updateSection = (index: number, next: LayoutSection) => {
    const newSections = [...sections]
    newSections[index] = next
    onChange({ sections: newSections })
  }
  const removeSection = (index: number) => onChange({ sections: sections.filter((_, i) => i !== index) })

  const isDropTarget = sectionDrag.dropZoneKey === zoneKey || (blockDrag.dragMode && blockDrag.dropTargetKey === zoneKey)

  return (
    <div className="space-y-1.5 pt-6">
      <span className="font-semibold text-muted-foreground uppercase tracking-wider text-xs">{title}</span>

      <div data-section-zone={zoneKey} data-zone-key={zoneKey} className={`space-y-3 p-3.5 bg-muted/20 border rounded-xs transition-colors ${isDropTarget ? 'border-primary bg-primary/5 ring-2 ring-primary/20' : 'border-border'}`}>
        {sections.map((section, i) => (
          <SectionRow
            key={section.id}
            zoneKey={zoneKey}
            section={section}
            blocks={blocks}
            activeBp={activeBp}
            simulatedMaxWidth={simulatedMaxWidth}
            onChange={(next) => updateSection(i, next)}
            onRemove={() => removeSection(i)}
            blockDrag={blockDrag}
            sectionDrag={sectionDrag}
            onStartSectionDrag={onStartSectionDrag}
            onStartBlockDrag={onStartBlockDrag}
          />
        ))}

        {sections.length === 0 && (
          <div className="flex items-center justify-center text-xs text-muted-foreground py-6">
            {isDropTarget ? 'Lepas di sini -- Section baru akan dibuat otomatis' : 'Zone kosong -- klik "+ New Section" atau drag block dari palette'}
          </div>
        )}

        <div className="flex justify-center">
          <Button variant="outline" size="sm" onClick={addSection}>
            <Icon name="plus" className="w-3.5 h-3.5" />
            New Section
          </Button>
        </div>
      </div>
    </div>
  )
}

export interface LayoutBuilderProps {
  /** Kalau diisi: builder edit preset ini LANGSUNG (getLayoutPresets()[presetName]),
   * setiap perubahan auto-registerLayoutPreset(presetName, ...) -- TIDAK PERNAH
   * popup nama, TIDAK menyentuh currentLayout global (yang dipakai halaman
   * /layout biasa). Dipakai LayoutSamplePage.tsx (deweb-ui) supaya panel compact
   * di /sample/pages/layoutN cuma bisa nulis ke preset "layoutN" itu sendiri,
   * tidak bisa "nyasar" simpan ke nama lain. Kalau undefined (default): perilaku
   * SEKARANG -- edit currentLayout via getLayout()/setLayout(), TIDAK BERUBAH
   * sama sekali dari sebelumnya. */
  presetName?: string
  /** Kalau diisi BARENG onSchemaChange: builder jadi FULLY CONTROLLED -- baca
   * schema dari sini (bukan dari getLayout()/getLayoutPresets() internal), tulis
   * via onSchemaChange, TIDAK simpan state lokal sendiri yang bisa out-of-sync.
   * Dipakai LayoutSamplePage.tsx supaya <DynamicLayout> preview di halaman yang
   * sama bisa re-render REALTIME tiap builder compact ini berubah (React state
   * biasa, BUKAN localStorage-polling -- CSS-variable trick ala ThemeStyler
   * TIDAK BISA dipakai di sini karena grid span/visibility/Container width itu
   * Tailwind class yang di-bake saat render, bukan CSS custom property runtime). */
  schema?: LayoutSchema
  onSchemaChange?: (schema: LayoutSchema) => void
  /** Compact mode (2026-08-03) -- collapsed jadi strip tipis di bawah viewport,
   * klik utk expand jadi panel penuh lebar (tinggi terbatas, scroll sendiri).
   * Dipakai bareng presetName di halaman sample -- builder besar (/layout) TIDAK
   * pakai mode ini. Otomatis juga menyembunyikan dropdown pilih-preset/"Simpan
   * sebagai Preset"/"Export JSON"/"Reset" (preset-nya sudah fixed lewat
   * presetName, tidak masuk akal biarkan user ganti/rename dari sini). */
  compact?: boolean
  /** Kalau diisi BARENG onActiveBpChange: breakpoint switcher jadi controlled --
   * dipakai LayoutSamplePage.tsx supaya <DynamicLayout> preview di ATAS panel
   * bisa ikut menyempit/melebar (via prop forceBreakpoint yang sudah ada di
   * DynamicLayout) tiap user ganti Desktop/Tablet/Mobile di compact panel --
   * sebelumnya activeBp cuma state internal builder, preview di parent tidak
   * pernah tahu breakpoint mana yang sedang disimulasikan (2026-08-03, user:
   * "kalo aku ganti mode, previewnya buat menyesuaikan juga"). Kalau undefined:
   * builder pegang activeBp-nya sendiri spt biasa (perilaku /layout, tidak berubah). */
  activeBp?: Breakpoint
  onActiveBpChange?: (bp: Breakpoint) => void
  /** WAJIB diisi kalau `presetName` diisi -- dropdown pilih-preset TIDAK BOLEH cuma ganti
   * tampilan state internal saat presetName dikontrol dari luar, karena applyLayout()
   * SELALU registerLayoutPreset(presetName, ...) ke presetName YANG LAMA -- ganti preset
   * via dropdown tanpa ganti presetName berarti hasil edit preset baru nyasar tersimpan ke
   * preset lama (bug nyata, ditemukan 2026-08-04). Dipanggil dgn key preset baru (mis.
   * "layout1"), consumer (LayoutBuilderPage/LayoutSamplePage) yang update presetName-nya --
   * SENGAJA bukan navigasi URL (2026-08-04, user: "biarin disana aja... mau coba2 bikin
   * layout baru ya tetep di /layout/builder"), cukup pindah state React biasa supaya user
   * tetap di halaman yang sama sambil gonta-ganti preset. Tiap preset tetap auto-save
   * realtime ke slotnya sendiri-sendiri lewat applyLayout(), dropdown cuma pindah presetName
   * mana yang lagi "aktif"/ditampilkan. */
  onNavigateToPreset?: (presetKey: string) => void
}

export function LayoutBuilder({ presetName, schema: controlledSchema, onSchemaChange, compact, activeBp: controlledActiveBp, onActiveBpChange, onNavigateToPreset }: LayoutBuilderProps = {}) {
  const isControlled = controlledSchema !== undefined && onSchemaChange !== undefined
  const isActiveBpControlled = controlledActiveBp !== undefined && onActiveBpChange !== undefined

  // Lazy initializer (bukan useEffect) -- restore dari localStorage terjadi SEBELUM
  // render pertama, supaya tidak ada flash konten default sebelum data tersimpan
  // ke-load. restoreLayoutFromLocalStorage() memanggil importLayoutConfig() yang
  // langsung update module state engine.ts -- getLayout()/getBlocks() sesudahnya
  // sudah baca hasil restore-nya (kalau ada), bukan default preset. Cabang
  // isControlled/presetName TIDAK PERNAH sentuh currentLayout global sama sekali.
  const [layout, setLayoutState] = useState<LayoutSchema>(() => {
    if (isControlled) return controlledSchema!
    if (presetName) return getLayoutPresets()[presetName] ?? getLayoutPresets().default
    restoreLayoutFromLocalStorage()
    return getLayout()
  })
  const [blocks] = useState<Record<string, BlockDefinition>>(() => getBlocks())
  const [uncontrolledActiveBp, setUncontrolledActiveBp] = useState<Breakpoint>('base')
  const activeBp = isActiveBpControlled ? controlledActiveBp! : uncontrolledActiveBp
  const setActiveBp = isActiveBpControlled ? onActiveBpChange! : setUncontrolledActiveBp
  const [presets, setPresets] = useState(getLayoutPresets())
  const [isFullscreen, setIsFullscreen] = useState(false)
  // Compact panel collapsed by default -- user harus klik utk buka, supaya tidak
  // menutupi preview di atasnya begitu halaman dibuka.
  const [isCompactExpanded, setIsCompactExpanded] = useState(false)
  // Tinggi panel compact BISA DI-RESIZE manual (2026-08-03, user: "ini Editor
  // Zone terlalu tinggi... bisa seperti browser yang di adjust tingginya") --
  // drag handle tipis di tepi atas panel, persis pola resize DevTools browser.
  // vh (bukan px) supaya proporsional ke ukuran layar; direset ke default tiap
  // reload (tidak di-persist, murni preferensi UI sesi berjalan).
  const [compactHeightVh, setCompactHeightVh] = useState(70)

  // Sinkron kalau parent ganti controlledSchema dari luar (mis. tombol "Reset ke
  // default" di LayoutSamplePage) -- effect kecil, bukan re-derive tiap render.
  useEffect(() => {
    if (isControlled) setLayoutState(controlledSchema!)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlledSchema])

  // Undo/redo PER-SESI editing -- history di memory React, TIDAK ditulis ke localStorage/
  // JSON, reset tiap reload halaman. "Save" (Simpan sebagai Preset/Export JSON, tetap
  // lewat applyLayout seperti biasa) adalah checkpoint PERMANEN terpisah dari history ini.
  const layoutHistory = useUndoRedo<LayoutSchema>(layout)

  const applyLayout = (schema: LayoutSchema, opts: { skipHistory?: boolean } = {}) => {
    setLayoutState(schema)
    if (!opts.skipHistory) layoutHistory.push(schema)
    if (isControlled) {
      onSchemaChange!(schema)
      if (presetName) {
        // Tetap simpan ke localStorage meskipun controlled, supaya refresh tidak hilang (2026-08-03)
        registerLayoutPreset(presetName, schema)
      }
    } else if (presetName) {
      registerLayoutPreset(presetName, schema) // sudah auto saveLayoutToLocalStorage()
    } else {
      setLayout(schema)
      saveLayoutToLocalStorage()
    }
  }

  // undo/redo TIDAK boleh push balik ke history-nya sendiri (bakal mendorong ulang state
  // yang justru baru saja ditinggalkan, merusak urutan pointer) -- skipHistory: true.
  const handleUndo = () => {
    const prev = layoutHistory.undo()
    if (prev) applyLayout(prev, { skipHistory: true })
  }
  const handleRedo = () => {
    const next = layoutHistory.redo()
    if (next) applyLayout(next, { skipHistory: true })
  }

  const { drag: blockDrag, startDrag: onStartBlockDrag, startDragFromPalette } = useBlockDrag(layout, applyLayout)
  const { drag: sectionDrag, startSectionDrag: onStartSectionDrag } = useSectionDrag(layout, applyLayout)

  // Drag-resize tinggi panel compact -- pola SAMA (Pointer Events, listener
  // window-level dipasang sekali saat drag mulai, bukan re-subscribe per pixel)
  // dgn useSpanResize.ts/useBlockDrag.ts di file lain. Drag KE ATAS = tinggi
  // NAIK (bertolak-belakang dgn arah kursor krn handle-nya di tepi ATAS panel
  // yg nempel di BAWAH viewport) -- deltaY negatif (ke atas) harus menambah vh.
  const startCompactResize = (e: React.PointerEvent) => {
    e.preventDefault()
    const startY = e.clientY
    const startVh = compactHeightVh
    const viewportH = window.innerHeight

    function handleMove(ev: PointerEvent) {
      const deltaY = ev.clientY - startY
      const deltaVh = (deltaY / viewportH) * 100
      const nextVh = Math.min(90, Math.max(20, startVh - deltaVh))
      setCompactHeightVh(nextVh)
    }
    function handleUp() {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
    document.body.style.cursor = 'ns-resize'
    document.body.style.userSelect = 'none'
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
  }

  const draggingSection = sectionDrag.draggingId
    ? (['top', 'main', 'bottom', 'offcanvas'] as const)
      .flatMap((key) => layout[key]?.sections ?? [])
      .find((s) => s.id === sectionDrag.draggingId)
    : undefined

  const draggingBlockId = blockDrag.dragMode === 'place'
    ? blockDrag.placingBlockId
    : blockDrag.dragMode === 'move'
      ? (['top', 'main', 'bottom', 'offcanvas'] as const)
        .flatMap((key) => (layout[key]?.sections ?? []).flatMap((s) => s.items))
        .find((i) => i.id === blockDrag.draggingId)?.blockId
      : undefined
  const draggingBlock = draggingBlockId ? blocks[draggingBlockId] : undefined

  const savePreset = () => {
    const name = typeof window !== 'undefined' ? window.prompt('Nama preset:') : null
    if (!name) return
    const schema: LayoutSchema = { ...layout, preset: name }
    registerLayoutPreset(name, schema)
    setPresets(getLayoutPresets())
    applyLayout(schema)
  }

  // deweb-ui.json TIDAK bisa ditulis langsung dari browser (static import build-time)
  // -- ini jalur consumer utk benar-benar memasukkan hasil edit ke source file:
  // download JSON, user review & merge manual ke deweb-ui.json lalu commit. SENGAJA
  // tidak auto-write, konsisten dengan disiplin "agent tidak push tanpa review" repo ini.
  const exportJson = () => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return
    const config = exportLayoutConfig()
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'deweb-ui-layout-export.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  // Lebar panel editor MENGIKUTI activeBp TAPI dengan batas wajar.
  // 375px ternyata terlalu kecil untuk Editor drag & drop.
  // Full width (undefined) ternyata terlalu lebar (elemen span-12 melar seperti desktop).
  // Solusi: kita cap minimum di 600px untuk `base`. 
  const simulatedMaxWidth = activeBp === 'xl' ? undefined : (activeBp === 'base' ? 600 : Math.max(600, BREAKPOINT_PX[activeBp]))

  // Compact mode, collapsed -- strip tipis nempel di bawah viewport, klik utk
  // expand. TIDAK render ZoneEditor/BlockPalette dst sama sekali saat collapsed
  // (hemat kerja render, konsisten dgn "builder disembunyikan sampai diminta").
  if (compact && !isCompactExpanded) {
    return (
      <button
        type="button"
        onClick={() => setIsCompactExpanded(true)}
        className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-center gap-2 border-t border-[color:var(--color-border)] bg-[var(--color-background)] py-2.5 text-sm font-semibold text-[color:var(--color-foreground)] shadow-[0_-2px_8px_rgba(0,0,0,0.06)] hover:bg-[var(--color-secondary)] transition-colors"
      >
        <Pencil size={14} />
        Edit Layout {presetName ? `(${presetName})` : ''}
        <ChevronUp size={14} />
      </button>
    )
  }

  const bodyContent = (
    <Fragment>
      {/* Sticky Header untuk Layout Editor */}
      <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 mb-4 p-3 -mx-4 -mt-4 bg-card/95 backdrop-blur-sm border-b border-border shadow-xs">
        <div className="flex items-center gap-3">
          <h4 className="text-sm font-semibold text-foreground tracking-tight">Layout Editor:</h4>
          
          <Select
            size="sm"
            className="w-[180px]"
            options={Object.keys(presets).map(key => ({
              value: key,
              name: key.charAt(0).toUpperCase() + key.slice(1)
            }))}
            value={layout.preset || 'default'}
            onChange={(val) => {
              // presetName FIXED dari luar (mis. URL /layout/builder/:preset) -- applyLayout
              // SELALU registerLayoutPreset(presetName, ...) ke presetName LAMA, jadi ganti
              // tampilan tanpa navigasi bikin hasil edit preset baru nyasar tersimpan ke
              // preset lama. WAJIB navigasi (onNavigateToPreset), TIDAK BOLEH cuma ganti
              // state internal di sini (bug nyata, ditemukan 2026-08-04).
              if (presetName) {
                onNavigateToPreset?.(val)
                return
              }
              const preset = presets[val]
              if (!preset) return
              // Ganti preset = dokumen lain, history sesi sebelumnya tidak relevan lagi --
              // reset stack SETELAH applyLayout (skipHistory, supaya tidak ke-push dulu ke
              // history lama baru langsung dibuang).
              applyLayout(preset, { skipHistory: true })
              layoutHistory.reset(preset)
            }}
          />
          <Button variant="primary" size="sm" onClick={savePreset}>Simpan Preset</Button>

          <Button variant="outline" size="sm" onClick={exportJson}>Export JSON</Button>

          <div className="flex items-center gap-1 border-l border-border pl-2 ml-1">
            <Button
              variant="outline"
              size="sm"
              onClick={handleUndo}
              disabled={!layoutHistory.canUndo}
              title="Undo (sesi ini saja, tidak persist ke JSON)"
            >
              <Undo2 size={14} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRedo}
              disabled={!layoutHistory.canRedo}
              title="Redo (sesi ini saja, tidak persist ke JSON)"
            >
              <Redo2 size={14} />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <BreakpointSwitcher active={activeBp} onChange={setActiveBp} />
          
          {!compact && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFullscreen(f => !f)}
              title={isFullscreen ? 'Keluar dari fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </Button>
          )}
          {compact && (
            <Button variant="outline" size="sm" onClick={() => setIsCompactExpanded(false)} title="Tutup panel edit">
              <ChevronDown size={14} />
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Kolom Kiri: Blocks Palette */}
        <div className="w-full lg:w-48 shrink-0 lg:sticky lg:top-24">
          <BlockPalette blocks={blocks} onStartPlaceDrag={startDragFromPalette} placingBlockId={blockDrag.placingBlockId} />
        </div>

        {/* Kolom Kanan: Zones */}
        <div className="flex-1 flex flex-col gap-6 min-w-0">
          <ZoneEditor
            title="Top Zone"
            zoneKey="top"
            zone={layout.top}
            blocks={blocks}
            activeBp={activeBp}
            simulatedMaxWidth={simulatedMaxWidth}
            onChange={(zone) => applyLayout({ ...layout, top: zone })}
            blockDrag={blockDrag}
            onStartBlockDrag={onStartBlockDrag}
            sectionDrag={sectionDrag}
            onStartSectionDrag={onStartSectionDrag}
          />

          <ZoneEditor
            title="Main Zone"
            zoneKey="main"
            zone={layout.main}
            blocks={blocks}
            activeBp={activeBp}
            simulatedMaxWidth={simulatedMaxWidth}
            onChange={(zone) => applyLayout({ ...layout, main: zone })}
            blockDrag={blockDrag}
            onStartBlockDrag={onStartBlockDrag}
            sectionDrag={sectionDrag}
            onStartSectionDrag={onStartSectionDrag}
          />

          <ZoneEditor
            title="Bottom Zone"
            zoneKey="bottom"
            zone={layout.bottom}
            blocks={blocks}
            activeBp={activeBp}
            simulatedMaxWidth={simulatedMaxWidth}
            onChange={(zone) => applyLayout({ ...layout, bottom: zone })}
            blockDrag={blockDrag}
            onStartBlockDrag={onStartBlockDrag}
            sectionDrag={sectionDrag}
            onStartSectionDrag={onStartSectionDrag}
          />

          <ZoneEditor
            title="Off Canvas"
            zoneKey="offcanvas"
            zone={layout.offcanvas}
            blocks={blocks}
            activeBp={activeBp}
            simulatedMaxWidth={simulatedMaxWidth}
            onChange={(zone) => applyLayout({ ...layout, offcanvas: zone })}
            blockDrag={blockDrag}
            onStartBlockDrag={onStartBlockDrag}
            sectionDrag={sectionDrag}
            onStartSectionDrag={onStartSectionDrag}
          />

          {!compact && (
            <div className="rounded-lg border border-dashed border-[color:var(--color-border)] p-4 text-sm text-[color:var(--color-text-color)]">
              Butuh block baru? Kelola di halaman <a href="/blocks" className="font-semibold text-[color:var(--color-primary)] hover:underline">Block Manager</a>.
            </div>
          )}
        </div>
      </div>
    </Fragment>
  )

  const dragOverlays = (
    <Fragment>
      {blockDrag.dragMode && draggingBlock && (
        <div
          className="fixed z-[100] pointer-events-none rounded-lg border border-dashed border-indigo-400 bg-[var(--color-background)] shadow-lg p-2.5 flex items-center gap-1.5"
          style={{
            left: blockDrag.dragX - blockDrag.offsetX,
            top: blockDrag.dragY - blockDrag.offsetY,
            width: blockDrag.width,
          }}
        >
          <GripVertical size={13} className="text-[color:var(--color-text-color)] shrink-0" />
          <span className="text-xs font-semibold text-[color:var(--color-foreground)]">{draggingBlock.name}</span>
        </div>
      )}

      {sectionDrag.draggingId && draggingSection && (
        <div
          className="fixed z-[100] pointer-events-none rounded-lg border-2 border-dashed border-indigo-300 bg-indigo-50/40 shadow-lg p-2.5"
          style={{
            left: sectionDrag.dragX - sectionDrag.offsetX,
            top: sectionDrag.dragY - sectionDrag.offsetY,
            width: sectionDrag.width * 0.9,
          }}
        >
          <span className="text-xs font-semibold text-indigo-500">
            Section: {draggingSection.name || sectionHtmlId(draggingSection)}
          </span>
        </div>
      )}
    </Fragment>
  )

  if (compact) {
    // Panel compact expanded -- fixed di bawah viewport, lebar penuh (alasan
    // user: Layout butuh media yang luas, beda dari ThemeStyler yang cukup
    // drawer sempit dari samping), tinggi BISA DI-RESIZE manual (drag handle di
    // tepi atas) + scroll sendiri, TANPA backdrop/blocking (page di atasnya
    // tetap terlihat/bisa di-scroll).
    return (
      <Fragment>
        {/* Spacer supaya halaman bisa discroll melampaui panel fixed di bawah */}
        <div style={{ height: `${compactHeightVh}vh` }} className="w-full shrink-0 pointer-events-none" />
        <div
          className="fixed bottom-0 left-0 right-0 z-[60] flex flex-col border-t border-border bg-card shadow-xl"
          style={{ height: `${compactHeightVh}vh` }}
        >
          {/* Handle resize -- drag naik/turun utk atur tinggi panel, persis
              resize panel DevTools browser. Area klik lebih tebal dari garis
              visual (py-1.5) supaya gampang di-grab tanpa perlu presisi pixel. */}
          <div
            onPointerDown={startCompactResize}
            className="flex shrink-0 cursor-ns-resize items-center justify-center py-1.5 touch-none group"
            title="Drag utk atur tinggi panel"
          >
            <div className="h-1 w-10 rounded-full bg-border group-hover:bg-primary transition-colors" />
          </div>
          <div className="flex-1 overflow-y-auto p-4 pt-0">
            {bodyContent}
          </div>
        </div>
        {dragOverlays}
      </Fragment>
    )
  }

  return (
    <Fragment>
    {/* Fullscreen (2026-08-03) -- fixed inset-0 menutupi viewport dgn scroll sendiri,
        supaya builder bisa dikasih ruang lebih tanpa terikat lebar kolom docs/App.tsx
        (DocsLayout max-w-[1400px]). Toggle murni CSS state, tidak mengubah data. */}
    <div className={isFullscreen ? 'fixed inset-0 z-40 bg-background overflow-y-auto p-6' : ''}>
    <div
      className="space-y-6 py-2 bg-card p-6 rounded-2xl border border-border mx-auto shadow-xs transition-[max-width] duration-200"
      style={{ maxWidth: isFullscreen ? undefined : '48rem' }}
    >
      {bodyContent}
    </div>
    </div>
    {dragOverlays}
    </Fragment>
  )
}

