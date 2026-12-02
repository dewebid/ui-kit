// src/lib/layout/types.ts

export type Breakpoint = 'base' | 'sm' | 'md' | 'lg' | 'xl'

/** Nilai per-breakpoint, mobile-first -- `base` wajib ada, breakpoint lain override opsional. */
export type Responsive<T> = { base: T } & Partial<Record<Exclude<Breakpoint, 'base'>, T>>

export type BlockAlign = 'left' | 'center' | 'right' | 'justify' | 'auto'
/** 4 mode Container -- lihat dokumentasi lengkap di DEWEB_UI_KIT.md § Container:
 * - wrapper: box & konten sama-sama dibatasi maxSiteWidth (dari layout.settings, global).
 * - full-width-wrapper: box 100vw (bleed penuh), KONTEN tetap dibatasi maxSiteWidth.
 * - full-width: box DAN konten sama-sama 100vw, tidak ada cap sama sekali.
 * - custom: box 100vw, KONTEN dibatasi angka yang di-input manual per-instance
 *   (ContainerSetting.customWidthPx) -- BUKAN dari maxSiteWidth global. */
export type ContainerType = 'wrapper' | 'full-width-wrapper' | 'full-width' | 'custom'
export type BlockContentType = 'component' | 'html'
/** Sisi drawer muncul -- HANYA relevan utk Section di dalam Zone `offcanvas` (diabaikan
 * di Zone top/main/bottom, yang selalu render inline mengikuti alur halaman). */
export type OffCanvasPosition = 'left' | 'right' | 'top' | 'bottom'

/** Block -- unit atom (setara Base Color): HTML mentah ATAU komponen React terdaftar. */
export interface BlockDefinition {
  name: string
  type: BlockContentType
  /** Wajib kalau type: 'component' -- key di block registry (lihat setBlockComponents). */
  componentKey?: string
  /** Wajib kalau type: 'html' -- HTML mentah, di-render via dangerouslySetInnerHTML. */
  html?: string
  /** Label komponen anak (dekoratif, dipakai builder utk badge preview) -- opsional. */
  components?: string[]
}

export interface GridConfig {
  span: Responsive<number>
  order?: Responsive<number>
  align?: Responsive<BlockAlign>
  /** Kontrol tampil/sembunyi per breakpoint -- mobile-first cascade SAMA seperti
   * span/order/align (resolveResponsive). true/undefined = tampil (default), false
   * = sembunyi MULAI breakpoint ini SAMPAI di-override lagi di breakpoint lebih
   * besar. Dipakai utk kasus block yang cuma relevan di layar lebar (mis. Sidebar)
   * -- di-hide mulai 'base', ditampilkan lagi di 'md' via visible.md = true. */
  visible?: Responsive<boolean>
}

export interface LayoutItem {
  id: string
  blockId: string
  grid: GridConfig
  /** Konfigurasi spesifik per-instance untuk block ini (misal: target section ID untuk trigger off-canvas). */
  settings?: Record<string, any>
}

/** Global Layout Settings -- dipakai Container (wrapper/full-width/custom) di seluruh
 * Zone/Section, BUKAN nilai per-instance. Sama filosofi dengan Color/Icon/Font: JSON-first,
 * override-able runtime via setLayoutSettings(). */
export interface LayoutSettings {
  /** Lebar maksimum situs, px. */
  maxSiteWidth: number
  /** Jarak vertikal antara area konten utama dan header/footer, px. */
  contentAreaSpacing: number
  /** Jarak horizontal antara area konten dan tepi layar, vw. */
  contentEdgeSpacing: number
  /** Lebar maksimum struktur narrow-width (mis. post/page narrow), px. */
  narrowContainerMaxWidth: number
  /** Offset elemen dengan alignment 'wide', px. */
  wideAlignmentOffset: number
}

/** Setting Container per-breakpoint -- `type` selalu ada, `customWidthPx` HANYA relevan
 * saat type === 'custom' (lebar konten manual per-instance, px -- BUKAN dari maxSiteWidth
 * global). */
export interface ContainerSetting {
  type: ContainerType
  customWidthPx?: number
}
export type ContainerConfig = Responsive<ContainerSetting>

/** Section -- grup Block dalam 1 Zone, punya Container sendiri (independen dari Zone-nya).
 * Zone bisa punya banyak Section SEKALIGUS item lepas (tanpa Section) -- keduanya sah. */
