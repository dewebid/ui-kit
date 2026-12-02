import * as React from 'react'
import { cn } from '../../lib/utils'

export interface FormatNumberOptions {
  locale?: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  notation?: 'standard' | 'scientific' | 'engineering' | 'compact'
  compactDisplay?: 'short' | 'long'
}

export interface FormatNumberProps extends React.HTMLAttributes<HTMLSpanElement>, FormatNumberOptions {
  value: number | string
}

/**
 * Fungsi murni (bukan komponen React) -- 2026-08-18, diekstrak dari `<FormatNumber>` di
 * bawah supaya bisa dipakai di konteks yang butuh STRING langsung, bukan JSX. Contoh nyata
 * yang memicu ekstraksi: Recharts `<Tooltip formatter={...}>` butuh fungsi yang
 * mengembalikan string, bukan komponen -- sebelum ini tooltip chart menampilkan angka
 * mentah API tanpa pembulatan (`3.4588888888888896`) karena tidak ada cara pakai
 * `<FormatNumber>` di situ. `<FormatNumber>` sekarang murni wrapper tipis di atas fungsi
 * ini -- SATU sumber logic format, bukan 2 implementasi terpisah.
 */
export function formatNumberValue(value: number | string, options: FormatNumberOptions = {}): string {
  const {
    locale = 'id-ID',
    minimumFractionDigits = 0,
    maximumFractionDigits = 2,
    notation = 'standard',
    compactDisplay = 'short',
  } = options

  const num = typeof value === 'string' ? parseFloat(value) : value
  if (isNaN(num)) return String(value)

  const safeMax = Math.max(minimumFractionDigits, maximumFractionDigits)

  return new Intl.NumberFormat(locale, {
    style: 'decimal',
    minimumFractionDigits,
    maximumFractionDigits: safeMax,
    notation,
    compactDisplay,
  }).format(num)
}

export function FormatNumber({
  value,
  locale = 'id-ID',
  minimumFractionDigits = 0,
  maximumFractionDigits = 2,
  notation = 'standard',
  compactDisplay = 'short',
  className,
  ...props
}: FormatNumberProps) {
  const formattedValue = React.useMemo(
    () => formatNumberValue(value, { locale, minimumFractionDigits, maximumFractionDigits, notation, compactDisplay }),
    [value, locale, minimumFractionDigits, maximumFractionDigits, notation, compactDisplay],
  )

  return (
    <span className={cn('whitespace-nowrap', className)} {...props}>
      {formattedValue}
    </span>
  )
}
