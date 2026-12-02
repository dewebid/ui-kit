import { createContext, useContext, useMemo, useState } from 'react'
import { Menu } from 'lucide-react'
import { getBlockComponent, getBlockDefaultProps, getLayoutSettings, gridClassNames, resolveResponsive, resolveSectionZone, sectionHtmlId, sectionVisibilityClass } from "../../index"
import { useActiveBreakpoint } from "../../index"
import { Badge } from "../ui/badge"
import type { BlockDefinition, Breakpoint, LayoutSchema, ContainerConfig, LayoutItem, LayoutSection, OffCanvasPosition, ZoneKey } from "../../index"

export const LayoutContext = createContext<{
  openOffCanvasIds: Set<string>
  toggleOffCanvas: (targetId: string) => void
  closeOffCanvas: () => void
} | null>(null)

export function useLayoutContext() {
  return useContext(LayoutContext)
}

function DefaultOffCanvasTrigger({ targetId }: { targetId?: string }) {
  const ctx = useLayoutContext()
  // Default ke 'default-drawer' jika user tidak mengisi apa-apa agar tetep bisa ditrigger
  const effectiveTargetId = targetId || 'default-drawer'
  
  return (
    <button
      onClick={() => ctx?.toggleOffCanvas(effectiveTargetId)}
      title="Toggle Off-Canvas"
      className="bg-card border border-border text-foreground hover:bg-muted rounded-md shadow-xs transition-colors flex items-center justify-center w-full h-full min-h-[36px] overflow-hidden"
    >
      <Menu className="w-4 h-4 shrink-0" />
    </button>
  )
}

interface DynamicLayoutProps {
  blocks: Record<string, BlockDefinition>
  schema: LayoutSchema
  /** Override breakpoint AKTIF -- HANYA dipakai LayoutBuilder Live Preview supaya
   * resolveSectionZone() ikut breakpoint SIMULASI builder (activeBp state), bukan
   * lebar window browser sungguhan (yang tetap dipakai useActiveBreakpoint() saat
   * prop ini undefined -- kasus produksi/consumer app biasa). Builder & production
   * TETAP pakai fungsi resolusi yang sama (resolveSectionZone), cuma sumber
   * breakpoint-nya beda -- supaya keduanya tidak pernah divergen soal LOGIKA
   * pindah Zone, cuma beda soal "breakpoint mana yang lagi aktif". */
  forceBreakpoint?: Breakpoint
}

const warnedBlocks = new Set<string>()

function renderItem(item: LayoutItem, blockDef: BlockDefinition | undefined) {
  if (!blockDef) {
    return (
      <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-xl shadow-xs text-center text-sm font-medium text-destructive w-full">
        Block Not Found
      </div>
    )
  }

  if (blockDef.type === 'component') {
    if (blockDef.componentKey === 'OffCanvasTriggerBlock') {
      return <DefaultOffCanvasTrigger targetId={item.settings?.targetSectionId} />
    }
    const Component = blockDef.componentKey ? getBlockComponent(blockDef.componentKey) : undefined
    if (Component) {
      // Prioritas: defaultProps GLOBAL (dari setBlockComponents, sama utk semua instance)
      // ditimpa item.settings (override PER-INSTANCE dari form Layout Builder, lihat
      // WidgetFieldSchema di lib/layout/engine.ts). Widget tanpa `fields` terdaftar cuma
      // pakai defaultProps statis, sama seperti sebelumnya.
      const defaultProps = blockDef.componentKey ? getBlockDefaultProps(blockDef.componentKey) : undefined
      return <Component {...defaultProps} {...item.settings} />
    }
    if (typeof console !== 'undefined' && blockDef.componentKey && !warnedBlocks.has(blockDef.componentKey)) {
      console.warn(`[Deweb UI] Block "${blockDef.name}" (componentKey: "${blockDef.componentKey}") tidak ditemukan di block registry -- panggil setBlockComponents() untuk mendaftarkannya.`)
      warnedBlocks.add(blockDef.componentKey)
    }
    return (
      <div className="p-4 bg-card border border-border rounded-xl shadow-xs text-center flex flex-col gap-2.5 w-full h-full justify-center items-center">
        <span className="text-sm font-semibold text-foreground tracking-tight">{blockDef.name}</span>
        {(blockDef.components && blockDef.components.length > 0) && (
          <div className="flex flex-wrap gap-1.5 justify-center">
            {blockDef.components.map((comp, idx) => (
              <Badge key={idx} variant="soft" color="primary" size="xs">
                {comp}
              </Badge>
            ))}
          </div>
        )}
      </div>
    )
  }

  // type: 'html' -- HTML mentah, "trusted by design": diinput oleh admin/builder sendiri lewat
  // Layout Builder, bukan konten yang datang dari end-user (mis. komentar/form submission).
  // Level trust-nya sama seperti hardcoded JSX di kode -- BUKAN sama dengan render user-submitted
  // content, yang wajib disanitize (DOMPurify dst) sebelum dangerouslySetInnerHTML.
  return <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: blockDef.html ?? '' }} />
}

