import * as React from 'react'
import { cn } from '../../lib/utils'
import { List, type ListProps } from './list'
import { Pagination } from './pagination'

export interface DataListProps<T> extends Omit<ListProps, 'children'> {
  data: T[]
  renderItem: (item: T, index: number) => React.ReactNode
  
  // Pagination Props
  page?: number
  totalPages?: number
  onPageChange?: (page: number) => void
  onPrevious?: () => void
  onNext?: () => void
  canPrevious?: boolean
  canNext?: boolean
  
  // If true, pagination will be hidden even if props are passed
  hidePagination?: boolean
  
  // Outer container className
  containerClassName?: string
}

export function DataList<T>({
  data,
  renderItem,
  page,
  totalPages,
  onPageChange,
  onPrevious,
  onNext,
  canPrevious,
  canNext,
  hidePagination = false,
  containerClassName,
  className,
  ...props
}: DataListProps<T>) {
  
  const hasPagination = !hidePagination && page !== undefined && totalPages !== undefined
  
  return (
    <div className={cn("flex flex-col gap-4", containerClassName)}>
      <List className={className} {...props}>
        {data.map((item, index) => renderItem(item, index))}
      </List>
      
      {hasPagination && (
        <div className="flex items-center justify-between">
          <div className="text-[13px] text-muted-foreground">
            Menampilkan halaman {page} dari {totalPages}
          </div>
          <Pagination
            page={page!}
            totalPages={totalPages!}
            onPageChange={onPageChange}
            onPrevious={onPrevious || (() => {})}
            onNext={onNext || (() => {})}
            canPrevious={canPrevious}
            canNext={canNext}
            mode="numbered"
          />
        </div>
      )}
    </div>
  )
}