export interface LayoutSection {
  id: string
  /** Nama section (opsional) -- di-slugify jadi HTML id saat render (lihat sectionHtmlId()
   * di engine.ts). Kalau kosong, fallback ke `id` random sebagai HTML id. */
  name?: string
  /** Warna latar section (hex/CSS color) -- opsional, dirender di div yang lebar-nya
   * mengikuti Container type (lihat ContainerBox di DynamicLayout.tsx). Ini yang
   * membuat perbedaan wrapper/full-width-wrapper/full-width/custom kelihatan SECARA
   * VISUAL (background bleed vs capped), bukan cuma beda angka di computed style. */
  backgroundColor?: string
  container: ContainerConfig
  items: LayoutItem[]
  /** Sisi drawer muncul -- HANYA dipakai kalau Section ini ada di dalam Zone
   * `offcanvas` (lihat LayoutSchema.offcanvas). Tiap Section off-canvas bebas pilih
   * sisi sendiri (2026-08-03) -- BUKAN 1 posisi global utk seluruh panel, karena bisa
   * ada beberapa drawer berbeda (mis. menu mobile di left, notification panel di
   * right) sekaligus. Diabaikan/tidak relevan di Zone top/main/bottom. */
  offcanvasPosition?: OffCanvasPosition
  /** DUA flag SEDERHANA independen (BUKAN Responsive/cascade, 2026-08-03 --
   * revisi dari desain awal `responsiveZone?: Responsive<ZoneKey>` yang
   * mobile-first cascade). Versi cascade itu PUNYA BUG PERILAKU: nge-set
   * override di breakpoint 'base' (Mobile) otomatis ikut "mewarisi" ke
   * breakpoint lebih besar (lg/xl, Desktop) yang belum di-override -- user
   * report: "waktu aku pindah di mode mobile, mode desktop jg ikut pindah ke
   * off canvas" -- exactly cascade mobile-first bekerja seperti span/order/
   * visible, TAPI utk kasus "Section pindah Zone" itu justru membingungkan
   * (bukan span/order yang emang wajar diwariskan, ini soal SATU Section ada
   * di parent DOM mana). Fix: 2 flag ON/OFF independen, TIDAK ADA cascade sama
   * sekali -- `offcanvasOnMobile` utk breakpoint base, `offcanvasOnTablet`
   * KHUSUS md (ditambahkan 2026-08-03 -- user butuh Tablet juga bisa Off
   * Canvas, bukan cuma Mobile: "ini off canvas bisa di tablet dan mobile
   * kayaknya, terutama tablet MD itu"). Bisa dicentang salah satu, keduanya,
   * atau tidak sama sekali -- SALING INDEPENDEN, tidak saling pengaruh. Desktop
   * (sm/lg/xl) TETAP TIDAK PERNAH terpengaruh apapun. Lihat resolveSectionZone()
   * di engine.ts dan useActiveBreakpoint.ts utk resolusi runtime (matchMedia,
   * BUKAN CSS murni -- Off Canvas adalah subtree DOM berbeda dari Top/Main/
   * Bottom, CSS show/hide tidak bisa reparent elemen ke container lain). */
  offcanvasOnMobile?: boolean
  offcanvasOnTablet?: boolean
  /** Kontrol tampil/sembunyi SELURUH Section per breakpoint -- SAMA pola cascade
   * mobile-first dgn GridConfig.visible (BEDA kasus dari offcanvasOnMobile di
   * atas: ini soal "tampil/sembunyi di tempat yang SAMA", bukan pindah parent
   * DOM/Zone, jadi cascade mobile-first di sini WAJAR & diinginkan -- true/
   * undefined = tampil, false = sembunyi mulai breakpoint ini sampai
   * di-override lagi di breakpoint lebih besar). Section yang hidden TETAP
   * kelihatan di Editor Zone builder (dgn efek blur/dim sbg penanda), TIDAK
   * PERNAH hard-hide di editor -- production (DynamicLayout) yang benar2 skip
   * render-nya via CSS (sama pendekatan gridClassNames() utk GridConfig.visible). */
  visible?: Responsive<boolean>
}

/** Nama Zone (top/main/bottom/offcanvas) sebagai type -- dipakai LayoutSection.
 * responsiveZone DAN signature resolveSectionZone()/ZoneRenderer. */
export type ZoneKey = 'top' | 'main' | 'bottom' | 'offcanvas'

/** Zone (top/main/bottom/offcanvas) -- MURNI struktural, tidak punya Container/
 * backgroundColor/items sendiri (2026-08-03, dihapus dari desain awal yang sempat
 * punya "item lepas"). SETIAP Block WAJIB berada di dalam 1 Section -- Zone cuma
 * wadah berisi Section-Section. */
export interface LayoutZone {
  sections: LayoutSection[]
}

export interface LayoutSchema {
  preset: string
  top?: LayoutZone
  main?: LayoutZone
  bottom?: LayoutZone
  /** Off Canvas -- BUKAN Zone yang render inline mengikuti alur halaman seperti
   * Top/Main/Bottom, tapi panel drawer tersembunyi (mis. menu navigasi mobile),
   * mirip filosofi Modal/Notification -- muncul "mengambang" di atas konten, di-toggle
   * buka/tutup, bukan bagian layout utama. Strukturnya IDENTIK dengan Zone lain
   * (banyak Section, tiap Section Container sendiri) supaya builder-nya (drag/resize/
   * grid) bisa 100% reuse -- bedanya cuma tiap Section di sini punya
   * `offcanvasPosition` sendiri (left/right/top/bottom sisi drawer), dan
   * DynamicLayout.tsx merender tiap Section sebagai drawer terpisah, bukan 1 blok
   * inline di alur <main>. */
  offcanvas?: LayoutZone
}

export interface EngineLayoutState {
  blocks: Record<string, BlockDefinition>
  layout: LayoutSchema
}
