// src/lib/layout/engine.ts
/**
 * Layout engine -- SATU sumber kebenaran untuk struktur halaman di seluruh @deweb/ui-kit,
 * mirroring pola lib/color/ (state module-level + export/import config) dan lib/icon/
 * (component registry via setXxxLibrary, resolve by-key) tapi untuk tata letak.
 *
 * TIGA LAPIS (2026-08-03, mirip Color: Base -> Theme -> Component, tapi arahnya terbalik --
 * di sini mulai dari unit terkecil ke terbesar):
 * 1) BLOCK -- unit atom, isinya komponen React terdaftar (`type: 'component'`) ATAU HTML
 *    mentah (`type: 'html'`, untuk blank/custom block tanpa registrasi). Komponen didaftarkan
 *    programatik lewat setBlockComponents() (persis setIconLibrary()), definisi block (nama/
 *    type/componentKey/html) adalah DATA terpisah dari komponennya sendiri -- disimpan di
 *    `blocks` state, bisa di-custom lewat setBlocks() sama seperti setColorPalette().
 * 2) GRID -- span/order/align per LayoutItem, RESPONSIVE per-breakpoint (base/sm/md/lg/xl,
 *    mobile-first cascade seperti Tailwind). resolveResponsive() jalan mirip resolveBaseHex()
 *    di color engine tapi utk breakpoint, bukan warna.
 * 3) CONTAINER -- lebar Zone (wrapper/full-width/custom), juga responsive per-breakpoint.
 *
 * LAYOUT (LayoutSchema) menyusun ketiganya ke Zone (top/main/bottom/offcanvas) -- inilah
 * PRESET, disimpan/dipulihkan lewat exportLayoutConfig()/importLayoutConfig() persis seperti
 * exportColorConfig()/importColorConfig(). registerLayoutPreset() menambah preset baru ke
 * memory runtime -- consumer (UI admin "Simpan sebagai Preset") yang bertanggung jawab
 * persist ke file/database, sama filosofi yang didokumentasikan di color engine.
 *
 * Tailwind v4 TIDAK bisa scan className yang dirakit dari string interpolation murni --
 * makanya gridClassNames()/containerClassNames() WAJIB pakai lookup table statis (semua
 * kombinasi span x breakpoint sebagai literal string), BUKAN template string `${bp}:col-span-${n}`.
 * Lihat catatan @source di DEWEB_UI_KIT.md -- bug yang sama persis pernah terjadi utk CSS
 * @deweb/ui-kit di production build.
 */

import type * as React from 'react'
import { DEFAULT_BLOCKS, DEFAULT_LAYOUT_PRESETS, DEFAULT_LAYOUT_SETTINGS } from './config'
import type {
  BlockDefinition,
  Breakpoint,
  ContainerConfig,
  ContainerType,
  GridConfig,
  LayoutSchema,
  LayoutSection,
  LayoutSettings,
  Responsive,
  ZoneKey,
} from './types'

// ============================================================================
// GLOBAL LAYOUT SETTINGS -- max site width, spacing, dst (mirror pola Color/Icon/Font)
// ============================================================================

let layoutSettings: LayoutSettings = { ...DEFAULT_LAYOUT_SETTINGS }

export function getLayoutSettings(): LayoutSettings {
  return layoutSettings
}

export function setLayoutSettings(overrides: Partial<LayoutSettings>) {
  layoutSettings = { ...layoutSettings, ...overrides }
}

export function resetLayoutSettings() {
  layoutSettings = { ...DEFAULT_LAYOUT_SETTINGS }
}

// ============================================================================
// BLOCK REGISTRY -- component (mirror setIconLibrary/getIconLibrary)
// ============================================================================

export type BlockComponent = React.ComponentType<Record<string, unknown>>

/** Tipe kontrol form utk 1 field -- menentukan input apa yang dirender Block Manager utk
 * field ini. `color` pakai InputColor (components/ui/form.tsx, sudah ada -- hex + native
 * color-picker), `image` text URL + preview thumbnail (BUKAN upload file -- kebanyakan
 * Widget CMS ambil gambar yang sudah ada di storage/CDN, bukan upload baru; kalau nanti
 * butuh upload sungguhan, itu perlu endpoint terpisah, belum ada di skema ini). Pola sama
 * seperti Puck `ComponentConfig.fields` / Builder.io `inputs[]` / Shopify section
 * `{% schema %}` settings -- lihat DEWEB_UI_KIT.md § Modular Exports & § Block Registry
 * utk riset pembanding. */
