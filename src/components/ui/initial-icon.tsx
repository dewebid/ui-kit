// @ts-nocheck
import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'
import type { DewebColor, DewebSize } from '../../lib/theme/types'

type LegacySize = 'default' | 'sm' | 'lg' | 'xl' | '2xl'

const initialIconVariants = cva(
  'inline-flex flex-shrink-0 items-center justify-center rounded-full',
  {
    variants: {
      color: {
        primary: 'bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)]',
        secondary: 'bg-[var(--color-secondary)] text-[color:var(--color-secondary-foreground)]',
        muted: 'bg-[var(--color-muted)] text-[color:var(--color-text-color)]',
        accent: 'bg-[var(--color-accent)] text-[color:var(--color-accent-foreground)]',
        success: 'bg-[var(--color-success)] text-[color:var(--color-success-foreground)]',
        danger: 'bg-[var(--color-danger)] text-[color:var(--color-danger-foreground)]',
        warning: 'bg-[var(--color-warning)] text-[color:var(--color-warning-foreground)]',
        info: 'bg-[var(--color-info)] text-[color:var(--color-info-foreground)]',
      },
      size: {
        xs: 'h-5 w-5 text-[8px] font-bold',
        sm: 'h-6 w-6 text-[9px] font-bold',
        md: 'h-8 w-8 text-[11px] font-bold',
        default: 'h-8 w-8 text-[11px] font-bold',
        lg: 'h-10 w-10 text-[13px] font-bold',
        xl: 'h-16 w-16 text-xl font-semibold',
        '2xl': 'h-20 w-20 text-2xl font-semibold',
      },
    },
    defaultVariants: {
      color: 'secondary',
      size: 'md',
    },
  },
)

export interface InitialIconProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'> {
  initials: string
  color?: DewebColor | 'muted'
  variant?: 'primary' | 'secondary' // Legacy compat
  size?: DewebSize | LegacySize
}

export const InitialIcon = React.forwardRef<HTMLDivElement, InitialIconProps>(
  ({ className, variant, color, size, initials, ...props }, ref) => {
    // Legacy variant intercept
    let finalColor = color
    if (variant === 'primary' || variant === 'secondary') {
      finalColor = variant as DewebColor
    }
    
    // Default sizes map
    let finalSize = size
    if (size === 'default') finalSize = 'md'

    return (
      <div
        className={cn(initialIconVariants({ color: finalColor as any, size: finalSize as any, className }))}
        ref={ref}
        {...props}
      >
        {initials}
      </div>
    )
  },
)
InitialIcon.displayName = 'InitialIcon'
