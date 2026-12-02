import * as React from 'react'
import { cn } from '../../lib/utils'
import { getColSpanClass, sectionVisibilityClass } from '../../lib/layout/engine'
import type { Breakpoint, Responsive } from '../../lib/layout/types'

/**
 * Grid/GridItem -- primitif layout grid-12-kolom murni React (children
 * langsung, TANPA Block registry/JSON schema) -- untuk halaman statis yang
 * ditulis developer langsung (landing page, dashboard section), BUKAN
 * konten dinamis dari Layout Builder/CMS. Diaktifkan resmi di barrel
 * (`src/index.ts`) 2026-08-13 -- lihat PLAN_UI_KIT_GRID_LAYOUT_PRIMITIVE.md.
 *
 * REUSE matematika grid yang SAMA dengan `DynamicLayout`/`ItemGrid`
 * (`getColSpanClass`, `Responsive<T>` dari `lib/layout/engine.ts`) --
 * proporsi 12-kolom (mis. `span={4}` = sepertiga lebar, `span={{ base: 12,
 * md: 4 }}` = full width di mobile, sepertiga di desktop ke atas) identik
 * dengan sistem yang dipakai Layout Builder/`gridClassNames()`, cuma
 * pintu masuknya beda: di sini `span` diisi langsung sebagai prop React,
 * bukan lewat `LayoutItem.grid` di JSON schema. TIDAK ADA 2 sistem grid
 * yang divergen -- keduanya panggil `getColSpanClass` yang sama persis.
 *
 * KAPAN pakai yang mana:
 * - `Grid`/`GridItem` (di sini) -- section statis yang ditulis di kode
 *   (landing page marketing, dashboard section tetap) -- lihat `FeatureGrid`
 *   (`components/website/feature-grid.tsx`) untuk contoh pemakaian.
 * - `DynamicLayout`/`ItemGrid` (`components/layout/DynamicLayout.tsx`) --
 *   konten YANG BENAR dinamis dari JSON (Layout Builder, WebRenderer,
 *   halaman yang disusun admin lewat drag-drop) -- butuh Block registry
 *   (`setBlockComponents`) karena isinya ditentukan runtime, bukan JSX
 *   statis.
 *
 *   <Grid gap={5}>
 *     <GridItem span={4}><Card>...</Card></GridItem>
 *     <GridItem span={4}><Card>...</Card></GridItem>
 *     <GridItem span={4}><Card>...</Card></GridItem>
 *   </Grid>
 *
 *   <Grid gap={4}>
 *     <GridItem span={{ base: 12, md: 3 }}>Sidebar</GridItem>
 *     <GridItem span={{ base: 12, md: 9 }}>Main content</GridItem>
 *   </Grid>
 *
 *   <Grid gap={4}>
 *     <GridItem span={12} visible={{ base: true, md: false }}>Mobile-only banner</GridItem>
 *     <GridItem span={{ base: 12, md: 3 }} visible={{ base: false, md: true }}>Sidebar (desktop-only)</GridItem>
 *     <GridItem span={{ base: 12, md: 9 }}>Main content (selalu tampil)</GridItem>
 *   </Grid>
 */

const GAP_CLASS: Record<number, string> = {
  0: 'gap-0', 1: 'gap-1', 2: 'gap-2', 3: 'gap-3', 4: 'gap-4',
  5: 'gap-5', 6: 'gap-6', 8: 'gap-8', 10: 'gap-10', 12: 'gap-12',
}

export interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Jarak antar GridItem -- skala Tailwind spacing (0-12, bukan px
   * bebas). Default 4. Nilai di luar daftar `GAP_CLASS` fallback ke
   * `gap-4` -- gagal aman ke default yang wajar, bukan class kosong. */
  gap?: number
}

export const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  ({ className, gap = 4, ...props }, ref) => (
    <div ref={ref} className={cn('grid grid-cols-12', GAP_CLASS[gap] ?? GAP_CLASS[4], className)} {...props} />
  ),
)
Grid.displayName = 'Grid'

export interface GridItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Lebar kolom (1-12) dari total grid-12. Angka polos = sama di semua
   * breakpoint (`span={4}` setara `span={{ base: 4 }}`). Object = beda
   * per breakpoint, mobile-first cascade (SAMA `Responsive<T>` yang
   * dipakai `LayoutItem.grid.span` -- breakpoint yang tidak diisi
   * mewarisi nilai breakpoint terdekat di bawahnya). */
  span: number | Responsive<number>
  /** Sembunyikan/tampilkan item ini per breakpoint -- CSS asli (media query,
   * BUKAN conditional render JS, jadi tetap SSR-safe seperti `span`), reuse
   * `sectionVisibilityClass()` yang sama dipakai `LayoutBuilder`/
   * `DynamicLayout` untuk visibility per-Section (2026-08-13, request:
   * "kita bisa tentukan nanti tampilan mobile pake berapa, ga cmn andelin
   * CSS aja"). Object mobile-first cascade sama seperti `span` -- breakpoint
   * yang tidak diisi mewarisi nilai breakpoint terdekat di bawahnya
   * (mis. `{ base: true, md: false }` = tampil di mobile, hilang dari md
   * ke atas). Angka polos TIDAK didukung (beda dari `span`) -- visibility
   * cuma masuk akal kalau BEDA antar breakpoint, kalau sama di semua
   * breakpoint lebih jelas cukup render/tidak-render item-nya langsung. */
  visible?: Responsive<boolean>
}

function normalizeSpan(span: number | Responsive<number>): Responsive<number> {
  return typeof span === 'number' ? { base: span } : span
}

export const GridItem = React.forwardRef<HTMLDivElement, GridItemProps>(
  ({ className, span, visible, ...props }, ref) => {
    // TIDAK butuh JS breakpoint detection (beda dari DynamicLayout yang
    // punya mode forceBreakpoint untuk simulasi builder) -- getColSpanClass
    // per-breakpoint sudah menghasilkan className MULTI-BREAKPOINT sekaligus
    // (mis. "col-span-12 md:col-span-4"), resolusi visualnya murni CSS media
    // query di browser, bukan conditional render. Ini juga yang membuat
    // GridItem aman untuk SSR -- tidak ada mismatch hydration dari state
    // breakpoint yang beda antara server (tidak tahu ukuran viewport client)
    // dan client.
    const resolved = normalizeSpan(span)
    const spanClasses = (Object.keys(resolved) as Breakpoint[])
      .map((bp) => getColSpanClass(resolved[bp] as number, bp))
      .filter(Boolean)
      .join(' ')

    // sectionVisibilityClass() sendiri sudah handle mobile-first cascade
    // (breakpoint kosong mewarisi nilai terdekat di bawahnya) dan hasilkan
    // "hidden"/"md:hidden"/"md:block" dst -- sama persis pola span di atas,
    // tidak perlu logic baru di sini.
    const visibleClasses = visible ? sectionVisibilityClass(visible) : ''

    return <div ref={ref} className={cn(spanClasses, visibleClasses, className)} {...props} />
  },
)
GridItem.displayName = 'GridItem'
