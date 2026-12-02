import * as React from 'react'
import { cn } from '../../lib/utils'
import { Accordion } from './accordion'
import { Icon } from '../../lib/icon/engine'
import { Pagination, type PaginationProps } from './pagination'
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem, DropdownSeparator } from './dropdown'
import { CheckboxIndicator, Checkbox } from './form'
import { Button } from './button'
import { Indicator } from './indicator'
import { Input } from './input'


export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  wrapperClassName?: string
  /** Lepas card visual bawaan (bg/border/rounded/shadow) dari wrapper -- dipakai saat
   * consumer sudah bungkus Table dengan card-nya SENDIRI di luar (mis. tabel + pagination
   * bar dalam satu card yang sama). Tanpa ini, 2 lapis card/border numpuk jadi terlihat
   * "ditempel tapi tidak menyatu" (ditemukan 2026-08-16, ClientListView). */
  bare?: boolean
  /**
   * Mode integrasi Card: saat Table sengaja dibungkus di dalam Card / CardContent.
   * Secara otomatis mengatur border-radius menjadi 0 (rounded-none), melepas border samping (border-x-0),
   * memberikan margin -1px horizontal (-mx-[1px] w-[calc(100%+2px)]) agar menyatu sempurna
   * dengan garis border Card pembungkus tanpa celah atau lekukan ganda, serta menambahkan border-t
   * sebagai garis pemisah atas yang rapi.
   */
  inCard?: boolean
  /**
   * Ketinggian maksimal kontainer scroll (misal "310px" atau 310).
   * Mengaktifkan scroll vertikal di dalam body tabel, sementara header (TableHeader & TableHead)
   * tetap melayang (sticky) di bagian atas secara sempurna tanpa ikut ter-scroll.
   */
  maxHeight?: string | number
  /**
   * Batas lebar maksimal kontainer tabel (misal "700px", 700, atau "max-w-xl" via wrapperClassName).
   */
  maxWidth?: string | number
  /**
   * Lebar kontainer tabel (misal "100%", "800px", atau 800).
   */
  width?: string | number
  /**
   * Mengaktifkan mode sticky header manual (default true jika maxHeight diberikan).
   */
  stickyHeader?: boolean
}

/**
 * Table — Komponen tabel dengan wrapper card bawaan (border, background card, rounded, shadow, overflow-auto).
 * 
 * ⚠️ ATURAN WAJIB PENGGUNAAN (ANTI DOUBLE-BORDER & SCROLLABLE CONTENT):
 * 1. DILARANG membungkus `<Table>` di dalam `<Card>` polos: `<Card><Table>...</Table></Card>`.
 *    Hal ini menyebabkan garis border bertumpuk ganda (double border) karena Table sudah memiliki styling card bawaan.
 * 2. Gunakan `<Table>` langsung: `<Table><TableHeader>...</TableBody></Table>`.
 * 3. Jika Table sengaja dibungkus di dalam Card (misalnya di bawah Header atau Banner):
 *    WAJIB menyertakan prop `inCard`: `<Card><CardContent className="p-0"><Table inCard>...</Table></CardContent></Card>`.
 * 4. Untuk tabel dengan konten panjang yang dapat discroll di dalam kartu:
 *    Gunakan prop `maxHeight="310px"` (atau `stickyHeader`).
 *    Header tabel akan otomatis sticky melayang di atas, dan HANYA isi TableBody yang discroll ke bawah.
 */
function extractColgroup(headerNode: React.ReactNode) {
  const cols: React.ReactNode[] = []

  const traverse = (node: React.ReactNode) => {
    React.Children.forEach(node, (child) => {
      if (React.isValidElement(child)) {
        const element = child as React.ReactElement<any>
        const type = element.type as any
        const typeName = type?.displayName || type?.name || ''
        if (
          type === 'th' ||
          typeName.startsWith('TableHead') ||
          typeName.endsWith('Head') ||
          typeName === 'TableSortHead' ||
          typeName === 'TableFilterHead'
        ) {
          cols.push(
            <col
              key={cols.length}
              className={element.props?.className}
              style={element.props?.style}
            />
          )
        } else if (element.props?.children) {
          traverse(element.props.children)
        }
      }
    })
  }

  traverse(headerNode)
  return cols.length > 0 ? <colgroup>{cols}</colgroup> : null
}

