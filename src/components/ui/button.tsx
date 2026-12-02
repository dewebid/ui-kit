import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '../../lib/utils'
import { fontStyle } from '../../lib/font/engine'
import type { DewebColor, DewebVariant, DewebSize, DewebRadius, DewebShadow } from '../../lib/theme/types'
import { useRipple, RippleEffect } from '../effect/action-animation'

import { Icon, type IconComponent } from '../../lib/icon'

// Legacy props compatibility
type LegacyVariant = 'default' | 'primary' | 'danger' | 'success' | 'info' | 'warning' | 'muted' | 'secondary' | 'outline' | 'ghost'
type LegacySize = 'default' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-md' | 'icon-lg' | 'icon-xl' | 'sm' | 'xs' | 'lg'

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  color?: DewebColor | 'muted'
  hoverColor?: DewebColor | 'muted'
  variant?: DewebVariant | LegacyVariant
  size?: DewebSize | LegacySize
  radius?: DewebRadius
  shadow?: DewebShadow
  asChild?: boolean
  isLoading?: boolean
  /** Teks pengganti saat loading (misal: "Menyimpan..."). Jika tidak diisi, teks/children default tetap tampil */
  loadingText?: React.ReactNode
  /** Icon kustom saat loading (default: spinner Lucide 'loader2') */
  loadingIcon?: React.ReactNode
  /** Icon di sebelah kiri teks (nama icon string seperti 'plus', 'pencil', atau node Icon) */
  icon?: boolean | IconComponent | string | React.ReactNode
  /** Icon di sebelah kanan teks */
  iconRight?: boolean | IconComponent | string | React.ReactNode
  isStuck?: boolean
}

// Utility to map legacy variants to standard
const legacyToColor: Record<string, DewebColor | 'muted'> = {
  danger: 'danger',
  success: 'success',
  info: 'info',
  warning: 'warning',
  muted: 'muted',
  secondary: 'secondary',
  primary: 'primary',
  default: 'primary' // legacy default was primary
}

export interface ButtonVariantsProps {
  color?: DewebColor | 'muted'
  hoverColor?: DewebColor | 'muted'
  variant?: DewebVariant | LegacyVariant
  size?: DewebSize | LegacySize
  radius?: DewebRadius
  shadow?: DewebShadow
  className?: string
  isStuck?: boolean
}

