import * as React from 'react'
import { Kanban, KanbanColumn } from '../kanban'
import { Badge } from '../badge'
import { Skeleton } from '../loading'
import { useDataViewContext } from './DataView'
import { cn } from '../../../lib/utils'

export interface DataViewKanbanColumn {
  value: string
  label: string
  badgeColor?: string
}

export interface DataViewKanbanProps<T> {
  viewId: string
  data: T[]
  isLoading?: boolean
  statusField: keyof T
  columns: DataViewKanbanColumn[]
  renderCard: (item: T) => React.ReactNode
  className?: string
}

export function DataViewKanban<T>({ viewId: _viewId, data, isLoading: propLoading, statusField, columns, renderCard, className }: DataViewKanbanProps<T>) {
  const { isLoading: contextLoading } = useDataViewContext()
  const isLoading = propLoading !== undefined ? propLoading : Boolean(contextLoading)

  return (
    <Kanban className={cn("w-full py-1", className)}>
      {columns.map((col) => {
        const items = data.filter((item) => String(item[statusField]) === col.value)
        return (
          <KanbanColumn
            key={col.value}
            variant="classic"
            title={col.label}
            badge={<Badge variant="secondary" className="text-[11px] px-1.5 py-0 h-5 font-semibold">{isLoading ? '...' : items.length}</Badge>}
          >
            <div className="flex flex-col gap-2 p-3 min-h-[150px]">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-3 bg-card rounded-lg border border-border shadow-xs space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                ))
              ) : items.map((item, idx) => (
                <React.Fragment key={idx}>
                  {renderCard(item)}
                </React.Fragment>
              ))}
              {!isLoading && items.length === 0 && (
                <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-[color:var(--color-border)] text-[12px] text-[color:var(--color-text-color)]">
                  Tidak ada data
                </div>
              )}
            </div>
          </KanbanColumn>
        )
      })}
    </Kanban>
  )
}
