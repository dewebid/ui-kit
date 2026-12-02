import * as React from 'react'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell, TableFooter } from '../table'
import { Skeleton } from '../loading'
import { useDataViewContext } from './DataView'

export interface PivotColumn<T> {
  header: string
  cell: (groupItems: T[], groupKey: string) => React.ReactNode
  footer?: (allData: T[]) => React.ReactNode
}

export interface DataViewPivotProps<T> {
  viewId: string
  data: T[]
  isLoading?: boolean
  groupField: keyof T
  groupOptions: string[]
  columns: PivotColumn<T>[]
}

export function DataViewPivot<T>({ viewId: _viewId, data, isLoading: propLoading, groupField, groupOptions, columns }: DataViewPivotProps<T>) {
  const { isLoading: contextLoading } = useDataViewContext()
  const isLoading = propLoading !== undefined ? propLoading : Boolean(contextLoading)

  // Hanya tampilkan grup yang memiliki data
  const rows = groupOptions.filter((opt) => data.some((item) => String(item[groupField]) === opt))

  return (
    <div className="rounded-xl border border-border bg-[var(--color-card)] text-[color:var(--color-card-foreground)] overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((col, idx) => (
              <TableHead key={idx}>{col.header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 4 }).map((_, rIdx) => (
              <TableRow key={rIdx}>
                {columns.map((col, idx) => (
                  <TableCell key={idx}>
                    <Skeleton className="h-4 w-2/3" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : rows.map((groupKey) => {
            const groupItems = data.filter((item) => String(item[groupField]) === groupKey)
            return (
              <TableRow key={groupKey}>
                {columns.map((col, idx) => (
                  <TableCell key={idx} className="text-foreground">
                    {col.cell(groupItems, groupKey)}
                  </TableCell>
                ))}
              </TableRow>
            )
          })}
          {!isLoading && rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center py-6 text-text-color text-[13px]">
                Tidak ada data pivot
              </TableCell>
            </TableRow>
          )}
        </TableBody>
        {!isLoading && rows.length > 0 && columns.some(col => col.footer) && (
          <TableFooter>
            <TableRow className="hover:bg-transparent bg-muted/50">
              {columns.map((col, idx) => (
                <TableCell key={idx} className="font-semibold text-foreground">
                  {col.footer ? col.footer(data) : ''}
                </TableCell>
              ))}
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  )
}