function ItemGrid({ items, blocks, resolveBp }: { items: LayoutItem[], blocks: Record<string, BlockDefinition>, resolveBp?: Breakpoint }) {
  return (
    <div className="grid grid-cols-12 gap-4 min-h-[60px]">
      {items.map((item) => {
        const blockDef = blocks[item.blockId]
        return (
          <div key={item.id} className={`${gridClassNames(item.grid, resolveBp)} flex`}>
            {renderItem(item, blockDef)}
          </div>
        )
      })}
    </div>
  )
}

/**
 * Bungkus konten sesuai Container type -- pakai nilai NYATA dari Global Layout Settings
 * (getLayoutSettings(), bukan Tailwind max-w-7xl hardcode). EMPAT mode (2026-08-03):
 * - wrapper: SATU div, background & konten SAMA-SAMA dibatasi maxSiteWidth + di-center.
 * - full-width-wrapper: OUTER div w-full (background 100vw, bleed penuh) membungkus INNER
 *   div yang dibatasi maxSiteWidth -- background lebih lebar dari konten, inilah yang
 *   membedakan dari wrapper.
 * - full-width: SATU div w-full, TIDAK ada cap sama sekali -- background DAN konten
 *   sama-sama 100vw. Beda dari full-width-wrapper: di sini kontennya juga ikut bleed.
 * - custom: OUTER div w-full (background 100vw) membungkus INNER div yang dibatasi
 *   customWidthPx (di-input manual per-instance di builder) -- fallback ke maxSiteWidth
 *   kalau user belum isi angka, supaya tidak render uncapped sebelum diisi.
 *
 * backgroundColor (dari LayoutSection/LayoutZone) dipasang di div OUTER (yang lebar-nya
 * 100vw pada mode full-width-wrapper/full-width/custom, atau capped pada mode wrapper) --
 * div INI yang membuktikan perbedaan visual antar mode (background bleed vs capped), bukan
 * cuma angka computed-style yang beda tanpa terlihat mata.
 *
 * Nilai px per-instance (bukan className statis) -- dipasang via inline style, BUKAN
 * Tailwind arbitrary class dinamis (aman dari isu static-scan yang didokumentasikan di
 * DEWEB_UI_KIT.md § @source).
 */
export function ContainerBox({ container, backgroundColor, id, resolveBp = 'base', visibilityClassName, children }: { container: ContainerConfig, backgroundColor?: string, id?: string, resolveBp?: Breakpoint, visibilityClassName?: string, children: React.ReactNode }) {
  const settings = getLayoutSettings()
  // DynamicLayout render final (bukan builder) -- default resolve di breakpoint
  // 'base', browser sendiri yang menangani reflow responsive lewat CSS/viewport,
  // bukan JS breakpoint switch. `resolveBp` HANYA di-override oleh LayoutBuilder
  // (Editor Zone yang sekarang reuse ContainerBox ini langsung, bukan preview
  // terpisah lagi) supaya switch Desktop/Tablet/Mobile di builder benar2 ganti
  // Container width yang ditampilkan -- default tetap 'base' jadi consumer app
  // manapun yang pakai DynamicLayout apa adanya TIDAK berubah perilakunya sama sekali.
  const setting = resolveResponsive(container, resolveBp)
  const capStyle = (widthPx: number): React.CSSProperties => ({
    maxWidth: widthPx,
    marginLeft: 'auto',
    marginRight: 'auto',
    paddingLeft: `${settings.contentEdgeSpacing}%`,
    paddingRight: `${settings.contentEdgeSpacing}%`,
  })
  const outerStyle: React.CSSProperties = { backgroundColor }
  // visibilityClassName (mis. "hidden md:block") dipasang di div OUTER SEMUA mode
  // -- ini yang benar2 sembunyikan Section utuh via CSS (production, real media
  // query, BUKAN JS conditional render -- 1 code path sama utk semua breakpoint).
  const outerClassName = `w-full py-4 relative ${visibilityClassName ?? ''}`.trim()

  if (setting.type === 'wrapper') {
    return (
      <div id={id} className={outerClassName} style={{ ...capStyle(settings.maxSiteWidth), ...outerStyle }}>
        {children}
      </div>
    )
  }

  if (setting.type === 'full-width-wrapper') {
    return (
      <div id={id} className={outerClassName} style={outerStyle}>
        <div style={capStyle(settings.maxSiteWidth)}>{children}</div>
      </div>
    )
  }

  if (setting.type === 'custom') {
    return (
      <div id={id} className={outerClassName} style={outerStyle}>
        <div style={capStyle(setting.customWidthPx ?? settings.maxSiteWidth)}>{children}</div>
      </div>
    )
  }

  // full-width -- background DAN konten sama-sama 100%, tidak ada cap sama sekali
  return (
    <div id={id} className={outerClassName} style={outerStyle}>
      {children}
    </div>
  )
}

