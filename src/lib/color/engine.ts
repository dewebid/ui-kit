// @ts-nocheck
/**
 * Color palette -- SATU sumber kebenaran untuk warna presisi di seluruh @deweb/ui-kit
 * (2026-07-29), mirroring pola lib/icon/ (Icon registry) tapi untuk warna. BEDA dari
 * kebanyakan design token (radius/shadow/border-contrast di ui-kit.css) yang murni
 * @theme/build-time: warna di sini SENGAJA dibuat JS-first, bukan CSS-first, karena
 * requirement eksplisit "mau preset warna di-setup lewat UI, ganti realtime, tanpa
 * rebuild". Ini objek JS (bukan @theme) jadi SATU-SATUNYA sumber nilai -- CSS variable
 * di :root di-generate darinya lewat applyColorPalette(), bukan sebaliknya.
 *
 * TIGA TINGKAT (2026-07-29, referensi Bootstrap utk theme color, Tailwind utk base color):
 * 1) BASE COLOR -- warna mentah, 22 nama warna Tailwind (red/orange/amber/yellow/lime/
 *    green/emerald/teal/cyan/sky/blue/indigo/violet/purple/fuchsia/pink/rose/slate/gray/
 *    zinc/neutral/stone), SATU hex representatif (shade 600) per nama -- dimmy/text
 *    DI-DERIVE OTOMATIS dari situ lewat formula HSL, BUKAN diketik manual, BUKAN pula
 *    import 242 shade Tailwind penuh.
 * 2) THEME SLOT (success/warning/danger/info -- primary/secondary/dst MENYUSUL di sesi
 *    terpisah) -- SLOT FUNGSIONAL yang MENUNJUK (alias) ke salah satu Base Color, BUKAN
 *    warna independen sendiri. Ganti target slot -> semua komponen yang baca slot itu
 *    ikut berubah, base color lain tidak terganggu (mis. setThemeColor({ success: 'teal' })
 *    -- semua "hijau sukses" jadi teal, base color 'green' sendiri tetap hijau).
 * 3) KOMPONEN -- baca dari Theme Color (mis. Badge variant="success") ATAU langsung dari
 *    Base Color (mis. tag kategori custom yang sengaja selalu 'blue', lepas dari 'info'
 *    lagi menunjuk ke base color apa). Satu API yang sama (colorClassName/getColorPalette)
 *    untuk kedua level -- key yang dipakai yang menentukan levelnya.
 *
 * FORMULA BISA DI-SETTING (request eksplisit "value preset dim & text bisa di setting
 * juga") -- ColorFormula GLOBAL (berlaku semua base color) + override PER-WARNA (mis.
 * "orange" butuh darker lebih dalam). Prioritas resolusi: per-warna > global > default.
 *
 * SERIALIZABLE (request eksplisit "disave file confignya, memungkinkan?") --
 * exportColorConfig()/importColorConfig() mengubah seluruh state (base color, theme color,
 * formula global, override per-warna) jadi 1 objek JSON, untuk disimpan/dipulihkan
 * consumer (mis. UI admin "atur warna" yang persist ke file/database).
 *
 * Konsekuensi dari JS-first: TIDAK ada utility class Tailwind otomatis (bg-green tidak
 * ada karena --color-green tidak terdaftar di @theme saat build) -- pakai arbitrary value
 * className via `colorClassName()` (mis. `bg-[var(--color-green)]`), atau baca langsung
 * `getColorPalette().green.base` untuk inline style/JS logic.
 *
 * Kompatibel dengan Icon registry (lib/icon/) -- keduanya independen tapi saling
 * melengkapi lewat CSS variable/className standar, tidak ada coupling:
 * ```tsx
 * <Icon name="statusSuccess" className={colorClassName('success', 'text', 'text')} />
 * ```
 */

import {
  DEFAULT_BRAND_COLORS,
  DEFAULT_THEME_COLORS,
  DEFAULT_ELEMENTS_COLORS
} from './config'
import type { BrandColorKey, ThemeColorKey, ColorTone } from './types'
export { colorClassName } from './className'

// ============================================================================
// 2. KONFIGURASI MESIN & SISTEM (ENGINE / SYSTEM CONFIGURATION)
// ============================================================================
// (TIDAK DISARANKAN UNTUK DIUBAH MANUAL OLEH DESAINER)
// Bagian ini berisi palet standar Tailwind v4, formula matematika warna, dan tipe internal.

/** Base color -- 22 nama warna resmi Tailwind, referensi untuk autocomplete/type-check,
 * BUKAN batasan (nama custom baru, mis. 'brand2', tetap diterima lewat setColorPalette). */
export type TailwindColorKey =
  | 'red' | 'orange' | 'amber' | 'gold' | 'yellow' | 'lime' | 'green' | 'emerald' | 'teal' 
  | 'cyan' | 'sky' | 'blue' | 'indigo' | 'violet' | 'purple' | 'fuchsia' | 'pink' | 'rose'
  | 'slate' | 'zinc' | 'neutral' | 'stone' | 'gray' | 'mauve' | 'mist' | 'olive'
  | 'dark' | 'light'

/** 22 base color -- hex shade-600 standar Tailwind v4 (titik representatif tunggal per
 * warna, dimmy/text di-derive dari sini, BUKAN import 242 shade Tailwind penuh). */
const DEFAULT_BASE_COLORS: Record<TailwindColorKey, string> = {
  red: '#ed1c24',
  amber: '#f94d00',
  orange: '#ff8c00',
  gold: '#e8ad08',
  yellow: '#ffe135',
  lime: '#65a30d',
  green: '#008000',
  emerald: '#059669',
  teal: '#0d9488',
  cyan: '#0891b2',
  sky: '#0284c7',
  blue: '#2563eb',
  indigo: '#4f46e5',
  violet: '#7c3aed',
  purple: '#9333ea',
  fuchsia: '#c026d3',
  pink: '#db2777',
  rose: '#e11d48',
  mauve: '#987B8D',
  mist: '#8BA2AD',
  olive: '#60733D',
  slate: '#475569',
  zinc: '#52525b',
  neutral: '#525252',
  stone: '#57534e',
  gray: '#808080',
  dark: '#18181b',
  light: '#ffffff',
}

export interface GradientPreset {
  direction: string
  from: string
  via?: string
  to: string
}