export type WidgetFieldType = 'text' | 'number' | 'checkbox' | 'select' | 'color' | 'image'

export interface WidgetFieldSchema {
  type: WidgetFieldType
  label: string
  /** Wajib -- dipakai sbg fallback SAAT USER BELUM PERNAH override field ini utk instance
   * tsb (beda dari BlockComponentEntry.defaultProps yg 1 nilai global dipakai SEMUA instance
   * -- fields[key].default cuma dipakai kalau LayoutItem.settings belum punya override). */
  default: unknown
  /** Wajib kalau type: 'select'. */
  options?: { label: string; value: string }[]
  /** Tampilkan error "wajib diisi" di WidgetFieldsForm kalau nilai efektif (settings[key]
   * ?? default) kosong -- STRING kosong/whitespace ATAU null/undefined dianggap kosong,
   * angka 0/boolean false TIDAK (nilai valid, bukan "kosong"). */
  required?: boolean
}

/** Entri registrasi lengkap -- component + defaultProps opsional, dipakai saat live preview
 * (Block Manager) atau render final (DynamicLayout) supaya component dengan props WAJIB
 * (mis. LoginFormBlock butuh `action`) tetap aman di-instantiate tanpa crash. Pola sama
 * seperti block.json `attributes.default` di Gutenberg / `defaultProps` di Puck --
 * required-ness diselesaikan lewat "selalu ada default", bukan "cuma boleh daftar component
 * zero-props". `component: any` (bukan BlockComponent) SENGAJA -- component dgn shape props
 * spesifik (mis. `{ action: string }`) tidak assignable ke `Record<string, unknown>` generik,
 * registry ini menyimpan campuran banyak component beda shape props jadi butuh longgar di
 * titik registrasi; runtime tetap aman karena defaultProps WAJIB mengisi semua prop wajib. */
export interface BlockComponentEntry {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.ComponentType<any>
  defaultProps?: Record<string, unknown>
  /** Skema field opsional -- kalau diisi, Block Manager & Layout Builder otomatis me-render
   * form edit props PER-INSTANCE (bukan cuma defaultProps global). Key HARUS cocok dgn nama
   * prop component-nya (mis. { action: {...} } utk LoginFormBlock yg punya prop `action`). */
  fields?: Record<string, WidgetFieldSchema>
}

let blockRegistry: Record<string, BlockComponentEntry> = {}

/** Daftarkan komponen React sungguhan per key -- dipanggil sekali di entry point (App.tsx),
 * sama pola dengan setIconLibrary(). Key ini yang dirujuk BlockDefinition.componentKey.
 * Terima 2 bentuk value per key: component polos (shortcut utk component zero-props, sama
 * seperti sebelumnya) ATAU { component, defaultProps } utk component yang butuh props. */
export function setBlockComponents(overrides: Record<string, BlockComponent | BlockComponentEntry>) {
  const normalized: Record<string, BlockComponentEntry> = {}
  for (const [key, value] of Object.entries(overrides)) {
    normalized[key] = typeof value === 'function' ? { component: value } : value
  }
  blockRegistry = { ...blockRegistry, ...normalized }
}

export function getBlockComponent(key: string): BlockComponent | undefined {
  return blockRegistry[key]?.component
}

/** defaultProps yang didaftarkan bareng component (kalau ada) -- disuntikkan saat render
 * `<Component {...defaultProps} />` supaya component ber-props-wajib tidak crash saat
 * di-instantiate tanpa konfigurasi user (live preview Block Manager / grid item baru). */
export function getBlockDefaultProps(key: string): Record<string, unknown> {
  return blockRegistry[key]?.defaultProps ?? {}
}

