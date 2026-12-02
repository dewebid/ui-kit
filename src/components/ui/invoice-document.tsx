import type * as React from 'react'
import { cn } from '../../lib/utils'
import { Card, CardContent } from './card'
import { StatusBadge } from './badge'
import { Button } from './button'
import { Icon } from '../../lib/icon'
import type { SkeletonAnimation } from './skeletons'

export interface InvoiceDocumentItem {
  id: string
  description: string
  qty: number
  unitPriceLabel: string
  totalLabel: string
  periodLabel?: string | null
}

export interface InvoiceDocumentBillTo {
  name: string
  company?: string | null
  email?: string | null
  addressLines?: string[]
}

export interface InvoiceDocumentProps {
  invoiceNumber: string
  status: string
  billTo: InvoiceDocumentBillTo | null
  createdAtLabel: string
  dueDateLabel?: string | null
  paidAtLabel?: string | null
  items: InvoiceDocumentItem[]
  subtotalLabel: string
  discountLabel?: string | null
  taxLabel?: string | null
  totalLabel: string
  notes?: string | null
  /** Klik tombol Print/Download -- default `window.print()`, override kalau
   * consumer punya alur PDF sendiri (mis. request-generate-download async). */
  onPrint?: () => void
  /** Slot tombol tambahan di baris action (sejajar Print/Download) -- untuk
   * aksi spesifik-app yang TIDAK generik lintas billing (mis. "Batalkan
   * Invoice" di Panel Admin). Component ini sendiri TIDAK tahu aksi apa
   * yang mungkin ada, consumer yang suplai. */
  extraActions?: React.ReactNode
  className?: string
}

/**
 * Kartu invoice siap-print -- generik untuk billing apapun (Panel Admin,
 * Portal Client, dst), TIDAK melakukan fetch data sendiri. Consumer suplai
 * semua nilai sudah ter-format (label, bukan angka mentah) supaya component
 * ini tidak perlu tahu currency/locale-nya apa.
 *
 * Sembunyikan chrome layout (sidebar/header) saat print lewat CSS
 * `@media print` di app masing-masing -- component ini cuma urus kartu
 * invoice-nya sendiri (class `print:shadow-none print:border-none` sudah
 * built-in di sini).
 */
