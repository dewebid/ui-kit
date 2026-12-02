import * as React from 'react'
import { useDataViewContext } from './DataView'
import { Pagination } from '../pagination'
import { Skeleton } from '../loading'
import { Card } from '../card'
import { Select } from '../form-advanced'
import { cn } from '../../../lib/utils'
import { DataEmpty } from '../data-empty'

export interface DataViewGridProps<T> {
  viewId: string
  data?: T[]
  isLoading?: boolean
  renderCard: (item: T) => React.ReactNode
  className?: string
  gridClassName?: string
  /**
   * Jumlah kolom grid responsif yang diinginkan (1 - 6) atau konfigurasi per breakpoint.
   * Contoh: cols={1} untuk full-width cards (seperti Registrar list), cols={2} untuk 2 kolom, cols={3} untuk 3 kolom.
   */
  cols?: 1 | 2 | 3 | 4 | 5 | 6 | { sm?: number; md?: number; lg?: number; xl?: number }
  emptyState?: React.ReactNode
  emptyMessage?: string
  showPagination?: boolean
  limitOptions?: Array<{ name: string; value: string }>
  groups?: Array<{
    key: string
    label: string
    items: T[]
  }>
}

function resolveGridColsClass(
  cols?: 1 | 2 | 3 | 4 | 5 | 6 | { sm?: number; md?: number; lg?: number; xl?: number },
  fallback = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
): string {
  if (!cols) return fallback
  if (typeof cols === 'number') {
    switch (cols) {
      case 1:
        return 'grid-cols-1'
      case 2:
        return 'grid-cols-1 md:grid-cols-2'
      case 3:
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      case 4:
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
      case 5:
        return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
      case 6:
        return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6'
      default:
        return fallback
    }
  }
  const parts: string[] = ['grid-cols-1']
  if (cols.sm === 1) parts.push('sm:grid-cols-1')
  else if (cols.sm === 2) parts.push('sm:grid-cols-2')
  else if (cols.sm === 3) parts.push('sm:grid-cols-3')
  else if (cols.sm === 4) parts.push('sm:grid-cols-4')

  if (cols.md === 1) parts.push('md:grid-cols-1')
  else if (cols.md === 2) parts.push('md:grid-cols-2')
  else if (cols.md === 3) parts.push('md:grid-cols-3')
  else if (cols.md === 4) parts.push('md:grid-cols-4')

  if (cols.lg === 1) parts.push('lg:grid-cols-1')
  else if (cols.lg === 2) parts.push('lg:grid-cols-2')
  else if (cols.lg === 3) parts.push('lg:grid-cols-3')
  else if (cols.lg === 4) parts.push('lg:grid-cols-4')

  if (cols.xl === 1) parts.push('xl:grid-cols-1')
  else if (cols.xl === 2) parts.push('xl:grid-cols-2')
  else if (cols.xl === 3) parts.push('xl:grid-cols-3')
  else if (cols.xl === 4) parts.push('xl:grid-cols-4')

  return parts.join(' ')
}

