import fontConfig from '../../config/font.json'
import type { FontDefinition, FontPreset } from './types'

/** Brand font slots bawaan (font_1 s/d font_4) */
export const DEFAULT_FONT_BRAND: Record<string, string> = fontConfig?.brand || {}

/** Skala ukuran bawaan (xs s/d 3xl) */
export const DEFAULT_FONT_SCALES: Record<string, string> = fontConfig?.scales || {}

/** Skala bobot bawaan (regular s/d extrabold) */
export const DEFAULT_FONT_WEIGHTS: Record<string, string> = fontConfig?.weights || {}

/** Pemetaan peran tema bawaan (heading, body, accent, mono) */
export const DEFAULT_FONT_THEME: Record<string, string> = fontConfig?.theme || {}

/** Konfigurasi elemen bawaan */
export const DEFAULT_FONT_ELEMENTS: Record<string, FontDefinition> = fontConfig?.elements || {}

/** Preset kombinasi font pairing bawaan */
export const DEFAULT_FONT_PRESETS: Record<string, FontPreset> = (fontConfig?.presets as Record<string, FontPreset>) || {}