function ZoneRenderer({ sections, zoneName, blocks, resolveBp }: { sections: LayoutSection[], zoneName: string, blocks: Record<string, BlockDefinition>, resolveBp: Breakpoint }) {
  const isEmpty = sections.length === 0

  return (
    <div className="relative">
      {sections.map((section) => renderSection(section, blocks, resolveBp))}

      {isEmpty && (
        <div className="w-full py-4">
          <div className="col-span-12 flex items-center justify-center p-6 border-2 border-dashed border-border/60 rounded-xs bg-muted/20">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Empty {zoneName} Zone
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export function renderSection(section: LayoutSection, blocks: Record<string, BlockDefinition>, resolveBp: Breakpoint) {
  return (
    <ContainerBox key={section.id} container={section.container} backgroundColor={section.backgroundColor} id={sectionHtmlId(section)} resolveBp={resolveBp} visibilityClassName={sectionVisibilityClass(section.visible, resolveBp)}>
      <ItemGrid items={section.items} blocks={blocks} resolveBp={resolveBp} />
    </ContainerBox>
  )
}

const ZONE_KEYS: ZoneKey[] = ['top', 'main', 'bottom', 'offcanvas']

export function DynamicLayout({ blocks, schema, forceBreakpoint }: DynamicLayoutProps) {
  // Breakpoint browser SUNGGUHAN (matchMedia, bukan simulasi builder) -- dipakai
  // resolveSectionZone() supaya Section dgn `responsiveZone` (mis. "Menu" pindah
  // dari Top ke Off Canvas di Mobile) pindah render location otomatis saat
  // resize/rotate. 1 HTML/1 DOM tree -- Section tetap dirender SEKALI, cuma di
  // Zone hasil resolusi breakpoint ini (bukan duplikat di Zone rumah + Zone
  // tujuan sekaligus). Hook TETAP dipanggil unconditional (Rules of Hooks) --
  // hasilnya diabaikan kalau forceBreakpoint diisi (builder Live Preview).
  const detectedBp = useActiveBreakpoint()
  const activeBp = forceBreakpoint ?? detectedBp

  const [openOffCanvasIds, setOpenOffCanvasIds] = useState<Set<string>>(new Set())
  const ctxValue = useMemo(() => ({
    openOffCanvasIds,
    toggleOffCanvas: (targetId: string) => setOpenOffCanvasIds(prev => {
      const next = new Set(prev)
      if (next.has(targetId)) next.delete(targetId)
      else next.add(targetId)
      return next
    }),
    closeOffCanvas: () => setOpenOffCanvasIds(new Set())
  }), [openOffCanvasIds])

  // Kumpulkan SEMUA Section lintas Zone (dgn Zone rumahnya masing2), lalu re-group
  // per Zone HASIL RESOLUSI di breakpoint aktif -- resolveSectionZone() adalah
  // SATU fungsi yang sama dipakai LayoutBuilder Live Preview, supaya builder &
  // production tidak pernah divergen soal Section ada di Zone mana kapan.
  const resolvedByZone: Record<ZoneKey, LayoutSection[]> = { top: [], main: [], bottom: [], offcanvas: [] }
  for (const homeZoneKey of ZONE_KEYS) {
    const zone = schema[homeZoneKey]
    if (!zone) continue
    for (const section of zone.sections) {
      const targetZone = resolveSectionZone(section, homeZoneKey, activeBp)
      resolvedByZone[targetZone].push(section)
    }
  }

  // Tinggi NATURAL (setinggi konten) -- SENGAJA tidak pakai min-h-screen/flex-1 lagi
  // (2026-08-03). Sebelumnya Main Zone (flex-1) melar mengisi sisa tinggi viewport,
  // mendorong Bottom Zone jauh ke bawah layar di dalam Live Preview builder yang
  // kecil -- jarak antar Zone jadi timpang (Top-Main rapat, Main-Bottom jauh) padahal
  // seharusnya konsisten. Kalau nanti dipakai sebagai render halaman sungguhan yang
  // butuh full-height, parent yang membungkus DynamicLayout yang menentukan itu, bukan
  // komponen ini sendiri.
  return (
    <LayoutContext.Provider value={ctxValue}>
      <div className="w-full h-full min-h-[100%] bg-background flex flex-col overflow-hidden relative">
        {schema.top && (
          <header className="w-full border-b border-border bg-background">
            <ZoneRenderer sections={resolvedByZone.top} zoneName="Top" blocks={blocks} resolveBp={activeBp} />
          </header>
        )}

        <main className="w-full">
          <ZoneRenderer sections={resolvedByZone.main} zoneName="Main" blocks={blocks} resolveBp={activeBp} />
        </main>

        {schema.bottom && (
          <footer className="w-full border-t border-border bg-muted/30">
            <ZoneRenderer sections={resolvedByZone.bottom} zoneName="Bottom" blocks={blocks} resolveBp={activeBp} />
          </footer>
        )}

        {resolvedByZone.offcanvas.map((section, index) => (
          <OffCanvasDrawer key={section.id} section={section} isFirst={index === 0} blocks={blocks} resolveBp={activeBp} />
        ))}
      </div>
    </LayoutContext.Provider>
  )
}

const OFFCANVAS_POSITION_CLASS: Record<OffCanvasPosition, string> = {
  left: 'left-0 top-0 bottom-0 w-64 -translate-x-full border-r',
  right: 'right-0 top-0 bottom-0 w-64 translate-x-full border-l',
  top: 'left-0 right-0 top-0 h-64 -translate-y-full border-b',
  bottom: 'left-0 right-0 bottom-0 h-64 translate-y-full border-t',
}

/**
 * 1 Section di dalam Zone `offcanvas` = 1 drawer terpisah -- posisi (left/right/top/
 * bottom) dan warna latar independen per-Section (bisa ada beberapa drawer sekaligus,
 * mis. menu mobile di left + notification panel di right). Item di dalam SELALU stack
 * vertikal 1 kolom (ItemGrid grid-cols-12 tetap dipakai supaya span/reassign block di
 * builder konsisten dgn Zone lain, tapi drawer sempit -- praktiknya render sebagai
 * stack karena lebar terbatas w-64/h-64).
 */
function OffCanvasDrawer({ section, isFirst, blocks, resolveBp }: { section: LayoutSection; isFirst?: boolean; blocks: Record<string, BlockDefinition>, resolveBp?: Breakpoint }) {
  const position = section.offcanvasPosition ?? 'left'
  const ctx = useLayoutContext()
  // ID dicocokkan dengan targetId dari trigger. Jika targetId di trigger kosong, ia memanggil 'default-drawer'.
  // Jadi jika trigger memanggil 'default-drawer', kita buka drawer pertama (isFirst).
  // Kita juga mendukung pemanggilan by posisi generik misal 'left-drawer' / 'top-drawer'.
  const isOpen = ctx?.openOffCanvasIds.has(section.id) 
    || (isFirst && ctx?.openOffCanvasIds.has('default-drawer'))
    || ctx?.openOffCanvasIds.has(`${position}-drawer`)
    || false

  let transformClass = OFFCANVAS_POSITION_CLASS[position]
  if (isOpen) {
    if (position === 'left' || position === 'right') transformClass = transformClass.replace(/-?translate-x-full/, 'translate-x-0')
    if (position === 'top' || position === 'bottom') transformClass = transformClass.replace(/-?translate-y-full/, 'translate-y-0')
  }

  return (
    <>
      {isOpen && (
        <div 
          className="absolute inset-0 bg-black/50 z-40 transition-opacity" 
          onClick={() => ctx?.closeOffCanvas()}
        />
      )}
      <div
        id={sectionHtmlId(section)}
        className={`absolute bg-card border-border z-50 transform transition-transform overflow-y-auto ${
          isOpen ? 'shadow-2xl opacity-100 visible' : 'shadow-none opacity-0 invisible pointer-events-none'
        } ${transformClass}`}
        style={{ backgroundColor: section.backgroundColor }}
      >
        <div className="p-4 flex justify-between items-center border-b border-border">
          <span className="font-semibold text-foreground">{section.name || 'Off-Canvas Menu'}</span>
          <button onClick={() => ctx?.closeOffCanvas()} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
        <div className="p-4">
          <ItemGrid items={section.items} blocks={blocks} resolveBp={resolveBp} />
        </div>
      </div>
    </>
  )
}