/** Skema field yg didaftarkan bareng component (kalau ada) -- dipakai Block Manager utk
 * auto-generate form edit props per-instance. `{}` kalau Widget ini tidak punya fields
 * (fallback ke defaultProps statis seperti sebelumnya, tidak ada form). */
export function getBlockFields(key: string): Record<string, WidgetFieldSchema> {
  return blockRegistry[key]?.fields ?? {}
}

/** Semua componentKey yang sudah terdaftar -- dipakai Block Manager utk mengisi dropdown
 * pemilihan component (bukan text input bebas, supaya tidak ada typo/key yang belum ada). */
export function getRegisteredBlockComponentKeys(): string[] {
  return Object.keys(blockRegistry)
}

export function resetBlockComponents() {
  blockRegistry = {}
}

// ============================================================================
// BLOCK DEFINITIONS -- data (nama/type/componentKey/html), terpisah dari komponennya
// ============================================================================

let blocks: Record<string, BlockDefinition> = { ...DEFAULT_BLOCKS }

export function setBlocks(overrides: Record<string, BlockDefinition>) {
  blocks = { ...blocks, ...overrides }
}

export function getBlocks(): Record<string, BlockDefinition> {
  return blocks
}

export function resetBlocks() {
  blocks = { ...DEFAULT_BLOCKS }
}

/** Hapus 1 block dari registry data -- TIDAK cascade ke LayoutItem yang masih mereferensikan
 * key ini (DynamicLayout sudah punya fallback "Block Not Found" utk blockId menggantung). */
export function removeBlock(key: string) {
  const next = { ...blocks }
  delete next[key]
  blocks = next
}

// ============================================================================
// RESPONSIVE RESOLVER -- mobile-first cascade base -> sm -> md -> lg -> xl
// ============================================================================

const BREAKPOINT_ORDER: Breakpoint[] = ['base', 'sm', 'md', 'lg', 'xl']

/** Resolve nilai Responsive<T> pada breakpoint target -- ambil nilai eksplisit tertinggi
 * yang <= target (mobile-first), fallback ke base kalau tidak ada override di antaranya.
 *
 * BUG (ditemukan 2026-08-03): versi lama `if (candidate === 'base') continue` LALU cek
 * `if (candidate === bp) break` di iterasi SETELAHNYA -- kalau `bp === 'base'`, syarat
 * break itu TIDAK PERNAH match (karena `candidate` sudah di-skip lewat 'base' dan tidak
 * kembali lagi), jadi loop lanjut proses SEMUA breakpoint lain (sm/md/lg/xl) walau yang
 * diminta cuma 'base' -- override di breakpoint manapun yang lebih besar (mis. 'lg')
 * ikut "bocor" ke hasil resolve 'base', padahal arahnya harusnya kebalik (base yang
 * diwarisi ke atas, bukan sebaliknya). User report konkret: toggle hide Block di
 * breakpoint Desktop (lg) bikin Block itu ikut ke-hide juga saat cek di breakpoint
 * Mobile (base). Fix: early-return kalau `bp === 'base'` (tidak ada breakpoint di
 * bawahnya utk dicek), baru lanjut loop normal utk breakpoint lain. */
export function resolveResponsive<T>(value: Responsive<T>, bp: Breakpoint): T {
  if (bp === 'base') return value.base
  let resolved = value.base
  for (const candidate of BREAKPOINT_ORDER) {
    if (candidate === 'base') continue
    if (value[candidate] !== undefined) resolved = value[candidate] as T
    if (candidate === bp) break
  }
  return resolved
}

/** Zone AKTIF tempat 1 Section dirender di breakpoint tertentu. 2 FLAG SEDERHANA
 * independen (bukan cascade, lihat catatan panjang di LayoutSection.
 * offcanvasOnMobile kenapa versi cascade sebelumnya bug/membingungkan) --
 * `offcanvasOnMobile` cuma berlaku KHUSUS breakpoint 'base' (Mobile),
 * `offcanvasOnTablet` cuma berlaku KHUSUS breakpoint 'md' (Tablet). SEMUA
 * breakpoint lain (sm/lg/xl) SELALU balik ke `homeZoneKey` (Zone rumah/
 * struktural), tidak ada warisan/pengaruh silang sama sekali antar flag maupun
 * antar breakpoint. Dipakai SATU fungsi ini di 2 tempat -- DynamicLayout
 * (production, activeBp dari useActiveBreakpoint/matchMedia) DAN LayoutBuilder
 * Editor Zone (activeBp dari breakpoint switcher builder) -- supaya keduanya
 * TIDAK PERNAH divergen soal Section pindah ke Zone mana di breakpoint mana. */
