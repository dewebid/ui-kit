import * as React from 'react'
import { Card } from './card'
import { cn } from '../../lib/utils'

export interface CalendarProps {
  /** Tanggal untuk menentukan bulan yang ditampilkan (default: new Date()) */
  month?: Date
  /** Komponen untuk dirender di bagian kiri atas (header judul) */
  title?: React.ReactNode
  /** Class tambahan untuk Card wrapper */
  className?: string
  /** Fungsi untuk merender isi tiap sel (tanggal kalender) */
  renderDay?: (date: Date) => React.ReactNode
  /** Hari pertama dalam seminggu (0 = Minggu, 1 = Senin, dst). Default: 0 */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
}

const WEEKDAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export function Calendar({ month, title, className, renderDay, weekStartsOn = 0 }: CalendarProps) {
  const currentMonth = month || new Date()
  const viewYear = currentMonth.getFullYear()
  const viewMonth = currentMonth.getMonth()
  
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const firstWeekdayRaw = new Date(viewYear, viewMonth, 1).getDay()
  const firstWeekday = (firstWeekdayRaw - weekStartsOn + 7) % 7
  
  const cells: (number | null)[] = []
  for (let i = 0; i < firstWeekday; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  
  // Pad the grid to always have full rows (multiple of 7)
  while (cells.length % 7 !== 0) {
    cells.push(null)
  }

  const isToday = (d: number) => {
    const today = new Date()
    return (
      d === today.getDate() &&
      viewMonth === today.getMonth() &&
      viewYear === today.getFullYear()
    )
  }

  const shiftedLabels = [
    ...WEEKDAY_LABELS.slice(weekStartsOn),
    ...WEEKDAY_LABELS.slice(0, weekStartsOn)
  ]

  return (
    <Card className={cn('overflow-hidden', className)}>
      {title && (
        <div className="border-b border-[color:var(--color-border)] px-4 py-3 bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_4%)]">
          {typeof title === 'string' ? (
            <p className="text-[13.5px] font-semibold capitalize text-[color:var(--color-foreground)]">
              {title}
            </p>
          ) : (
            title
          )}
        </div>
      )}
      
      {/* Header Hari (styling menyerupai TableHeader & TableHead) */}
      <div className="grid grid-cols-7 border-b border-[color:var(--color-border)] bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_4%)]">
        {shiftedLabels.map((w) => (
          <div
            key={w}
            className="px-4 py-2 text-center text-[11.5px] font-semibold uppercase tracking-wide text-[color:var(--color-foreground)]"
          >
            {w}
          </div>
        ))}
      </div>
      
      {/* Grid Tanggal */}
      <div className="grid grid-cols-7 bg-[var(--color-card)] [&>div:nth-last-child(-n+7)]:border-b-0">
        {cells.map((d, i) => {
          const dateObj = d ? new Date(viewYear, viewMonth, d) : null
          
          return (
            <div
              key={i}
              className="min-h-[100px] border-b border-r border-[color:var(--color-border)] p-2 [&:nth-child(7n)]:border-r-0"
            >
              {d && dateObj && (
                <>
                  <div
                    className={cn(
                      'mb-1.5 flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-semibold',
                      isToday(d)
                        ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                        : 'text-foreground'
                    )}
                  >
                    {d}
                  </div>
                  {renderDay && <div className="flex flex-col gap-1">{renderDay(dateObj)}</div>}
                </>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
