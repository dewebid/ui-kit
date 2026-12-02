import * as React from 'react'
import { Calendar } from '../calendar'
import { Button } from '../button'
import { Icon } from '../../../lib/icon/engine'
import { Badge } from '../badge'
import { cn } from '../../../lib/utils'

export interface CalendarEventData {
  id: string
  title: string
  date: Date | string
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'mist' | (string & {})
  subtitle?: string
  tooltip?: string
  onClick?: () => void
}

export interface DataViewCalendarProps<T> {
  viewId: string
  data: T[]
  isLoading?: boolean
  getEvent: (item: T) => CalendarEventData
  className?: string
}

export function DataViewCalendar<T>({ viewId, data, isLoading, getEvent, className }: DataViewCalendarProps<T>) {
  const [currentDate, setCurrentDate] = React.useState<Date>(new Date())

  const viewYear = currentDate.getFullYear()
  const viewMonth = currentDate.getMonth()

  const handlePrevMonth = () => setCurrentDate(new Date(viewYear, viewMonth - 1, 1))
  const handleNextMonth = () => setCurrentDate(new Date(viewYear, viewMonth + 1, 1))
  const handleToday = () => setCurrentDate(new Date())

  const events = React.useMemo(() => {
    return data.map(getEvent)
  }, [data, getEvent])

  const titleNode = (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center gap-2">
        <h3 className="text-[14.5px] font-bold text-[color:var(--color-foreground)]">
          {currentDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
        </h3>
        <Button variant="outline" size="xs" onClick={handleToday} className="text-[11px] h-6 px-2">
          Hari Ini
        </Button>
      </div>

      <div className="flex items-center gap-1">
        <Button variant="ghost" size="xs" onClick={handlePrevMonth} className="h-7 w-7 p-0" title="Bulan Sebelumnya">
          <Icon name="chevronLeft" size={16} />
        </Button>
        <Button variant="ghost" size="xs" onClick={handleNextMonth} className="h-7 w-7 p-0" title="Bulan Berikutnya">
          <Icon name="chevronRight" size={16} />
        </Button>
      </div>
    </div>
  )

  return (
    <div className={cn("w-full", className)}>
      <Calendar
        month={currentDate}
        title={titleNode}
        renderDay={(date) => {
          const y = date.getFullYear()
          const m = date.getMonth()
          const d = date.getDate()

          const dayEvents = events.filter((ev) => {
            const evDate = new Date(ev.date)
            return (
              evDate.getFullYear() === y &&
              evDate.getMonth() === m &&
              evDate.getDate() === d
            )
          })

          if (dayEvents.length === 0) return null

          const maxVisible = 2
          const visibleEvents = dayEvents.slice(0, maxVisible)
          const remaining = dayEvents.length - maxVisible

          return (
            <div className="flex flex-col gap-1 mt-1">
              {visibleEvents.map((ev) => (
                <div
                  key={ev.id}
                  onClick={(e) => {
                    if (ev.onClick) {
                      e.stopPropagation()
                      ev.onClick()
                    }
                  }}
                  className={cn(
                    "flex flex-col px-1.5 py-0.5 rounded text-[11px] font-medium leading-tight truncate transition-all",
                    ev.onClick ? "cursor-pointer hover:opacity-80 hover:shadow-xs" : "",
                    ev.color === 'success' ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50" :
                    ev.color === 'danger' ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50" :
                    ev.color === 'warning' ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50" :
                    ev.color === 'info' ? "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 border border-sky-200 dark:border-sky-800/50" :
                    "bg-[color-mix(in_srgb,var(--color-primary),transparent_90%)] text-[color:var(--color-primary)] border border-[color-mix(in_srgb,var(--color-primary),transparent_80%)]"
                  )}
                  title={ev.tooltip || ev.title}
                >
                  <span className="truncate">{ev.title}</span>
                  {ev.subtitle && <span className="text-[9.5px] opacity-75 truncate">{ev.subtitle}</span>}
                </div>
              ))}
              {remaining > 0 && (
                <span className="text-[10px] font-semibold text-[color:var(--color-text-color)] px-1">
                  +{remaining} lainnya
                </span>
              )}
            </div>
          )
        }}
      />
    </div>
  )
}