export function resolveSectionZone(section: LayoutSection, homeZoneKey: ZoneKey, bp: Breakpoint): ZoneKey {
  if (bp === 'base' && section.offcanvasOnMobile) return 'offcanvas'
  if (bp === 'md' && section.offcanvasOnTablet) return 'offcanvas'
  return homeZoneKey
}

// ============================================================================
// GRID / CONTAINER CLASSNAME -- lookup table statis (Tailwind v4 static scan safe)
// ============================================================================

const COL_SPAN_CLASS: Record<Breakpoint, Record<number, string>> = {
  base: {
    1: 'col-span-1', 2: 'col-span-2', 3: 'col-span-3', 4: 'col-span-4',
    5: 'col-span-5', 6: 'col-span-6', 7: 'col-span-7', 8: 'col-span-8',
    9: 'col-span-9', 10: 'col-span-10', 11: 'col-span-11', 12: 'col-span-12',
  },
  sm: {
    1: 'sm:col-span-1', 2: 'sm:col-span-2', 3: 'sm:col-span-3', 4: 'sm:col-span-4',
    5: 'sm:col-span-5', 6: 'sm:col-span-6', 7: 'sm:col-span-7', 8: 'sm:col-span-8',
    9: 'sm:col-span-9', 10: 'sm:col-span-10', 11: 'sm:col-span-11', 12: 'sm:col-span-12',
  },
  md: {
    1: 'md:col-span-1', 2: 'md:col-span-2', 3: 'md:col-span-3', 4: 'md:col-span-4',
    5: 'md:col-span-5', 6: 'md:col-span-6', 7: 'md:col-span-7', 8: 'md:col-span-8',
    9: 'md:col-span-9', 10: 'md:col-span-10', 11: 'md:col-span-11', 12: 'md:col-span-12',
  },
  lg: {
    1: 'lg:col-span-1', 2: 'lg:col-span-2', 3: 'lg:col-span-3', 4: 'lg:col-span-4',
    5: 'lg:col-span-5', 6: 'lg:col-span-6', 7: 'lg:col-span-7', 8: 'lg:col-span-8',
    9: 'lg:col-span-9', 10: 'lg:col-span-10', 11: 'lg:col-span-11', 12: 'lg:col-span-12',
  },
  xl: {
    1: 'xl:col-span-1', 2: 'xl:col-span-2', 3: 'xl:col-span-3', 4: 'xl:col-span-4',
    5: 'xl:col-span-5', 6: 'xl:col-span-6', 7: 'xl:col-span-7', 8: 'xl:col-span-8',
    9: 'xl:col-span-9', 10: 'xl:col-span-10', 11: 'xl:col-span-11', 12: 'xl:col-span-12',
  },
}

const ORDER_CLASS: Record<Breakpoint, Record<number, string>> = {
  base: { 1: 'order-1', 2: 'order-2', 3: 'order-3', 4: 'order-4', 5: 'order-5', 6: 'order-6' },
  sm: { 1: 'sm:order-1', 2: 'sm:order-2', 3: 'sm:order-3', 4: 'sm:order-4', 5: 'sm:order-5', 6: 'sm:order-6' },
  md: { 1: 'md:order-1', 2: 'md:order-2', 3: 'md:order-3', 4: 'md:order-4', 5: 'md:order-5', 6: 'md:order-6' },
  lg: { 1: 'lg:order-1', 2: 'lg:order-2', 3: 'lg:order-3', 4: 'lg:order-4', 5: 'lg:order-5', 6: 'lg:order-6' },
  xl: { 1: 'xl:order-1', 2: 'xl:order-2', 3: 'xl:order-3', 4: 'xl:order-4', 5: 'xl:order-5', 6: 'xl:order-6' },
}

