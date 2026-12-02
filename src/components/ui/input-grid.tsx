import * as React from 'react'
import { cn } from '../../lib/utils'
import { Icon } from '../../lib/icon/engine'
import { Badge } from './badge'
import { RangeSlider } from './form'
import type { DewebColor } from '../../lib/theme/types'

export interface InputGridPreset {
  value: number
  label?: string
  short?: string
}

export interface InputGridProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'color'> {
  /** Jumlah total kolom grid, default 12 */
  columns?: number
  /** Nilai kolom terpilih saat ini (1 s/d columns) */
  value: number
  /** Callback saat nilai kolom berubah */
  onChange: (value: number) => void
  /** Batas minimum kolom yang bisa dipilih, default 1 */
  min?: number
  /** Batas maksimum kolom yang bisa dipilih, default columns (12) */
  max?: number
  /** Varian tampilan:
   * - 'segmented': Bar penggaris kotak bersegmen saja (ringkas & visual intuitif)
   * - 'slider': Slider kontinu + penggaris segmen
   * - 'full': Presets Pills + RangeSlider + Penggaris Segmen Kotak
   */
  variant?: 'segmented' | 'slider' | 'full'
  /** Ukuran skala visual: 'sm' | 'md' | 'lg' (default: 'md') */
  size?: 'sm' | 'md' | 'lg'
  /** Tema warna aksen, default: 'primary' */
  color?: DewebColor
  /** Menampilkan nomor angka di bawah segmen kotak (1..columns), default true */
  showNumbers?: boolean
  /** Menampilkan header info (label & badge x/12 Kolom), default true */
  showHeader?: boolean
  /** Menampilkan tombol quick preset (aktif di variant 'full' atau jika diset true), default true di 'full' */
  showPresets?: boolean
  /** Menampilkan persentase lebar (misal: 50%), default true */
  showPercentage?: boolean
  /** Menampilkan teks batas min/tengah/maks di bawah slider, default true */
  showMinMaxLabels?: boolean
  /** Label header kustom (default: "Ukuran Grid ({columns}-Kolom)") */
  label?: string
  /** Subtitle atau deskripsi kecil */
  description?: string
  /** Daftar preset kustom. Jika tidak diisi, otomatis menghitung rasio umum (100%, 66.7%, 50%, 33.3%, 25%) */
  presets?: InputGridPreset[]
  /** Hilangkan border & background card container (cocok jika ditaruh di dalam panel/collapsible) */
  borderless?: boolean
  /** Nonaktifkan interaksi */
  isDisabled?: boolean
}

/**
 * Menghitung daftar preset proporsional standar berdasarkan total kolom
 */
function getDefaultPresets(cols: number): InputGridPreset[] {
  const full = cols
  const twoThirds = Math.max(1, Math.round((cols * 2) / 3))
  const half = Math.max(1, Math.round(cols / 2))
  const oneThird = Math.max(1, Math.round(cols / 3))
  const oneQuarter = Math.max(1, Math.round(cols / 4))

  const rawList = [
    { value: full, label: `100% (${full} Kolom)`, short: `100% (${full})` },
    { value: twoThirds, label: `66.7% (${twoThirds} Kolom)`, short: `66.7% (${twoThirds})` },
    { value: half, label: `50% (${half} Kolom)`, short: `50% (${half})` },
    { value: oneThird, label: `33.3% (${oneThird} Kolom)`, short: `33.3% (${oneThird})` },
    { value: oneQuarter, label: `25% (${oneQuarter} Kolom)`, short: `25% (${oneQuarter})` },
  ]

  // Filter nilai duplikat (misal jika total kolom kecil)
  const seen = new Set<number>()
  return rawList.filter((item) => {
    if (seen.has(item.value)) return false
    seen.add(item.value)
    return true
  })
}

const COLOR_CLASSES: Record<string, { filled: string; hover: string; text: string; ring: string }> = {
  primary: {
    filled: 'bg-primary text-primary-foreground border-primary',
    hover: 'hover:bg-primary/20',
    text: 'text-primary',
    ring: 'focus-visible:ring-primary/40',
  },
  secondary: {
    filled: 'bg-secondary text-secondary-foreground border-secondary',
    hover: 'hover:bg-secondary/20',
    text: 'text-secondary',
    ring: 'focus-visible:ring-secondary/40',
  },
  accent: {
    filled: 'bg-accent text-accent-foreground border-accent',
    hover: 'hover:bg-accent/20',
    text: 'text-accent',
    ring: 'focus-visible:ring-accent/40',
  },
  success: {
    filled: 'bg-success text-success-foreground border-success',
    hover: 'hover:bg-success/20',
    text: 'text-success',
    ring: 'focus-visible:ring-success/40',
  },
  warning: {
    filled: 'bg-warning text-warning-foreground border-warning',
    hover: 'hover:bg-warning/20',
    text: 'text-warning',
    ring: 'focus-visible:ring-warning/40',
  },
  danger: {
    filled: 'bg-danger text-danger-foreground border-danger',
    hover: 'hover:bg-danger/20',
    text: 'text-danger',
    ring: 'focus-visible:ring-danger/40',
  },
}

/**
 * `<InputGrid>` — Komponen pemilih lebar kolom grid fleksibel dan interaktif.
 * Mendukung visualisasi segment ruler (kotak bersegmen), slider kontinu, dan quick preset pills.
 */
