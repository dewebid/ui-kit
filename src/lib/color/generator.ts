import { parseColorToHsl, hslToColorString } from './engine'

/**
 * Generator Warna (UI-Optimized)
 * Menggunakan model warna HSL untuk menghasilkan 5-color palette yang harmonis secara visual.
 * Berbeda dengan matematika warna mentah, generator ini menyesuaikan Lightness (Kecerahan)
 * dan Saturation (Kepekatan) agar warna bisa langsung dipakai untuk UI (sebagai Background, Accent, dll).
 */

const normalizeHue = (h: number) => (h + 360) % 360
const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val))

/**
 * 1. Complementary (180°) - UI Optimized
 * Menghasilkan: Light Base, Base, Dark Base, Light Complement, Complement.
 */
export function generateComplementary(hexColor: string): string[] {
  const hsl = parseColorToHsl(hexColor)
  if (!hsl) return [hexColor]

  return [
    hslToColorString(hsl.h, Math.max(0, hsl.s - 20), 92, hsl.a),                   // Light Base (BG)
    hexColor,                                                                      // Base (Accent)
    hslToColorString(hsl.h, clamp(hsl.s + 10, 0, 100), 20, hsl.a),                 // Dark Base (Text)
    hslToColorString(normalizeHue(hsl.h + 180), Math.max(0, hsl.s - 30), 85, hsl.a),// Light Complement (Secondary BG)
    hslToColorString(normalizeHue(hsl.h + 180), clamp(hsl.s - 10, 0, 100), hsl.l, hsl.a) // Complement (Secondary Accent)
  ]
}

/**
 * 2. Analogous (30°) - UI Optimized
 * Transisi warna lembut dari satu sisi roda warna ke sisi lain, dengan variasi kecerahan.
 */
export function generateAnalogous(hexColor: string): string[] {
  const hsl = parseColorToHsl(hexColor)
  if (!hsl) return [hexColor]

  return [
    hslToColorString(normalizeHue(hsl.h - 30), Math.max(0, hsl.s - 15), clamp(hsl.l + 15, 0, 90), hsl.a), // Soft Left
    hslToColorString(normalizeHue(hsl.h - 15), hsl.s, clamp(hsl.l + 5, 0, 100), hsl.a),                   // Base Left
    hexColor,                                                                                             // Base
    hslToColorString(normalizeHue(hsl.h + 15), hsl.s, clamp(hsl.l - 10, 10, 100), hsl.a),                 // Base Right Darker
    hslToColorString(normalizeHue(hsl.h + 30), clamp(hsl.s + 10, 0, 100), clamp(hsl.l - 20, 15, 100), hsl.a) // Deep Right
  ]
}

/**
 * 3. Triadic (120°, 240°) - UI Optimized
 * Warna cerah seimbang. Diredam saturasinya agar tidak menyakitkan mata.
 */
export function generateTriadic(hexColor: string): string[] {
  const hsl = parseColorToHsl(hexColor)
  if (!hsl) return [hexColor]

  return [
    hslToColorString(hsl.h, Math.max(0, hsl.s - 25), 95, hsl.a),                        // Base Very Light (BG)
    hexColor,                                                                           // Base Accent
    hslToColorString(normalizeHue(hsl.h + 120), Math.max(0, hsl.s - 15), hsl.l, hsl.a), // Triad 1
    hslToColorString(normalizeHue(hsl.h + 240), Math.max(0, hsl.s - 15), hsl.l, hsl.a), // Triad 2
    hslToColorString(normalizeHue(hsl.h + 240), clamp(hsl.s + 10, 0, 100), 25, hsl.a)   // Dark Triad 2 (Text)
  ]
}

/**
 * 4. Split Complementary (150°, 210°) - UI Optimized
 * Aman dan kaya warna.
 */
export function generateSplitComplementary(hexColor: string): string[] {
  const hsl = parseColorToHsl(hexColor)
  if (!hsl) return [hexColor]

  return [
    hslToColorString(hsl.h, Math.max(0, hsl.s - 20), 92, hsl.a),                             // Base Light
    hexColor,                                                                                // Base Accent
    hslToColorString(hsl.h, clamp(hsl.s + 10, 0, 100), 20, hsl.a),                           // Base Dark
    hslToColorString(normalizeHue(hsl.h + 150), Math.max(0, hsl.s - 15), clamp(hsl.l + 10, 0, 85), hsl.a), // Split 1 Lighter
    hslToColorString(normalizeHue(hsl.h + 210), Math.max(0, hsl.s - 15), clamp(hsl.l + 10, 0, 85), hsl.a)  // Split 2 Lighter
  ]
}

/**
 * 5. Tetradic / Square (90°, 180°, 270°) - UI Optimized
 * Penuh warna tapi punya dominasi yang jelas agar tidak berantakan.
 */
