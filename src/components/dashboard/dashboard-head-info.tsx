import * as React from 'react'
import { cn } from '../../lib/utils'
import { Icon } from '../../lib/icon/engine'
import type { DewebColor } from '../../lib/theme/types'

export interface DashboardHeadInfoItemConfig {
  id?: string
  /** Label metrik, misal: "Klien Aktif", "Total Pendapatan" */
  label: React.ReactNode
  /** Nilai lengkap metrik beserta satuannya, misal: "15 Klien", "1.060.000 Cr", "3 Baru" */
  value: React.ReactNode
  /** Nilai ringkas saat stuck (opsional, jika tidak diisi tetap memakai value) */
  compactValue?: React.ReactNode
  /** Warna tema opsional (dapat dipadukan dengan valueClassName) */
  color?: DewebColor | 'muted'
  /** Nama icon opsional */
  icon?: string
  /** Class styling tambahan untuk nilai */
  valueClassName?: string
  /** Aksi klik opsional */
  onClick?: () => void
}

export interface DashboardHeadInfoProps extends React.HTMLAttributes<HTMLDivElement> {
  items?: DashboardHeadInfoItemConfig[]
  isStuck?: boolean
  /** Maksimal item yang ditampilkan saat mode stuck/shrinked (default: 3) */
  maxStuckItems?: number
  /** Pemisah garis halus antar item saat mode stuck (default: true) */
  stuckDivider?: boolean
}

export const DashboardHeadInfo = React.forwardRef<HTMLDivElement, DashboardHeadInfoProps>(
  ({ items, isStuck, maxStuckItems = 3, stuckDivider = true, className, children, ...props }, ref) => {
    const visibleItems = React.useMemo(() => {
      if (!items) return []
      if (isStuck && maxStuckItems > 0 && items.length > maxStuckItems) {
        return items.slice(0, maxStuckItems)
      }
      return items
    }, [items, isStuck, maxStuckItems])

    return (
      <div 
        ref={ref} 
        className={cn(
          "hidden md:flex items-center justify-end transition-all duration-300 ml-auto",
          isStuck 
            ? (stuckDivider ? "gap-3 lg:gap-3.5" : "gap-4 lg:gap-5") 
            : "gap-6 lg:gap-8",
          className
        )} 
        {...props}
      >
        {visibleItems && visibleItems.length > 0 ? (
          visibleItems.map((item, idx) => (
            <React.Fragment key={item.id || idx}>
              {idx > 0 && isStuck && stuckDivider && (
                <span 
                  className="h-3 w-[1px] bg-[color:var(--color-border)] shrink-0 self-center opacity-80" 
                  aria-hidden="true" 
                />
              )}
              <DashboardHeadInfoItem
                label={item.label}
                value={item.value}
                compactValue={item.compactValue}
                color={item.color}
                icon={item.icon}
                valueClassName={item.valueClassName}
                onClick={item.onClick}
                isStuck={isStuck}
              />
            </React.Fragment>
          ))
        ) : (
          React.Children.map(children, (child, idx) => {
            if (isStuck && maxStuckItems > 0 && idx >= maxStuckItems) return null
            if (React.isValidElement(child)) {
              return (
                <React.Fragment key={idx}>
                  {idx > 0 && isStuck && stuckDivider && (
                    <span 
                      className="h-3 w-[1px] bg-[color:var(--color-border)] shrink-0 self-center opacity-80" 
                      aria-hidden="true" 
                    />
                  )}
                  {React.cloneElement(child, { isStuck } as any)}
                </React.Fragment>
              )
            }
            return child
          })
        )}
      </div>
    )
  }
)
DashboardHeadInfo.displayName = 'DashboardHeadInfo'

export interface DashboardHeadInfoItemProps extends React.HTMLAttributes<HTMLDivElement> {
  label: React.ReactNode
  value: React.ReactNode
  compactValue?: React.ReactNode
  color?: DewebColor | 'muted'
  icon?: string
  valueClassName?: string
  isStuck?: boolean
}

export const DashboardHeadInfoItem = React.forwardRef<HTMLDivElement, DashboardHeadInfoItemProps>(
  ({ label, value, compactValue, color, icon, valueClassName, isStuck, className, onClick, ...props }, ref) => {
    const displayValue = (isStuck && compactValue) ? compactValue : value

    return (
      <div 
        ref={ref} 
        className={cn(
          "flex flex-col justify-center items-end text-right transition-all duration-300",
          isStuck ? "w-auto shrink-0" : "w-auto",
          onClick && "cursor-pointer select-none",
          className
        )} 
        onClick={onClick}
        {...props}
      >
        {/* Judul Info (Label): Hilang saat isStuck agar lebar kontainer murni mengikuti nilai metrik (tidak mewarisi lebar judul) */}
        <div className={cn(
          "overflow-hidden text-right w-full",
          isStuck ? "hidden" : "block mb-0.5"
        )}>
          <span className="text-[10px] font-bold text-[color:var(--color-muted-foreground)] uppercase tracking-wider block truncate text-right">
            {label}
          </span>
        </div>

        {/* Value Info: Rata kanan dan proporsional murni sesuai nilai */}
        <div className="flex items-center justify-end gap-1.5 transition-all duration-300 w-auto text-right">
          {icon && (
            <Icon 
              name={icon} 
              size={isStuck ? 13 : 15} 
              className="text-[color:var(--color-muted-foreground)] shrink-0 transition-all duration-300" 
            />
          )}
          <span 
            className={cn(
              "transition-all duration-300 truncate text-[color:var(--color-foreground)] leading-tight text-right",
              isStuck ? "text-[12.5px] md:text-[13.5px] font-semibold" : "text-base font-bold",
              valueClassName
            )}
          >
            {displayValue}
          </span>
        </div>
      </div>
    )
  }
)
DashboardHeadInfoItem.displayName = 'DashboardHeadInfoItem'
