/**
 * Skeleton generik untuk pola layout umum (tabel, stat card, card, form) --
 * dipakai bareng useQuery(isLoading) di app konsumen supaya transisi
 * halaman langsung tampil skeleton yang MIRIP bentuk konten asli, bukan
 * blok pulse polos. Prinsip: konsumen render Skeleton PERSIS di posisi
 * konten asli akan berada (row/column count sama), supaya swap ke data
 * asli terasa mulus, bukan loncat layout.
 *
 * Base warna pakai class `.skeleton-block` (--color-skeleton, component
 * color resmi di ui-kit.css) -- BUKAN `animate-pulse bg-[var(--color-muted)]` bawaan
 * Tailwind, karena --color-muted terlalu terang hingga animasinya nyaris
 * tidak kelihatan di atas Card putih (dilaporkan 2026-07-29).
 *
 * 2 mode `animation` (2026-07-29): 'pulse' (default, opacity naik-turun
 * perlahan, tiap elemen distagger delay-nya lewat STAGGER_DELAYS supaya
 * tidak "napas" bebarengan/seragam) dan 'shimmer' (sweep cahaya, varian
 * lama -- dilaporkan "kayak metal/kilat", sekarang opsional).
 */
import { cn } from '../../lib/utils'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './table'
import { Card, CardHeader, CardContent } from './card'

export type SkeletonAnimation = 'pulse' | 'shimmer'

/** Delay stagger (detik) -- dipakai berputar (modulo) supaya tiap blok skeleton
 * di layar yang sama tidak pulse bebarengan persis, tanpa perlu Math.random()
 * (yang riskan mismatch antar render). Pola 5 nilai non-seragam cukup untuk
 * kesan "acak natural" walau sebenarnya deterministic. */
const STAGGER_DELAYS = [0, 0.18, 0.09, 0.27, 0.13]

function staggerDelay(index: number) {
  return { animationDelay: `${STAGGER_DELAYS[index % STAGGER_DELAYS.length]}s` }
}

function skeletonClass(animation: SkeletonAnimation) {
  return animation === 'shimmer' ? 'skeleton-block skeleton-shimmer' : 'skeleton-block skeleton-pulse'
}

/** Satu baris tabel skeleton -- jumlah kolom & lebar per kolom bisa diatur. */
export function TableRowSkeleton({
  columns = 4,
  rowIndex = 0,
  animation = 'pulse',
}: {
  columns?: number
  rowIndex?: number
  animation?: SkeletonAnimation
}) {
  return (
    <TableRow>
      {Array.from({ length: columns }).map((_, i) => (
        <TableCell key={i}>
          <div
            className={cn(skeletonClass(animation), 'h-3.5 rounded', i === 0 ? 'w-32' : 'w-20')}
            style={staggerDelay(rowIndex + i)}
          />
        </TableCell>
      ))}
    </TableRow>
  )
}

export interface TableSkeletonProps {
  /** Label kolom header -- kalau diisi, header ikut dirender (bukan cuma body). */
  columns?: string[] | number
  /** Jumlah kolom kalau `columns` tidak diisi (header disembunyikan). */
  columnCount?: number
  rows?: number
  animation?: SkeletonAnimation
  className?: string
}

/** Skeleton tabel penuh (header opsional + N baris) -- pasang di posisi <Table> asli akan berada. */
export function TableSkeleton({ columns, columnCount, rows = 5, animation = 'pulse', className }: TableSkeletonProps) {
  const isColArray = Array.isArray(columns)
  const count = typeof columns === 'number' ? columns : (isColArray ? columns.length : (columnCount ?? 4))
  return (
    <Table className={className}>
      {isColArray && (
        <TableHeader>
          <TableRow>
            {columns.map((label) => (
              <TableHead key={label}>{label}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
      )}
      <TableBody>
        {Array.from({ length: rows }).map((_, i) => (
          <TableRowSkeleton key={i} columns={count} rowIndex={i} animation={animation} />
        ))}
      </TableBody>
    </Table>
  )
}

/** Satu stat card (angka besar + label) -- untuk dashboard/detail page yang punya baris statistik. */
export function StatCardSkeleton({
  index = 0,
  animation = 'pulse',
  className,
}: {
  index?: number
  animation?: SkeletonAnimation
  className?: string
}) {
  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className={cn(skeletonClass(animation), 'h-3.5 w-24 rounded')} style={staggerDelay(index)} />
      </CardHeader>
      <CardContent>
        <div className={cn(skeletonClass(animation), 'h-6 w-16 rounded')} style={staggerDelay(index + 2)} />
      </CardContent>
    </Card>
  )
}

/** Grid N stat card sekaligus -- default 3 kolom, sesuaikan className grid kalau perlu beda. */
export function StatCardGroupSkeleton({
  count = 3,
  animation = 'pulse',
  className,
}: {
  count?: number
  animation?: SkeletonAnimation
  className?: string
}) {
  return (
    <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-3', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <StatCardSkeleton key={i} index={i} animation={animation} />
      ))}
    </div>
  )
}

/** Card generik isi bebas -- untuk widget/panel yang belum punya skeleton spesifik. */
export function CardSkeleton({
  animation = 'pulse',
  className = 'h-40',
}: {
  animation?: SkeletonAnimation
  className?: string
}) {
  return <div className={cn(skeletonClass(animation), 'rounded-xl', className)} />
}

/** Form N field (label + input) -- untuk halaman form yang datanya di-prefill dari API. */
export function FormSkeleton({
  fields = 4,
  animation = 'pulse',
  className,
}: {
  fields?: number
  animation?: SkeletonAnimation
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="flex flex-col gap-1.5">
          <div className={cn(skeletonClass(animation), 'h-3 w-24 rounded')} style={staggerDelay(i)} />
          <div className={cn(skeletonClass(animation), 'h-9 w-full rounded-md')} style={staggerDelay(i + 1)} />
        </div>
      ))}
    </div>
  )
}

/** Header halaman (judul + subtitle) -- pasangan umum di atas tiap page. */
export function PageHeaderSkeleton({ animation = 'pulse', className }: { animation?: SkeletonAnimation; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className={cn(skeletonClass(animation), 'h-6 w-40 rounded')} style={staggerDelay(0)} />
      <div className={cn(skeletonClass(animation), 'h-3.5 w-56 rounded')} style={staggerDelay(1)} />
    </div>
  )
}
