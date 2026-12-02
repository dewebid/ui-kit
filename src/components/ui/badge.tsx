import * as React from 'react'
import { cn } from '../../lib/utils'
import type { DewebColor, DewebVariant, DewebRadius } from '../../lib/theme/types'

export type BadgeSize = 'xs' | 'sm' | 'md' | 'lg'

const BADGE_BASE = 'inline-flex items-center justify-center font-semibold whitespace-nowrap shrink-0 transition-colors'

const BADGE_SIZES: Record<BadgeSize, string> = {
  xs: 'px-2 py-0.5 text-[11px] leading-tight',
  sm: 'px-2.5 py-0.5 text-[11.5px] leading-tight',
  md: 'px-2.5 py-0.5 text-xs leading-normal',
  lg: 'px-3 py-1 text-[13px] leading-normal',
}

// Legacy compatibility
type LegacyVariant = 'default' | 'primary' | 'secondary' | 'muted' | 'success' | 'warning' | 'danger' | 'info'

export interface BadgeProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'color'> {
  color?: DewebColor | 'muted'
  variant?: DewebVariant | LegacyVariant
  size?: BadgeSize
  radius?: DewebRadius
}

const legacyToColor: Record<string, DewebColor | 'muted'> = {
  danger: 'danger',
  success: 'success',
  warning: 'warning',
  info: 'info',
  secondary: 'secondary',
  muted: 'muted',
  primary: 'primary',
  default: 'primary'
}

const SOLID_CLASSES: Record<string, string> = {
  primary: 'bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)]',
  secondary: 'bg-[var(--color-secondary)] text-[color:var(--color-secondary-foreground)]',
  accent: 'bg-[var(--color-accent)] text-[color:var(--color-accent-foreground)]',
  success: 'bg-[var(--color-success)] text-[color:var(--color-success-foreground)]',
  warning: 'bg-[var(--color-warning)] text-[color:var(--color-warning-foreground)]',
  danger: 'bg-[var(--color-danger)] text-[color:var(--color-danger-foreground)]',
  info: 'bg-[var(--color-info)] text-[color:var(--color-info-foreground)]',
  muted: 'bg-[var(--color-muted)] text-[color:var(--color-text-color)]',
  default: 'bg-[var(--color-muted)] text-[color:var(--color-text-color)]',
}

const SOFT_CLASSES: Record<string, string> = {
  primary: 'bg-[var(--color-primary-dimmy)] text-[color:var(--color-primary-text)]',
  secondary: 'bg-[var(--color-secondary-dimmy)] text-[color:var(--color-secondary-text)]',
  accent: 'bg-[var(--color-accent-dimmy)] text-[color:var(--color-accent-text)]',
  success: 'bg-[var(--color-success-dimmy)] text-[color:var(--color-success-text)]',
  warning: 'bg-[var(--color-warning-dimmy)] text-[color:var(--color-warning-text)]',
  danger: 'bg-[var(--color-danger-dimmy)] text-[color:var(--color-danger-text)]',
  info: 'bg-[var(--color-info-dimmy)] text-[color:var(--color-info-text)]',
  muted: 'bg-[var(--color-muted-light)] text-[color:var(--color-muted-text)]',
  default: 'bg-[var(--color-muted-light)] text-[color:var(--color-muted-text)]',
}

const OUTLINE_CLASSES: Record<string, string> = {
  primary: 'bg-transparent text-[color:var(--color-primary-darker)] border border-[color:var(--color-primary)]',
  secondary: 'bg-transparent text-[color:var(--color-secondary-darker)] border border-[color:var(--color-secondary)]',
  accent: 'bg-transparent text-[color:var(--color-accent-darker)] border border-[color:var(--color-accent)]',
  success: 'bg-transparent text-[color:var(--color-success-darker)] border border-[color:var(--color-success)]',
  warning: 'bg-transparent text-[color:var(--color-warning-text)] border border-[color:var(--color-warning)]',
  danger: 'bg-transparent text-[color:var(--color-danger-darker)] border border-[color:var(--color-danger)]',
  info: 'bg-transparent text-[color:var(--color-info-darker)] border border-[color:var(--color-info)]',
  muted: 'bg-transparent text-[color:var(--color-foreground)] border border-[color:var(--color-border-field-normal)]',
  default: 'bg-transparent text-[color:var(--color-foreground)] border border-[color:var(--color-border-field-normal)]',
}