export function DataViewGrid<T>({
  viewId: _viewId,
  data: propData,
  isLoading: propLoading,
  renderCard,
  className,
  gridClassName,
  cols,
  emptyState,
  emptyMessage,
  showPagination = true,
  limitOptions = [
    { name: '20', value: '20' },
    { name: '40', value: '40' },
    { name: '60', value: '60' },
    { name: '100', value: '100' },
  ],
  groups,
}: DataViewGridProps<T>) {
  const finalGridCols = React.useMemo(() => {
    if (gridClassName && !cols) return gridClassName
    const colsClass = resolveGridColsClass(cols, gridClassName)
    return gridClassName && cols ? `${colsClass} ${gridClassName}` : colsClass
  }, [cols, gridClassName])
  const { data: contextData, page, setPage, limit, setLimit, totalData, isLoading: contextLoading } = useDataViewContext()
  const data = propData ?? (contextData as T[]) ?? []
  const isLoading = propLoading !== undefined ? propLoading : Boolean(contextLoading)

  // Auto switch default limit to 20 if on generic defaults (10 or 12)
  React.useEffect(() => {
    if (limit === 10 || limit === 12) {
      setLimit(20)
    }
  }, [limit, setLimit])

  if (isLoading) {
    return (
      <div className={cn("grid gap-4", finalGridCols, className)}>
        {Array.from({ length: limit || 20 }).map((_, i) => (
          <Card key={i} className="p-4 flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <div className="flex flex-col gap-1.5 w-3/4">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-full" />
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-10 w-full rounded mt-2" />
          </Card>
        ))}
      </div>
    )
  }

  const isGrouped = Boolean(groups && groups.length > 0 && !(groups.length === 1 && !groups[0].label))
  const hasItems = isGrouped ? groups!.some((g) => g.items.length > 0) : data.length > 0

  if (!hasItems) {
    return (
      emptyState || (
        <DataEmpty
          title="Tidak ada data"
          description={emptyMessage || "Belum ada data untuk ditampilkan dalam tampilan grid."}
          size="md"
        />
      )
    )
  }

  const currentLimit = limit || 12
  const total = totalData !== undefined ? totalData : (isGrouped ? groups!.reduce((acc, g) => acc + g.items.length, 0) : data.length)
  const totalPages = Math.max(1, Math.ceil(total / currentLimit))

  return (
    <div className={cn("flex flex-col gap-4 w-full", className)}>
      {isGrouped ? (
        groups!.map((g) => {
          if (g.items.length === 0) return null
          return (
            <div key={g.key} className="flex flex-col gap-3">
              {g.label && (
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold text-[color:var(--color-foreground)]">{g.label}</span>
                  <span className="text-[12px] font-normal text-[color:var(--color-muted-foreground)]">({g.items.length})</span>
                </div>
              )}
              <div className={cn("grid gap-4", finalGridCols)}>
                {g.items.map((item, idx) => (
                  <React.Fragment key={(item as any)?.id || (item as any)?.name || idx}>
                    {renderCard(item)}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )
        })
      ) : (
        <div className={cn("grid gap-4", finalGridCols)}>
          {data.map((item, idx) => (
            <React.Fragment key={(item as any)?.id || (item as any)?.name || idx}>
              {renderCard(item)}
            </React.Fragment>
          ))}
        </div>
      )}

      {showPagination && total > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center pt-4 gap-4">
          {/* Sisi Kiri: Info Jumlah Data */}
          <div className="flex justify-center sm:justify-start">
            <span className="text-[12.5px] text-[color:var(--color-text-color)]">
              Menampilkan <span className="font-semibold text-[color:var(--color-foreground)]">{Math.min((page - 1) * currentLimit + 1, total)}</span> - <span className="font-semibold text-[color:var(--color-foreground)]">{Math.min(page * currentLimit, total)}</span> dari <span className="font-semibold text-[color:var(--color-foreground)]">{total}</span> data
            </span>
          </div>

          {/* Sisi Tengah: Pagination terpusat */}
          <div className="flex justify-center">
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              onPrevious={() => setPage(Math.max(1, page - 1))}
              onNext={() => setPage(Math.min(totalPages, page + 1))}
              canPrevious={page > 1}
              canNext={page < totalPages}
            />
          </div>

          {/* Sisi Kanan: Limit View Selector */}
          <div className="hidden sm:flex justify-end items-center gap-2">
            <span className="text-[12.5px] text-[color:var(--color-text-color)] font-medium">Limit:</span>
            <Select
              size="sm"
              options={limitOptions}
              value={String(currentLimit)}
              onChange={(val) => {
                setLimit(Number(val))
                setPage(1)
              }}
              className="w-[75px]"
            />
          </div>
        </div>
      )}
    </div>
  )
}