export const DEFAULT_GRADIENTS: Record<string, GradientPreset> = {
  primary: { direction: '135deg', from: 'primary', to: 'accent' },
  secondary: { direction: '135deg', from: 'secondary', to: 'color_5' },
  aurora: { direction: '135deg', from: 'indigo', via: 'purple', to: 'pink' },
  brand: { direction: '135deg', from: 'color_2', via: 'color_1', to: 'color_3' },
  sunset: { direction: 'to-tr', from: 'warning', via: 'orange', to: 'danger' },
  ocean: { direction: '135deg', from: 'sky', via: 'teal', to: 'indigo' },
  emerald: { direction: 'to-r', from: 'emerald', to: 'cyan' },
  subtle: { direction: '180deg', from: 'card', to: 'muted' },
}

let gradientPresets: Record<string, GradientPreset> = JSON.parse(JSON.stringify(DEFAULT_GRADIENTS))

const GRADIENT_DIR_MAP: Record<string, string> = {
  'to-t': 'to top',
  'to-tr': 'to top right',
  'to-r': 'to right',
  'to-br': 'to bottom right',
  'to-b': 'to bottom',
  'to-bl': 'to bottom left',
  'to-l': 'to left',
  'to-tl': 'to top left',
}

/** Key apa pun (brand color, base color bawaan/custom, atau theme color) yang bisa di-resolve. */
export type ColorKey = BrandColorKey | TailwindColorKey | ThemeColorKey | (string & {})

export interface ColorPaletteEntry {
  lightest: string
  lighter: string
  light: string
  base: string
  dark: string
  darker: string
  dimmy?: string
  text?: string
}

/** Snapshot lengkap semua warna (base color + theme color, sudah di-derive dimmy/text). */
export type ColorPalette = Record<string, ColorPaletteEntry>

/**
 * Formula derive dimmy/text dari base -- dalam SATUAN LIGHTNESS HSL (0-100), bukan
 * persentase relatif, supaya konsisten dipahami sebagai "posisi lightness", cocok
 * dijadikan slider 0-100 di UI admin.
 *   dimmyLightness -- lightness absolut untuk dimmy (default 95 -- sangat pucat).
 *   textDarkenBy   -- berapa poin lightness DIKURANGI dari base untuk text (default 15).
 *   textMinLightness -- batas bawah lightness text, supaya tidak jadi hitam pekat kalau
 *                       base sudah gelap (default 15).
 */
export interface ColorFormula {
  dimmyLightness: number
  textDarkenBy: number
  textMinLightness: number
  textMaxLightness: number
}

const DEFAULT_FORMULA: ColorFormula = { dimmyLightness: 94, textDarkenBy: 30, textMinLightness: 15, textMaxLightness: 45 }

export interface BoxConfig {
  radiusBase: number
  shadowIntensity: number
  borderContrast: number
  borderSize: number
  focusRingWidth?: number
  focusRingOpacity?: number
  animationSpeed: number
  transitionEffect: string
}

const DEFAULT_BOX_CONFIG: BoxConfig = {
  radiusBase: 8,
  shadowIntensity: 6, // default shadow spread/opacity base
  borderContrast: 7,
  borderSize: 1,
  focusRingWidth: 3,
  focusRingOpacity: 25,
  animationSpeed: 200,
  transitionEffect: 'ease-out'
}


// ============================================================================
// UNDO/REDO -- history PER-SESI (module-level plain state, BUKAN React hook --
// Color Engine dipanggil dari mana saja termasuk luar komponen React, lihat catatan
// module-level state di atas). TIDAK ditulis ke localStorage/JSON, reset tiap reload
// halaman. "Save" (consumer panggil exportColorConfig() lalu persist sendiri) adalah
// checkpoint PERMANEN terpisah dari history sesi ini -- undo/redo TIDAK PERNAH nyentuh
// file config. Subscriber pattern (bukan React state) supaya UI (mis. ThemeStyler) bisa
// re-render tombol Undo/Redo tanpa Color Engine sendiri depend ke React.
// ============================================================================

let colorHistory: ColorConfig[] = []
let colorHistoryPointer = -1
let suppressColorHistoryPush = false
const colorHistoryListeners = new Set<() => void>()

function notifyColorHistoryListeners() {
  for (const listener of colorHistoryListeners) listener()
}

/** Subscribe ke perubahan status undo/redo (canUndo/canRedo) -- dipakai React consumer
 * (mis. useSyncExternalStore) utk re-render tombol Undo/Redo. Return unsubscribe fn. */
export function subscribeColorHistory(listener: () => void): () => void {
  colorHistoryListeners.add(listener)
  return () => colorHistoryListeners.delete(listener)
}

function pushColorHistory() {
  if (suppressColorHistoryPush) return
  const snapshot = exportColorConfig()
  colorHistory = colorHistory.slice(0, colorHistoryPointer + 1)
  colorHistory.push(snapshot)
  colorHistoryPointer = colorHistory.length - 1
  notifyColorHistoryListeners()
}

export function canUndoColorPalette(): boolean {
  return colorHistoryPointer > 0
}

export function canRedoColorPalette(): boolean {
  return colorHistoryPointer < colorHistory.length - 1
}

/** Mundur 1 langkah history sesi ini -- no-op kalau sudah di awal. */
export function undoColorPalette() {
  if (!canUndoColorPalette()) return
  colorHistoryPointer--
  suppressColorHistoryPush = true
  importColorConfig(colorHistory[colorHistoryPointer])
  suppressColorHistoryPush = false
  notifyColorHistoryListeners()
}

/** Maju 1 langkah history sesi ini -- no-op kalau sudah di akhir. */
export function redoColorPalette() {
  if (!canRedoColorPalette()) return
  colorHistoryPointer++
  suppressColorHistoryPush = true
  importColorConfig(colorHistory[colorHistoryPointer])
  suppressColorHistoryPush = false
  notifyColorHistoryListeners()
}

let baseColors: Record<string, string> = { ...DEFAULT_BASE_COLORS }
let themeColors: Record<string, string> = { ...DEFAULT_THEME_COLORS, ...DEFAULT_ELEMENTS_COLORS }
let brandColors: Record<string, string> = { ...DEFAULT_BRAND_COLORS }
let globalFormula: ColorFormula = { ...DEFAULT_FORMULA }
/** Override formula per-warna (base color ATAU theme color) -- key yang tidak ada di sini
 * pakai globalFormula. */
let formulaOverrides: Record<string, Partial<ColorFormula>> = {
  warning: { textMaxLightness: 35 },
  orange: { textMaxLightness: 35 },
  yellow: { textMaxLightness: 35 },
  amber: { textMaxLightness: 35 }
}
let boxConfig: BoxConfig = JSON.parse(JSON.stringify(DEFAULT_BOX_CONFIG))

function resolveFormula(key: string): ColorFormula {
  return { ...globalFormula, ...formulaOverrides[key] }
}