export function generateTetradic(hexColor: string): string[] {
  const hsl = parseColorToHsl(hexColor)
  if (!hsl) return [hexColor]

  return [
    hexColor,                                                                                // Base Accent
    hslToColorString(normalizeHue(hsl.h + 90), Math.max(0, hsl.s - 20), clamp(hsl.l + 15, 0, 90), hsl.a),  // Square 1 Light
    hslToColorString(normalizeHue(hsl.h + 180), Math.max(0, hsl.s - 10), hsl.l, hsl.a),                    // Square 2 (Complement)
    hslToColorString(normalizeHue(hsl.h + 270), clamp(hsl.s + 10, 0, 100), clamp(hsl.l - 15, 10, 85), hsl.a), // Square 3 Dark
    hslToColorString(hsl.h, Math.max(0, hsl.s - 40), 15, hsl.a)                              // Base Muted Very Dark
  ]
}

/**
 * 6. Monochromatic - UI Optimized
 * Sangat elegan. Variasi dari nyaris putih hingga nyaris hitam.
 */
export function generateMonochromatic(hexColor: string): string[] {
  const hsl = parseColorToHsl(hexColor)
  if (!hsl) return [hexColor]

  return [
    hslToColorString(hsl.h, Math.max(0, hsl.s - 30), 96, hsl.a),           // Sangat Terang (BG Muted)
    hslToColorString(hsl.h, Math.max(0, hsl.s - 15), clamp(hsl.l + 25, 0, 85), hsl.a), // Terang (Card/Surface)
    hexColor,                                                              // Base Color (Accent)
    hslToColorString(hsl.h, clamp(hsl.s + 10, 0, 100), clamp(hsl.l - 25, 20, 100), hsl.a), // Gelap (Hover/Border)
    hslToColorString(hsl.h, clamp(hsl.s + 20, 0, 100), 12, hsl.a)          // Sangat Gelap (Text)
  ]
}

/**
 * 7. Accented Analogous (±30° + 180°) - UI Optimized
 * Warna serumpun yang tenang dengan 1 warna komplemen sebagai aksen CTA.
 */
export function generateAccentedAnalogous(hexColor: string): string[] {
  const hsl = parseColorToHsl(hexColor)
  if (!hsl) return [hexColor]

  return [
    hslToColorString(hsl.h, Math.max(0, hsl.s - 25), 94, hsl.a),                                              // Soft BG
    hslToColorString(normalizeHue(hsl.h - 30), Math.max(0, hsl.s - 10), clamp(hsl.l + 5, 25, 85), hsl.a),     // Analog Left
    hexColor,                                                                                                 // Base
    hslToColorString(normalizeHue(hsl.h + 30), hsl.s, clamp(hsl.l - 10, 20, 80), hsl.a),                      // Analog Right
    hslToColorString(normalizeHue(hsl.h + 180), clamp(hsl.s + 5, 0, 100), clamp(hsl.l, 35, 65), hsl.a)        // Complement CTA
  ]
}

/**
 * 8. Double Complementary / Rectangle (60°, 180°, 240°) - UI Optimized
 * Lebih seimbang dan lembut dibanding Tetradic Square.
 */
export function generateDoubleComplementary(hexColor: string): string[] {
  const hsl = parseColorToHsl(hexColor)
  if (!hsl) return [hexColor]

  return [
    hslToColorString(hsl.h, Math.max(0, hsl.s - 25), 94, hsl.a),                                              // Soft Base BG
    hexColor,                                                                                                 // Base
    hslToColorString(normalizeHue(hsl.h + 60), Math.max(0, hsl.s - 15), clamp(hsl.l + 5, 30, 80), hsl.a),     // 60° Accent
    hslToColorString(normalizeHue(hsl.h + 180), Math.max(0, hsl.s - 15), clamp(hsl.l, 30, 75), hsl.a),        // 180° Complement
    hslToColorString(normalizeHue(hsl.h + 240), clamp(hsl.s + 5, 0, 100), 22, hsl.a)                          // 240° Dark
  ]
}

/**
 * 9. UI Neutral / Brand Balance - UI Optimized
 * Kombinasi siap pakai untuk SaaS/Dashboard: Brand utama + Navy/Slate gelap + Soft tint.
 */
export function generateUiNeutral(hexColor: string): string[] {
  const hsl = parseColorToHsl(hexColor)
  if (!hsl) return [hexColor]

  return [
    hexColor,                                                                                                 // Brand Master
    hslToColorString(hsl.h, clamp(Math.min(hsl.s, 45), 15, 50), 18, hsl.a),                                   // Deep Navy/Slate (Sidebar)
    hslToColorString(hsl.h, clamp(hsl.s - 25, 10, 60), 86, hsl.a),                                            // Soft Accent Tint
    hslToColorString(hsl.h, Math.min(hsl.s, 15), 96, hsl.a),                                                  // Surface Light
    hslToColorString(hsl.h, Math.min(hsl.s, 20), 12, hsl.a)                                                   // Dark Text/Heading
  ]
}
