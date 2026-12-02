import * as React from 'react'
import { lucidePreset } from './presets'
import { ICON_SCALES, type IconComponent, type IconLibrary, type IconScaleSize } from './config'

let iconLibrary: IconLibrary = { ...lucidePreset } as IconLibrary
let remoteIconRegistry: Record<string, string> = {}

/**
 * Mendaftarkan satu icon ke registry -- mendukung komponen React (satuan / tree-shaken)
 * maupun URL string (SVG via CDN / Iconify).
 */
export function registerIcon(key: string, iconOrUrl: IconComponent | string) {
  if (typeof iconOrUrl === 'string') {
    remoteIconRegistry[key] = iconOrUrl
  } else {
    iconLibrary[key] = iconOrUrl
  }
}

/**
 * Mendaftarkan kumpulan icon sekaligus (mixed source, bisa campuran komponen & URL).
 */
export function registerIcons(map: Record<string, IconComponent | string>) {
  for (const [k, v] of Object.entries(map)) {
    registerIcon(k, v)
  }
}

/**
 * Mengambil daftar skala ukuran icon T-Shirt standar (xs: 12px, sm: 14px, ..., 3xl: 40px).
 */
export function getIconScales(): Record<IconScaleSize, number> {
  return ICON_SCALES
}

/**
 * Mengubah input ukuran (nama skala T-shirt atau angka) menjadi nilai pixel numerik.
 */
export function resolveIconScale(size?: number | string): number {
  if (typeof size === 'number') return size
  if (!size) return ICON_SCALES.md
  if (ICON_SCALES[size as IconScaleSize]) return ICON_SCALES[size as IconScaleSize]
  if (/^\d+$/.test(size)) return Number(size)
  return ICON_SCALES.md
}

/**
 * Override icon library global -- partial, key yang tidak di-set tetap pakai default
 * lucide-react. Bisa override key bawaan MAUPUN nambah key baru yang belum ada di
 * `IconLibraryKey` (TypeScript tetap terima lewat index signature `Record<string, ...>`).
 *
 * Contoh ganti icon bawaan ke Heroicons:
 * ```ts
 * import { EnvelopeIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
 * setIconLibrary({ mail: EnvelopeIcon, chevronRight: ChevronRightIcon })
 * ```
 *
 * Contoh nambah icon custom baru (dipakai komponen consumer sendiri, bukan bawaan kit):
 * ```ts
 * import { Rocket } from 'lucide-react'
 * setIconLibrary({ rocket: Rocket })
 * // lalu di mana saja: const RocketIcon = useIcon('rocket')
 * ```
 */
/**
 * Menerjemahkan nama icon, shorthand (e.g. "heroicons:envelope"), atau URL menjadi URL SVG penuh.
 */
export function resolveIconUrl(nameOrCandidate: string): string | null {
  if (!nameOrCandidate) return null
  let candidate = remoteIconRegistry[nameOrCandidate] || nameOrCandidate

  const elements = (iconConfig as any).elements || {}
  const theme = (iconConfig as any).theme || {}
  if (elements[candidate]) candidate = elements[candidate]
  if (theme[candidate]) candidate = theme[candidate]

  if (candidate.startsWith('iconify:')) {
    const iconPath = candidate.replace('iconify:', '').replace(':', '/')
    return `https://api.iconify.design/${iconPath}.svg`
  }

  if (/^[a-z0-9_-]+:[a-z0-9_/-]+$/i.test(candidate)) {
    return `https://api.iconify.design/${candidate.replace(':', '/')}.svg`
  }

  if (
    candidate.startsWith('http://') ||
    candidate.startsWith('https://') ||
    candidate.startsWith('data:image/') ||
    candidate.endsWith('.svg')
  ) {
    return candidate
  }

  return null
}

/**
 * Menyinkronkan variabel CSS untuk icon ke :root (document.documentElement)
 * Memancarkan token:
 * - --icon-size-xs s/d --icon-size-3xl
 * - --icon-[key]: url(...) dan --deweb-icon-[key]: url(...)
 */