const CSS_COLOR_NAMES: Record<string, string> = {
  black: '#000000', white: '#ffffff', gray: '#808080', silver: '#c0c0c0',
  maroon: '#800000', red: '#ff0000', purple: '#800080', fuchsia: '#ff00ff',
  green: '#008000', lime: '#00ff00', olive: '#808000', yellow: '#ffff00',
  navy: '#000080', blue: '#0000ff', teal: '#008080', aqua: '#00ffff',
  orange: '#ffa500', transparent: '#00000000'
}

// -- Konversi warna, mendukung hex (3/4/6/8 digit), rgb/rgba, dan nama dasar ---------------------
export function parseColorToHsl(colorStr: string): { h: number; s: number; l: number; a: number } | null {
  let str = colorStr.trim().toLowerCase()
  if (CSS_COLOR_NAMES[str]) {
    str = CSS_COLOR_NAMES[str]
  }

  let r = 0, g = 0, b = 0, a = 1
  let parsed = false

  if (str.startsWith('#')) {
    let hex = str.slice(1)
    if (hex.length === 3 || hex.length === 4) {
      hex = hex.split('').map(c => c + c).join('')
    }
    if (hex.length === 6 || hex.length === 8) {
      r = parseInt(hex.slice(0, 2), 16) / 255
      g = parseInt(hex.slice(2, 4), 16) / 255
      b = parseInt(hex.slice(4, 6), 16) / 255
      if (hex.length === 8) a = parseInt(hex.slice(6, 8), 16) / 255
      parsed = true
    }
  } else {
    const match = str.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/)
    if (match) {
      r = parseFloat(match[1]) / 255
      g = parseFloat(match[2]) / 255
      b = parseFloat(match[3]) / 255
      if (match[4] !== undefined) a = parseFloat(match[4])
      parsed = true
    }
  }

  // Handle invalid parse fallback
  if (!parsed || isNaN(r) || isNaN(g) || isNaN(b)) {
    return null
  }

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l: l * 100, a }

  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  switch (max) {
    case r: h = (g - b) / d + (g < b ? 6 : 0); break
    case g: h = (b - r) / d + 2; break
    default: h = (r - g) / d + 4; break
  }
  return { h: h * 60, s: s * 100, l: l * 100, a }
}

export function getPerceivedBrightness(colorStr: string): number {
  let str = colorStr.trim().toLowerCase()
  if (CSS_COLOR_NAMES[str]) {
    str = CSS_COLOR_NAMES[str]
  }
  let r = 0, g = 0, b = 0
  if (str.startsWith('#')) {
    let hex = str.slice(1)
    if (hex.length === 3 || hex.length === 4) {
      hex = hex.split('').map(c => c + c).join('')
    }
    if (hex.length >= 6) {
      r = parseInt(hex.slice(0, 2), 16)
      g = parseInt(hex.slice(2, 4), 16)
      b = parseInt(hex.slice(4, 6), 16)
    }
  } else {
    const match = str.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/)
    if (match) {
      r = parseFloat(match[1])
      g = parseFloat(match[2])
      b = parseFloat(match[3])
    }
  }
  // Formula luminance standard (W3C): (R*299 + G*587 + B*114) / 1000
  return (r * 299 + g * 587 + b * 114) / 1000
}

