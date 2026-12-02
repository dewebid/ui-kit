import * as React from 'react'
import { cn } from '../../lib/utils'

export interface FormatCurrencyProps extends React.HTMLAttributes<HTMLSpanElement> {
  value: number | string
  currency?: string
  locale?: string
  showSymbol?: boolean
  minimumFractionDigits?: number
  maximumFractionDigits?: number
}

export function FormatCurrency({
  value,
  currency = 'IDR',
  locale = 'id-ID',
  showSymbol = true,
  minimumFractionDigits = 0,
  maximumFractionDigits = 2,
  className,
  ...props
}: FormatCurrencyProps) {
  const formattedValue = React.useMemo(() => {
    const num = typeof value === 'string' ? parseFloat(value) : value
    if (isNaN(num)) return String(value)

    const safeMax = Math.max(minimumFractionDigits, maximumFractionDigits)

    if (showSymbol) {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits,
        maximumFractionDigits: safeMax,
      }).format(num)
    } else {
      return new Intl.NumberFormat(locale, {
        style: 'decimal',
        minimumFractionDigits,
        maximumFractionDigits: safeMax,
      }).format(num)
    }
  }, [value, currency, locale, showSymbol, minimumFractionDigits, maximumFractionDigits])

  return (
    <span className={cn('whitespace-nowrap', className)} {...props}>
      {formattedValue}
    </span>
  )
}