/** Sembunyikan/tampilkan block per breakpoint -- CSS asli (bukan JS conditional
 * render), jadi 1 code path yang sama benar-benar responsive di production
 * (DynamicLayout) MAUPUN saat disimulasikan di Live Preview builder (lihat
 * BREAKPOINT_PX di bawah). 'hide' pakai `hidden`, 'show' pakai `block` supaya
 * eksplisit meng-override `hidden` dari breakpoint lebih kecil (mobile-first
 * cascade -- persis pola span/order/align). */
const VISIBILITY_CLASS: Record<Breakpoint, Record<'show' | 'hide', string>> = {
  base: { show: '', hide: 'hidden' },
  sm: { show: 'sm:block', hide: 'sm:hidden' },
  md: { show: 'md:block', hide: 'md:hidden' },
  lg: { show: 'lg:block', hide: 'lg:hidden' },
  xl: { show: 'xl:block', hide: 'xl:hidden' },
}

/** Lebar real (px) tiap breakpoint -- Tailwind v4 default, DIKONFIRMASI tidak ada
 * override `--breakpoint-*` di css/ui-kit.css. Dipakai LayoutBuilder utk nunjukin
 * angka px asli di sebelah label Base/SM/MD/LG/XL (sebelumnya cuma label abstrak
 * tanpa konteks ukuran) dan utk nge-cap lebar Live Preview biar bener2 simulasi
 * device width, bukan cuma label doang. `base` = 0 (mobile-first, unprefixed). */
export const BREAKPOINT_PX: Record<Breakpoint, number> = {
  base: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
}

const ALIGN_CLASS: Record<Breakpoint, Record<string, string>> = {
  base: { left: 'justify-self-start text-left', center: 'justify-self-center text-center', right: 'justify-self-end text-right', justify: 'text-justify', auto: '' },
  sm: { left: 'sm:justify-self-start sm:text-left', center: 'sm:justify-self-center sm:text-center', right: 'sm:justify-self-end sm:text-right', justify: 'sm:text-justify', auto: '' },
  md: { left: 'md:justify-self-start md:text-left', center: 'md:justify-self-center md:text-center', right: 'md:justify-self-end md:text-right', justify: 'md:text-justify', auto: '' },
  lg: { left: 'lg:justify-self-start lg:text-left', center: 'lg:justify-self-center lg:text-center', right: 'lg:justify-self-end lg:text-right', justify: 'lg:text-justify', auto: '' },
  xl: { left: 'xl:justify-self-start xl:text-left', center: 'xl:justify-self-center xl:text-center', right: 'xl:justify-self-end xl:text-right', justify: 'xl:text-justify', auto: '' },
}

const CONTAINER_CLASS: Record<Breakpoint, Record<ContainerType, string>> = {
  base: { wrapper: 'container mx-auto max-w-7xl px-4', 'full-width-wrapper': 'w-full', 'full-width': 'w-full', custom: 'w-full' },
  sm: { wrapper: 'sm:container sm:mx-auto sm:max-w-7xl sm:px-4', 'full-width-wrapper': 'sm:w-full', 'full-width': 'sm:w-full', custom: 'sm:w-full' },
  md: { wrapper: 'md:container md:mx-auto md:max-w-7xl md:px-4', 'full-width-wrapper': 'md:w-full', 'full-width': 'md:w-full', custom: 'md:w-full' },
  lg: { wrapper: 'lg:container lg:mx-auto lg:max-w-7xl lg:px-4', 'full-width-wrapper': 'lg:w-full', 'full-width': 'lg:w-full', custom: 'lg:w-full' },
  xl: { wrapper: 'xl:container xl:mx-auto xl:max-w-7xl xl:px-4', 'full-width-wrapper': 'xl:w-full', 'full-width': 'xl:w-full', custom: 'xl:w-full' },
}

/** getColSpanClass -- dipertahankan namanya utk kompatibilitas pemanggil lama (DynamicLayout),
 * sekarang menerima breakpoint opsional (default 'base'). */
export function getColSpanClass(span: number, bp: Breakpoint = 'base'): string {
  return COL_SPAN_CLASS[bp][span] ?? (bp === 'base' ? 'col-span-full' : '')
}