export const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, wrapperClassName, bare = false, inCard = false, maxHeight, maxWidth, width, stickyHeader, style, children, ...props }, ref) => {
    const isBare = bare || inCard
    const parsedMaxHeight = typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight
    const parsedMaxWidth = typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth
    const parsedWidth = typeof width === 'number' ? `${width}px` : width

    const wrapperStyle: React.CSSProperties = {
      ...(parsedMaxWidth ? { maxWidth: parsedMaxWidth } : {}),
      ...(parsedWidth ? { width: parsedWidth } : {}),
      ...style,
    }

    // Jika maxHeight aktif, pisahkan Header di atas dan Body di bawah agar scrollbar HANYA muncul di area isi tabel
    if (parsedMaxHeight) {
      let headerNode: React.ReactNode = null
      let bodyNode: React.ReactNode = null
      const otherNodes: React.ReactNode[] = []

      React.Children.forEach(children, (child) => {
        if (React.isValidElement(child)) {
          const typeName = (child.type as any)?.displayName || (child.type as any)?.name
          if (typeName === 'TableHeader' || child.type === TableHeader) {
            headerNode = child
          } else if (typeName === 'TableBody' || child.type === TableBody) {
            bodyNode = child
          } else {
            otherNodes.push(child)
          }
        } else {
          otherNodes.push(child)
        }
      })

      if (headerNode && bodyNode) {
        const colgroup = extractColgroup(headerNode)

        return (
          <div 
            style={wrapperStyle}
            className={cn(
              'relative w-full flex flex-col',
              !isBare && 'bg-[var(--color-card)] rounded-[var(--ui-card-radius,var(--ui-radius-md,8px))] border-[length:var(--ui-border-width,1px)] border-solid border-[color:var(--color-border)] shadow-[var(--ui-card-shadow,var(--ui-shadow-sm))] overflow-hidden',
              isBare && 'rounded-none',
              inCard && 'w-full rounded-none border-0 shadow-none',
              wrapperClassName,
            )}
          >
            {/* Header: Statis di atas, membentang penuh 100% tanpa kepotong scrollbar, satu border-b rapi tanpa double border */}
            <div className="w-full shrink-0 overflow-hidden bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_4%)] border-b border-[color:var(--color-border)] [scrollbar-gutter:stable]">
              <table className={cn('w-full text-left text-sm text-[color:var(--color-card-foreground)] [&_thead]:border-b-0 [&_tr]:border-b-0 [&_th]:border-b-0 [&_th]:shadow-none', className)}>
                {colgroup}
                {headerNode}
              </table>
            </div>

            {/* Body: Kontainer scrollbar vertikal di area bawah header tanpa jeda putih */}
            <div 
              style={{ maxHeight: parsedMaxHeight }}
              className="w-full overflow-y-auto flex-1 [scrollbar-gutter:stable]"
            >
              <table ref={ref} className={cn('w-full text-left text-sm text-[color:var(--color-card-foreground)]', className)} {...props}>
                {colgroup}
                {bodyNode}
                {otherNodes}
              </table>
            </div>
          </div>
        )
      }
    }

    // Default: Single Table normal (Demo 1, 3, 4, dsb)
    return (
      <div 
        style={wrapperStyle}
        className={cn(
          'relative w-full overflow-auto',
          !isBare && 'bg-[var(--color-card)] rounded-[var(--ui-card-radius,var(--ui-radius-md,8px))] border-[length:var(--ui-border-width,1px)] border-solid border-[color:var(--color-border)] shadow-[var(--ui-card-shadow,var(--ui-shadow-sm))] [&_table>thead>tr:first-child>th:first-child]:rounded-tl-[calc(var(--ui-card-radius,var(--ui-radius-md,8px))-1px)] [&_table>thead>tr:first-child>th:last-child]:rounded-tr-[calc(var(--ui-card-radius,var(--ui-radius-md,8px))-1px)] [&_table>tfoot>tr:last-child>td:first-child]:rounded-bl-[calc(var(--ui-card-radius,var(--ui-radius-md,8px))-1px)] [&_table>tfoot>tr:last-child>td:last-child]:rounded-br-[calc(var(--ui-card-radius,var(--ui-radius-md,8px))-1px)]',
          isBare && 'rounded-none',
          inCard && 'w-full rounded-none border-0 shadow-none',
          wrapperClassName,
        )}
      >
        <table ref={ref} className={cn('w-full text-left text-sm text-[color:var(--color-card-foreground)]', className)} {...props}>
          {children}
        </table>
      </div>
    )
  },
)
Table.displayName = 'Table'

export const TableHeader = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <thead 
      ref={ref} 
      className={cn(
        'sticky top-0 z-10 bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_4%)] border-b border-[color:var(--color-border)] [&_tr]:hover:bg-transparent [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_4%)]', 
        className
      )} 
      {...props} 
    />
  ),
)
TableHeader.displayName = 'TableHeader'

export const TableBody = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <tbody ref={ref} className={cn('[&_tr:last-child]:border-0', className)} {...props} />
  ),
)
TableBody.displayName = 'TableBody'

export const TableFooter = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <tfoot ref={ref} className={cn('border-t bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_4%)] border-[color:var(--color-border)] font-medium [&_tr:last-child]:border-0', className)} {...props} />
  ),
)
TableFooter.displayName = 'TableFooter'

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  /** Navigasi / aksi saat baris diklik dengan proteksi cerdas (anti-kaget seleksi teks & isolasi elemen interaktif) */
  onRowClick?: (e: React.MouseEvent<HTMLTableRowElement>) => void
}

