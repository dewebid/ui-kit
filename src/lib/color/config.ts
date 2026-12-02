import colorConfig from '../../config/color.json'

/** Brand colors default -- sumber HEX mentah utama yang ditunjuk oleh Theme/Base Color. */
export const DEFAULT_BRAND_COLORS = colorConfig.brand

/** Theme slot default -- tiap key MENUNJUK ke nama salah satu base color ATAU brand color. */
export const DEFAULT_THEME_COLORS = colorConfig.theme

/** Custom for elements color override */
export const DEFAULT_ELEMENTS_COLORS = colorConfig.elements

/** Components that are dynamically generated or should be hidden from Theme Styler UI */
export const HIDDEN_COMPONENTS = ['text-color', 'muted-foreground', 'border-field-low', 'border-field-normal', 'border-field-high', 'border-hover']

/** Gradient presets default -- konfigurasi gradasi 2-stop atau 3-stop */
export const DEFAULT_GRADIENT_COLORS = colorConfig.gradients || {}