/** Gabungkan className semua breakpoint yang ter-set di GridConfig (span/order/align) jadi
 * 1 string siap pakai -- dipakai DynamicLayout DAN nantinya code-gen.
 *
 * `forceBp` (opsional, 2026-08-03) -- kalau diisi, resolve nilai EFEKTIF di
 * breakpoint itu (mobile-first cascade, resolveResponsive) dan hasilkan HANYA
 * 1 className LITERAL tanpa prefix responsive (mis. "col-span-12" bukan
 * "md:col-span-3"). Dipakai builder/preview yang men-SIMULASIKAN 1 breakpoint
 * tertentu (kotak preview dikecilin scr visual via maxWidth, TAPI browser
 * aslinya tetap lebar penuh -- real CSS media query `md:` TETAP aktif kalau
 * innerWidth browser >= 768px, TIDAK PEDULI lebar parent div manapun). Tanpa
 * ini, preview cuma "Desktop yang di-crop" -- span/order/align/visible tidak
 * BENERAN reflow sesuai breakpoint simulasi (user report: "itu karena dia
 * ambil layout mode desktop... di kecilin doang"). TANPA forceBp (default,
 * dipakai DynamicLayout production tanpa forceBreakpoint): perilaku SEKARANG
 * -- gabungan semua breakpoint dgn prefix, browser sendiri yang pilih sesuai
 * viewport SUNGGUHAN via media query asli. Pola sama persis dgn GridRow.tsx
 * (Editor Zone) yang SUDAH benar dari awal (span[activeBp] literal, no prefix). */
export function gridClassNames(grid: GridConfig, forceBp?: Breakpoint): string {
  if (forceBp) {
    const span = resolveResponsive(grid.span, forceBp)
    const classes = [getColSpanClass(span, 'base')]
    if (grid.order) {
      const order = resolveResponsive({ ...grid.order, base: grid.order.base ?? 0 }, forceBp)
      if (order && ORDER_CLASS.base[order]) classes.push(ORDER_CLASS.base[order])
    }
    if (grid.align) {
      const align = resolveResponsive({ ...grid.align, base: grid.align.base ?? 'auto' }, forceBp)
      if (align && ALIGN_CLASS.base[align]) classes.push(ALIGN_CLASS.base[align])
    }
    if (grid.visible) {
      const visible = resolveResponsive({ ...grid.visible, base: grid.visible.base ?? true }, forceBp)
      if (visible === false) classes.push('hidden')
    }
    return classes.filter(Boolean).join(' ')
  }

  const classes: string[] = []
  for (const bp of Object.keys(grid.span) as Breakpoint[]) {
    const span = grid.span[bp]
    if (span !== undefined) classes.push(getColSpanClass(span, bp))
  }
  if (grid.order) {
    for (const bp of Object.keys(grid.order) as Breakpoint[]) {
      const order = grid.order[bp]
      if (order !== undefined && ORDER_CLASS[bp][order]) classes.push(ORDER_CLASS[bp][order])
    }
  }
  if (grid.align) {
    for (const bp of Object.keys(grid.align) as Breakpoint[]) {
      const align = grid.align[bp]
      if (align && ALIGN_CLASS[bp][align]) classes.push(ALIGN_CLASS[bp][align])
    }
  }
  if (grid.visible) {
    for (const bp of Object.keys(grid.visible) as Breakpoint[]) {
      const visible = grid.visible[bp]
      if (visible !== undefined) classes.push(VISIBILITY_CLASS[bp][visible ? 'show' : 'hide'])
    }
  }
  return classes.filter(Boolean).join(' ')
}

/** ClassName visibility utk 1 SECTION utuh (bukan 1 Block/LayoutItem) -- reuse
 * VISIBILITY_CLASS yang sama dgn gridClassNames(), tapi dipisah jadi fungsi
 * sendiri karena LayoutSection.visible adalah field independen dari GridConfig
 * (Section bisa disembunyikan utuh terlepas dari visible per-item di dalamnya).
 * Dipakai DynamicLayout (production, real CSS media query -- 1 code path yang
 * sama benar2 responsive) dan LayoutBuilder Editor Zone (builder, evaluasi nilai
 * efektif via resolveResponsive utk styling dim/blur).
 *
 * `forceBp` (opsional, 2026-08-03) -- sama alasan dgn gridClassNames(): kalau
 * diisi, resolve nilai efektif SATU breakpoint & return literal 'hidden'/''
 * (bukan gabungan class prefixed) supaya simulasi preview breakpoint builder
 * BENERAN menyembunyikan Section, bukan bergantung media query browser asli. */
