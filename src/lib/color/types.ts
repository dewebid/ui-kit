/** Brand color -- warna dinamis custom per brand (color_1, color_2, dst). */
export type BrandColorKey = string

/** Theme slot -- fungsional, tiap key MENUNJUK (alias) ke salah satu base color ATAU brand color. */
export type ThemeColorKey = 
  | 'primary' | 'primary-foreground' 
  | 'secondary' | 'secondary-foreground' 
  | 'success' | 'success-foreground' 
  | 'warning' | 'warning-foreground' 
  | 'danger' | 'danger-foreground' 
  | 'info' | 'info-foreground' 
  | 'background' | 'foreground' 
  | 'card' | 'card-foreground' 
  | 'border' | 'border-field-low' | 'border-field-normal' | 'border-field-high' | 'border-hover'
  | 'input' 
  | 'muted' | 'muted-foreground' | 'text-color'
  | 'accent' | 'accent-foreground' 
    | 'danger' | 'danger-foreground'
  | 'sidebar' | 'sidebar-foreground' | 'sidebar-border' | 'sidebar-accent'
  | 'tooltip' | 'tooltip-foreground'
  | 'loading' | 'loading-foreground'
  | 'tab' | 'tab-foreground'
  | 'datetime' | 'datetime-foreground'
  | 'filter' | 'filter-foreground'
  | 'skeleton' | 'skeleton-foreground'

export type ColorTone = 'lightest' | 'lighter' | 'light' | 'base' | 'dark' | 'darker' | 'dimmy' | 'text' | 'safe'

export interface GradientConfig {
  direction?: string
  from: string
  via?: string
  to: string
}

export type GradientKey = 'primary' | 'aurora' | 'brand' | 'sunset' | 'ocean' | 'emerald' | 'subtle' | (string & {})