export function syncIconCssVariables() {
  if (typeof document === 'undefined') return
  const root = document.documentElement

  for (const [scale, px] of Object.entries(ICON_SCALES)) {
    root.style.setProperty(`--icon-size-${scale}`, `${px}px`)
  }

  const theme = (iconConfig as any).theme || {}
  const elements = (iconConfig as any).elements || {}

  for (const [key, val] of Object.entries(theme)) {
    const url = resolveIconUrl(val as string)
    if (url) {
      root.style.setProperty(`--icon-${key}`, `url("${url}")`)
      root.style.setProperty(`--deweb-icon-${key}`, `url("${url}")`)
    }
  }

  for (const [key, val] of Object.entries(elements)) {
    const url = resolveIconUrl(val as string)
    if (url) {
      root.style.setProperty(`--icon-${key}`, `url("${url}")`)
      root.style.setProperty(`--deweb-icon-${key}`, `url("${url}")`)
    }
  }

  for (const [key, val] of Object.entries(remoteIconRegistry)) {
    const url = resolveIconUrl(val)
    if (url) {
      root.style.setProperty(`--icon-${key}`, `url("${url}")`)
      root.style.setProperty(`--deweb-icon-${key}`, `url("${url}")`)
    }
  }
}

// Inisialisasi otomatis jika dijalankan di browser
if (typeof document !== 'undefined') {
  try {
    syncIconCssVariables()
  } catch (err) {
    // Ignore in non-DOM environments
  }
}

export function setIconLibrary(overrides: Record<string, IconComponent | string>) {
  for (const [key, val] of Object.entries(overrides)) {
    registerIcon(key, val)
  }
  syncIconCssVariables()
}

export function getIconLibrary(): IconLibrary {
  return iconLibrary
}

export function getRemoteIconRegistry(): Record<string, string> {
  return remoteIconRegistry
}

/** Reset ke default lucide-react bawaan kit -- berguna untuk testing/storybook isolation. */
export function resetIconLibrary() {
  iconLibrary = { ...lucidePreset } as IconLibrary
  remoteIconRegistry = {}
}

/**
 * Resolve prop `icon` Base Input jadi IconComponent atau null.
 * - `undefined`/`false` (default) -- tanpa icon.
 * - `true` -- pakai default icon library untuk `key` (mis. InputEmail -> iconLibrary.mail).
 * - `IconComponent` -- custom icon per-instance, prioritas tertinggi (override default & global).
 */
export function resolveIcon(icon: boolean | IconComponent | undefined, key: string): IconComponent | null {
  if (!icon) return null
  if (icon === true) return iconLibrary[key] ?? null
  return icon
}

export type IconColorToken = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'muted' | (string & {})
export type IconGradientPreset = 'primary' | 'sunset' | 'ocean' | 'emerald'
export type IconGradient = IconGradientPreset | [string, string] | { from: string; to: string; angle?: number }

const SEMANTIC_COLOR_MAP: Record<string, string> = {
  primary: 'var(--color-primary)',
  secondary: 'var(--color-secondary)',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  danger: 'var(--color-danger)',
  info: 'var(--color-info)',
  muted: 'var(--color-muted-foreground)',
}

const GRADIENT_PRESETS: Record<IconGradientPreset, [string, string]> = {
  primary: ['var(--color-primary)', 'var(--color-secondary, #8b5cf6)'],
  sunset: ['#f59e0b', '#ef4444'],
  ocean: ['#06b6d4', '#3b82f6'],
  emerald: ['#10b981', '#059669'],
}

function resolveIconColorValue(color?: IconColorToken): string | undefined {
  if (!color) return undefined
  return SEMANTIC_COLOR_MAP[color] || color
}

function resolveIconGradientValue(gradient?: IconGradient): { from: string; to: string; angle: number } | null {
  if (!gradient) return null
  if (typeof gradient === 'string') {
    const pair = GRADIENT_PRESETS[gradient]
    return pair ? { from: pair[0], to: pair[1], angle: 135 } : null
  }
  if (Array.isArray(gradient)) {
    return { from: gradient[0], to: gradient[1], angle: 135 }
  }
  return { from: gradient.from, to: gradient.to, angle: gradient.angle ?? 135 }
}

export interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, 'color'> {
  /** Key di icon registry (bawaan seperti 'close'/'chevronRight', atau key custom yang
   * sudah ditambahkan lewat setIconLibrary / registerIcon, atau URL SVG langsung). */
  name: string
  size?: number | string | IconScaleSize
  /** Warna solid: token semantik ('primary', 'success', 'danger', dll) atau hex/CSS var. */
  color?: IconColorToken
  /** Gradasi warna: preset ('primary', 'sunset', 'ocean', 'emerald') atau [from, to]. */
  gradient?: IconGradient
  /** Mengisi bagian dalam icon SVG outline (cocok untuk star, heart, bookmark). */
  filled?: boolean
  /** Render URL/CDN SVG sebagai <img> agar warna asli multi-warna tetap utuh (tanpa CSS mask). */
  multicolor?: boolean
  className?: string
  style?: React.CSSProperties
}