export function InvoiceDocument({
  invoiceNumber,
  status,
  billTo,
  createdAtLabel,
  dueDateLabel,
  paidAtLabel,
  items,
  subtotalLabel,
  discountLabel,
  taxLabel,
  totalLabel,
  notes,
  onPrint,
  extraActions,
  className = '',
}: InvoiceDocumentProps) {
  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      <div className="flex items-center justify-between gap-2 print:hidden">
        <div className="flex items-center gap-2">{extraActions}</div>
        <Button variant="secondary" onClick={onPrint ?? (() => window.print())}>
          <Icon name="printer" size={16} />
          Cetak / Unduh
        </Button>
      </div>

      <Card className="mx-auto w-full max-w-3xl print:shadow-none print:border-none">
        <CardContent className="flex flex-col gap-8 p-8">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[20px] font-bold text-foreground">Invoice</h2>
              <p className="text-[13px] text-text-color">{invoiceNumber}</p>
            </div>
            <StatusBadge status={status} />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-text-color mb-1.5">Ditagihkan Kepada</p>
              {billTo ? (
                <div className="text-[13px] text-foreground flex flex-col gap-0.5">
                  <span className="font-medium">{billTo.company || billTo.name}</span>
                  {billTo.company && <span className="text-text-color">{billTo.name}</span>}
                  {billTo.email && <span className="text-text-color">{billTo.email}</span>}
                  {billTo.addressLines?.map((line, i) => (
                    <span key={i} className="text-text-color">{line}</span>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-text-color">—</p>
              )}
            </div>
            <div className="flex flex-col gap-2 items-end text-right">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-text-color">Dibuat</p>
                <p className="text-[13px] text-foreground">{createdAtLabel}</p>
              </div>
              {dueDateLabel && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-text-color">Jatuh Tempo</p>
                  <p className="text-[13px] text-foreground">{dueDateLabel}</p>
                </div>
              )}
              {paidAtLabel && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-text-color">Dibayar</p>
                  <p className="text-[13px] text-foreground">{paidAtLabel}</p>
                </div>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-md border border-border">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border text-left text-[11px] font-semibold uppercase tracking-wide text-text-color">
                  <th className="px-4 py-2.5">Deskripsi</th>
                  <th className="px-4 py-2.5 text-right">Qty</th>
                  <th className="px-4 py-2.5 text-right">Harga Satuan</th>
                  <th className="px-4 py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-5 text-center text-text-color">Tidak ada item.</td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-2.5">
                        <div className="text-foreground">{item.description}</div>
                        {item.periodLabel && (
                          <div className="text-[11.5px] text-text-color">{item.periodLabel}</div>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right">{item.qty}</td>
                      <td className="px-4 py-2.5 text-right">{item.unitPriceLabel}</td>
                      <td className="px-4 py-2.5 text-right font-medium">{item.totalLabel}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-xs flex flex-col gap-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-text-color">Subtotal</span>
                <span className="text-foreground">{subtotalLabel}</span>
              </div>
              {discountLabel && (
                <div className="flex justify-between">
                  <span className="text-text-color">Diskon</span>
                  <span className="text-foreground">-{discountLabel}</span>
                </div>
              )}
              {taxLabel && (
                <div className="flex justify-between">
                  <span className="text-text-color">Pajak</span>
                  <span className="text-foreground">{taxLabel}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2 font-bold text-[15px]">
                <span className="text-foreground">Total</span>
                <span className="text-foreground">{totalLabel}</span>
              </div>
            </div>
          </div>

          {notes && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-text-color mb-1.5">Catatan</p>
              <p className="text-[13px] text-foreground whitespace-pre-wrap">{notes}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

const STAGGER_DELAYS = [0, 0.18, 0.09, 0.27, 0.13]
function staggerDelay(index: number) {
  return { animationDelay: `${STAGGER_DELAYS[index % STAGGER_DELAYS.length]}s` }
}
function skeletonClass(animation: SkeletonAnimation) {
  return animation === 'shimmer' ? 'skeleton-block skeleton-shimmer' : 'skeleton-block skeleton-pulse'
}

export interface InvoiceDocumentSkeletonProps {
  itemRows?: number
  animation?: SkeletonAnimation
  className?: string
}

/**
 * Skeleton co-located dengan `InvoiceDocument` -- pasang PERSIS di posisi
 * `<InvoiceDocument>` asli akan berada saat `isLoading`, bentuknya meniru
 * layout asli (header+badge, 2 kolom bill-to/tanggal, tabel item N baris,
 * ringkasan total) supaya swap ke data asli tidak loncat layout.
 */
export function InvoiceDocumentSkeleton({ itemRows = 3, animation = 'pulse', className = '' }: InvoiceDocumentSkeletonProps) {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="flex justify-end">
        <div className={cn(skeletonClass(animation), 'h-9 w-40 rounded-md')} />
      </div>

      <Card className="mx-auto w-full max-w-3xl">
        <CardContent className="flex flex-col gap-8 p-8">
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-2">
              <div className={cn(skeletonClass(animation), 'h-6 w-24 rounded')} />
              <div className={cn(skeletonClass(animation), 'h-3.5 w-32 rounded')} style={staggerDelay(1)} />
            </div>
            <div className={cn(skeletonClass(animation), 'h-6 w-16 rounded-full')} style={staggerDelay(2)} />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <div className={cn(skeletonClass(animation), 'h-3 w-32 rounded')} />
              <div className={cn(skeletonClass(animation), 'h-3.5 w-40 rounded')} style={staggerDelay(1)} />
              <div className={cn(skeletonClass(animation), 'h-3.5 w-48 rounded')} style={staggerDelay(2)} />
              <div className={cn(skeletonClass(animation), 'h-3.5 w-36 rounded')} style={staggerDelay(3)} />
            </div>
            <div className="flex flex-col gap-2 items-end">
              <div className={cn(skeletonClass(animation), 'h-3 w-20 rounded')} />
              <div className={cn(skeletonClass(animation), 'h-3.5 w-28 rounded')} style={staggerDelay(1)} />
            </div>
          </div>

          <div className="overflow-hidden rounded-md border border-border">
            <div className="border-b border-border px-4 py-2.5">
              <div className={cn(skeletonClass(animation), 'h-3 w-full max-w-md rounded')} />
            </div>
            {Array.from({ length: itemRows }).map((_, i) => (
              <div key={i} className="flex items-center justify-between border-b border-border px-4 py-3 last:border-0">
                <div className={cn(skeletonClass(animation), 'h-3.5 w-48 rounded')} style={staggerDelay(i)} />
                <div className={cn(skeletonClass(animation), 'h-3.5 w-20 rounded')} style={staggerDelay(i + 2)} />
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-xs flex flex-col gap-2">
              <div className={cn(skeletonClass(animation), 'h-3.5 w-full rounded')} />
              <div className={cn(skeletonClass(animation), 'h-4 w-full rounded')} style={staggerDelay(1)} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