export const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ className, onClick, onRowClick, ...props }, ref) => {
    const handleClick = (e: React.MouseEvent<HTMLTableRowElement>) => {
      if (onRowClick) {
        handleSmartRowClick(() => onRowClick(e), e)
      }
      onClick?.(e)
    }

    return (
      <tr 
        ref={ref} 
        onClick={onRowClick || onClick ? handleClick : undefined}
        className={cn(
          'border-b border-[color:var(--color-border)] transition-colors hover:bg-hover', 
          onRowClick && 'cursor-pointer hover:bg-muted/50',
          className
        )} 
        {...props} 
      />
    )
  },
)
TableRow.displayName = 'TableRow'

export const TableHead = React.forwardRef<HTMLTableCellElement, React.ThHTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <th
      ref={ref}
      className={cn('px-4 py-[13px] text-[11.5px] font-semibold uppercase tracking-wide text-[color:var(--color-card-foreground)]', className)}
      {...props}
    />
  ),
)
TableHead.displayName = 'TableHead'

export const TableCell = React.forwardRef<HTMLTableCellElement, React.TdHTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <td ref={ref} className={cn('px-4 py-3 align-middle', className)} {...props} />
  ),
)
TableCell.displayName = 'TableCell'

export const TableCaption = React.forwardRef<HTMLTableCaptionElement, React.HTMLAttributes<HTMLTableCaptionElement>>(
  ({ className, ...props }, ref) => (
    <caption ref={ref} className={cn('mt-3 text-[12px] opacity-70', className)} {...props} />
  ),
)
TableCaption.displayName = 'TableCaption'

/** Header/cell kolom aksi (dropdown ⋮) -- width 1% + whitespace-nowrap supaya kolom
 * TIDAK ikut dibagi rata sisa lebar grid seperti kolom data biasa (bug nyata:
 * ProductsPage.tsx/ProductCategoriesPage.tsx, kolom aksi kepotong lebar & trigger
 * tidak rata kanan tanpa ini). Pakai INI, bukan TableHead/TableCell polos label ''. */
export const TableHeadActions = React.forwardRef<HTMLTableCellElement, React.ThHTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <TableHead ref={ref} style={{ width: '1%' }} className={cn('whitespace-nowrap text-right', className)} {...props} />
  ),
)
TableHeadActions.displayName = 'TableHeadActions'

export const TableCellActions = React.forwardRef<HTMLTableCellElement, React.TdHTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <TableCell ref={ref} style={{ width: '1%' }} className={cn('whitespace-nowrap text-right', className)} {...props} />
  ),
)
TableCellActions.displayName = 'TableCellActions'

/** Definisi item aksi pada TableRowActions */
export interface TableRowActionItem {
  label: React.ReactNode
  icon?: string
  onClick?: (e?: React.MouseEvent) => void
  danger?: boolean
  disabled?: boolean
  separator?: boolean
  hidden?: boolean
}

export interface TableRowActionsProps {
  items: TableRowActionItem[]
  align?: 'start' | 'end'
  triggerIcon?: string
  triggerSize?: 'icon-xs' | 'icon-sm' | 'icon-md' | 'sm' | 'default'
  className?: string
  dropdownClassName?: string
  /** Jika true, me-render tombol Dropdown langsung tanpa wrapper <TableCellActions> (berguna untuk Card view / Mobile card) */
  bare?: boolean
}

/**
 * TableRowActions — Komponen kolom aksi standar (menu titik tiga ⋮) bawaan UI Kit.
 * Otomatis terisolasi dari event navigasi baris (data-no-row-click & e.stopPropagation).
 * Di desktop otomatis dibungkus <TableCellActions>, di mobile card cukup berikan prop `bare`.
 */
export function TableRowActions({
  items,
  align = 'end',
  triggerIcon = 'moreVertical',
  triggerSize = 'icon-sm',
  className,
  dropdownClassName,
  bare = false,
}: TableRowActionsProps) {
  const visibleItems = items.filter((item) => !item.hidden)
  if (visibleItems.length === 0) return null

  const trigger = (
    <div
      data-no-row-click="true"
      onClick={(e) => e.stopPropagation()}
      className={bare ? className : undefined}
    >
      <Dropdown align={align}>
        <DropdownTrigger asChild>
          <Button
            variant="ghost"
            color="muted"
            size={triggerSize as any}
            className="p-1.5"
            data-no-row-click="true"
          >
            <Icon name={triggerIcon} size={16} />
          </Button>
        </DropdownTrigger>
        <DropdownContent className={cn('min-w-[160px] w-max', dropdownClassName)}>
          {visibleItems.map((item, idx) => (
            <React.Fragment key={idx}>
              {item.separator && idx > 0 && <DropdownSeparator className="my-1" />}
              <DropdownItem
                icon={item.icon}
                danger={item.danger}
                disabled={item.disabled}
                onClick={item.onClick}
              >
                {item.label}
              </DropdownItem>
            </React.Fragment>
          ))}
        </DropdownContent>
      </Dropdown>
    </div>
  )

  if (bare) {
    return trigger
  }

  return (
    <TableCellActions className={className}>
      {trigger}
    </TableCellActions>
  )
}


