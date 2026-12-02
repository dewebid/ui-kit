import * as React from 'react'
import { cn } from '../../lib/utils'
import { Card, CardHeader, CardTitle, CardDescription } from '../ui/card'
import { Grid, GridItem } from '../ui/grid'
import type { Responsive } from '../../lib/layout/types'

/**
 * FeatureGrid -- pola "judul section + grid N kartu fitur" (icon + title +
 * tagline opsional + description + CTA opsional). Diangkat dari HomePage
 * kit.deweb.id (grid 3 kartu kit: UI/Dev/API) setelah pola yang sama muncul
 * lagi untuk grid Support (icon + title + description + tombol) -- generik
 * untuk landing page marketing mana pun, bukan spesifik kit.deweb.id.
 *
 *   <FeatureGrid
 *     title="Tiga Kit, Satu Ekosistem"
 *     description="Masing-masing berdiri sendiri, dirancang untuk saling nyambung."
 *     items={[
 *       { icon: <LayoutGrid size={20} />, title: 'UI Kit', tagline: '...', description: '...', href: '/docs/ui' },
 *       ...
 *     ]}
 *   />
 *
 * Item KLIK-ABLE (kartu seluruhnya jadi target klik, mis. navigasi ke
 * halaman detail) lewat `href`/`onClick` di level item -- TIDAK tahu
 * react-router, konsumen suplai handler-nya sendiri (sama prinsip
 * dekopling `Hero`). Item dengan CTA eksplisit (tombol terpisah, bukan
 * seluruh kartu diklik) pakai `actions` per-item alih-alih `href`.
 */
export interface FeatureGridItem {
  key?: React.Key
  icon?: React.ReactNode
  title: React.ReactNode
  tagline?: React.ReactNode
  description?: React.ReactNode
  /** Kartu jadi klik-able penuh, navigasi via `href` -- konsumen yang
   * SPA-routing (react-router, dst) mengoper handler navigasi ke sini,
   * bukan `<a>` native, supaya tidak full page reload. Kosongkan kalau
   * kartu ini pakai `actions` (tombol eksplisit) alih-alih klik seluruh
   * kartu. */
  href?: string
  onClick?: () => void
  /** CTA eksplisit (tombol, dst) di bawah description -- alternatif dari
   * `href`/`onClick` untuk kartu yang tombol aksinya terpisah dari klik
   * kartu (mis. grid Support: kartu tidak diklik langsung, ada tombol
   * "Hubungi"/"Ke Docs" sendiri). */
  actions?: React.ReactNode
  /** Teks link kecil yang muncul (fade-in) di pojok kartu saat di-hover --
   * cuma masuk akal untuk kartu klik-able (`href`/`onClick`), diabaikan
   * kalau keduanya kosong. Default tidak ada (opsional, bukan otomatis
   * ditambahkan) -- konsumen putuskan sendiri per kartu. */
  hoverHint?: React.ReactNode
}

export interface FeatureGridProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Judul section, opsional -- kosongkan kalau grid ini bagian dari
   * section yang judulnya sudah dirender terpisah oleh konsumen. */
  title?: React.ReactNode
  description?: React.ReactNode
  items: FeatureGridItem[]
  /** Jumlah kolom di breakpoint `sm` ke atas -- default 3 (kasus paling
   * umum: 3 kit, 3 fitur). Grid selalu 1 kolom di mobile. */
  columns?: 2 | 3 | 4
}

/** Span per-item (dari total 12) untuk tiap opsi `columns` -- SENGAJA
 * dihitung supaya breakpoint & hasil visualnya IDENTIK dengan
 * `COLUMN_CLASS` versi lama (grid-cols-N hardcode), cuma jalur render-nya
 * sekarang lewat `Grid`/`GridItem` (dogfooding primitif sendiri, konsisten
 * matematika grid dengan `DynamicLayout`/`LayoutBuilder` -- lihat
 * PLAN_UI_KIT_GRID_LAYOUT_PRIMITIVE.md). Mobile selalu span 12 (1 kolom).
 *
 *   columns=2 -- dulu "sm:grid-cols-2"                -> span 12/6 (base/sm)
 *   columns=3 -- dulu "sm:grid-cols-3"                -> span 12/4 (base/sm)
 *   columns=4 -- dulu "sm:grid-cols-2 lg:grid-cols-4" -> span 12/6/3 (base/sm/lg)
 */
const COLUMN_SPAN: Record<NonNullable<FeatureGridProps['columns']>, Responsive<number>> = {
  2: { base: 12, sm: 6 },
  3: { base: 12, sm: 4 },
  4: { base: 12, sm: 6, lg: 3 },
}

export const FeatureGrid = React.forwardRef<HTMLDivElement, FeatureGridProps>(
  ({ className, title, description, items, columns = 3, ...props }, ref) => {
    return (
      <div ref={ref} className={cn('mx-auto w-full max-w-6xl px-6 py-16', className)} {...props}>
        {(title || description) && (
          <div className="mb-10 text-center">
            {title && <h2 className="text-2xl font-bold text-[color:var(--color-foreground)]">{title}</h2>}
            {description && <p className="mt-2 text-[13.5px] text-[color:var(--color-text-color)]">{description}</p>}
          </div>
        )}
        <Grid gap={5}>
          {items.map((item, idx) => {
            const clickable = !!(item.href || item.onClick)
            return (
              <GridItem key={item.key ?? idx} span={COLUMN_SPAN[columns]}>
                <Card
                  className={cn('h-full', clickable && 'group cursor-pointer transition-shadow hover:shadow-md')}
                  onClick={item.onClick}
                >
                  <CardHeader className="flex-col items-start justify-start border-b-0 p-6 space-y-2">
                    {item.icon && (
                      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[color:var(--color-primary)] shrink-0">
                        {item.icon}
                      </div>
                    )}
                    <CardTitle className="text-base font-bold text-left">{item.title}</CardTitle>
                    {item.tagline && (
                      <p className="text-[12px] font-medium text-[color:var(--color-primary)] text-left">{item.tagline}</p>
                    )}
                    {item.description && <CardDescription className="text-xs text-[var(--color-muted-foreground)] leading-relaxed text-left mt-1">{item.description}</CardDescription>}
                    {item.actions && <div className="mt-4">{item.actions}</div>}
                    {item.hoverHint && clickable && (
                      <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-[color:var(--color-primary)] opacity-0 transition-opacity group-hover:opacity-100">
                        {item.hoverHint}
                      </span>
                    )}
                  </CardHeader>
                </Card>
              </GridItem>
            )
          })}
        </Grid>
      </div>
    )
  },
)
FeatureGrid.displayName = 'FeatureGrid'

