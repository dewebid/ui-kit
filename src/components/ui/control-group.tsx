import * as React from 'react'
import { cn } from '../../lib/utils'
import type { DewebRadius } from '../../lib/theme/types'

export interface ControlGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Ukuran ketinggian baris (diselaraskan 1:1 dengan Button dan Input UI Kit) */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'auto'
  /** Kelengkungan sudut (default: 'md') */
  radius?: DewebRadius
  /** Varian visual tampilan:
   * - 'default': Background warna input (inverse/recessed) dengan border input halus (gaya SelectGroup)
   * - 'card': Background card solid dengan border standar
   * - 'soft': Background muted halus
   * - 'ghost': Transparan tanpa garis tepi
   */
  variant?: 'default' | 'card' | 'soft' | 'ghost'
  /** Lebar kontainer: 'auto' | 'full' | 'fit' (default: 'fit' atau mengikuti fullWidth) */
  width?: 'auto' | 'full' | 'fit'
  /** Lebar penuh 100% kontainer (shorthand untuk width="full") */
  fullWidth?: boolean
  /** Mode tata letak:
   * - 'flex': Standar flexbox (inline-flex atau flex)
   * - 'between': Split sisi kanan & kiri secara otomatis (w-full justify-between)
   * - 'grid': Tata letak grid (dapat diatur kolomnya via prop `cols`)
   */
  layout?: 'flex' | 'between' | 'grid'
  /** Jumlah kolom jika layout="grid" (default: 2) */
  cols?: 1 | 2 | 3 | 4 | 5 | 6 | 12
  /** Perataan konten di dalam group (pada mode flex) */
  justify?: 'start' | 'center' | 'between' | 'end'
  /** Jarak antar elemen di dalam group */
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg'
}

/**
 * ControlGroup — Kontainer wrapper mini serbaguna (Inline Box / Recessed Bar)
 * 
 * Didesain khusus dengan latar belakang `var(--color-input)` (inverse dari Card)
 * dengan standar ukuran yang presisi seragam dengan Input, Button, dan SelectGroup.
 * Cocok digunakan sebagai wadah Breadcrumb, Action Button mini, View Switcher, dsb.
 */
export const ControlGroup = React.forwardRef<HTMLDivElement, ControlGroupProps>(
  (
    {
      children,
      size = 'md',
      radius = 'md',
      variant = 'default',
      width,
      fullWidth = false,
      layout = 'flex',
      cols = 2,
      justify = 'start',
      gap = 'xs',
      className = '',
      ...props
    },
    ref
  ) => {
    // Sizing baris yang sinkron dengan Button dan Input UI Kit
    const sizeClasses = {
      xs: 'h-[24px] px-1.5 py-0.5 text-xs',
      sm: 'h-[30px] px-2 py-0.5 text-xs',
      md: 'h-[36px] px-2.5 py-1 text-xs',
      lg: 'h-[42px] px-3 py-1.5 text-sm',
      auto: 'h-auto py-1 px-2.5 text-xs',
    }[size]

    // Radius mapping
    const radiusMap: Record<DewebRadius, string> = {
      none: 'rounded-none',
      sm: 'rounded-sm',
      md: 'rounded-md',
      lg: 'rounded-lg',
      full: 'rounded-full',
    }
    const radiusClass = radius ? radiusMap[radius] : 'rounded-md'

    // Gap mapping
    const gapMap = {
      none: 'gap-0',
      xs: 'gap-1',
      sm: 'gap-1.5',
      md: 'gap-2',
      lg: 'gap-3',
    }[gap]

    // Justify mapping
    const justifyMap = {
      start: 'justify-start',
      center: 'justify-center',
      between: 'justify-between',
      end: 'justify-end',
    }[justify]

    // Width resolution
    const isFull = fullWidth || width === 'full' || layout === 'between'
    const isAuto = width === 'auto'
    const widthClass = isFull ? 'w-full' : isAuto ? 'w-auto' : 'w-fit'

    // Grid columns mapping
    const gridColsMap: Record<number, string> = {
      1: 'grid-cols-1',
      2: 'grid-cols-2',
      3: 'grid-cols-3',
      4: 'grid-cols-4',
      5: 'grid-cols-5',
      6: 'grid-cols-6',
      12: 'grid-cols-12',
    }

    // Layout resolution
    let layoutClasses = ''
    if (layout === 'grid') {
      layoutClasses = cn('grid items-center', gridColsMap[cols] || 'grid-cols-2', widthClass)
    } else if (layout === 'between') {
      layoutClasses = cn('flex items-center justify-between w-full')
    } else {
      layoutClasses = cn(
        'items-center',
        isFull ? 'flex w-full' : 'inline-flex',
        widthClass,
        justifyMap
      )
    }

    // Variant visual styles
    const variantStyles = {
      default:
        'bg-[var(--color-input)] [border-width:var(--ui-border-width,1px)] border-solid [border-color:var(--ui-border-input,color-mix(in_srgb,var(--color-foreground)_20%,transparent))] text-[color:var(--color-foreground)]',
      card: 'bg-card border border-border shadow-xs text-foreground',
      soft: 'bg-muted/40 border border-border/40 text-foreground',
      ghost: 'bg-transparent border-transparent text-foreground',
    }[variant]

    return (
      <div
        ref={ref}
        className={cn(
          'relative overflow-hidden transition-all duration-200 select-none max-w-full',
          layoutClasses,
          sizeClasses,
          radiusClass,
          gapMap,
          variantStyles,
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

ControlGroup.displayName = 'ControlGroup'