export function sectionVisibilityClass(visible: Responsive<boolean> | undefined, forceBp?: Breakpoint): string {
  if (!visible) return ''
  if (forceBp) {
    const v = resolveResponsive({ ...visible, base: visible.base ?? true }, forceBp)
    return v === false ? 'hidden' : ''
  }
  const classes: string[] = []
  for (const bp of Object.keys(visible) as Breakpoint[]) {
    const v = visible[bp]
    if (v !== undefined) classes.push(VISIBILITY_CLASS[bp][v ? 'show' : 'hide'])
  }
  return classes.filter(Boolean).join(' ')
}

/** Gabungkan className semua breakpoint yang ter-set di ContainerConfig -- hanya class
 * background-level ('full-width'/'custom' = w-full, 'wrapper' = container mx-auto).
 * CATATAN (2026-08-03): DynamicLayout TIDAK lagi pakai fungsi ini utk cap konten --
 * cap max-width sebenarnya (dari Global Layout Settings) diterapkan via inline style di
 * ContainerBox (DynamicLayout.tsx), karena nilainya numerik per-instance (px/vw), bukan
 * class Tailwind statis. Fungsi ini dipertahankan sbg utility publik utk consumer yang
 * cuma butuh className background-level tanpa cap logic penuh. */
export function containerClassNames(container: ContainerConfig): string {
  const classes: string[] = []
  for (const bp of Object.keys(container) as Breakpoint[]) {
    const setting = container[bp]
    if (setting) classes.push(CONTAINER_CLASS[bp][setting.type])
  }
  return classes.filter(Boolean).join(' ')
}

// ============================================================================
// LAYOUT STATE -- instance builder aktif (bukan preset tersimpan)
// ============================================================================

let currentLayout: LayoutSchema = DEFAULT_LAYOUT_PRESETS.default

export function setLayout(schema: LayoutSchema) {
  currentLayout = schema
}

export function getLayout(): LayoutSchema {
  return currentLayout
}

export function resetLayout() {
  currentLayout = DEFAULT_LAYOUT_PRESETS.default
}

/** Section baru kosong, Container default 'wrapper' -- dipakai tombol "+ New Section" di builder. */
export function createSection(): LayoutSection {
  return { id: `sec-${crypto.randomUUID()}`, name: '', container: { base: { type: 'wrapper' } }, items: [] }
}

/** HTML id yang dipakai DynamicLayout saat render 1 Section -- slug dari `name` kalau diisi
 * (spasi -> dash, lowercase, buang karakter non alfanumerik), fallback ke `id` random section
 * kalau `name` kosong/hasil slug-nya kosong (mis. cuma emoji/simbol). */
