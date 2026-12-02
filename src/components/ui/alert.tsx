// @ts-nocheck
import * as React from 'react'
import { Icon } from '../../lib/icon'
import type { DewebColor, DewebVariant, DewebShadow, DewebRadius } from '../../lib/theme/types'
import { cn } from '../../lib/utils'

/** Diadaptasi dari Cyclopedia-New/app/components/ui/Alert.tsx. */
export interface AlertProps {
  color?: DewebColor | 'error' | 'default'
  type?: DewebColor | 'error' | 'default' // Legacy alias for color
  title?: string
  children?: React.ReactNode
  className?: string
  /** Render tombol X (kanan-atas) -- panggil ini saat diklik. */
  onDismiss?: () => void
  /** Auto-panggil `onDismiss` setelah N milidetik */
  autoDismissMs?: number
  /** Varian tampilan: 'soft' (default, bg dimmy) atau 'solid' (bg base color). */
  variant?: DewebVariant | 'solid' | 'soft'
  radius?: DewebRadius
  shadow?: DewebShadow
  /** Custom icon name dari resolver icon. Gunakan null untuk menonaktifkan icon bawaan. */
  icon?: string | null
  /** Slot elemen aksi atau tombol di sebelah kanan */
  action?: React.ReactNode
  /** Ukuran alert: 'xs' | 'sm' | 'md' | 'lg'. Default: 'md'. */
  size?: 'xs' | 'sm' | 'md' | 'lg'
}

const STYLES = {
  default: { bg: 'bg-[var(--color-muted)]/50', border: 'border-[color:var(--color-border)]', iconKey: 'info', iconColor: 'text-[color:var(--color-muted-foreground)]', title: 'text-[color:var(--color-foreground)]', body: 'text-[color:var(--color-muted-foreground)]' },
  primary: { bg: 'bg-[var(--color-primary-dimmy)]', border: 'border-[color:var(--color-primary-text)]/20', iconKey: 'info', iconColor: 'text-[color:var(--color-primary-text)]', title: 'text-[color:var(--color-primary-text)]', body: 'text-[color:var(--color-primary-text)]' },
  secondary: { bg: 'bg-[var(--color-secondary-dimmy)]', border: 'border-[color:var(--color-secondary-text)]/20', iconKey: 'info', iconColor: 'text-[color:var(--color-secondary-text)]', title: 'text-[color:var(--color-secondary-text)]', body: 'text-[color:var(--color-secondary-text)]' },
  accent: { bg: 'bg-[var(--color-accent-dimmy)]', border: 'border-[color:var(--color-accent-text)]/20', iconKey: 'info', iconColor: 'text-[color:var(--color-accent-text)]', title: 'text-[color:var(--color-accent-text)]', body: 'text-[color:var(--color-accent-text)]' },
  success: { bg: 'bg-[var(--color-success-dimmy)]', border: 'border-[color:var(--color-success-text)]/20', iconKey: 'statusSuccess', iconColor: 'text-[color:var(--color-success-text)]', title: 'text-[color:var(--color-success-text)]', body: 'text-[color:var(--color-success-text)]' },
  danger: { bg: 'bg-[var(--color-danger-dimmy)]', border: 'border-[color:var(--color-danger-text)]/20', iconKey: 'statusError', iconColor: 'text-[color:var(--color-danger-text)]', title: 'text-[color:var(--color-danger-text)]', body: 'text-[color:var(--color-danger-text)]' },
  warning: { bg: 'bg-[var(--color-warning-dimmy)]', border: 'border-[color:var(--color-warning-text)]/40', iconKey: 'statusWarning', iconColor: 'text-[color:var(--color-warning-text)]', title: 'text-[color:var(--color-warning-text)]', body: 'text-[color:var(--color-warning-text)]' },
  info: { bg: 'bg-[var(--color-info-dimmy)]', border: 'border-[color:var(--color-info-text)]/20', iconKey: 'statusInfo', iconColor: 'text-[color:var(--color-info-text)]', title: 'text-[color:var(--color-info-text)]', body: 'text-[color:var(--color-info-text)]' },
} as const

// Mapping legacy error -> danger
const MAP_COLOR = (col: string): keyof typeof STYLES => {
  if (col === 'error') return 'danger'
  if (col in STYLES) return col as keyof typeof STYLES
  return 'default'
}

