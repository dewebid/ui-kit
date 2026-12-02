// @ts-nocheck
import * as React from 'react'
import { cn } from '../../lib/utils'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableHeadActions,
  TableCell,
  TableEmpty,
  TablePagination,
  TablePages,
} from './table'
import { Input } from './input'
import { Select } from './form-advanced'
import { Button } from './button'
import { Icon } from '../../lib/icon/engine'

export interface DataTableColumn<T> {
  key: string
  label: string
  render?: (row: T) => React.ReactNode
  /** Menandai ini sebagai kolom aksi (misal Dropdown). Desktop akan membuatnya merapat ke kanan, dan di Mobile AutoGrid akan ditaruh di pojok (absolute) */
  isAction?: boolean
}

export interface DataGridLayout {
  key: string
  span?: number
  hideLabel?: boolean
  /** Jika true, elemen tidak ditaruh dalam grid flow, melainkan di pojok kanan atas Card (absolute) */
  isAction?: boolean
  /** Class tambahan untuk custom teks/ukuran Label */
  labelClassName?: string
  /** Class tambahan untuk custom teks/ukuran Value */
  valueClassName?: string
}

export interface DataTableResponsiveConfig {
  autogrid?: boolean
  /** Konfigurasi urutan dan grid span (1-12) khusus untuk tampilan Auto Grid Mobile */
  layout?: DataGridLayout[]
}

const gridSpanClasses: Record<number, string> = {
  1: 'col-span-1', 2: 'col-span-2', 3: 'col-span-3', 4: 'col-span-4',
  5: 'col-span-5', 6: 'col-span-6', 7: 'col-span-7', 8: 'col-span-8',
  9: 'col-span-9', 10: 'col-span-10', 11: 'col-span-11', 12: 'col-span-12',
}

export interface DataTableResponsiveConfig {
  autogrid?: boolean
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  data: T[]

  searchable?: boolean
  pagination?: boolean
  limitOptions?: number[]
  defaultLimit?: number

  // Server-side mode
  serverSide?: boolean
  totalData?: number
  currentPage?: number
  onPageChange?: (page: number) => void
  onSearchChange?: (search: string) => void
  onLimitChange?: (limit: number) => void