export const InputGrid: React.FC<InputGridProps> = ({
  columns = 12,
  value,
  onChange,
  min = 1,
  max,
  variant = 'segmented',
  size = 'md',
  color = 'primary',
  showNumbers = true,
  showHeader = true,
  showPresets,
  showPercentage = true,
  showMinMaxLabels = true,
  label,
  description,
  presets,
  borderless = false,
  isDisabled = false,
  className = '',
  ...rest
}) => {
  const maxCols = max ?? columns
  const currentVal = Math.min(maxCols, Math.max(min, value || min))
  const percentage = Math.round((currentVal / columns) * 1000) / 10

  const [hoveredSlot, setHoveredSlot] = React.useState<number | null>(null)

  const activePresets = React.useMemo(() => {
    return presets || getDefaultPresets(columns)
  }, [presets, columns])

  const shouldShowPresets = showPresets ?? (variant === 'full')
  const shouldShowSlider = variant === 'slider' || variant === 'full'

  const colorStyle = COLOR_CLASSES[color] || COLOR_CLASSES.primary

  const rulerHeights = {
    sm: 'h-2.5 p-0.5 gap-0.5',
    md: 'h-3.5 p-0.5 gap-1',
    lg: 'h-5 p-1 gap-1',
  }[size]

  const numberFontSizes = {
    sm: 'text-[7.5px]',
    md: 'text-[8.5px]',
    lg: 'text-[10px]',
  }[size]

  return (
    <div
      className={cn(
        'flex flex-col gap-2.5',
        !borderless && 'p-3 rounded-xl border border-[color:var(--color-border)] bg-[color:var(--color-surface)]',
        isDisabled && 'opacity-50 pointer-events-none select-none',
        className
      )}
      {...rest}
    >
      {/* 1. Header Info (Opsional) */}
      {showHeader && (
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <Icon name="columns" size={14} className={colorStyle.text} />
              <span className="text-xs font-bold text-[color:var(--color-foreground)]">
                {label || `Ukuran Grid (${columns}-Kolom)`}
              </span>
            </div>
            {description && (
              <span className="text-[10px] text-[color:var(--color-text-muted)] mt-0.5">
                {description}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <Badge variant="soft" color={color as any} className="text-[10px] px-1.5 py-0">
              {currentVal} / {columns} Kolom
            </Badge>
            {showPercentage && (
              <span className="text-[10px] font-mono text-[color:var(--color-text-muted)] font-semibold">
                ({percentage}%)
              </span>
            )}
          </div>
        </div>
      )}

      {/* 2. Quick Presets Pills */}
      {shouldShowPresets && (
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${activePresets.length}, minmax(0, 1fr))` }}
        >
          {activePresets.map((item) => {
            const isSelected = currentVal === item.value
            return (
              <button
                key={item.value}
                type="button"
                disabled={isDisabled}
                onClick={() => onChange(item.value)}
                className={cn(
                  'py-1.5 px-0.5 rounded-md text-[10px] font-semibold transition-all text-center border cursor-pointer select-none',
                  isSelected
                    ? cn(colorStyle.filled, 'shadow-xs')
                    : 'bg-[color:var(--color-surface-ground)] text-[color:var(--color-text-muted)] border-transparent hover:text-[color:var(--color-foreground)] hover:bg-[color:var(--color-surface-hover)]'
                )}
              >
                {item.short || item.label}
              </button>
            )
          })}
        </div>
      )}

      {/* 3. RangeSlider Kontrol Kontinu (Khusus variant slider / full) */}
      {shouldShowSlider && (
        <div className="space-y-1 py-0.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-[color:var(--color-text-muted)]">
            <span>Geser Lebar Kolom:</span>
            <span className={cn('font-mono font-bold text-xs', colorStyle.text)}>
              {currentVal} Kolom
            </span>
          </div>
          <RangeSlider
            min={min}
            max={maxCols}
            step={1}
            value={currentVal}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
          {showMinMaxLabels && (
            <div className="flex items-center justify-between text-[9px] font-mono text-[color:var(--color-text-muted)] pt-0.5">
              <span>{min} Kolom (Min)</span>
              <span>{Math.round(columns / 2)} (Setengah)</span>
              <span>{maxCols} Kolom (Maks)</span>
            </div>
          )}
        </div>
      )}

      {/* 4. Segmented Slot Ruler (Penggaris Kotak Bersegmen 1..N Kolom) */}
      <div className="space-y-1">
        <div
          className={cn(
            'w-full bg-[color:var(--color-surface-ground)] rounded-md overflow-hidden flex border border-[color:var(--color-border)] transition-colors',
            rulerHeights
          )}
          onMouseLeave={() => setHoveredSlot(null)}
        >
          {Array.from({ length: columns }).map((_, idx) => {
            const colNum = idx + 1
            const isFilled = colNum <= currentVal
            const isHoverPreview = hoveredSlot !== null && colNum <= hoveredSlot && !isFilled

            return (
              <button
                key={idx}
                type="button"
                disabled={isDisabled}
                onClick={() => onChange(colNum)}
                onMouseEnter={() => setHoveredSlot(colNum)}
                title={`Pilih ${colNum} dari ${columns} Kolom`}
                aria-label={`Kolom ${colNum} dari ${columns}`}
                className={cn(
                  'h-full flex-1 rounded-xs transition-all cursor-pointer focus:outline-hidden',
                  colorStyle.ring,
                  isFilled
                    ? cn(colorStyle.filled, 'hover:opacity-90')
                    : isHoverPreview
                    ? 'bg-primary/25'
                    : cn('bg-transparent', colorStyle.hover)
                )}
              />
            )
          })}
        </div>

        {/* Nomor Angka 1..columns */}
        {showNumbers && (
          <div className={cn('flex justify-between font-mono text-[color:var(--color-text-muted)]/70 px-0.5', numberFontSizes)}>
            {Array.from({ length: columns }).map((_, idx) => (
              <span key={idx} className="w-full text-center select-none">
                {idx + 1}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
