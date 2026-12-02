import { StatusBadge } from './badge'

/**
 * Pecahan `InvoiceDocument` (invoice-document.tsx) jadi Block-Block Layout
 * Engine terpisah -- supaya admin bisa susun ulang tata letak invoice lewat
 * `LayoutBuilder` (drag-drop) alih-alih 1 kartu monolitik hardcode. Lihat
 * PLAN_INVOICE_EMAIL_TEMPLATE_BUILDER.md § Fase 2.
 *
 * Semua props di SETIAP Block di sini WAJIB optional dengan default aman --
 * prinsip Block Registry (component harus bisa di-instantiate `<Component />`
 * tanpa argumen sama sekali untuk live preview Block Manager), lihat
 * `setBlockComponents()` di lib/layout/engine.ts.
 *
 * Field `fields` (WidgetFieldSchema) BELUM didaftarkan di sini -- itu
 * tanggung jawab consumer app (App.tsx) saat memanggil `setBlockComponents`,
 * sama pola dengan `LoginFormBlock` di deweb-ui/src/App.tsx. File ini cuma
 * expose komponennya + `bindingOptions` siap-pakai per Block (supaya
 * consumer tidak perlu menghafal path invoice yang benar).
 */

export function InvoiceHeaderBlock({
  invoiceNumber = 'INV-000000',
  status = 'draft',
}: {
  invoiceNumber?: string
  status?: string
}) {
  return (
    <div className="flex items-start justify-between w-full">
      <div>
        <h2 className="text-[20px] font-bold text-foreground">Invoice</h2>
        <p className="text-[13px] text-text-color">{invoiceNumber}</p>
      </div>
      <StatusBadge status={status} />
    </div>
  )
}

/** Path data yang tersedia untuk field `type: 'binding'` di InvoiceHeaderBlock. */
export const INVOICE_HEADER_BLOCK_BINDINGS = {
  invoiceNumber: [{ label: 'Nomor Invoice', path: 'invoice.invoice_number' }],
  status: [{ label: 'Status Invoice', path: 'invoice.status' }],
}

export function InvoiceBillToBlock({
  name = 'Nama Client',
  company = null,
  email = null,
  addressLines = [],
}: {
  name?: string
  company?: string | null
  email?: string | null
  addressLines?: string[]
}) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-text-color mb-1.5">Ditagihkan Kepada</p>
      <div className="text-[13px] text-foreground flex flex-col gap-0.5">
        <span className="font-medium">{company || name}</span>
        {company && <span className="text-text-color">{name}</span>}
        {email && <span className="text-text-color">{email}</span>}
        {addressLines.map((line, i) => (
          <span key={i} className="text-text-color">{line}</span>
        ))}
      </div>
    </div>
  )
}

export const INVOICE_BILL_TO_BLOCK_BINDINGS = {
  name: [{ label: 'Nama Client', path: 'invoice.client.full_name' }],
  company: [{ label: 'Perusahaan Client', path: 'invoice.client.company' }],
  email: [{ label: 'Email Client', path: 'invoice.client.email' }],
}

export function InvoiceDatesBlock({
  createdAtLabel = '-',
  dueDateLabel = null,
  paidAtLabel = null,
}: {
  createdAtLabel?: string
  dueDateLabel?: string | null
  paidAtLabel?: string | null
}) {
  return (
    <div className="flex flex-col gap-2 items-end text-right w-full">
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
  )
}

export const INVOICE_DATES_BLOCK_BINDINGS = {
  createdAtLabel: [{ label: 'Tanggal Dibuat', path: 'invoice.created_at_label' }],
  dueDateLabel: [{ label: 'Tanggal Jatuh Tempo', path: 'invoice.due_date_label' }],
  paidAtLabel: [{ label: 'Tanggal Dibayar', path: 'invoice.paid_at_label' }],
}

export interface InvoiceItemsTableBlockItem {
  id: string
  description: string
  qty: number
  unitPriceLabel: string
  totalLabel: string
  periodLabel?: string | null
}

export function InvoiceItemsTableBlock({
  items = [],
}: {
  items?: InvoiceItemsTableBlockItem[]
}) {
  return (
    <div className="overflow-hidden rounded-md border border-border w-full">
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
  )
}

/** `items` adalah array UTUH sebagai SATU binding (bukan di-flatten per-elemen) --
 * lihat catatan di `resolveBindingPath` (@deweb/dev-kit) kenapa array index
 * sengaja tidak didukung path dot-notation. */
export const INVOICE_ITEMS_TABLE_BLOCK_BINDINGS = {
  items: [{ label: 'Daftar Item Invoice', path: 'invoice.items' }],
}

export function InvoiceTotalsBlock({
  subtotalLabel = '0',
  discountLabel = null,
  taxLabel = null,
  totalLabel = '0',
}: {
  subtotalLabel?: string
  discountLabel?: string | null
  taxLabel?: string | null
  totalLabel?: string
}) {
  return (
    <div className="flex justify-end w-full">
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
  )
}

export const INVOICE_TOTALS_BLOCK_BINDINGS = {
  subtotalLabel: [{ label: 'Subtotal', path: 'invoice.subtotal_label' }],
  discountLabel: [{ label: 'Diskon', path: 'invoice.discount_label' }],
  taxLabel: [{ label: 'Pajak', path: 'invoice.tax_label' }],
  totalLabel: [{ label: 'Total', path: 'invoice.total_label' }],
}

export function InvoiceNotesBlock({
  notes = null,
}: {
  notes?: string | null
}) {
  if (!notes) return null
  return (
    <div className="w-full">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-text-color mb-1.5">Catatan</p>
      <p className="text-[13px] text-foreground whitespace-pre-wrap">{notes}</p>
    </div>
  )
}

export const INVOICE_NOTES_BLOCK_BINDINGS = {
  notes: [{ label: 'Catatan Invoice', path: 'invoice.notes' }],
}