  isLoading?: boolean
  responsive?: DataTableResponsiveConfig
  /** Lepas card visual bawaan (bg/border/rounded/shadow) dari DataTable */
  bare?: boolean
  /** Mode integrasi saat DataTable dibungkus di dalam Card / CardContent */
  inCard?: boolean
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  searchable = true,
  pagination = true,
  limitOptions = [10, 20, 50, 100],
  defaultLimit = 10,
  serverSide = false,
  totalData,
  currentPage,
  onPageChange,
  onSearchChange,
  onLimitChange,
  isLoading = false,
  responsive,
  bare = false,
  inCard = false,
}: DataTableProps<T>) {
  const [internalPage, setInternalPage] = React.useState(1)
  const [internalLimit, setInternalLimit] = React.useState(defaultLimit)
  const [internalSearch, setInternalSearch] = React.useState('')
  const [debouncedSearch, setDebouncedSearch] = React.useState('')

  const page = serverSide ? (currentPage ?? 1) : internalPage
  const limit = serverSide ? (defaultLimit ?? internalLimit) : internalLimit

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(internalSearch)
      if (serverSide && onSearchChange) {
        onSearchChange(internalSearch)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [internalSearch, serverSide, onSearchChange])

  const filteredData = React.useMemo(() => {
    if (serverSide || !debouncedSearch) return data
    return data.filter((item) => {
      return columns.some((col) => {
        const val = item[col.key]
        if (val === null || val === undefined) return false
        return String(val).toLowerCase().includes(debouncedSearch.toLowerCase())
      })
    })
  }, [data, debouncedSearch, columns, serverSide])

  const total = serverSide ? (totalData ?? data.length) : filteredData.length
  const totalPages = Math.ceil(total / limit)

  const paginatedData = React.useMemo(() => {
    if (serverSide || !pagination) return filteredData
    const start = (page - 1) * limit
    return filteredData.slice(start, start + limit)
  }, [filteredData, page, limit, pagination, serverSide])

  const handlePageChange = (newPage: number) => {
    if (serverSide && onPageChange) {
      onPageChange(newPage)
    } else {
      setInternalPage(newPage)
    }
  }

  const handleLimitChange = (newLimit: number) => {
    if (serverSide && onLimitChange) {
      onLimitChange(newLimit)
    } else {
      setInternalLimit(newLimit)
      setInternalPage(1)
    }
  }

  const hasTopBar = searchable || pagination
  const isBare = bare || inCard

  return (
    <div className={cn(
      "flex flex-col w-full overflow-hidden",
      !isBare && (
        responsive?.autogrid 
          ? "bg-transparent md:bg-[var(--color-card)] md:text-[color:var(--color-card-foreground)] md:rounded-md md:border md:border-[color:var(--color-border)] md:shadow-sm" 
          : "bg-[var(--color-card)] text-[color:var(--color-card-foreground)] rounded-md border border-[color:var(--color-border)] shadow-sm"
      ),
      isBare && "rounded-none",
      inCard && "w-full rounded-none border-0 shadow-none",
      !hasTopBar && !isBare && "[&_table>thead>tr:first-child>th:first-child]:rounded-tl-[calc(0.375rem-1px)] [&_table>thead>tr:first-child>th:last-child]:rounded-tr-[calc(0.375rem-1px)]"
    )}>
      {hasTopBar && (
        <div className={cn(
          "flex flex-col sm:flex-row items-center justify-between gap-3 p-4",
          responsive?.autogrid
            ? "border-b-0 px-0 pt-0 pb-2 md:border-b md:border-[color:var(--color-border)] md:bg-[var(--color-secondary)]/10 md:px-4 md:py-4 md:pt-4"
            : "border-b border-[color:var(--color-border)] bg-[var(--color-secondary)]/10"
        )}>
          {pagination ? (
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-[color:var(--color-text-color)]">Tampilkan</span>
              <Select
                options={limitOptions.map(l => ({ name: String(l), value: String(l) }))}
                value={String(limit)}
                onChange={(val) => handleLimitChange(Number(val))}
                className="w-20 h-9"
              />
              <span className="text-[13px] text-[color:var(--color-text-color)]">data</span>
            </div>
          ) : <div />}

          {searchable && (
            <div className="relative w-full sm:w-64">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[color:var(--color-text-color)]">
                <Icon name="search" size={16} />
              </div>
              <Input
                placeholder="Cari..."
                value={internalSearch}
                onChange={(e) => setInternalSearch(e.target.value)}
                className="pl-9 h-9 text-[13px]"
              />
            </div>
          )}
        </div>
      )}

      {/* Auto Grid Mobile View */}
      {responsive?.autogrid && (
        <div className="flex flex-col gap-3 md:hidden">
          {isLoading ? (
            <div className="h-48 flex items-center justify-center text-[color:var(--color-text-color)]">
               <span className="animate-pulse font-medium text-[13px]">Memuat data...</span>
            </div>
          ) : paginatedData.length === 0 ? (
            <div className="h-32 flex items-center justify-center rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-card)] text-[13px] text-[color:var(--color-text-color)]">
              Tidak ada data ditemukan.
            </div>
          ) : (
            paginatedData.map((row, rIdx) => {
              // Jika layout di-supply, gunakan itu. Jika tidak, fallback ke urutan columns.
              const gridItems = responsive.layout || columns.map(c => ({ key: c.key }))
              const actionItems = gridItems.filter(item => {
                const col = columns.find(c => c.key === item.key)
                return item.isAction || col?.isAction
              })
              const dataItems = gridItems.filter(item => {
                const col = columns.find(c => c.key === item.key)
                return !(item.isAction || col?.isAction)
              })

              return (
                <div 
                  key={rIdx} 
                  className="relative flex flex-col gap-2 rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-card)] p-4 shadow-sm"
                >
                  {/* Absolute Action Items (Top Right) */}
                  {actionItems.length > 0 && (
                    <div className="absolute top-2 right-2 flex items-center gap-1 z-10">
                      {actionItems.map((item, iIdx) => {
                        const col = columns.find(c => c.key === item.key)
                        if (!col) return null
                        return (
                          <div key={item.key || iIdx}>
                            {col.render ? col.render(row) : (row as any)[col.key]}
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Grid Data Items */}
                  <div className="grid grid-cols-12 gap-y-3 gap-x-2">
                    {dataItems.map((item, iIdx) => {
                      const col = columns.find(c => c.key === item.key)
                      if (!col) return null
                      const spanClass = gridSpanClasses[item.span || 12] || 'col-span-12'
                      
                      return (
                        <div key={item.key || iIdx} className={`flex flex-col justify-center ${spanClass} ${iIdx === 0 && actionItems.length > 0 ? 'pr-8' : ''}`}>
                          {!item.hideLabel && (
                            <span className={cn("text-[11px] font-semibold uppercase tracking-wider text-[color:var(--color-text-color)]", item.labelClassName)}>
                              {col.label}
                            </span>
                          )}
                          <span className={cn("text-[13px] font-medium text-[color:var(--color-foreground)] mt-0.5", item.valueClassName)}>
                            {col.render ? col.render(row) : (row as any)[col.key]}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* Desktop Table View */}
      <Table bare wrapperClassName={responsive?.autogrid ? "hidden md:block" : undefined}>
        <TableHeader>
          <TableRow>
            {columns.map((col, idx) => (
              col.isAction ? (
                <TableHeadActions key={col.key || idx}>{col.label}</TableHeadActions>
              ) : (
                <TableHead key={col.key || idx}>{col.label}</TableHead>
              )
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
             <TableRow>
               <TableCell colSpan={columns.length}>
                 <div className="h-48 flex items-center justify-center text-[color:var(--color-text-color)]">
                    <span className="animate-pulse font-medium text-[13px]">Memuat data...</span>
                 </div>
               </TableCell>
             </TableRow>
          ) : paginatedData.length === 0 ? (
             <TableEmpty colSpan={columns.length}>Tidak ada data ditemukan.</TableEmpty>
          ) : (
            paginatedData.map((row, rIdx) => (
              <TableRow key={rIdx}>
                {columns.map((col, cIdx) => (
                  <TableCell key={col.key || cIdx}>
                    {col.render ? col.render(row) : (row as any)[col.key]}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {pagination && total > 0 && total > limit && (
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center border-t border-[color:var(--color-border)] px-5 py-3 gap-4 bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_4%)]">
          <div className="flex justify-center sm:justify-start">
            <TablePages
              start={(page - 1) * limit + 1}
              end={Math.min(page * limit, total)}
              total={total}
            />
          </div>
          
          <div className="flex justify-center">
            <TablePagination
              page={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              onPrevious={() => handlePageChange(Math.max(1, page - 1))}
              onNext={() => handlePageChange(page + 1)}
              canPrevious={page > 1}
              canNext={page < totalPages}
            />
          </div>

          {/* Dummy element on the right to maintain grid balance, since DataTable handles limit in the top bar */}
          <div className="hidden sm:block"></div>
        </div>
      )}
    </div>
  )
}