/** Header kolom checkbox selection (pilih semua) -- width 1% + padding pas agar presisi sejajar */
export interface TableHeadSelectionProps extends Omit<React.ThHTMLAttributes<HTMLTableCellElement>, 'onChange'> {
  checked?: boolean
  indeterminate?: boolean
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  onToggle?: () => void
  disabled?: boolean
}

export const TableHeadSelection = React.forwardRef<HTMLTableCellElement, TableHeadSelectionProps>(
  ({ className, checked = false, indeterminate = false, onChange, onToggle, disabled = false, ...props }, ref) => (
    <TableHead
      ref={ref}
      style={{ width: '1%' }}
      className={cn('w-[1%] whitespace-nowrap px-3 text-center align-middle', className)}
      {...props}
    >
      <div className="flex items-center justify-center">
        <Checkbox
          checked={checked}
          indeterminate={indeterminate}
          disabled={disabled}
          onChange={(e) => {
            onChange?.(e)
            onToggle?.()
          }}
        />
      </div>
    </TableHead>
  ),
)
TableHeadSelection.displayName = 'TableHeadSelection'

export interface TableCellSelectionProps extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'onChange'> {
  checked?: boolean
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  onToggle?: () => void
  disabled?: boolean
}

export const TableCellSelection = React.forwardRef<HTMLTableCellElement, TableCellSelectionProps>(
  ({ className, checked = false, onChange, onToggle, disabled = false, ...props }, ref) => (
    <TableCell
      ref={ref}
      style={{ width: '1%' }}
      className={cn('w-[1%] whitespace-nowrap px-3 text-center align-middle', className)}
      onClick={(e) => e.stopPropagation()}
      {...props}
    >
      <div className="flex items-center justify-center">
        <Checkbox
          checked={checked}
          disabled={disabled}
          onChange={(e) => {
            onChange?.(e)
            onToggle?.()
          }}
        />
      </div>
    </TableCell>
  ),
)
TableCellSelection.displayName = 'TableCellSelection'

/** Alias penamaan ramah autocomplete */
export const TableHeadCheckbox = TableHeadSelection
export const TableCellCheckbox = TableCellSelection

/** Empty-state row -- dipakai saat data kosong, colSpan disesuaikan jumlah kolom. */
export function TableEmpty({ colSpan, children = 'Tidak ada data.' }: { colSpan: number; children?: React.ReactNode }) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={colSpan} className="py-10 text-center opacity-70">
        {children}
      </TableCell>
    </TableRow>
  )
}

/**
 * TableHead yang bisa diklik untuk sort -- 2026-08-18, gantikan pola manual
 * `renderSortIcon()` yang ditulis ulang duplikat di tiap halaman (OrchestraNodesPage.tsx,
 * OrchestraCloudflareAnalyticsPage.tsx) sebelum ini ada. Dipasangkan dengan
 * `useSortableTable()` (@deweb/dev-kit) di sisi state -- komponen ini CUMA presentasi
 * (ikon + styling clickable), tidak menyimpan state sort sendiri.
 *
 * Nama `TableSortHead` (BUKAN `SortableTableHead`) -- keputusan penamaan eksplisit user
 * 2026-08-18: semua komponen family tabel WAJIB diawali prefix `Table` (`TableHead`,
 * `TableRow`, `TableGroup`, dst) supaya autocomplete/pencarian ketik "Table" langsung
 * menampilkan semuanya. Alias lama `SortableTableHead` dipertahankan di index.ts untuk
 * backward-compat (dipakai sesaat sebelum rename ini).
 *
 *   const sort = useSortableTable<'name' | 'requests'>()
 *   <TableSortHead active={sort.sortField === 'name'} direction={sort.sortDirection}
 *     onSort={() => sort.toggleSort('name')}>Nama</TableSortHead>
 *
 * Semua fitur di bawah OPSIONAL (nyala/mati per kolom, sesuai kebutuhan user 2026-08-18):
 * - `sortable={false}` -- matikan total, jadi TableHead biasa (mis. kolom Action/Icon yang
 *   tidak masuk akal di-sort). Default `true`.
 * - `defaultDirection` -- arah PERTAMA KALI kolom ini diklik (beda kolom bisa beda default,
 *   mis. kolom teks 'asc', kolom angka 'desc') -- CUMA dipakai pemanggil di dalam
 *   `onSort` sendiri (komponen ini tidak tahu/atur arah, itu tanggung jawab
 *   `useSortableTable`), disediakan di sini murni supaya kontrak intent-nya eksplisit di
 *   JSX (dokumentasi hidup), bukan dipakai oleh komponen.
 * - `icon` -- override ikon custom (default: `listSortAscending`/`listSortDescending`/
 *   `listSortNeutral` dari Icon Library, TIDAK PAKAI chevron -- keputusan eksplisit user
 *   2026-08-18: "itu icon pake list-sort-descending/ascending bukan chevron").
 * - `sortPriority` -- badge angka kecil (1, 2, 3...) di sebelah ikon, dipakai kalau
 *   consumer mengaktifkan MULTI-COLUMN SORT sendiri (komponen ini tidak implementasi
 *   multi-sort -- itu logic di sisi state consumer/dev-kit masa depan kalau dibutuhkan,
 *   komponen ini cuma sediakan slot visual untuk menandai "kolom ini urutan ke-N").
 */
