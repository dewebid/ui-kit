import * as React from 'react'
import { cn } from '../../lib/utils'

export type DateFormatOptions = 'relative' | 'date' | 'datetime' | 'time'

export interface FormatDateProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Nilai tanggal: Date object, ISO String, MySQL string ("2026-08-11 12:00:00"), atau Timestamp */
  value: string | number | Date
  /**
   * Mode tampilan:
   * relative = "2 jam yang lalu"
   * date = "11 Agustus 2026"
   * datetime = "11 Agt 2026, 12:00"
   * time = "12:00"
   */
  format?: DateFormatOptions
  /** Bahasa lokalisasi (default: id-ID) */
  locale?: string
  /** Format 12 jam (AM/PM). Default mengikuti locale. */
  hour12?: boolean
}

/**
 * Fungsi murni (bukan komponen React) -- 2026-08-18, diekstrak dari `<FormatDate>` di
 * bawah supaya bisa dipakai di konteks yang butuh STRING langsung, bukan JSX. Contoh nyata
 * yang memicu ekstraksi: Recharts `XAxis`/`Tooltip` label butuh string biasa, bukan
 * komponen -- sebelum ini `OrchestratorOverviewPage.tsx` menulis ulang manual
 * `d.toLocaleTimeString('id-ID', {...})` sendiri di luar UI Kit. `<FormatDate>` sekarang
 * murni wrapper tipis di atas fungsi ini -- SATU sumber logic format, bukan 2 implementasi.
 */
export function formatDateValue(
  value: string | number | Date,
  format: DateFormatOptions = 'date',
  locale = 'id-ID',
  hour12?: boolean,
): string {
  if (!value) return ''

  let d: Date

  if (value instanceof Date) {
    d = value
  } else if (typeof value === 'number') {
    // Jika angka terlalu kecil (berarti second/detik UNIX timestamp), jadikan milidetik
    d = new Date(value < 10000000000 ? value * 1000 : value)
  } else {
    let strValue = String(value).trim()

    // Deteksi format DB MySQL (YYYY-MM-DD HH:mm:ss)
    // dan perbaiki spasi menjadi 'T' agar kompatibel dengan native Date JS
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(strValue)) {
      strValue = strValue.replace(' ', 'T') + 'Z'
    }

    d = new Date(strValue)
  }

  // Fallback jika format tidak bisa diparsing sama sekali
  if (isNaN(d.getTime())) {
    return String(value)
  }

  // Pemformatan 'time' (Jam:Menit)
  if (format === 'time') {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      hour12,
    }).format(d).replace(/\./g, ':')
  }

  // Pemformatan 'datetime' (11 Agt 2026, 12:00)
  if (format === 'datetime') {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12,
    }).format(d).replace(/\./g, ':')
  }

  // Pemformatan 'date' standar (11 Agustus 2026)
  if (format === 'date') {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d)
  }

  // Pemformatan 'relative' (Time Ago)
  const diffInMs = new Date().getTime() - d.getTime()
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))

  // Tanggal di masa depan (hindari error relative time minus)
  if (diffInMs < 0) {
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(d)
  }

  // Hari ini (hitung jam / menit)
  if (diffInDays === 0) {
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60))
    if (diffInHours === 0) {
      const diffInMins = Math.floor(diffInMs / (1000 * 60))
      if (diffInMins <= 1) return 'Baru saja'
      return `${diffInMins} menit yang lalu`
    }
    return `${diffInHours} jam yang lalu`
  }

  if (diffInDays === 1) return 'Kemarin'
  if (diffInDays < 7) return `${diffInDays} hari yang lalu`
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} minggu yang lalu`
  if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} bulan yang lalu`
  return `${Math.floor(diffInDays / 365)} tahun yang lalu`
}

export function FormatDate({
  value,
  format = 'date',
  locale = 'id-ID',
  hour12,
  className,
  ...props
}: FormatDateProps) {
  const displayDate = React.useMemo(
    () => formatDateValue(value, format, locale, hour12),
    [value, format, locale, hour12],
  )

  return (
    <span className={cn("", className)} {...props}>
      {displayDate}
    </span>
  )
}