const resolveStyles = (colorProp: string | undefined, variantProp: string | undefined) => {
  let finalColor = colorProp as DewebColor | 'muted' | undefined
  let finalVariant = variantProp as DewebVariant | 'solid' | 'soft' | 'outline' | undefined
  
  if (variantProp && legacyToColor[variantProp]) {
    finalColor = finalColor || legacyToColor[variantProp]
    if (['success', 'warning', 'danger', 'info'].includes(variantProp)) {
      finalVariant = 'soft'
    } else {
      finalVariant = 'solid'
    }
  }

  finalColor = finalColor || 'primary'
  finalVariant = finalVariant || 'soft'

  if (!variantProp && !colorProp) {
    finalVariant = 'solid'
  }

  const cName = finalColor === 'default' ? 'muted' : finalColor

  if (finalVariant === 'solid') {
    return SOLID_CLASSES[cName] || `bg-[var(--color-${cName})] text-[color:var(--color-${cName}-foreground)]`
  }
  if (finalVariant === 'soft') {
    return SOFT_CLASSES[cName] || `bg-[var(--color-${cName}-dimmy)] text-[color:var(--color-${cName}-text)]`
  }
  if (finalVariant === 'outline') {
    return OUTLINE_CLASSES[cName] || `bg-transparent text-[color:var(--color-${cName}-text)] border border-[color:var(--color-${cName})]`
  }

  return ''
}

const radiusMap: Record<DewebRadius, string> = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full'
}

export function Badge({ className, color, variant, size = 'md', radius, style, ...props }: BadgeProps) {
  const variantClassName = resolveStyles(color as string, variant as string)
  const sizeClassName = BADGE_SIZES[size] || BADGE_SIZES.md
  const radiusClassName = radius ? radiusMap[radius] : 'rounded-[var(--ui-badge-radius,9999px)]'
  return (
    <span
      className={cn(BADGE_BASE, radiusClassName, sizeClassName, variantClassName, className)}
      style={{ whiteSpace: 'nowrap', ...style }}
      {...props}
    />
  )
}

/** Peta status umum (order/invoice/subscription/payment) -> variant badge yang konsisten. */
const STATUS_VARIANT: Record<string, BadgeProps> = {
  active: { color: 'success', variant: 'soft' },
  paid: { color: 'success', variant: 'soft' },
  success: { color: 'success', variant: 'soft' },
  sent: { color: 'info', variant: 'soft' },
  pending: { color: 'warning', variant: 'soft' },
  draft: { color: 'secondary', variant: 'solid' },
  suspended: { color: 'muted', variant: 'solid' },
  archived: { color: 'muted', variant: 'solid' },
  overdue: { color: 'danger', variant: 'soft' },
  failed: { color: 'danger', variant: 'soft' },
  cancelled: { color: 'danger', variant: 'soft' },
  refunded: { color: 'danger', variant: 'soft' },
  expired: { color: 'danger', variant: 'soft' },
  terminated: { color: 'danger', variant: 'soft' },
  error: { color: 'danger', variant: 'soft' },
  running: { color: 'success', variant: 'soft' },
  stopped: { color: 'muted', variant: 'soft' },
  unhealthy: { color: 'danger', variant: 'soft' },
  crashed: { color: 'danger', variant: 'soft' },
  offline: { color: 'danger', variant: 'soft' },
}

export function StatusBadge({ status }: { status: string }) {
  const normalized = (status || '').toLowerCase()
  const props = STATUS_VARIANT[normalized] ?? { color: 'secondary', variant: 'solid' }
  return (
    <Badge {...props} className="capitalize">
      {status}
    </Badge>
  )
}
