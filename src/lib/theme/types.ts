/**
 * Global Theme System Props for Deweb UI Kit
 * 
 * Digunakan sebagai standar baku (Source of Truth) untuk props komponen
 * agar seluruh UI Kit konsisten dalam penamaan tipe warna, ukuran, dan gaya visual.
 */

// 1. Color Palette (Warna Tema)
export type DewebColor = 
  | 'default'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'red' | 'orange' | 'amber' | 'yellow' | 'lime' | 'green' | 'emerald' | 'teal' 
  | 'cyan' | 'sky' | 'blue' | 'indigo' | 'violet' | 'purple' | 'fuchsia' | 'pink' 
  | 'rose' | 'slate' | 'gray' | 'zinc' | 'neutral' | 'stone' | 'taupe' | 'mauve' | 'mist' | 'olive'
  | 'dark' | 'light'
  | (string & {})

// 2. Visual Variant (Gaya Tampilan)
export type DewebVariant = 
  | 'solid'    // Background pekat, teks putih/terang
  | 'soft'     // Background transparan pastel (dimmy), teks berwarna
  | 'outline'  // Tanpa background, border berwarna
  | 'ghost'    // Tanpa background & border (muncul warna saat di-hover)

// 3. Sizing (Ukuran)
export type DewebSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

// 4. Radius (Kelengkungan Sudut, sinkron dengan Box Config)
export type DewebRadius = 'none' | 'sm' | 'md' | 'lg' | 'full'

// 5. Shadow (Intensitas Bayangan, sinkron dengan Box Config)
export type DewebShadow = 'none' | 'sm' | 'md' | 'lg' | 'xl'

// 6. Motion Speed (Skala Kecepatan Durasi Baku)
export type DewebMotionSpeed = 'none' | 'instant' | 'fast' | 'normal' | 'slow' | 'gentle'

// 7. Motion Easing (Kurva Fisika Transisi Baku)
export type DewebMotionEasing = 'natural' | 'spring' | 'smooth' | 'linear'

// 8. Motion Transition Types (Gaya Masuk/Keluar Layer)
export type DewebMotionType = 'fade' | 'slide-up' | 'slide-down' | 'slide-left' | 'slide-right' | 'scale' | 'blur' | 'none'

// 9. Motion Action Types (Respon Taktil Tombol)
export type DewebMotionAction = 'ripple' | 'tactile' | 'glow' | 'minimal'

// 10. Motion Presets & Slider Scale (0 - 10)
export type DewebMotionPreset = 'none' | 'minimal' | 'normal' | 'expressive' | 'playful'
export type DewebMotionIntensity = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

// 11. Motion Engine Configuration Schema
export interface ThemeMotionConfig {
  /** Intensitas gerak: slider integer 0-10 atau string preset ('none' | 'minimal' | 'normal' | 'expressive' | 'playful') */
  intensity?: DewebMotionIntensity | DewebMotionPreset | number | string
  /** Durasi waktu dasar fallback */
  speed?: DewebMotionSpeed
  /** Kurva fisika gerak fallback */
  easing?: DewebMotionEasing
  /** Transisi default pindah halaman */
  page_transition?: DewebMotionType
  /** Respon aksi default tombol */
  action_effect?: DewebMotionAction
  /** Aksesibilitas OS: otomatis nonaktifkan gerak jika user menyetel prefers-reduced-motion */
  reduced_motion?: boolean
  /** Konfigurasi spesifik per jenis komponen (Scoped Component Motion) */
  components?: {
    button?: { action?: DewebMotionAction; speed?: DewebMotionSpeed }
    dropdown?: { entrance?: 'slide' | 'fade' | 'zoom'; speed?: DewebMotionSpeed }
    modal?: { entrance?: 'scale' | 'slide-up' | 'fade'; speed?: DewebMotionSpeed }
    accordion?: { expand?: 'smooth' | 'instant'; speed?: DewebMotionSpeed }
    tabs?: { indicator?: 'slide' | 'fade' | 'instant'; speed?: DewebMotionSpeed }
    input?: { focus?: 'bloom' | 'instant'; error?: 'shake' | 'flash' | 'none'; speed?: DewebMotionSpeed }
  }
}

// 12. Supported Components for Scoped Token Overrides (Tier 3)
export type DewebSupportedComponent = 'button' | 'card' | 'input' | 'badge' | 'modal' | 'dropdown' | 'table'

// 7. Component Token Override (Tier 3)
export interface ComponentTokenOverride {
  radius?: DewebRadius | string
  height?: Partial<Record<DewebSize, string>>
  paddingX?: Partial<Record<DewebSize, string>>
  fontSize?: Partial<Record<DewebSize, string>>
  shadow?: DewebShadow | string
}

// 8. Theme Scales Schema (Tier 2)
export interface ThemeScalesConfig {
  radius?: Partial<Record<DewebSize | 'none' | 'full', string>>
  font_size?: Partial<Record<DewebSize, string>>
  button?: {
    height?: Partial<Record<DewebSize, string>>
    padding_x?: Partial<Record<DewebSize, string>>
  }
  icon?: Partial<Record<DewebSize, string>>
  gap?: Partial<Record<DewebSize, string>>
}

export interface ThemeBoxConfig {
  /** Radius sudut dasar dalam pixel (contoh: 8) */
  radius?: number | string | Record<string, any>
  /** Intensitas bayangan / shadow spread 0..20 (contoh: 6) */
  shadow?: number | string
  /** Konfigurasi garis batas / border */
  border?: {
    /** Ketebalan border dalam pixel (contoh: 1) */
    size?: number
    /** Kontras opasitas border dalam persen 0..100 (contoh: 10) */
    contrast?: number
  }
  /** Konfigurasi animasi transisi box */
  animation?: {
    /** Kecepatan animasi dalam milidetik (contoh: 200) */
    speed?: number
    /** Efek kurva transisi (contoh: 'ease-out', 'linear', 'ease', 'smooth') */
    effect?: string
  }
  /** Scales legacy untuk backwards compatibility */
  scales?: ThemeScalesConfig
}

// 9. Full Theme Preset Schema (Tier 2 + Tier 3)
export interface ThemePresetSchema {
  $schema?: string
  name?: string
  version?: string
  framework?: string
  design_aesthetic?: string
  author?: string
  /** Konfigurasi Color Engine (Dianjurkan di dalam braket color: { brand, theme }) */
  color?: {
    brand?: Record<string, string>
    theme?: Record<string, string>
    elements?: Record<string, string>
  }
  /** Brand colors legacy (di luar / root level) untuk backwards compatibility */
  brand?: Record<string, string>
  /** Theme semantic slots legacy (di luar / root level) untuk backwards compatibility */
  theme?: Record<string, string>
  elements?: Record<string, string>
  /** Konfigurasi Font Engine */
  font?: Record<string, any>
  /** Konfigurasi Icon Engine */
  icon?: Record<string, any>
  /** Konfigurasi Box Engine (Geometri fisik wadah: radius, shadow, border, animation) */
  box?: ThemeBoxConfig
  /** Konfigurasi Motion Engine (Intensitas 0-10, kecepatan, kurva gerak, transisi, respon aksi) */
  motion?: ThemeMotionConfig | DewebMotionIntensity | DewebMotionPreset | number | string
  shadows?: Record<string, string>
  scales?: ThemeScalesConfig
  /** Preset & override konfigurasi komponen UI Kit */
  components?: Partial<Record<DewebSupportedComponent, ComponentTokenOverride>>
  radius?: Record<string, any>
  spacing?: Record<string, any>
  styles?: string
}