export const buttonVariants = ({ color, hoverColor, variant, size, radius, shadow, className, isStuck }: ButtonVariantsProps = {}) => {
  // 1. Intercept legacy variant
  let finalColor = color as DewebColor | 'muted' | undefined
  let finalVariant = variant as DewebVariant | 'outline' | 'ghost' | 'solid' | 'soft' | undefined
  
  if (typeof variant === 'string' && variant.startsWith('soft-')) {
    const extractedColor = variant.replace('soft-', '')
    finalVariant = 'soft'
    finalColor = (extractedColor === 'muted' || extractedColor === 'default' ? 'default' : extractedColor) as any
  } else if (variant && legacyToColor[variant]) {
    finalColor = finalColor || legacyToColor[variant]
    finalVariant = 'solid'
  }
  
  // Defaults
  if (!finalColor) {
    if (finalVariant === 'outline' || finalVariant === 'ghost') {
      finalColor = 'default'
    } else {
      finalColor = 'primary'
    }
  }
  finalVariant = finalVariant || 'solid'
  const finalSize = size || (isStuck ? 'sm' : 'md')
  
  // Base classes
  const gapClass = finalSize === 'xs' || finalSize === 'icon-xs' ? 'gap-1' : 'gap-1.5'
  const baseClasses = `inline-flex items-center justify-center ${gapClass} whitespace-nowrap transition-all duration-200 focus:outline-none focus:![box-shadow:0_0_0_var(--ui-focus-ring-width,3px)_var(--ui-focus-ring-color,var(--color-primary-dimmy))] focus:border-[color:var(--color-primary)] disabled:pointer-events-none disabled:opacity-50 select-none transform-gpu`
  
  // Color & Variant classes
  let cvClass = ''
  
  // Custom logic for muted and default colors to match legacy visually
  const isMuted = finalColor === 'muted'
  const cName = finalColor === 'default' ? 'muted' : finalColor
  const hName = hoverColor === 'default' ? 'muted' : hoverColor || cName
  
  if (finalVariant === 'solid') {
    if (isMuted || finalColor === 'default') {
      cvClass = `bg-[var(--color-muted)] text-[color:var(--color-text-color)] hover:opacity-80`
    } else {
      cvClass = `bg-[var(--color-${cName})] text-[color:var(--color-${cName}-foreground)] hover:bg-[var(--color-${hName}-darker)] hover:text-[color:var(--color-${hName}-foreground)]`
    }
  } else if (finalVariant === 'outline') {
    if (isMuted || finalColor === 'default') {
      cvClass = `bg-transparent text-[color:var(--color-input-foreground)] border-[length:var(--ui-border-width,1px)] border-solid [border-color:var(--ui-border-input,color-mix(in_srgb,var(--color-foreground)_20%,transparent))] hover:bg-hover hover:text-[color:var(--color-foreground)]`
    } else {
      cvClass = `bg-transparent text-[color:var(--color-${cName}-text)] border-[length:var(--ui-border-width,1px)] border-solid border-[color:color-mix(in_srgb,var(--color-${cName}-dark)_var(--ui-border-opacity,50%),transparent)] hover:bg-[var(--color-${hName})] hover:text-[color:var(--color-${hName}-foreground)] hover:border-[color:var(--color-${hName}-dark)]`
    }
  } else if (finalVariant === 'ghost') {
    if (isMuted || finalColor === 'default') {
      cvClass = `bg-transparent text-[color:var(--color-input-foreground)] hover:bg-hover hover:text-[color:var(--color-foreground)]`
    } else {
      cvClass = `bg-transparent text-[color:var(--color-${cName}-text)] hover:bg-[var(--color-${hName}-dimmy)] hover:text-[color:var(--color-${hName}-text)]`
    }
  } else if (finalVariant === 'soft') {
    if (isMuted || finalColor === 'default') {
      cvClass = `bg-[var(--color-foreground)]/[0.035] text-[color:var(--color-text-color)] hover:bg-[var(--color-foreground)]/[0.075] hover:text-[color:var(--color-foreground)]`
    } else {
      cvClass = `bg-[var(--color-${cName}-dimmy)] text-[color:var(--color-${cName}-text)] hover:opacity-80`
    }
  }
  
  // Size classes
  const sizeMap: Record<string, string> = {
    xs: 'h-[26px] px-2.5 text-[11.5px] font-medium leading-none',
    sm: 'h-[30px] px-3 text-[12.5px] font-medium leading-none',
    md: 'h-[34px] px-3.5 text-[13px] font-medium leading-none',
    default: 'h-[34px] px-3.5 text-[13px] font-medium leading-none', // legacy default
    lg: 'h-[40px] px-5 text-[14px] font-semibold leading-none',
    icon: 'h-[34px] w-[34px] shrink-0 p-0',
    'icon-xl': 'h-11 w-11 shrink-0 p-0',
    'icon-lg': 'h-10 w-10 shrink-0 p-0',
    'icon-md': 'h-[34px] w-[34px] shrink-0 p-0',
    'icon-sm': 'h-[30px] w-[30px] shrink-0 p-0',
    'icon-xs': 'h-[26px] w-[26px] shrink-0 p-0',
  }

  const sizeClass = sizeMap[finalSize] || sizeMap['md']

  // Radius classes
  const radiusMap: Record<DewebRadius, string> = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-[var(--ui-btn-radius,var(--ui-radius-md,8px))]',
    lg: 'rounded-lg',
    full: 'rounded-full'
  }
  const radiusClass = radius ? radiusMap[radius] : 'rounded-[var(--ui-btn-radius,var(--ui-radius-md,8px))]' // default rounded-md with preset fallback

  // Shadow classes
  const shadowMap: Record<DewebShadow, string> = {
    none: 'shadow-none',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl'
  }
  const shadowClass = shadow ? shadowMap[shadow] : 'shadow-[var(--ui-btn-shadow,none)]'

  return cn(baseClasses, cvClass, sizeClass, radiusClass, shadowClass, className)
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, color, hoverColor, variant, size, radius, shadow, style, asChild = false, isLoading = false, loadingText, loadingIcon, icon, iconRight, isStuck, children, disabled, onClick, ...props }, ref) => {
    
    const { ripples, onRippleClick } = useRipple()

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (isLoading) {
        e.preventDefault()
        e.stopPropagation()
        return
      }
      onRippleClick(e)
      if (onClick) {
        onClick(e)
      }
    }

    const stateClass = isLoading
      ? 'disabled:opacity-90 disabled:pointer-events-auto cursor-wait select-none'
      : ''
    const finalClassName = cn(
      'relative',
      buttonVariants({ color, hoverColor, variant, size, radius, shadow, className, isStuck }),
      stateClass
    )
    const fontDef = fontStyle('button')
    const finalStyle = {
      fontFamily: fontDef.fontFamily,
      fontWeight: fontDef.fontWeight,
      ...style,
    }

    const iconSizeMap: Record<string, number> = {
      xs: 12,
      sm: 13,
      md: 15,
      default: 15,
      lg: 18,
      xl: 20,
      icon: 15,
      'icon-xs': 12,
      'icon-sm': 13,
      'icon-md': 15,
      'icon-lg': 18,
      'icon-xl': 20,
    }
    const effectiveSize = size || (isStuck ? 'sm' : 'md')
    const finalIconSize = iconSizeMap[effectiveSize] || 15

    const renderIcon = (iconProp: any) => {
      if (!iconProp) return null
      if (typeof iconProp === 'string') {
        return <Icon name={iconProp} size={finalIconSize} className="shrink-0" />
      }
      if (React.isValidElement(iconProp)) {
        return React.cloneElement(iconProp as React.ReactElement<any>, {
          size: (iconProp.props as any).size || finalIconSize,
          className: cn("shrink-0", (iconProp.props as any).className)
        })
      }
      if (typeof iconProp === 'function' || (typeof iconProp === 'object' && iconProp !== null && ('render' in iconProp || (iconProp as any).$$typeof === Symbol.for('react.forward_ref')))) {
        const Comp = iconProp
        return <Comp className="shrink-0" size={finalIconSize} />
      }
      return null
    }

    // Auto-inject icon size to direct <Icon> children if not explicitly provided
    const formattedChildren = React.Children.map(children, child => {
      if (React.isValidElement(child) && ((child.type as any)?.name === 'Icon' || (child.props as any)?.name)) {
        if ((child.props as any).size === undefined) {
          return React.cloneElement(child as React.ReactElement<any>, {
            size: finalIconSize
          })
        }
      }
      return child
    })

    if (asChild) {
      if (React.isValidElement(children)) {
        return (
          <Slot
            className={finalClassName}
            style={finalStyle}
            ref={ref}
            // @ts-ignore Radix Slot TS issues with HTML attributes
            disabled={disabled || isLoading}
            aria-busy={isLoading ? 'true' : undefined}
            onClick={handleClick}
            {...props}
          >
            {React.cloneElement(children as React.ReactElement, undefined, 
              (children.props as any).children,
              <span className="absolute inset-0 overflow-hidden rounded-[inherit] pointer-events-none">
                <RippleEffect ripples={ripples} />
              </span>
            )}
          </Slot>
        )
      }
      return <Slot {...props}>{children}</Slot>
    }

    const isIconOnly = Boolean(
      (typeof effectiveSize === 'string' && (effectiveSize === 'icon' || effectiveSize.startsWith('icon-'))) ||
      (!children && (icon || iconRight))
    )
    const fallbackAriaLabel = isIconOnly 
      ? (typeof icon === 'string' ? `Tombol ${icon}` : typeof iconRight === 'string' ? `Tombol ${iconRight}` : 'Tombol aksi') 
      : undefined

    return (
      <button
        className={finalClassName}
        style={finalStyle}
        ref={ref}
        disabled={disabled || isLoading}
        aria-busy={isLoading ? 'true' : undefined}
        aria-disabled={disabled || isLoading ? 'true' : undefined}
        aria-label={props['aria-label'] || props.title || fallbackAriaLabel}
        onClick={handleClick}
        {...props}
      >
        {isLoading ? (
          loadingIcon || <Icon name="loader2" size={finalIconSize} className="shrink-0 animate-spin" />
        ) : (
          renderIcon(icon)
        )}
        {isLoading && loadingText !== undefined ? loadingText : formattedChildren}
        {!isLoading && renderIcon(iconRight)}
        <span className="absolute inset-0 overflow-hidden rounded-[inherit] pointer-events-none">
          <RippleEffect ripples={ripples} />
        </span>
      </button>
    )
  },
)
Button.displayName = 'Button'
