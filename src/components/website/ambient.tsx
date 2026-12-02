import React from 'react'
import { RangeSlider, StepSlider, SelectGroup } from '../ui/form'
import type { StepSliderStep, SelectGroupOption } from '../ui/form'

/**
 * Konversi Kelvin ke RGB.
 * Menggunakan algoritma standar Tanner Helland.
 */
function kelvinToRGB(kelvin: number) {
  let temp = kelvin / 100
  let r, g, b

  if (temp <= 66) {
    r = 255
    g = temp
    g = 99.4708025861 * Math.log(g) - 161.1195681661
    if (temp <= 19) {
      b = 0
    } else {
      b = temp - 10
      b = 138.5177312231 * Math.log(b) - 305.0447927307
    }
  } else {
    r = temp - 60
    r = 329.698727446 * Math.pow(r, -0.1332047592)
    g = temp - 60
    g = 288.1221695283 * Math.pow(g, -0.0755148492)
    b = 255
  }

  return {
    r: Math.min(255, Math.max(0, Math.round(r))),
    g: Math.min(255, Math.max(0, Math.round(g))),
    b: Math.min(255, Math.max(0, Math.round(b))),
  }
}

/** 
 * Fungsi untuk menerapkan overlay ambient. 
 * Ini menginjeksi div ke dalam body yang memiliki mix-blend-mode.
 */
function applyAmbientFilter(kelvin: number, intensity: number = 0.4) {
  if (typeof window === 'undefined') return

  const overlayId = 'deweb-ambient-overlay'
  let overlay = document.getElementById(overlayId)
  
  // Jika kelvin 6500K (Daylight default layar), kita bisa hapus overlay atau turunkan opacity ke 0
  if (kelvin >= 6000 && kelvin <= 7000) {
    if (overlay) {
      overlay.style.opacity = '0'
    }
    return
  }

  if (!overlay) {
    overlay = document.createElement('div')
    overlay.id = overlayId
    overlay.style.position = 'fixed'
    overlay.style.top = '0'
    overlay.style.left = '0'
    overlay.style.width = '100vw'
    overlay.style.height = '100vh'
    overlay.style.pointerEvents = 'none'
    overlay.style.zIndex = '2147483647' // Max z-index
    overlay.style.transition = 'background-color 0.3s ease, opacity 0.3s ease'
    // Menggunakan multiply agar warna layar ter-tint dengan baik
    overlay.style.mixBlendMode = 'multiply'
    document.body.appendChild(overlay)
  }

  const { r, g, b } = kelvinToRGB(kelvin)
  
  overlay.style.opacity = '1'
  // Overlay menggunakan rgba dengan intensity untuk tidak terlalu pekat
  overlay.style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${intensity})`
}

export type AmbientMode = 'slider' | 'step' | 'segment'

export interface AmbientProps {
  /** Mode tampilan kontrol */
  mode?: AmbientMode
  /** Nilai Kelvin (1000 - 10000) */
  value?: number
  /** Default Kelvin saat pertama dimuat */
  defaultValue?: number
  /** Callback saat nilai berubah */
  onChange?: (kelvin: number) => void
  /** Opsi spesifik untuk mode 'segment' */
  segmentOptions?: SelectGroupOption[]
  /** Intensitas filter (0 - 1), default 0.4 */
  intensity?: number
  className?: string
}

export function Ambient({
  mode = 'slider',
  value: controlledValue,
  defaultValue = 6500,
  onChange,
  segmentOptions,
  intensity = 0.4,
  className = ''
}: AmbientProps) {
  const [internalValue, setInternalValue] = React.useState<number>(defaultValue)
  
  const value = controlledValue !== undefined ? controlledValue : internalValue

  React.useEffect(() => {
    applyAmbientFilter(value, intensity)
    return () => {
      // Optional: Cleanup overlay saat unmount, atau biarkan persisten. 
      // Kita biarkan persisten agar efeknya tidak hilang saat pindah halaman (SPA).
    }
  }, [value, intensity])

  const handleChange = (newVal: number) => {
    if (controlledValue === undefined) {
      setInternalValue(newVal)
    }
    onChange?.(newVal)
  }

  const resetToDefault = () => {
    handleChange(defaultValue)
  }

  // Header with Reset button and current value
  const header = (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-[color:var(--color-foreground)]">Ambient Light</span>
        <span className="text-[11px] font-mono text-[color:var(--color-muted-foreground)] bg-[var(--color-muted)] px-1.5 py-0.5 rounded">
          {value.toLocaleString('id-ID')}K
        </span>
      </div>
      <button 
        onClick={resetToDefault}
        className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-[var(--color-muted)] text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-foreground)] transition-colors"
      >
        Reset
      </button>
    </div>
  )

  if (mode === 'segment') {
    const options = segmentOptions || [
      { label: 'Warm', value: '3000' },
      { label: 'Natural', value: '6500' },
      { label: 'Cool', value: '9000' }
    ]
    return (
      <div className={className}>
        {header}
        <SelectGroup
          options={options}
          value={value.toString()}
          onChange={(val) => handleChange(Number(val))}
        />
      </div>
    )
  }

  if (mode === 'step') {
    const steps: StepSliderStep[] = [
      { label: '1000K', value: 1000 },
      { label: '3000K', value: 3000 },
      { label: '6500K', value: 6500 },
      { label: '8000K', value: 8000 },
      { label: '10000K', value: 10000 },
    ]
    return (
      <div className={className}>
        {header}
        <StepSlider
          steps={steps}
          value={value}
          onChange={(val) => handleChange(Number(val))}
        />
      </div>
    )
  }

  // default: slider
  return (
    <div className={className}>
      {header}
      <div className="relative mt-2 mb-6">
        {/* Gradient Background Track for Temperature */}
        <div 
          className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1.5 rounded-full pointer-events-none opacity-90" 
          style={{ background: 'linear-gradient(to right, #ff8c00, #ffdb8b, #ffffff, #d3e1ff, #8cb4ff)' }}
        />
        <RangeSlider
          min={1000}
          max={10000}
          step={100}
          value={value}
          onChange={(e) => handleChange(Number(e.target.value))}
          className="relative z-10 !bg-transparent [&>div]:!bg-transparent"
        />
        <div className="absolute left-0 -bottom-5 text-[10px] text-[color:var(--color-muted-foreground)] leading-none">1.000K</div>
        <div className="absolute right-0 -bottom-5 text-[10px] text-[color:var(--color-muted-foreground)] leading-none">10.000K</div>
      </div>
    </div>
  )
}