export interface TableSortHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /** Kolom ini AKTIF di-sort sekarang (tentukan ikon asc/desc vs netral). */
  active?: boolean
  direction?: 'asc' | 'desc'
  onSort?: () => void
  /** Matikan sort di kolom ini -- jadi TableHead biasa (tidak clickable, tanpa ikon). */
  sortable?: boolean
  /** Dokumentasi intent SAJA (lihat catatan di atas) -- tidak dipakai komponen ini. */
  defaultDirection?: 'asc' | 'desc'
  /** Override ikon custom, default listSortAscending/listSortDescending/listSortNeutral. */
  icon?: { neutral?: string; asc?: string; desc?: string }
  /** Badge angka urutan kolom (multi-column sort) -- undefined = tidak ditampilkan. */
  sortPriority?: number
}

export const TableSortHead = React.forwardRef<HTMLTableCellElement, TableSortHeadProps>(
  ({ className, active, direction, onSort, sortable = true, defaultDirection: _defaultDirection, icon, sortPriority, children, ...props }, ref) => {
    if (!sortable) {
      return (
        <TableHead ref={ref} className={className} {...props}>
          {children}
        </TableHead>
      )
    }

    const iconName = active ? (direction === 'asc' ? icon?.asc ?? 'listSortAscending' : icon?.desc ?? 'listSortDescending') : icon?.neutral ?? 'listSortNeutral'

    return (
      <TableHead
        ref={ref}
        className={cn('cursor-pointer select-none hover:bg-hover group/th', className)}
        onClick={onSort}
        {...props}
      >
        <div className="flex items-center gap-1.5">
          {children}
          <Icon
            name={iconName}
            size={12}
            className={cn(
              'transition-all',
              active
                ? 'opacity-100 text-[color:var(--color-card-foreground)] font-bold'
                : 'text-[color:var(--color-muted-foreground)] opacity-50 group-hover/th:opacity-100 group-hover/th:text-[color:var(--color-card-foreground)]'
            )}
          />
          {sortPriority !== undefined && (
            <span className="rounded-full bg-[var(--color-card-foreground)] px-1 text-[9px] font-bold leading-4 text-[var(--color-card)]">{sortPriority}</span>
          )}
        </div>
      </TableHead>
    )
  },
)
TableSortHead.displayName = 'TableSortHead'

export interface TableFilterOption {
  label: React.ReactNode
  value: string | number
  count?: number
}

export interface TableFilterHeadProps extends Omit<React.ThHTMLAttributes<HTMLTableCellElement>, 'onChange' | 'title' | 'align'> {
  /** Label atau judul kolom tabel */
  title?: React.ReactNode
  /** Daftar opsi filter */
  options: (TableFilterOption | string)[]
  /** Nilai yang sedang aktif/terpilih (bisa array atau nilai tunggal) */
  value?: (string | number)[] | string | number
  /** Callback saat seleksi filter berubah */
  onChange?: (selected: (string | number)[]) => void
  /** Mode seleksi: 'multiple' (default) atau 'single' */
  mode?: 'multiple' | 'single'
  /** Integrasi pengurutan kolom (opsional) */
  sortable?: boolean
  sortActive?: boolean
  sortDirection?: 'asc' | 'desc'
  onSort?: (direction?: 'asc' | 'desc') => void
  /** Tampilkan input pencarian cepat pada dropdown filter (default: true jika opsi > 5) */
  searchable?: boolean
  /** Placeholder untuk input pencarian filter */
  searchPlaceholder?: string
  /** Perataan dropdown panel ('start' | 'end', default: 'start') */
  align?: 'start' | 'end'
  /** Ikon filter custom (default: 'filter') */
  icon?: string
}

/**
 * TableFilterHead — Header kolom tabel dengan filter instan per kolom (gaya Excel / Google Sheets).
 * 
 * Dilengkapi pemicu dropdown checklist nilai unik, quick actions (Pilih Semua / Reset),
 * pencarian opsi cepat, serta integrasi sortable opsional.
 */