export function Alert({
  type,
  color,
  title,
  children,
  className,
  onDismiss,
  autoDismissMs,
  variant = 'soft',
  radius,
  shadow,
  icon,
  action,
  size = 'md',
}: AlertProps) {
  // Legacy backward compatibility: use type if color is not provided
  const finalColor = MAP_COLOR((color || type || 'default') as string)
  const style = STYLES[finalColor]

  React.useEffect(() => {
    if (!autoDismissMs || !onDismiss) return
    const timer = setTimeout(onDismiss, autoDismissMs)
    return () => clearTimeout(timer)
  }, [autoDismissMs, onDismiss])

  // Radius classes
  const radiusMap: Record<DewebRadius, string> = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    full: 'rounded-full',
  }
  const radiusClass = radius ? radiusMap[radius] : 'rounded-md' // default rounded-md

  // Shadow classes
  const shadowMap: Record<DewebShadow, string> = {
    none: 'shadow-none',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
  }
  const shadowClass = shadow ? shadowMap[shadow] : ''

  const cName = finalColor === 'default' ? 'muted' : finalColor
  let containerVariant = ''
  let titleVariant = style.title
  let bodyVariant = style.body
  let iconVariant = style.iconColor

  let containerStyle: React.CSSProperties | undefined = undefined
  let titleStyle: React.CSSProperties | undefined = undefined
  let bodyStyle: React.CSSProperties | undefined = undefined
  let iconStyle: React.CSSProperties | undefined = undefined

  if (variant === 'solid') {
    if (finalColor === 'default') {
      containerVariant = `border-transparent`
      containerStyle = {
        backgroundColor: 'var(--color-muted)',
        color: 'var(--color-text-color)',
      }
      titleVariant = ''
      titleStyle = { color: 'var(--color-text-color)' }
      bodyVariant = 'opacity-80'
      bodyStyle = { color: 'var(--color-text-color)' }
      iconVariant = ''
      iconStyle = { color: 'var(--color-text-color)' }
    } else {
      containerVariant = `border-transparent`
      containerStyle = {
        backgroundColor: `var(--color-${cName})`,
        color: `var(--color-${cName}-foreground)`,
      }
      titleVariant = ''
      titleStyle = { color: `var(--color-${cName}-foreground)` }
      bodyVariant = 'opacity-90'
      bodyStyle = { color: `var(--color-${cName}-foreground)` }
      iconVariant = ''
      iconStyle = { color: `var(--color-${cName}-foreground)` }
    }
  } else if (variant === 'outline') {
    if (finalColor === 'default') {
      containerVariant = `bg-transparent border-[color:var(--color-background-foreground)]/50`
    } else {
      containerVariant = `bg-transparent`
      containerStyle = {
        borderColor: `color-mix(in srgb, var(--color-${cName}-dark) 50%, transparent)`,
      }
      titleVariant = ''
      titleStyle = { color: `var(--color-${cName}-text)` }
      bodyVariant = 'opacity-90'
      bodyStyle = { color: `var(--color-${cName}-text)` }
      iconVariant = ''
      iconStyle = { color: `var(--color-${cName}-text)` }
    }
  } else if (variant === 'ghost') {
    containerVariant = `bg-transparent border-transparent`
  } else {
    // soft
    containerVariant = `${style.bg} ${style.border}`
    if (finalColor !== 'default') {
      containerStyle = {
        backgroundColor: `var(--color-${cName}-dimmy, color-mix(in srgb, var(--color-${cName}, currentColor) 8%, transparent))`,
        borderColor: `color-mix(in srgb, var(--color-${cName}-dark, var(--color-${cName}, currentColor)) 25%, transparent)`,
        ...containerStyle,
      }
      titleStyle = { color: `var(--color-${cName}-text, var(--color-${cName}, currentColor))`, ...titleStyle }
      bodyStyle = { color: `var(--color-${cName}-text, var(--color-${cName}, currentColor))`, ...bodyStyle }
      iconStyle = { color: `var(--color-${cName}-text, var(--color-${cName}, currentColor))`, ...iconStyle }
    } else {
      containerStyle = {
        backgroundColor: `var(--color-muted, var(--color-secondary, color-mix(in srgb, var(--color-foreground, currentColor) 5%, var(--color-background, transparent))))`,
        borderColor: `var(--color-border, color-mix(in srgb, var(--color-foreground, currentColor) 15%, transparent))`,
        ...containerStyle,
      }
      titleStyle = { color: `var(--color-foreground, currentColor)`, ...titleStyle }
      bodyStyle = { color: `var(--color-muted-foreground, currentColor)`, ...bodyStyle }
      iconStyle = { color: `var(--color-muted-foreground, currentColor)`, ...iconStyle }
    }
  }

  const iconName = icon !== undefined ? icon : style.iconKey
  const isXs = size === 'xs'
  const isSm = size === 'sm' || isXs
  const isLg = size === 'lg'
  const paddingClass = isXs ? 'py-1.5 px-2.5 gap-2 text-[11px]' : isSm ? 'py-2 px-3 gap-2 text-xs' : isLg ? 'p-5 gap-3.5 text-sm' : 'p-4 gap-3 text-[13px]'
  const iconSize = isXs ? 14 : isSm ? 15 : isLg ? 20 : 18
  const hasMultiLine = Boolean(title && children)

  return (
    <div 
      role="alert"
      style={containerStyle}
      className={cn('relative w-full border flex', hasMultiLine ? 'items-start' : 'items-center', paddingClass, radiusClass, shadowClass, containerVariant, className)}
    >
      {iconName && <Icon name={iconName} style={iconStyle} className={cn(hasMultiLine ? 'mt-[2px] shrink-0' : 'shrink-0', iconVariant)} size={iconSize} />}
      <div className="flex-1 flex flex-col gap-0.5 min-w-0">
        {title && <h5 style={titleStyle} className={cn('font-semibold leading-tight', isXs ? 'text-[11px]' : isSm ? 'text-xs' : isLg ? 'text-base' : 'text-[13.5px]', titleVariant)}>{title}</h5>}
        {children && <div style={bodyStyle} className={cn('leading-relaxed', isXs ? 'text-[11px]' : isSm ? 'text-xs' : isLg ? 'text-sm' : 'text-[13px]', bodyVariant)}>{children}</div>}
      </div>
      {action && <div className="ml-auto shrink-0 flex items-center gap-2">{action}</div>}
      {onDismiss && (
        <button
          type="button"
          aria-label="Tutup notifikasi"
          onClick={onDismiss}
          style={iconStyle}
          className={cn(
            'rounded-md p-1 opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-offset-2 shrink-0 ml-1',
            iconVariant,
            finalColor === 'default' ? 'focus:ring-[var(--color-border)]' : `focus:ring-[var(--color-${cName}-text)]`
          )}
        >
          <Icon name="close" size={isSm ? 14 : 16} />
        </button>
      )}
    </div>
  )
}