export function hslToColorString(h: number, s: number, l: number, a: number = 1): string {
  const sNorm = s / 100
  const lNorm = l / 100
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = lNorm - c / 2
  let [r, g, b] = [0, 0, 0]
  if (h < 60) [r, g, b] = [c, x, 0]
  else if (h < 120) [r, g, b] = [x, c, 0]
  else if (h < 180) [r, g, b] = [0, c, x]
  else if (h < 240) [r, g, b] = [0, x, c]
  else if (h < 300) [r, g, b] = [x, 0, c]
  else[r, g, b] = [c, 0, x]

  const toHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0')

  let hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`
  if (a < 1) {
    hex += Math.round(a * 255).toString(16).padStart(2, '0')
  }
  return hex
}

function harmonizeHex(originalColor: string, referenceColor: string): string {
  const orig = parseColorToHsl(originalColor)
  const ref = parseColorToHsl(referenceColor)

  if (!orig || !ref) return originalColor

  // Pertahankan karakter warna murni netral (Gray, Neutral, Light)
  if (orig.s === 0) {
    return originalColor
  }

  // Warna low-saturation (Mauve, Mist, Stone, Zinc, Slate):
  // Pertahankan hue aslinya, sesuaikan lightness & sedikit saturasi agar serasi dengan color_1
  if (orig.s < 25) {
    const blendRatio = 0.15
    const harmonizedL = orig.l * (1 - blendRatio) + ref.l * blendRatio
    const harmonizedS = Math.min(25, orig.s * (1 - blendRatio) + ref.s * blendRatio)
    return hslToColorString(orig.h, harmonizedS, harmonizedL, orig.a)
  }

  // Warna kromatik (Red, Gold, Green, Blue, dst.):
  // Harmonisasi L & S (35%) + tarik hue tipis (10% shortest-arc) menuju color_1
  // agar setiap Brand Color menghasilkan nuansa Base Color yang serasi namun tetap dikenali.
  const lsRatio = 0.35
  const hueRatio = 0.10
  let hueDiff = ref.h - orig.h
  if (hueDiff > 180) hueDiff -= 360
  if (hueDiff < -180) hueDiff += 360
  const harmonizedH = (orig.h + hueDiff * hueRatio + 360) % 360
  const harmonizedS = Math.max(15, Math.min(95, orig.s * (1 - lsRatio) + ref.s * lsRatio))
  const harmonizedL = Math.max(18, Math.min(82, orig.l * (1 - lsRatio) + ref.l * lsRatio))
  return hslToColorString(harmonizedH, harmonizedS, harmonizedL, orig.a)
}

/** Resolve pointer 3 lapis: Theme -> Base -> Brand -> HEX */
export function resolveBaseHex(key: string, resolvingAuto = false): string | undefined {
  if (themeColors[key]) {
    const target = themeColors[key]

    // Auto contrast foreground
    if (target === 'auto') {
      const parentKey = key === 'foreground' ? 'background' : key.replace('-foreground', '')
      if (resolvingAuto || parentKey === key) return '#ffffff' // cegah infinite loop
      const parentHex = resolveBaseHex(parentKey, true)
      if (parentHex) {
        const brightness = getPerceivedBrightness(parentHex)
        return brightness < 128 ? '#ffffff' : '#18181b' // text-light vs text-dark
      }
      return '#ffffff'
    }

    // Cek apakah target menggunakan tone suffix (misal: primary-lighter, danger-darker)
    const toneMatch = target.match(/^(.*?)-(lightest|lighter|light|dark|darker)$/)
    if (toneMatch) {
      let [, baseKey, tone] = toneMatch
      // Alias untuk memudahkan user
      
      
      const entry = resolveEntry(baseKey)
      if (entry) return entry[tone as ColorTone]
    }

    if (themeColors[target] && target !== key) {
      return resolveBaseHex(target, resolvingAuto)
    }
    if (baseColors[target]) {
      const baseTarget = baseColors[target]
      const normBaseTarget = baseTarget.replace(/^color_(\d+)$/, 'color-$1')
      if (brandColors[normBaseTarget]) return brandColors[normBaseTarget]
      if (brandColors[baseTarget]) return brandColors[baseTarget]
      return harmonizeHex(baseTarget, brandColors['color-1'] || brandColors['color_1'] || '#3377bb')
    }
    const normTarget = target.replace(/^color_(\d+)$/, 'color-$1')
    if (brandColors[normTarget]) {
      return brandColors[normTarget]
    }
    if (brandColors[target]) {
      return brandColors[target]
    }
    // Jika target adalah token brand yang belum terisi, jangan kembalikan string token mentah (invalid CSS)
    if (/^color[_-]\d+$/.test(target)) {
      return DEFAULT_BRAND_COLORS[normTarget] || '#18181b'
    }
    // Jika tidak ada di base atau brand, anggap user memasukkan hex/rgb/nama warna CSS sembarangan secara langsung!
    return target
  }

  if (baseColors[key]) {
    const target = baseColors[key]
    const normTarget = target.replace(/^color_(\d+)$/, 'color-$1')
    if (brandColors[normTarget]) return brandColors[normTarget]
    if (brandColors[target]) return brandColors[target]
    return harmonizeHex(target, brandColors['color-1'] || brandColors['color_1'] || '#3377bb')
  }

  const normKey = key.replace(/^color_(\d+)$/, 'color-$1')
  if (brandColors[normKey]) {
    return brandColors[normKey]
  }
  if (brandColors[key]) {
    return brandColors[key]
  }

  // Cek apakah key itu sendiri menggunakan tone suffix (misal: pink-lighter)
  const toneMatch = key.match(/^(.*?)-(lightest|lighter|light|dark|darker)$/)
  if (toneMatch) {
    let [, baseKey, tone] = toneMatch
    const entry = resolveEntry(baseKey)
    if (entry) return entry[tone as ColorTone]
  }

  return undefined
}

/** lightest: ekstra redup/pudar (digunakan juga untuk dimmy). */
function deriveLightest(baseColor: string, formula: ColorFormula): string {
  const hsl = parseColorToHsl(baseColor)
  if (!hsl) return baseColor
  const newL = hsl.l + (formula.dimmyLightness - hsl.l) * 0.95
  return hslToColorString(hsl.h, hsl.s, Math.min(99, newL), hsl.a)
}

/** lighter: antara lightest dan light. */
function deriveLighter(baseColor: string, formula: ColorFormula): string {
  const hsl = parseColorToHsl(baseColor)
  if (!hsl) return baseColor
  const newL = hsl.l + (formula.dimmyLightness - hsl.l) * 0.75
  return hslToColorString(hsl.h, hsl.s, Math.min(96, newL), hsl.a)
}

/** light: antara base dan lighter (mid-point). */
function deriveLight(baseColor: string, formula: ColorFormula): string {
  const hsl = parseColorToHsl(baseColor)
  if (!hsl) return baseColor
  const newL = hsl.l + (formula.dimmyLightness - hsl.l) * 0.5
  return hslToColorString(hsl.h, hsl.s, newL, hsl.a)
}

/** dark: hue/saturation base dipertahankan, lightness base dikurangi formula.textDarkenBy */
function deriveDark(baseColor: string, formula: ColorFormula): string {
  const hsl = parseColorToHsl(baseColor)
  if (!hsl) return baseColor
  return hslToColorString(hsl.h, hsl.s, Math.max(formula.textMinLightness, Math.min(formula.textMaxLightness, hsl.l - formula.textDarkenBy)), hsl.a)
}

/** 
 * Fungsi utilitas untuk memberikan efek hover (dim/terang) secara adaptif.
 * - Jika warna dasar sudah hampir hitam (Lightness < 15), akan diterangkan sebesar `intensity`.
 * - Jika warna dasar normal/cukup gelap (L >= 15), akan digelapkan sebesar `intensity`.
 */
export function adaptiveDim(baseColor: string, intensity: number): string {
  const hsl = parseColorToHsl(baseColor)
  if (!hsl) return baseColor
  const newL = hsl.l < 15 ? Math.min(100, hsl.l + intensity) : Math.max(0, hsl.l - intensity)
  return hslToColorString(hsl.h, hsl.s, newL, hsl.a)
}

/** darker: digunakan khusus untuk state hover pada varian solid. 
 *  Alih-alih diturunkan dari 'dark' (warna teks ekstrim), ini cukup di-dim tipis dari base. */
function deriveDarker(baseColor: string, formula: ColorFormula): string {
  // adaptiveDim 10% akan menggelapkan warna normal, atau menerangkan warna yang sudah sangat gelap
  return adaptiveDim(baseColor, 10)
}

/** Resolve 1 key (base color ATAU theme color) jadi entry lengkap. */
export function resolveEntry(key: string): ColorPaletteEntry | undefined {
  const baseHex = resolveBaseHex(key)
  if (!baseHex) return undefined
  const formula = resolveFormula(key)
  return { 
    lightest: deriveLightest(baseHex, formula),
    lighter: deriveLighter(baseHex, formula),
    light: deriveLight(baseHex, formula), 
    base: baseHex, 
    dark: deriveDark(baseHex, formula),
    darker: deriveDarker(baseHex, formula)
  }
}

/** Inject 1 entry warna ke CSS variable :root. */
function writeCssVariables(key: string, entry: ColorPaletteEntry) {
  if (typeof document === 'undefined') return
  const root = document.documentElement.style
  root.setProperty(`--color-${key}-lightest`, entry.lightest)
  root.setProperty(`--color-${key}-lighter`, entry.lighter)
  root.setProperty(`--color-${key}-light`, entry.light)
  root.setProperty(`--color-${key}`, entry.base)
  root.setProperty(`--color-${key}-dark`, entry.dark)
  root.setProperty(`--color-${key}-darker`, entry.darker)
  
  // Backwards compatibility aliases for older components
  root.setProperty(`--color-${key}-dimmy`, entry.lightest)
  root.setProperty(`--color-${key}-text`, entry.dark)
}


export function applyBoxConfig(config?: BoxConfig) {
  const current = config || boxConfig
  const root = document.documentElement
  
  // Radius calculations based on radiusBase (sm = base-2, md = base, lg = base+4, xl = base+8)
  const base = current.radiusBase
  const sm = Math.max(0, base - 2)
  const lg = base + 4
  const xl = base + 8
  
  root.style.setProperty('--ui-radius-sm', `${sm}px`)
  root.style.setProperty('--ui-radius-md', `${base}px`)
  root.style.setProperty('--ui-radius-lg', `${lg}px`)
  root.style.setProperty('--ui-radius-xl', `${xl}px`)
  root.style.setProperty('--ui-btn-radius', `${base}px`)
  root.style.setProperty('--ui-input-radius', `${base}px`)
  
  // Shadow calculations based on intensity (0 to 20)
  // Let's create a scalable shadow formula
  const s = current.shadowIntensity
  const alpha1 = Math.min(100, s) / 100
  const alpha2 = Math.min(100, s - 2 > 0 ? s - 2 : 1) / 100
  
  // sm: 0 1px 2px 0 rgb(0 0 0 / 0.05)
  root.style.setProperty('--ui-shadow-sm', `0 1px 2px 0 rgba(0, 0, 0, ${(alpha1 * 0.7).toFixed(2)})`)
  root.style.setProperty('--ui-shadow-up-sm', `0 -1px 2px 0 rgba(0, 0, 0, ${(alpha1 * 0.7).toFixed(2)})`)
  // md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.05)
  root.style.setProperty('--ui-shadow-md', `0 ${s}px ${s*1.5}px -1px rgba(0, 0, 0, ${alpha1.toFixed(2)}), 0 ${s/2}px ${s}px -2px rgba(0, 0, 0, ${alpha2.toFixed(2)})`)
  root.style.setProperty('--ui-shadow-up-md', `0 -${s}px ${s*1.5}px -1px rgba(0, 0, 0, ${alpha1.toFixed(2)}), 0 -${s/2}px ${s}px -2px rgba(0, 0, 0, ${alpha2.toFixed(2)})`)
  // lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.05)
  root.style.setProperty('--ui-shadow-lg', `0 ${s*2.5}px ${s*3.5}px -3px rgba(0, 0, 0, ${alpha1.toFixed(2)}), 0 ${s}px ${s*1.5}px -4px rgba(0, 0, 0, ${alpha2.toFixed(2)})`)
  root.style.setProperty('--ui-shadow-up-lg', `0 -${s*2.5}px ${s*3.5}px -3px rgba(0, 0, 0, ${alpha1.toFixed(2)}), 0 -${s}px ${s*1.5}px -4px rgba(0, 0, 0, ${alpha2.toFixed(2)})`)
  
  // Border contrast and size
  const contrastBase = current.borderContrast ?? 7
  const borderMix = `color-mix(in srgb, var(--color-foreground) ${contrastBase}%, transparent)`
  root.style.setProperty('--ui-border-input', borderMix)
  root.style.setProperty('--color-border', borderMix)
  root.style.setProperty('--color-border-field-normal', borderMix)

  // Transition Animation Speed & Effect
  const animSpeed = current.animationSpeed ?? 200
  const animEffect = current.transitionEffect ?? 'ease-out'
  root.style.setProperty('--ui-animation-speed', `${animSpeed}ms`)
  root.style.setProperty('--ui-animation-timing', animEffect)
  root.style.setProperty('--ui-border-contrast', `${contrastBase}%`)
  root.style.setProperty('--ui-border-opacity', `${contrastBase * 2.5}%`)
  root.style.setProperty('--ui-border-width', `${current.borderSize ?? 1}px`)

  // Focus Ring (global preset untuk Button, Input, Select, SelectColor, SelectCard, dll)
  const ringWidth = current.focusRingWidth ?? 3
  const ringOpacity = current.focusRingOpacity ?? 25
  root.style.setProperty('--ui-focus-ring-width', `${ringWidth}px`)
  root.style.setProperty('--ui-dropdown-offset', `${ringWidth * 2}px`)
  root.style.setProperty(
    '--ui-focus-ring-color',
    `color-mix(in srgb, var(--color-primary) ${ringOpacity}%, transparent)`
  )
}

export function setBoxConfig(updates: Partial<BoxConfig>) {
  boxConfig = { ...boxConfig, ...updates }
  applyBoxConfig(boxConfig)
  pushColorHistory()
}

export function applyColorPalette() {
  if (typeof document === 'undefined') return

  let dynamicStyles = ''
  const rootVars: string[] = []

  function setVar(key: string, val: string) {
    rootVars.push(`  --color-${key}: ${val};`)
    if (key.includes('_')) {
      const dashKey = key.replace(/_/g, '-')
      rootVars.push(`  --color-${dashKey}: ${val};`)
      const numMatch = key.match(/^color_(\d+)$/)
      if (numMatch) {
        rootVars.push(`  --color-${numMatch[1]}: ${val};`)
      }
    } else if (key.includes('-')) {
      const underKey = key.replace(/-/g, '_')
      rootVars.push(`  --color-${underKey}: ${val};`)
      const numMatch = key.match(/^color-(\d+)$/)
      if (numMatch) {
        rootVars.push(`  --color-${numMatch[1]}: ${val};`)
      }
    }
  }

  function writeCssVars(key: string, entry: ColorPaletteEntry) {
    const keys = key.includes('_') ? [key, key.replace(/_/g, '-')] : [key]
    for (const k of keys) {
      rootVars.push(`  --color-${k}-lightest: ${entry.lightest};`)
      rootVars.push(`  --color-${k}-lighter: ${entry.lighter};`)
      rootVars.push(`  --color-${k}-light: ${entry.light};`)
      rootVars.push(`  --color-${k}: ${entry.base};`)
      rootVars.push(`  --color-${k}-dark: ${entry.dark};`)
      rootVars.push(`  --color-${k}-darker: ${entry.darker};`)
      rootVars.push(`  --color-${k}-dimmy: ${entry.lightest};`)
      rootVars.push(`  --color-${k}-text: ${entry.dark};`)
    }
  }

  // 0. Tulis brand colors (wajib agar var(--color-color_1) bisa dipanggil manual)
  for (const [key, hex] of Object.entries(brandColors)) {
    setVar(key, hex)
  }

  // 1. Tulis base colors (men-derive dimmy & text)
  for (const key of Object.keys(baseColors)) {
    const entry = resolveEntry(key)
    if (entry) writeCssVars(key, entry)
  }

  // 2. Tulis theme colors (meng-alias ke base/brand/auto)
  for (const [key, target] of Object.entries(themeColors)) {
    if (target === 'auto') {
      if (key.endsWith('-foreground') || key === 'foreground') {
        const parentKey = key === 'foreground' ? 'background' : key.replace('-foreground', '')
        const bgHex = resolveBaseHex(parentKey, true)
        if (bgHex) {
          const brightness = getPerceivedBrightness(bgHex)
          const hex = brightness < 128 ? '#ffffff' : '#18181b'
          setVar(key, hex)
        } else {
          setVar(key, '#ffffff')
        }
      } else if (key.endsWith('-hover') || key.endsWith('-active')) {
        const parentKey = key.replace(/-(hover|active)$/, '')
        const parentTarget = themeColors[parentKey] || baseColors[parentKey] || 'gray'
        const toneMatch = parentTarget.match(/^(.*?)-(lightest|lighter|light|dark|darker)$/)
        let baseKey = parentTarget
        let tone = 'base'
        if (toneMatch) {
          baseKey = toneMatch[1]
          tone = toneMatch[2]
        }
        let nextTone = 'dark'
        if (tone === 'lightest') nextTone = 'lighter'
        else if (tone === 'lighter') nextTone = 'light'
        else if (tone === 'light') nextTone = 'base'
        else if (tone === 'base') nextTone = 'dark'
        else if (tone === 'dark') nextTone = 'darker'
        else if (tone === 'darker') nextTone = 'dark' // Turun
        
        const newTarget = nextTone === 'base' ? baseKey : `${baseKey}-${nextTone}`
        const entry = resolveEntry(newTarget)
        if (entry) {
          writeCssVars(key, entry)
        } else {
          const fallbackHex = resolveBaseHex(newTarget, true) || '#000000'
          writeCssVars(key, { lightest: fallbackHex, lighter: fallbackHex, light: fallbackHex, base: fallbackHex, dark: fallbackHex, darker: fallbackHex })
        }
      }
    } else {
      const entry = resolveEntry(target)
      if (entry) {
        writeCssVars(key, entry)
      } else {
        const hex = resolveBaseHex(target, true)
        if (hex) {
          // Karena ini warna spesifik (bukan entry penuh), kita generate fallback entry 
          // agar surface component tetap aman dipanggil.
          const hsl = parseColorToHsl(hex)
          if (hsl) {
            writeCssVars(key, { 
              lightest: hex, lighter: hex, light: hex, base: hex, dark: hex, darker: hex 
            })
          }
          setVar(key, hex)
        }
      }
    }

    // Auto-generate CSS rule untuk text-contrast mandiri
    if (key.endsWith('-foreground')) {
      const parentKey = key.replace('-foreground', '')
      dynamicStyles += `.bg-${parentKey} { color: var(--color-${key}); }\n`
      dynamicStyles += `.hover\\:bg-${parentKey}:hover { color: var(--color-${key}); }\n`
      dynamicStyles += `.bg-${parentKey} :where(.text-foreground, .text-text-color) { color: var(--color-${key}) !important; }\n`
      dynamicStyles += `.hover\\:bg-${parentKey}:hover :where(.text-foreground, .text-text-color) { color: var(--color-${key}) !important; }\n`
      dynamicStyles += `.bg-${parentKey}:where(.text-foreground, .text-text-color) { color: var(--color-${key}) !important; }\n`
      dynamicStyles += `.hover\\:bg-${parentKey}:hover:where(.text-foreground, .text-text-color) { color: var(--color-${key}) !important; }\n`
    } else {
      // Jika tidak ada foreground-nya di config, generate otomatis!
      const fgKey = `${key}-foreground`
      if (!(fgKey in themeColors)) {
        const bgHex = resolveBaseHex(key, true)
        if (bgHex) {
          const brightness = getPerceivedBrightness(bgHex)
          const hex = brightness < 128 ? '#ffffff' : '#18181b'
          setVar(fgKey, hex)
        }
        dynamicStyles += `.bg-${key} { color: var(--color-${fgKey}); }\n`
        dynamicStyles += `.hover\\:bg-${key}:hover { color: var(--color-${fgKey}); }\n`
        dynamicStyles += `.bg-${key} :where(.text-foreground, .text-text-color) { color: var(--color-${fgKey}) !important; }\n`
        dynamicStyles += `.hover\\:bg-${key}:hover :where(.text-foreground, .text-text-color) { color: var(--color-${fgKey}) !important; }\n`
        dynamicStyles += `.bg-${key}:where(.text-foreground, .text-text-color) { color: var(--color-${fgKey}) !important; }\n`
        dynamicStyles += `.hover\\:bg-${key}:hover:where(.text-foreground, .text-text-color) { color: var(--color-${fgKey}) !important; }\n`
      }
    }

    // 2b. Auto-generate text-variant that guarantees contrast against page background
    // (berguna untuk komponen teks yang memakai warna primary/secondary agar tetap terbaca jika warnanya mirip BG)
    if (!key.endsWith('-foreground') && !key.endsWith('-text') && key !== 'background' && key !== 'foreground') {
      const colorHex = resolveBaseHex(key, true)
      const pageBgHex = resolveBaseHex('background', true) || '#ffffff'
      if (colorHex && pageBgHex) {
        const colorBrightness = getPerceivedBrightness(colorHex)
        const pageBgBrightness = getPerceivedBrightness(pageBgHex)
        
        const isColorLight = colorBrightness >= 128
        const isPageLight = pageBgBrightness >= 128
        
        // 2c. Auto-generate border-variant that guarantees visibility for thin borders
        // Toleransi border lebih longgar (hanya diintervensi jika warnanya hampir menyatu dengan background)
        let borderVariantHex = colorHex
        const brightnessDiff = Math.abs(colorBrightness - pageBgBrightness)
        
        if (brightnessDiff < 35) {
          const hsl = parseColorToHsl(colorHex)
          if (hsl) {
            // Geser lightness sedikit (nilai 3 dari 10) agar tetap soft tapi terlihat
            const newL = isPageLight ? Math.max(0, hsl.l - 18) : Math.min(100, hsl.l + 18)
            borderVariantHex = hslToColorString(hsl.h, hsl.s, newL, hsl.a)
          } else {
            borderVariantHex = isPageLight ? '#e5e7eb' : '#374151'
          }
        }
        setVar(`${key}-border`, borderVariantHex)

        // 2d. Auto-generate text-safe-variant that guarantees visibility against page background
        let textSafeVariantHex = colorHex
        const brightnessDiffText = Math.abs(colorBrightness - pageBgBrightness)
        if (brightnessDiffText < 65) {
          const hsl = parseColorToHsl(colorHex)
          if (hsl) {
            const newL = isPageLight ? Math.max(0, hsl.l - 45) : Math.min(100, hsl.l + 45)
            textSafeVariantHex = hslToColorString(hsl.h, hsl.s, newL, hsl.a)
          } else {
            textSafeVariantHex = isPageLight ? '#1f2937' : '#f3f4f6'
          }
        }
        setVar(`${key}-safe`, textSafeVariantHex)
        dynamicStyles += `.text-${key}-safe { color: var(--color-${key}-safe); }\n`
      }
    }
  }

  // 3. Auto-generate muted, text-color dan muted-foreground jika tidak di-set eksplisit
  if (!themeColors['muted']) {
    const bgHex = resolveBaseHex('background', false) || '#ffffff'
    const fgHex = resolveBaseHex('foreground', false) || '#18181b'
    const autoMutedHex = `color-mix(in srgb, ${fgHex} 6%, ${bgHex})`
    setVar('muted', autoMutedHex)
    dynamicStyles += `.bg-muted { background-color: var(--color-muted); }\n`
  }

  // 3b. Setup semantic input background and border based on element config
  const bgHex = resolveBaseHex('background', false) || '#ffffff'
  const fgHex = resolveBaseHex('foreground', false) || '#18181b'
  const isBgDark = getPerceivedBrightness(bgHex) < 128
  const defaultInputBg = isBgDark 
    ? `color-mix(in srgb, ${fgHex} 7%, ${bgHex})` 
    : '#ffffff'
  setVar('input', defaultInputBg)
  setVar('input-foreground', fgHex)
  dynamicStyles += `.bg-input { background-color: var(--color-input); }\n`
  if (!themeColors['muted-foreground'] || !themeColors['text-color']) {
    const fgHex = resolveBaseHex('foreground', false) || '#18181b'
    // Muted foreground adalah foreground yang sedikit transparan/redup (mix dengan transparent)
    const mutedHex = `color-mix(in srgb, ${fgHex} 70%, transparent)`
    if (!themeColors['muted-foreground']) {
      setVar('muted-foreground', mutedHex)
    }
    if (!themeColors['text-color']) {
      setVar('text-color', mutedHex)
    }
  }

  // 3c. Generate gradient CSS variables & utility classes (.bg-gradient-*, .text-gradient-*)
  for (const [gKey, grad] of Object.entries(gradientPresets)) {
    const dir = GRADIENT_DIR_MAP[grad.direction] || grad.direction || '135deg'
    const stops = [grad.from, grad.via, grad.to]
      .filter(Boolean)
      .map((s) => `var(--color-${s})`)
    if (stops.length < 2) continue
    rootVars.push(`  --color-gradient-${gKey}: linear-gradient(${dir}, ${stops.join(', ')});`)

    const sampleHex = resolveBaseHex(grad.via || grad.from, true) || '#3377bb'
    const textColor = getPerceivedBrightness(sampleHex) < 145 ? '#ffffff' : '#18181b'
    dynamicStyles += `.bg-gradient-${gKey} { background-image: var(--color-gradient-${gKey}); color: ${textColor}; }\n`
    dynamicStyles += `.text-gradient-${gKey} { background-image: var(--color-gradient-${gKey}); -webkit-background-clip: text; background-clip: text; color: transparent; }\n`
  }

  dynamicStyles = `:root:root {\n${rootVars.join('\n')}\n}\n\n` + dynamicStyles

  // 4. Inject dynamic CSS rules ke <style> tag
  let styleTag = document.getElementById('deweb-color-rules') as HTMLStyleElement | null
  if (!styleTag) {
    styleTag = document.createElement('style')
    styleTag.id = 'deweb-color-rules'
  }
  styleTag.textContent = dynamicStyles
  // Selalu append ulang agar styleTag senantiasa berada di node paling akhir di <head>
  // sehingga menang atas stylesheet Vite atau Tailwind apapun.
  document.head.appendChild(styleTag)
}

/**
 * Override base hex 1 atau beberapa BASE COLOR -- realtime, langsung derive dimmy/text
 * lalu inject ke CSS variable :root. Theme slot yang menunjuk ke base color ini ikut
 * berubah otomatis (mis. ganti 'green' -> semua slot yang menunjuk 'green' ikut berubah).
 *
 * ```ts
 * setColorPalette({ green: '#22c55e' })   // dimmy & text otomatis ikut menyesuaikan
 * setColorPalette({ brand2: '#4ade80' })  // base color custom baru
 * ```
 */
export function setColorPalette(overrides: Record<string, string>) {
  for (const [key, baseHex] of Object.entries(overrides)) {
    baseColors[key] = baseHex
  }
  applyColorPalette()
  pushColorHistory()
}

/**
 * Alihkan 1 atau beberapa THEME SLOT ke base color lain -- realtime. Ini yang membuat
 * "ganti primary/success, semua komponen yang baca slot itu ikut berubah" (2026-07-29,
 * request eksplisit "misal primary color pake green ... kalo di Button ambilnya primary
 * color, bukan spesifik ke green").
 *
 * ```ts
 * setThemeColor({ success: 'teal' })  // semua yang baca slot 'success' jadi warna teal
 * setThemeColor({ myBrand: 'blue' })  // slot custom baru
 * ```
 */
export function setThemeColor(overrides: Record<string, TailwindColorKey | string>) {
  for (const [slot, target] of Object.entries(overrides)) {
    themeColors[slot] = target.replace(/^color_(\d+)$/, 'color-$1')
  }
  applyColorPalette()
  pushColorHistory()
}

/**
 * Override 1 atau beberapa BRAND COLOR -- realtime.
 */
export function setBrandColor(overrides: Record<string, string>) {
  for (const [key, hex] of Object.entries(overrides)) {
    brandColors[key.replace(/^color_(\d+)$/, 'color-$1')] = hex
  }
  applyColorPalette()
  pushColorHistory()
}

/**
 * Set formula GLOBAL (berlaku semua warna yang tidak punya override sendiri) -- realtime,
 * langsung re-derive dimmy/text semua warna & inject ulang ke CSS variable.
 *
 * ```ts
 * setColorFormula({ dimmyLightness: 90, textDarkenBy: 20 })
 * ```
 */
export function setColorFormula(overrides: Partial<ColorFormula>) {
  globalFormula = { ...globalFormula, ...overrides }
  applyColorPalette()
  pushColorHistory()
}

/**
 * Set formula KHUSUS 1 key (base color atau theme color), override formula global untuk
 * key itu saja -- realtime. Contoh kasus: "orange" secara visual kurang kontras dengan
 * formula default, butuh textDarkenBy lebih besar tanpa mengubah warna lain.
 *
 * ```ts
 * setColorFormulaFor('orange', { textDarkenBy: 22 })
 * ```
 */
export function setColorFormulaFor(key: string, overrides: Partial<ColorFormula>) {
  formulaOverrides[key] = { ...formulaOverrides[key], ...overrides }
  const entry = resolveEntry(key)
  if (entry) writeCssVariables(key, entry)
}

/** Snapshot base hex tiap BASE COLOR (tanpa theme color, tanpa derive dimmy/text) --
 * berguna untuk color picker UI admin yang cuma butuh 1 nilai hex per warna. */
export function getBaseColors(): Record<string, string> {
  return baseColors
}

/** Snapshot theme color saat ini -- key slot -> nama target yang ditunjuknya. */
export function getThemeColors(): Record<string, string> {
  return themeColors
}

/** Snapshot brand colors saat ini. */
export function getBrandColors(): Record<string, string> {
  return brandColors
}

/** Formula global saat ini. */
export function getColorFormula(): ColorFormula {
  return globalFormula
}

/** Formula efektif untuk 1 key (global + override kalau ada) -- berguna untuk pre-fill
 * slider "dim/darker" di UI admin per-warna. */
export function getColorFormulaFor(key: string): ColorFormula {
  return resolveFormula(key)
}

/** Snapshot lengkap (dimmy/base/text ter-derive) semua base color + theme color terdaftar. */
export function getColorPalette(): ColorPalette {
  const palette: ColorPalette = {}
  for (const key of [...Object.keys(baseColors), ...Object.keys(themeColors)]) {
    const entry = resolveEntry(key)
    if (entry) palette[key] = entry
  }
  return palette
}

export function resetColorPalette() {
  baseColors = { ...DEFAULT_BASE_COLORS }
  themeColors = { ...DEFAULT_THEME_COLORS, ...DEFAULT_ELEMENTS_COLORS }
  brandColors = { ...DEFAULT_BRAND_COLORS }
  globalFormula = { ...DEFAULT_FORMULA }
  formulaOverrides = {}
  boxConfig = JSON.parse(JSON.stringify(DEFAULT_BOX_CONFIG))
  applyColorPalette()
  applyBoxConfig(boxConfig)
  // Reset ke default = mulai "dokumen" baru, bukan 1 langkah undo-able dari histori
  // sebelumnya -- kosongkan stack, bukan push.
  colorHistory = []
  colorHistoryPointer = -1
  notifyColorHistoryListeners()
}

/** Bentuk config lengkap yang bisa disimpan (JSON.stringify-able) & dipulihkan utuh --
 * base color, theme color, brand color, formula global, override per-warna. */
export interface ColorConfig {
  baseColors: Record<string, string>
  themeColors: Record<string, string>
  brandColors: Record<string, string>
  formula: ColorFormula
  formulaOverrides: Record<string, Partial<ColorFormula>>
  boxConfig?: BoxConfig
  gradients?: Record<string, GradientPreset>
}

/**
 * Export seluruh state saat ini jadi 1 objek JSON-serializable -- simpan hasil ini ke
 * file/database dari sisi consumer (mis. setelah user klik "Simpan" di UI admin
 * pengaturan warna).
 *
 * ```ts
 * const config = exportColorConfig()
 * await fetch('/api/theme', { method: 'POST', body: JSON.stringify(config) })
 * ```
 */
export function exportColorConfig(): ColorConfig {
  return {
    baseColors: { ...baseColors },
    themeColors: { ...themeColors },
    brandColors: { ...brandColors },
    formula: { ...globalFormula },
    formulaOverrides: JSON.parse(JSON.stringify(formulaOverrides)),
    boxConfig: JSON.parse(JSON.stringify(boxConfig)),
    gradients: JSON.parse(JSON.stringify(gradientPresets))
  }
}

/**
 * Pulihkan state (base color, theme color, formula global, override per-warna) dari
 * config yang sebelumnya di-export & disimpan -- panggil SEKALI saat app start (mis.
 * setelah fetch config tersimpan dari API), efeknya langsung diterapkan ke CSS variable
 * :root. Partial -- field yang tidak ada di config tetap pakai default/current.
 *
 * ```ts
 * const config = await fetch('/api/theme').then(r => r.json())
 * importColorConfig(config)
 * ```
 */
export function importColorConfig(config: Partial<ColorConfig>) {
  // if (config.baseColors) baseColors = { ...baseColors, ...config.baseColors } // [2026-08-06] Sengaja dimatikan agar developer bisa mengubah DEFAULT_BASE_COLORS tanpa terhalang cache localStorage
  if (config.themeColors) {
    const normalizedThemeColors = Object.fromEntries(
      Object.entries(config.themeColors).map(([k, v]) => [k, typeof v === 'string' ? v.replace(/^color_(\d+)$/, 'color-$1') : v])
    )
    themeColors = { ...themeColors, ...normalizedThemeColors }
    // Hapus legacy/deleted keys yang mungkin tersisa di localStorage user
    delete themeColors['deep-black']
    delete themeColors['low-light']
    delete themeColors['ring']
  }
  if (config.brandColors) {
    const normalizedBrandColors = Object.fromEntries(
      Object.entries(config.brandColors).map(([key, val]) => [key.replace(/^color_(\d+)$/, 'color-$1'), val])
    )
    const validBrandColors = Object.fromEntries(
      Object.entries(normalizedBrandColors).filter(([key]) => Object.keys(DEFAULT_BRAND_COLORS).includes(key))
    )
    brandColors = { ...DEFAULT_BRAND_COLORS, ...validBrandColors }
  }
  if (config.formula) {
    globalFormula = { ...globalFormula, ...config.formula }
    // Fix legacy bug where old configs saved textDarkenBy as 0
    if (globalFormula.textDarkenBy === 0) {
      globalFormula.textDarkenBy = 15
    }
  }
  if (config.formulaOverrides) formulaOverrides = { ...formulaOverrides, ...config.formulaOverrides }
  if (config.boxConfig) boxConfig = JSON.parse(JSON.stringify(config.boxConfig))
  else boxConfig = JSON.parse(JSON.stringify(DEFAULT_BOX_CONFIG))
  applyColorPalette()
  applyBoxConfig(boxConfig)
}

// Auto-apply default palette sekali saat modul ini pertama di-import -- konsisten dengan
// filosofi kit ini (tidak perlu <Provider>/setup manual di main.tsx, lihat catatan icon-
// config.ts). No-op di server/SSR (writeCssVariables sudah guard `typeof document`).
// Consumer yang mau override cukup panggil setColorPalette()/importColorConfig() SETELAH
// import ini resolve (module evaluation JS selalu berurutan/synchronous, jadi auto-apply
// ini SELALU jalan duluan sebelum kode consumer manapun yang mengimpor dari '@deweb/ui-kit'
// sempat jalan).
applyColorPalette()
applyBoxConfig()