export const TableFilterHead = React.forwardRef<HTMLTableCellElement, TableFilterHeadProps>(
  (
    {
      className,
      title,
      options = [],
      value,
      onChange,
      mode = 'multiple',
      sortable = false,
      sortActive,
      sortDirection,
      onSort,
      searchable,
      searchPlaceholder = 'Cari opsi...',
      align = 'start',
      icon = 'filter',
      children,
      ...props
    },
    ref,
  ) => {
    const [searchQuery, setSearchQuery] = React.useState('')
    const [isOpen, setIsOpen] = React.useState(false)

    // Normalisasi daftar options menjadi TableFilterOption[]
    const normalizedOptions: TableFilterOption[] = React.useMemo(() => {
      return options.map((opt) => {
        if (typeof opt === 'string') {
          return { label: opt, value: opt }
        }
        return opt
      })
    }, [options])

    // Normalisasi nilai aktif menjadi array
    const selectedValues = React.useMemo(() => {
      if (value === undefined || value === null) return []
      if (Array.isArray(value)) return value.filter((v) => v !== '' && v !== 'all' && v !== null && v !== undefined)
      if (value === 'all' || value === '') return []
      return [value]
    }, [value])

    const isActive = selectedValues.length > 0

    // Filter daftar opsi berdasarkan query pencarian jika ada
    const filteredOptions = React.useMemo(() => {
      if (!searchQuery.trim()) return normalizedOptions
      const q = searchQuery.toLowerCase()
      return normalizedOptions.filter((opt) => {
        const strLabel = typeof opt.label === 'string' ? opt.label : String(opt.value)
        return strLabel.toLowerCase().includes(q) || String(opt.value).toLowerCase().includes(q)
      })
    }, [normalizedOptions, searchQuery])

    const showSearch = searchable ?? normalizedOptions.length > 5

    const handleToggle = (val: string | number) => {
      if (!onChange) return
      if (mode === 'single') {
        const next = selectedValues.includes(val) ? [] : [val]
        onChange(next)
        setIsOpen(false)
        return
      }

      const next = selectedValues.includes(val)
        ? selectedValues.filter((v) => v !== val)
        : [...selectedValues, val]
      onChange(next)
    }

    const handleSelectAll = () => {
      if (!onChange) return
      onChange(normalizedOptions.map((o) => o.value))
    }

    const handleClearAll = () => {
      if (!onChange) return
      onChange([])
    }

    const handleHeadSort = (_e: React.MouseEvent<HTMLTableCellElement>) => {
      if (sortable && onSort) {
        const nextDir = sortDirection === 'asc' ? 'desc' : 'asc'
        onSort(nextDir)
      }
    }

    return (
      <TableHead
        ref={ref}
        className={cn('select-none group/th', sortable && onSort && 'cursor-pointer hover:bg-hover', className)}
        onClick={handleHeadSort}
        {...props}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="truncate">{title || children}</span>
          {sortable && onSort && (
            <Icon
              name={sortDirection === 'asc' ? 'listSortAscending' : sortDirection === 'desc' ? 'listSortDescending' : 'listSortNeutral'}
              size={12}
              className={cn(
                'transition-all flex-shrink-0',
                sortActive ?? Boolean(sortDirection)
                  ? 'opacity-100 text-[color:var(--color-card-foreground)] font-bold'
                  : 'text-[color:var(--color-muted-foreground)] opacity-50 group-hover/th:opacity-100 group-hover/th:text-[color:var(--color-card-foreground)]'
              )}
            />
          )}

          <Dropdown open={isOpen} onOpenChange={setIsOpen} align={align}>
            <DropdownTrigger asChild>
              <Button
                variant="ghost"
                color="muted"
                size="icon-xs"
                className={cn(
                  'transition-colors flex-shrink-0 cursor-pointer hover:bg-transparent focus:bg-transparent active:bg-transparent focus:ring-0',
                  isActive
                    ? 'text-[color:var(--color-card-foreground)] opacity-100'
                    : 'text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-card-foreground)] opacity-60 hover:opacity-100'
                )}
                title="Filter kolom"
                onClick={(e) => e.stopPropagation()}
              >
                {isActive ? (
                  <Indicator color="primary" dot cutout size="xs" position="top-right">
                    <Icon name={icon} size={12} />
                  </Indicator>
                ) : (
                  <Icon name={icon} size={12} />
                )}
              </Button>
            </DropdownTrigger>
            <DropdownContent className="w-56 p-2 text-xs flex flex-col gap-2">
              <div
                className="flex items-center justify-between px-1 pb-1.5 border-b border-[color:var(--color-border)]"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="font-semibold text-[color:var(--color-card-foreground)]">
                  Filter {typeof title === 'string' ? title : ''}
                </span>
                {isActive && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-[11px] text-[color:var(--color-primary)] hover:underline font-medium cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              {sortable && onSort && (
                <div className="flex flex-col gap-0.5 pb-1 border-b border-[color:var(--color-border)]" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => onSort('asc')}
                    className={cn(
                      'flex items-center gap-2 px-2 py-1.5 rounded-md text-[11.5px] text-left transition-colors cursor-pointer',
                      sortDirection === 'asc'
                        ? 'font-semibold text-[color:var(--color-primary)] bg-[color-mix(in_srgb,var(--color-primary),transparent_90%)]'
                        : 'text-[color:var(--color-card-foreground)] hover:bg-hover'
                    )}
                  >
                    <Icon name="listSortAscending" size={13} className={sortDirection === 'asc' ? 'text-[color:var(--color-primary)]' : undefined} />
                    <span>Urutkan A → Z</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSort('desc')}
                    className={cn(
                      'flex items-center gap-2 px-2 py-1.5 rounded-md text-[11.5px] text-left transition-colors cursor-pointer',
                      sortDirection === 'desc'
                        ? 'font-semibold text-[color:var(--color-primary)] bg-[color-mix(in_srgb,var(--color-primary),transparent_90%)]'
                        : 'text-[color:var(--color-card-foreground)] hover:bg-hover'
                    )}
                  >
                    <Icon name="listSortDescending" size={13} className={sortDirection === 'desc' ? 'text-[color:var(--color-primary)]' : undefined} />
                    <span>Urutkan Z → A</span>
                  </button>
                </div>
              )}

              {showSearch && (
                <div onClick={(e) => e.stopPropagation()}>
                  <Input
                    size="xs"
                    placeholder={searchPlaceholder}
                    value={searchQuery}
                    onChange={(e: any) => setSearchQuery(e.target.value)}
                    icon="search"
                    className="w-full text-xs"
                  />
                </div>
              )}

              {mode === 'multiple' && normalizedOptions.length > 2 && (
                <div className="flex items-center justify-between px-1 text-[11px]" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="text-[color:var(--color-primary)] hover:underline font-medium cursor-pointer"
                  >
                    Pilih Semua
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-card-foreground)] hover:underline cursor-pointer"
                  >
                    Kosongkan
                  </button>
                </div>
              )}

              <div
                className="max-h-48 overflow-y-auto flex flex-col gap-1 pr-1 py-0.5"
                onClick={(e) => e.stopPropagation()}
              >
                {filteredOptions.length === 0 ? (
                  <div className="py-3 text-center text-[color:var(--color-muted-foreground)] text-[11px]">
                    Tidak ada opsi cocok.
                  </div>
                ) : (
                  filteredOptions.map((opt) => {
                    const isChecked = selectedValues.includes(opt.value)
                    return (
                      <label
                        key={String(opt.value)}
                        className={cn(
                          'flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer select-none transition-colors',
                          isChecked
                            ? 'bg-[color-mix(in_srgb,var(--color-primary),transparent_90%)] text-[color:var(--color-primary)] font-medium'
                            : 'hover:bg-hover text-[color:var(--color-card-foreground)]'
                        )}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={isChecked}
                          onChange={() => handleToggle(opt.value)}
                        />
                        <CheckboxIndicator checked={isChecked} />
                        <span className={cn(
                          'flex-1 truncate text-[11.5px]',
                          isChecked ? 'text-[color:var(--color-primary)] font-semibold' : 'text-[color:var(--color-card-foreground)]'
                        )}>
                          {opt.label}
                        </span>
                        {opt.count !== undefined && (
                          <span className={cn(
                            'text-[10px]',
                            isChecked ? 'text-[color:var(--color-primary)]/80' : 'text-[color:var(--color-muted-foreground)] opacity-75'
                          )}>
                            ({opt.count})
                          </span>
                        )}
                      </label>
                    )
                  })
                )}
              </div>
            </DropdownContent>
          </Dropdown>
        </div>
      </TableHead>
    )
  },
)
TableFilterHead.displayName = 'TableFilterHead'