/**
 * Render langsung 1 icon dari registry global, resolve by-name -- SATU-SATUNYA cara
 * pakai icon internal kit (2026-07-29, request eksplisit: "kodingnya lebih clean, ga
 * usah declare const dulu, tinggal panggil"). Menggantikan pola sebelumnya (`const
 * CloseIcon = useIcon('close')` lalu `<CloseIcon/>`) yang butuh 1 baris deklarasi
 * ekstra per icon sebelum bisa dirender.
 *
 * ```tsx
 * <Icon name="close" size={14} />
 * <Icon name={s.iconKey} size={16} className={s.iconColor} />   // key dinamis, tanpa percabangan JS
 * ```
 *
 * Tidak ada risiko salah-casing (PascalCase) atau tabrakan nama import seperti pola
 * lama -- `name` murni string data, bukan identifier JS, dan `Icon` sendiri sudah pasti
 * dikenali JSX sebagai komponen.
 */
import * as LucideIcons from 'lucide-react'
import iconConfig from '../../config/icon.json'

// Cache peringatan agar tidak terjadi spam log berulang
const warnedIcons = new Set<string>()

/**
 * Normalisasi string nama icon ke berbagai variasi format penamaan
 */
function getNormalizedNames(raw: string): {
  camel: string
  pascal: string
  kebab: string
  raw: string
} {
  if (!raw || typeof raw !== 'string') {
    return { camel: '', pascal: '', kebab: '', raw: '' }
  }

  const clean = raw.trim()
  const words = clean
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[-_\s]+/g, ' ')
    .trim()
    .toLowerCase()
    .split(' ')
    .filter(Boolean)

  if (words.length === 0) {
    return { camel: clean, pascal: clean, kebab: clean, raw: clean }
  }

  const camel = words[0] + words.slice(1).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('')
  const pascal = words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('')
  const kebab = words.join('-')

  return { camel, pascal, kebab, raw: clean }
}

