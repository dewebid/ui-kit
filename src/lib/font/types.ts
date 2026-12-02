/**
 * Font Engine Types
 * Mendefinisikan struktur tipografi 4-Tier untuk seluruh sistem Deweb UI Kit.
 */

export type FontBrandSlot = 'font_1' | 'font_2' | 'font_3' | 'font_4' | (string & {})

export type FontThemeSlot = 'heading' | 'body' | 'accent' | 'mono' | (string & {})

export type FontSizeScale = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | (string & {})

export type FontWeightScale = 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold' | (string & {})

export interface FontDefinition {
  family: string
  size: string
  weight: string
}

export interface FontPreset {
  name: string
  brand: Record<string, string>
  theme: Record<string, string>
}

export interface FontConfig {
  brand: Record<string, string>
  scales: Record<string, string>
  weights: Record<string, string>
  theme: Record<string, string>
  elements: Record<string, FontDefinition>
  presets?: Record<string, FontPreset>
}

export type FontElementKey = 
  | 'base'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'small-text'
  | 'large-text'
  | 'logo'
  | 'button'
  | 'quote'
  | 'pullquote'
  | 'code'
  | 'caption'
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl'
  | (string & {})