/** Alias untuk kompatibilitas penamaan */
export const TableHeadFilter = TableFilterHead

/**
 * Tabel data yang dikelompokkan jadi Accordion collapsible -- diangkat
 * (2026-08-04) dari pola yang tadinya ditulis manual di ProductsPage.tsx
 * (deweb-portal-admin). BEDA dari `DataTable` (data-table.tsx): DataTable
 * cuma 1 tabel flat dengan search+pagination, komponen ini pecah data jadi
 * N grup -- tiap grup 1 Accordion item collapsible, isinya tabel sendiri.
 *
 * Kolom pakai lebar FIXED (`width` per kolom, `table-fixed`) -- WAJIB supaya
 * kolom antar grup sejajar rata. Tanpa ini tiap `<table>` (1 per grup Accordion)
 * auto-fit lebar kolom ke konten grup itu sendiri, hasilnya kolom "Nama" grup A
 * beda lebar dari grup B walau visualnya harus terlihat sebagai 1 tabel utuh
 * (bug nyata yang memicu komponen ini dibuat -- dilaporkan 2026-08-04
 * "table itu di buat sejajar rata").
 *
 * Pagination TIDAK disediakan di sini secara sengaja -- grouping butuh SEMUA
 * data yang lolos filter ada di tangan sekaligus (grup yang di-paginate akan
 * "terpotong", cuma isi halaman saat ini yang ke-grup). Konsumen yang atur
 * sendiri berapa banyak data yang di-fetch sebelum di-passing ke sini (lihat
 * catatan `effectiveLimit` di ProductsPage.tsx).
 */