export function sectionHtmlId(section: LayoutSection): string {
  const slug = (section.name ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || section.id
}

// ============================================================================
// PRESET SAVE/LOAD -- mirror exportColorConfig/importColorConfig
// ============================================================================

let customPresets: Record<string, LayoutSchema> = {}

/** Simpan preset baru ke memory runtime, LANGSUNG ikut ke-persist ke localStorage
 * (2026-08-03 -- sebelumnya cuma memory, hilang tiap reload/tab baru, jadi
 * halaman /sample/pages/layout1 dst tidak bisa diandalkan). deweb-ui.json
 * (DEFAULT_LAYOUT_PRESETS) TETAP satu-satunya sumber permanen/git-committed --
 * localStorage di sini murni lapisan "coba-coba" custom preset di ATASNYA,
 * TIDAK PERNAH menimpa/mengubah file JSON asli. */
export function registerLayoutPreset(name: string, schema: LayoutSchema) {
  customPresets[name] = schema
  saveLayoutToLocalStorage()
}

/** Semua preset tersedia -- default (dari deweb-ui.json) + custom yang didaftarkan runtime. */
export function getLayoutPresets(): Record<string, LayoutSchema> {
  return { ...DEFAULT_LAYOUT_PRESETS, ...customPresets }
}

export interface LayoutConfig {
  blocks: Record<string, BlockDefinition>
  layout: LayoutSchema
  /** Preset custom (via "Simpan sebagai Preset") -- opsional utk kompatibilitas
   * mundur dgn export lama yang belum punya field ini. */
  customPresets?: Record<string, LayoutSchema>
}

/** Export seluruh state saat ini (block definitions + layout aktif + preset
 * custom) jadi 1 objek JSON-serializable -- simpan ke file/database dari sisi
 * consumer. */
export function exportLayoutConfig(): LayoutConfig {
  return {
    blocks: { ...blocks },
    layout: JSON.parse(JSON.stringify(currentLayout)),
    customPresets: JSON.parse(JSON.stringify(customPresets)),
  }
}

/** Pulihkan state (block definitions + layout aktif + preset custom) dari
 * config yang sebelumnya di-export & disimpan -- partial, field yang tidak ada
 * tetap pakai default/current. `customPresets` di-MERGE (bukan replace) --
 * preset yang disimpan lintas beberapa sesi builder terakumulasi, konsisten
 * dgn perilaku additive registerLayoutPreset(). */
export function importLayoutConfig(config: Partial<LayoutConfig>) {
  if (config.blocks) blocks = { ...blocks, ...config.blocks }
  if (config.layout) currentLayout = config.layout
  if (config.customPresets) customPresets = { ...customPresets, ...config.customPresets }
}

export function resetLayoutConfig() {
  blocks = { ...DEFAULT_BLOCKS }
  currentLayout = DEFAULT_LAYOUT_PRESETS.default
  customPresets = {}
}

// ============================================================================
// LOCALSTORAGE PERSISTENCE -- builder survive reload, TANPA backend
// ============================================================================
// deweb-ui.json sendiri TIDAK BISA ditulis dari browser (itu static import
// build-time, lihat config.ts) -- localStorage adalah tingkat persistence pertama
// yang bisa langsung jalan tanpa server. "Export JSON" (LayoutBuilder.tsx) adalah
// jalur consumer utk benar-benar memasukkan hasil edit ke deweb-ui.json -- user
// review & merge manual, SENGAJA tidak auto-write ke source file oleh tool.

const LOCAL_STORAGE_KEY = 'deweb-ui-kit:layout-builder'

/** Simpan state builder saat ini (blocks + layout aktif) ke localStorage -- dipanggil
 * SETIAP kali layout berubah (resize, drag, add/remove block/Section, dst) dari
 * LayoutBuilder via applyLayout(). Silent no-op kalau localStorage tidak tersedia
 * (SSR) -- TAPI log warning kalau localStorage ADA tapi gagal (mis. quota exceeded),
 * supaya user tahu perubahan terbaru mungkin tidak ke-save. */
export function saveLayoutToLocalStorage() {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(exportLayoutConfig()))
  } catch (err) {
    console.warn('[Deweb UI] Gagal simpan Layout Builder ke localStorage:', err)
  }
}

/** Pulihkan state builder dari localStorage kalau ada -- dipanggil SEKALI saat
 * LayoutBuilder mount (lewat useState lazy initializer, BUKAN useEffect, supaya
 * tidak ada flash konten default sebelum restore selesai). Return true kalau
 * berhasil restore, false kalau tidak ada data tersimpan (builder pakai default). */
export function restoreLayoutFromLocalStorage(): boolean {
  if (typeof localStorage === 'undefined') return false
  const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
  if (!raw) return false
  try {
    importLayoutConfig(JSON.parse(raw))
    return true
  } catch (err) {
    console.warn('[Deweb UI] Gagal restore Layout Builder dari localStorage (data korup?):', err)
    return false
  }
}

export function clearLayoutLocalStorage() {
  if (typeof localStorage === 'undefined') return
  localStorage.removeItem(LOCAL_STORAGE_KEY)
}
