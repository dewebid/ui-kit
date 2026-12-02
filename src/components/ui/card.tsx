import * as React from 'react'
import { cn } from '../../lib/utils'
import type { DewebColor, DewebVariant, DewebRadius, DewebShadow } from '../../lib/theme/types'

export type CardPreset = 'default' | 'compact' | 'sidebar'

export interface CardContextValue {
  preset: CardPreset
}

export const CardContext = React.createContext<CardContextValue>({
  preset: 'default',
})

export const useCardContext = () => React.useContext(CardContext)

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: DewebColor
  variant?: DewebVariant
  radius?: DewebRadius
  shadow?: DewebShadow
  preset?: CardPreset
}

/**
 * Card polos -- TIDAK bergantung ke @deweb/dev-kit sama sekali, tetap
 * berfungsi penuh walau dev-kit tidak ter-install (lihat DEWEB_UI_KIT.md
 * soal independensi ui-kit). Untuk versi dengan prop `isLoading` otomatis
 * (butuh @deweb/dev-kit), import `Card` dari './card-skeleton-aware'
 * alih-alih dari sini -- konsumen yang memilih, bukan dipaksa dari sumbernya.
 */
const CardRoot = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, color, variant, radius, shadow, preset = 'default', children, ...props }, ref) => {
    
    // Default legacy mapping for Card
    const finalColor = color || 'default'
    const finalVariant = variant || 'outline' // legacy card is typically outline/bordered with bg-card
    
    // Radius classes
    const radiusMap: Record<DewebRadius, string> = {
      none: 'rounded-none',
      sm: 'rounded-sm',
      md: 'rounded-[var(--ui-card-radius,var(--ui-radius-md,8px))]',
      lg: 'rounded-[var(--ui-radius-lg,12px)]',
      full: 'rounded-full'
    }
    const radiusClass = radius ? radiusMap[radius] : 'rounded-[var(--ui-card-radius,var(--ui-radius-md,8px))]' // default rounded-md with preset fallback
  
    // Shadow classes
    const shadowMap: Record<DewebShadow, string> = {
      none: 'shadow-none',
      sm: 'shadow-sm',
      md: 'shadow-md',
      lg: 'shadow-lg',
      xl: 'shadow-xl'
    }
    const shadowClass = shadow ? shadowMap[shadow] : 'shadow-[var(--ui-card-shadow,var(--ui-shadow-sm))]' // Default shadow for cards with preset fallback

    let cvClass = ''
    const cName = finalColor === 'default' ? 'muted' : finalColor
    
    if (finalVariant === 'solid') {
      if (finalColor === 'default') {
        cvClass = 'bg-[var(--color-card)] text-[color:var(--color-card-foreground)] border-transparent'
      } else {
        cvClass = `bg-[var(--color-${cName})] text-[color:var(--color-${cName}-foreground)] border-transparent`
      }
    } else if (finalVariant === 'soft') {
      if (finalColor === 'default') {
        cvClass = 'bg-[var(--color-muted)]/50 text-[color:var(--color-foreground)] border-transparent'
      } else {
        cvClass = `bg-[var(--color-${cName}-dimmy)] text-[color:var(--color-${cName}-text)] border-transparent`
      }
    } else if (finalVariant === 'outline') {
      if (finalColor === 'default') {
         cvClass = 'bg-[var(--color-card)] text-[color:var(--color-card-foreground)] border-[length:var(--ui-border-width,1px)] border-solid border-[color:var(--color-border)]'
      } else {
         cvClass = `bg-transparent text-[color:var(--color-${cName}-text)] border-[length:var(--ui-border-width,1px)] border-solid border-[color:var(--color-${cName}-dark)]/50`
      }
    } else if (finalVariant === 'ghost') {
      cvClass = 'bg-transparent border-transparent'
    }

    return (
      <CardContext.Provider value={{ preset }}>
        <div
          ref={ref}
          className={cn(cvClass, radiusClass, shadowClass, className)}
          {...props}
        >
          {children}
        </div>
      </CardContext.Provider>
    )
  }
)
CardRoot.displayName = 'Card'

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { preset } = useCardContext()
    const isCompact = preset === 'compact' || preset === 'sidebar'
    return (
      <div
        ref={ref}
        className={cn(
          isCompact ? 'px-4 py-2.5' : 'px-5 py-3.5',
          'border-b border-[color:var(--color-border)]/60 flex items-center justify-between',
          className
        )}
        {...props}
      />
    )
  }
)
CardHeader.displayName = 'CardHeader'

export const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => {
    const { preset } = useCardContext()
    const isCompact = preset === 'compact' || preset === 'sidebar'
    return (
      <h3
        ref={ref}
        className={cn(
          isCompact ? 'text-[13.5px]' : 'text-[14.5px]',
          'font-bold leading-none text-[color:var(--color-foreground)]',
          className
        )}
        {...props}
      />
    )
  }
)
CardTitle.displayName = 'CardTitle'

export const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => {
    const { preset } = useCardContext()
    const isCompact = preset === 'compact' || preset === 'sidebar'
    return (
      <p
        ref={ref}
        className={cn(
          isCompact ? 'text-[11.5px] mt-0.5' : 'text-[12.5px] mt-1',
          'text-[color:var(--color-text-color)]',
          className
        )}
        {...props}
      />
    )
  }
)
CardDescription.displayName = 'CardDescription'

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { preset } = useCardContext()
    const isCompact = preset === 'compact' || preset === 'sidebar'
    return (
      <div
        ref={ref}
        className={cn(isCompact ? 'p-4' : 'p-5', className)}
        {...props}
      />
    )
  }
)
CardContent.displayName = 'CardContent'

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { preset } = useCardContext()
    const isCompact = preset === 'compact' || preset === 'sidebar'
    return (
      <div
        ref={ref}
        className={cn(
          isCompact ? 'px-4 py-2.5' : 'px-5 py-3',
          'border-t border-[color:var(--color-border)]/60 flex items-center justify-between',
          className
        )}
        {...props}
      />
    )
  }
)
CardFooter.displayName = 'CardFooter'

export interface CardFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode
  value?: React.ReactNode
  isEditing?: boolean
  input?: React.ReactNode
  children?: React.ReactNode
}

export const CardField = React.forwardRef<HTMLDivElement, CardFieldProps>(
  ({ label, value, isEditing = false, input, children, className, ...props }, ref) => {
    const { preset } = useCardContext()
    const isCompact = preset === 'compact' || preset === 'sidebar'

    return (
      <div ref={ref} className={cn('flex flex-col min-w-0', isCompact ? 'gap-0.5' : 'gap-1', className)} {...props}>
        {label && (
          <span className={cn('block font-normal text-[color:var(--color-text-color)] select-none', isCompact ? 'text-[11.5px]' : 'text-xs')}>
            {label}
          </span>
        )}
        {isEditing && input ? (
          input
        ) : children ? (
          children
        ) : (
          <span className={cn('font-medium text-[color:var(--color-foreground)] leading-normal truncate', isCompact ? 'text-[13px]' : 'text-sm')}>
            {value !== undefined && value !== null && value !== '' ? value : '—'}
          </span>
        )}
      </div>
    )
  }
)
CardField.displayName = 'CardField'

export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Content: CardContent,
  Footer: CardFooter,
  Field: CardField,
})
