import * as React from 'react'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table'

export interface TablePivotProps extends React.HTMLAttributes<HTMLDivElement> {
  data: any[]
  xAxisField: string
  yAxisField: string
  valueField: string
  aggregate?: 'sum' | 'count' | 'average'
  // opsional, formatting function
  formatValue?: (val: any) => React.ReactNode
}

export const TablePivot = React.forwardRef<HTMLDivElement, TablePivotProps>(
  ({ className, data, xAxisField, yAxisField, valueField, aggregate = 'sum', formatValue, ...props }, ref) => {
    
    // Extract unique X and Y categories
    const xCategories = Array.from(new Set(data.map(item => String(item[xAxisField] || 'Unknown')))).sort()
    const yCategories = Array.from(new Set(data.map(item => String(item[yAxisField] || 'Unknown')))).sort()

    // Build the pivot matrix
    const matrix: Record<string, Record<string, number>> = {}
    const yTotals: Record<string, number> = {}
    const xTotals: Record<string, number> = {}
    let grandTotal = 0

    yCategories.forEach(y => {
      matrix[y] = {}
      xCategories.forEach(x => {
        matrix[y][x] = 0
      })
      yTotals[y] = 0
    })

    xCategories.forEach(x => {
      xTotals[x] = 0
    })

    // Populate matrix
    data.forEach(item => {
      const x = String(item[xAxisField] || 'Unknown')
      const y = String(item[yAxisField] || 'Unknown')
      const val = Number(item[valueField]) || 0

      if (aggregate === 'count') {
        matrix[y][x] += 1
        yTotals[y] += 1
        xTotals[x] += 1
        grandTotal += 1
      } else if (aggregate === 'sum') {
        matrix[y][x] += val
        yTotals[y] += val
        xTotals[x] += val
        grandTotal += val
      }
      // Note: Average requires tracking sums and counts per cell, simplified for now
    })

    const displayValue = (val: number) => {
      return formatValue ? formatValue(val) : val
    }

    return (
      <div ref={ref} className={className} {...props}>
        <Table className="bg-background w-full">
          <TableHeader className="bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_3%)]">
            <TableRow>
              <TableHead className="font-semibold text-[color:var(--color-foreground)] border-r border-[color:var(--color-border)]">
                {yAxisField} \ {xAxisField}
              </TableHead>
              {xCategories.map(x => (
                <TableHead key={x} className="text-center font-medium border-r border-[color:var(--color-border)]">
                  {x}
                </TableHead>
              ))}
              <TableHead className="text-center font-bold text-[color:var(--color-foreground)]">
                Total
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {yCategories.map(y => (
              <TableRow key={y}>
                <TableCell className="font-medium bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_1%)] border-r border-[color:var(--color-border)]">
                  {y}
                </TableCell>
                {xCategories.map(x => (
                  <TableCell key={x} className="text-center border-r border-[color:var(--color-border)]">
                    {displayValue(matrix[y][x])}
                  </TableCell>
                ))}
                <TableCell className="text-center font-bold bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_2%)]">
                  {displayValue(yTotals[y])}
                </TableCell>
              </TableRow>
            ))}
            
            {/* Footer row for X totals */}
            <TableRow className="bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_3%)] hover:bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_3%)]">
              <TableCell className="font-bold border-r border-[color:var(--color-border)]">
                Grand Total
              </TableCell>
              {xCategories.map(x => (
                <TableCell key={x} className="text-center font-bold border-r border-[color:var(--color-border)]">
                  {displayValue(xTotals[x])}
                </TableCell>
              ))}
              <TableCell className="text-center font-black text-[color:var(--color-foreground)]">
                {displayValue(grandTotal)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    )
  }
)
TablePivot.displayName = 'TablePivot'