export interface TableGroupColumn<T> {
  key: string
  label: string
  /** Lebar kolom CSS (persentase/px/rem) -- WAJIB diisi semua kolom untuk hasil rapi,
   * kalau kosong browser fallback auto-fit (kolom antar grup jadi tidak sejajar). */
  width?: string
  render?: (row: T) => React.ReactNode
  className?: string
}

export interface TableGroupGroup<T> {
  key: string
  label: React.ReactNode
  items: T[]
}

export interface TableGroupProps<T> {
  columns: TableGroupColumn<T>[]
  groups: TableGroupGroup<T>[]
  /** Key unik per row -- dipakai sebagai React key, WAJIB stabil antar render. */
  rowKey: (row: T) => string
  onRowClick?: (row: T) => void
  emptyMessage?: string
  /** Index grup yang otomatis terbuka saat mount. Default: [0] (grup pertama saja). */
  defaultOpenIndexes?: number[]
  /** 'default' snap langsung, 'slide' height animate smooth (lihat Accordion). */
  animation?: 'default' | 'slide'
  className?: string
}

export function TableGroup<T>({
  columns,
  groups,
  rowKey,
  onRowClick,
  emptyMessage = 'Tidak ada data.',
  defaultOpenIndexes = [0],
  animation = 'slide',
  className = '',
}: TableGroupProps<T>) {
  const totalItems = groups.reduce((sum, g) => sum + g.items.length, 0)

  function renderHead() {
    return (
      <TableHeader>
        <TableRow>
          {columns.map((col) => (
            <TableHead key={col.key} style={col.width ? { width: col.width } : undefined} className={col.className}>
              {col.label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
    )
  }

  function renderRow(row: T) {
    return (
      <TableRow
        key={rowKey(row)}
        className={onRowClick ? 'cursor-pointer hover:bg-hover transition-colors' : undefined}
        onClick={onRowClick ? () => onRowClick(row) : undefined}
      >
        {columns.map((col) => (
          <TableCell key={col.key} style={col.width ? { width: col.width } : undefined} className={col.className}>
            {col.render ? col.render(row) : (row as any)[col.key]}
          </TableCell>
        ))}
      </TableRow>
    )
  }

  if (totalItems === 0) {
    return (
      <Table className="table-fixed">
        {renderHead()}
        <TableBody>
          <TableEmpty colSpan={columns.length}>{emptyMessage}</TableEmpty>
        </TableBody>
      </Table>
    )
  }

  return (
    <Accordion
      className={`px-5 py-2 ${className}`}
      itemClassName="px-1"
      animation={animation}
      items={groups.map((g, idx) => ({
        defaultOpen: defaultOpenIndexes.includes(idx),
        title: (
          <span className="text-[13px] font-semibold text-foreground">
            {g.label} <span className="font-normal text-[color:var(--color-muted-foreground)]">({g.items.length})</span>
          </span>
        ),
        content: (
          <div className="pt-2 pb-4">
            <Table className="table-fixed">
              {renderHead()}
              <TableBody>{g.items.map(renderRow)}</TableBody>
            </Table>
          </div>
        ),
      }))}
    />
  )
}



export interface TablePagesProps extends React.HTMLAttributes<HTMLDivElement> {
  start: number
  end: number
  total: number
}

export const TablePages = React.forwardRef<HTMLDivElement, TablePagesProps>(
  ({ className, start, end, total, ...props }, ref) => (
    <div ref={ref} className={cn("text-xs font-medium text-muted-foreground", className)} {...props}>
      Menampilkan {start}-{end} dari {total} data
    </div>
  )
)
TablePages.displayName = "TablePages"

export type TablePaginationProps = PaginationProps
export const TablePagination = Pagination

/**
 * Helper navigasi baris tabel pintar (Smart Row Click).
 * Mengizinkan klik seluruh baris (<tr> / <TableRow>) untuk berpindah halaman / edit (kesan native desktop app),
 * namun secara cerdas mencegah navigasi jika pengguna sedang memblok/menyeleksi teks
 * (misal saat menyalin email/ID) atau mengklik elemen interaktif (tombol, link, dropdown, input, atau [data-no-row-click]).
 */
export function handleSmartRowClick(
  action: () => void,
  e?: React.MouseEvent
): void {
  // 1. Cek apakah ada teks yang sedang diseleksi (user sedang drag/copy teks)
  const selection = typeof window !== 'undefined' ? window.getSelection() : null
  if (selection && selection.toString().trim().length > 0) {
    return
  }

  // 2. Cek apakah target klik berada di dalam elemen interaktif atau ditandai no-row-click
  if (e && e.target) {
    const target = e.target as HTMLElement
    if (target.closest('button, a, input, select, textarea, [role="button"], [role="menuitem"], [data-no-row-click]')) {
      return
    }
  }

  action()
}
