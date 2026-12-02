import * as React from 'react'
import { cn } from '../../lib/utils'

export interface MenuProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'vertical' | 'horizontal'
}

/** Menu navigasi statis (sidebar/tab-like nav) -- beda dari Dropdown yang floating/toggle. */
export const Menu = React.forwardRef<HTMLDivElement, MenuProps>(
  ({ className, orientation = 'vertical', ...props }, ref) => (
    <div
      ref={ref}
      role="menu"
      className={cn('flex gap-1', orientation === 'vertical' ? 'flex-col' : 'flex-row items-center', className)}
      {...props}
    />
  ),
)
Menu.displayName = 'Menu'

export interface MenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode | string
  trailing?: React.ReactNode
  active?: boolean
  tagline?: string
  iconPosition?: 'left' | 'right' | 'top'
  badge?: React.ReactNode
  indicator?: boolean | IndicatorProps | React.ReactNode
}

import { Icon } from '../../lib/icon/engine'
import { Indicator, type IndicatorProps } from './indicator'

export const MenuItem = React.forwardRef<HTMLButtonElement, MenuItemProps>(
  ({ className, icon, trailing, active, disabled, tagline, iconPosition = 'left', badge, indicator, children, ...props }, ref) => {
    const renderIcon = () => {
      if (!icon) return null;
      if (typeof icon === 'string') return <Icon name={icon} className="h-4 w-4" />;
      return icon;
    };

    return (
    <button
      ref={ref}
      type="button"
      role="menuitem"
      disabled={disabled}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex rounded-md px-3 py-2 text-[13px] font-medium transition-colors',
        iconPosition === 'top' ? 'flex-col items-center justify-center text-center gap-1' : 'flex-row items-center gap-2.5 text-left',
        disabled
          ? 'cursor-not-allowed text-[color:var(--color-text-color)] opacity-50'
          : active
            ? 'bg-[var(--color-primary)]/10 text-[color:var(--color-primary)]'
            : 'text-[color:var(--color-text-color)] hover:bg-[var(--color-secondary)] hover:text-[color:var(--color-secondary-foreground)]',
        className,
      )}
      {...props}
    >
      {icon && iconPosition !== 'right' && <span className="flex h-4 w-4 flex-none items-center justify-center">{renderIcon()}</span>}
      
      <span className={cn("min-w-0 flex-1", iconPosition !== 'top' && "truncate")}>
        <div className={cn("flex items-center gap-1.5", iconPosition !== 'top' && "truncate")}>
          <span className={cn(iconPosition !== 'top' && "truncate")}>{children}</span>
          {badge && <span className="flex-none">{badge}</span>}
        </div>
        {tagline && <div className={cn("text-[11px] font-normal opacity-70", iconPosition !== 'top' && "truncate")}>{tagline}</div>}
      </span>

      {icon && iconPosition === 'right' && <span className="flex h-4 w-4 flex-none items-center justify-center">{renderIcon()}</span>}
      {trailing && <span className="flex-none">{trailing}</span>}
      
      {indicator && (
        <span className="absolute top-1.5 right-1.5 flex items-center justify-center pointer-events-none">
          {typeof indicator === 'boolean' ? (
            <Indicator dot color="danger" />
          ) : React.isValidElement(indicator) || typeof indicator === 'string' || typeof indicator === 'number' ? (
            indicator
          ) : (
            <Indicator dot={!('content' in (indicator as object)) && !('icon' in (indicator as object))} {...(indicator as IndicatorProps)} />
          )}
        </span>
      )}
    </button>
  )}
)
MenuItem.displayName = 'MenuItem'

export function MenuLabel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--color-text-color)] first:pt-0', className)}>{children}</div>
}

export function MenuSeparator({ className }: { className?: string }) {
  return <div className={cn('my-1.5 border-t border-[color:var(--color-border)]', className)} />
}