export function Icon({ name, size, color, gradient, filled, multicolor, className, style, ...props }: IconProps) {
  const rawGradId = React.useId()
  if (!name) return null

  const gradId = `deweb-icon-grad-${rawGradId.replace(/:/g, '')}`
  const resolvedColor = resolveIconColorValue(color)
  const resolvedGradient = resolveIconGradientValue(gradient)

  // 1. Cek dari level tertinggi ke terendah (Elements -> Theme -> Base Name)
  const elements = (iconConfig.elements ?? {}) as Record<string, string>
  const theme = (iconConfig.theme ?? {}) as Record<string, string>
  
  let targetName = name
  if (elements[targetName]) {
    targetName = elements[targetName]
  }
  if (theme[targetName]) {
    targetName = theme[targetName]
  }

  // Helper deteksi dan resolusi URL / Shorthand (e.g. "heroicons:envelope", "fa6-solid:link")
  const remoteUrl = remoteIconRegistry[targetName] || remoteIconRegistry[name]
  const finalCandidate = remoteUrl || targetName

  const isShorthand = typeof finalCandidate === 'string' && /^[a-z0-9_-]+:[a-z0-9_/-]+$/i.test(finalCandidate)
  const isUrl = typeof finalCandidate === 'string' && (
    finalCandidate.startsWith('http://') ||
    finalCandidate.startsWith('https://') ||
    finalCandidate.startsWith('data:image/') ||
    finalCandidate.endsWith('.svg') ||
    finalCandidate.startsWith('iconify:') ||
    isShorthand
  )

  const resolvedSize = resolveIconScale(size)
  let mergedStyle = style
  if (typeof size === 'string' && /[\d.]+(px|rem|em|%|vh|vw)/.test(size)) {
    mergedStyle = { width: size, height: size, ...style }
  }

  // Jika berupa URL SVG atau shorthand provider:icon
  if (isUrl) {
    let resolvedUrl = finalCandidate
    if (resolvedUrl.startsWith('iconify:')) {
      const iconPath = resolvedUrl.replace('iconify:', '').replace(':', '/')
      resolvedUrl = `https://api.iconify.design/${iconPath}.svg`
    } else if (isShorthand) {
      resolvedUrl = `https://api.iconify.design/${finalCandidate.replace(':', '/')}.svg`
    }

    const pxVal = `${resolvedSize}px`

    // Mode multicolor: render <img> biasa agar warna asli logo/ilustrasi SVG tetap utuh
    if (multicolor) {
      return (
        <img
          src={resolvedUrl}
          alt={name}
          className={className ? `deweb-icon deweb-icon-multicolor ${className}` : 'deweb-icon deweb-icon-multicolor'}
          style={{
            display: 'inline-block',
            flexShrink: 0,
            width: pxVal,
            height: pxVal,
            objectFit: 'contain',
            ...mergedStyle,
          }}
          {...(props as any)}
        />
      )
    }

    // Mode CSS Mask (monokrom / gradient)
    const maskFillStyle: React.CSSProperties = resolvedGradient
      ? {
          backgroundColor: 'transparent',
          backgroundImage: `linear-gradient(${resolvedGradient.angle}deg, ${resolvedGradient.from}, ${resolvedGradient.to})`,
        }
      : {
          backgroundColor: resolvedColor || 'currentColor',
        }

    return (
      <span
        role="img"
        aria-label={name}
        className={className ? `deweb-icon deweb-icon-mask ${className}` : 'deweb-icon deweb-icon-mask'}
        style={{
          display: 'inline-block',
          flexShrink: 0,
          width: pxVal,
          height: pxVal,
          ...maskFillStyle,
          WebkitMaskImage: `url("${resolvedUrl}")`,
          maskImage: `url("${resolvedUrl}")`,
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          ...mergedStyle,
        }}
        {...(props as any)}
      />
    )
  }

  const lib = getIconLibrary()
  const { camel, pascal, kebab, raw } = getNormalizedNames(targetName)

  // 3. Ambil komponen dari IconLibrary aktif (dukungan multi-format)
  let Component: IconComponent | undefined =
    lib[raw] ||
    lib[targetName] ||
    lib[camel] ||
    lib[kebab] ||
    lib[pascal]

  // 4. Dynamic Auto-Resolution: jika belum terdaftar di preset, cari otomatis di LucideIcons
  if (!Component) {
    const lucideCandidate =
      (LucideIcons as Record<string, any>)[pascal] ||
      (LucideIcons as Record<string, any>)[camel] ||
      (LucideIcons as Record<string, any>)[raw]

    if (lucideCandidate && (typeof lucideCandidate === 'function' || typeof lucideCandidate === 'object')) {
      Component = lucideCandidate as IconComponent
      // Simpan ke cache iconLibrary agar lookup selanjutnya instan
      lib[targetName] = Component
      lib[camel] = Component
      lib[kebab] = Component
    }
  }

  // 5. Fallback Aman (Zero-Crash): jika benar-benar tidak ditemukan di mana pun
  if (!Component) {
    if (!warnedIcons.has(targetName)) {
      warnedIcons.add(targetName)
      console.warn(`[Deweb UI] Icon "${name}" (target "${targetName}") tidak ditemukan. Menggunakan fallback icon.`)
    }
    Component = (lib['helpCircle'] || lib['help-circle'] || lib['square'] || LucideIcons.HelpCircle || LucideIcons.Square) as IconComponent
  }

  if (!Component) return null

  const iconClasses = className ? `deweb-icon ${className}` : 'deweb-icon'
  const svgStyle = !resolvedGradient && resolvedColor ? { color: resolvedColor, ...mergedStyle } : mergedStyle

  if (resolvedGradient) {
    return (
      <>
        <svg
          width={0}
          height={0}
          aria-hidden="true"
          style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' }}
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={resolvedGradient.from} />
              <stop offset="100%" stopColor={resolvedGradient.to} />
            </linearGradient>
          </defs>
        </svg>
        <Component
          size={resolvedSize}
          className={iconClasses}
          style={svgStyle}
          stroke={`url(#${gradId})`}
          {...(filled ? { fill: `url(#${gradId})` } : {})}
          {...props}
        />
      </>
    )
  }

  return (
    <Component
      size={resolvedSize}
      className={iconClasses}
      style={svgStyle}
      {...(filled ? { fill: resolvedColor || 'currentColor' } : {})}
      {...props}
    />
  )
}
