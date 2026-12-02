import * as React from 'react'
import { cn } from '../../lib/utils'

/**
 * Struktur baku 3-blok halaman Panel Admin (list & detail) -- lihat
 * PORTAL_UI_UX.md § 5.6. Sebelum ada komponen ini, tiap halaman
 * re-implementasi manual (gap-4 vs gap-6, justify-between vs rata kiri
 * ketara beda antar halaman -- lihat OrdersPage/OrderDetailPage sebelum
 * 2026-08-05). Import ketiganya SELALU sebagai satu grup di dalam
 * <MainPage> supaya urutan block terjaga & spacing seragam otomatis.
 */

export type MainPageWidth = 'full' | 'wide' | 'narrow'

/** max-w utility per mode -- SATU tempat, ubah di sini otomatis berlaku ke
 * semua halaman consumer (tidak ada lagi max-w-3xl/max-w-6xl hardcode per halaman). */
const WIDTH_CLASS: Record<MainPageWidth, string> = {
  full: '',
  wide: 'max-w-6xl mx-auto w-full',
  narrow: 'max-w-3xl mx-auto w-full',
}

const MainPageWidthContext = React.createContext<MainPageWidth>('full')

export interface MainPageProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Mode lebar halaman -- diturunkan otomatis ke MainHead/MainBar/MainContent
   * lewat context, TIDAK PERNAH di-set manual per child (mencegah mismatch
   * "MainBar full tapi MainContent narrow" yang bikin rancu, per permintaan
   * eksplisit 2026-08-05: "MainBar itu ngikut lebar dari MainContent biar
   * ga rancu"). Default 'full' (list & form banyak kolom, mis. ProductFormPage).
   * - 'full'    -- w-full, tanpa constraint (list, form banyak kolom/grid lebar)
   * - 'wide'    -- max-w-6xl mx-auto (form grid 3+ kolom tapi tetap perlu dibatasi
   *                supaya tidak full-bleed di layar sangat lebar, mis. ClientFormPage)
   * - 'narrow'  -- max-w-3xl mx-auto (form sedikit field, mis. ProductCategoryFormPage)
   */
  width?: MainPageWidth
}

export const MainPage = React.forwardRef<HTMLDivElement, MainPageProps>(
  ({ className, width = 'full', children, ...props }, ref) => (
    <MainPageWidthContext.Provider value={width}>
      <div ref={ref} className={cn('flex flex-col gap-4 px-6 md:px-8 py-6', className)} {...props}>
        {children}
      </div>
    </MainPageWidthContext.Provider>
  ),
)
MainPage.displayName = 'MainPage'

export interface MainHeadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Judul halaman -- text-[22px] font-bold baku, JANGAN di-override ukurannya. */
  title: React.ReactNode
  /** Subtitle -- total/count data (list) atau info ringkas (detail). Selalu ada, pakai 'Memuat...' saat isLoading. */
  subtitle?: React.ReactNode
  /** Tombol back (ghost, arrowLeft) -- taruh di kiri judul. Dari parent supaya onClick (navigate(-1) vs navigate('/x')) bebas ditentukan. */
  backButton?: React.ReactNode
  /** Elemen kanan -- StatusBadge (info) atau quick-stat. BUKAN tombol aksi (itu tugas MainBar). */
  right?: React.ReactNode
  /** Garis pemisah bawah (border-border) -- default MENGIKUTI width mode di MainPage:
   * true untuk 'wide'/'narrow' (form/konten dibatasi), false untuk 'full' (list, form banyak kolom).
   * Set eksplisit true/false untuk override default per-mode ini. */
  bordered?: boolean
}

export const MainHead = React.forwardRef<HTMLDivElement, MainHeadProps>(
  ({ className, title, subtitle, backButton, right, bordered, ...props }, ref) => {
    const width = React.useContext(MainPageWidthContext)
    // Default border ikut mode constrained ('wide'/'narrow' -- form/konten
    // dibatasi butuh pemisah visual jelas judul vs isi) -- 'full' (list/form
    // banyak kolom) default TETAP false. Prop bordered eksplisit (true/false)
    // selalu menang atas default per-mode ini.
    const showBorder = bordered ?? width !== 'full'
    // Border SENGAJA di div LUAR (full-width, tidak ikut WIDTH_CLASS) --
    // garis pemisah menyambung ujung-ke-ujung MainPage, sementara ISI (judul,
    // backButton, right) tetap constrained ke width mode yang sama seperti
    // MainBar/MainContent. Ditemukan gap nyata 2026-08-05: versi awal taruh
    // border di div yang sama dengan WIDTH_CLASS, bikin garisnya ikut
    // menyempit padahal maksudnya cuma KONTEN yang sempit, bukan garisnya.
    return (
      <div ref={ref} className={cn(showBorder && 'border-b border-border pb-2', className)} {...props}>
        <div className={cn('flex flex-wrap items-center justify-between gap-3', WIDTH_CLASS[width])}>
          <div className="flex items-center gap-3">
            {backButton}
            <div>
              <h1 className="text-[22px] font-bold text-foreground">{title}</h1>
              {subtitle !== undefined && <p className="text-[13.5px] text-text-color">{subtitle}</p>}
            </div>
          </div>
          {right}
        </div>
      </div>
    )
  },
)
MainHead.displayName = 'MainHead'

export interface MainBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Kontrol kanan (filter/sort/view-toggle) -- kalau diisi, layout otomatis 2 kolom split. Kalau kosong, children rata kiri 1 kolom. */
  right?: React.ReactNode
}

/**
 * Action Bar -- SELALU baris terpisah, walau isinya cuma 1 kontrol (jangan
 * digabung ke MainHead/MainContent). `ghost` DILARANG untuk tombol aksi di
 * sini (lihat PORTAL_UI_UX.md § 5.6 "Style tombol di Action Bar").
 */
export const MainBar = React.forwardRef<HTMLDivElement, MainBarProps>(
  ({ className, right, children, ...props }, ref) => {
    const width = React.useContext(MainPageWidthContext)
    return (
      <div ref={ref} className={cn('flex flex-wrap items-center justify-between gap-4', WIDTH_CLASS[width], className)} {...props}>
        <div className="flex items-center gap-2">{children}</div>
        {right && <div className="flex items-center gap-2">{right}</div>}
      </div>
    )
  },
)
MainBar.displayName = 'MainBar'

export const MainContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const width = React.useContext(MainPageWidthContext)
    return <div ref={ref} className={cn('flex flex-col gap-4 overflow-y-auto', WIDTH_CLASS[width], className)} {...props} />
  },
)
MainContent.displayName = 'MainContent'
