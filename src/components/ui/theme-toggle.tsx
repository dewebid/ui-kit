import { Icon } from '../../lib/icon'
import { SelectGroup, type SelectGroupOption } from './form'
import type { DewebRadius } from '../../theme/types'

export interface ThemeToggleProps {
  /** Mode tema saat ini ('light' atau 'dark') */
  value: 'light' | 'dark'
  /** Fungsi callback ketika tema diubah */
  onChange: (value: 'light' | 'dark') => void
  /** Ukuran toggle, mengikuti ukuran SelectGroup ('sm', 'normal') */
  size?: 'sm' | 'normal'
  /** Corner radius toggle: default 'md' mengikuti standar radius Input & Localize */
  radius?: DewebRadius | 'squircle'
  /** Kelas CSS tambahan untuk kontainer */
  className?: string
  /** Opsi custom jika ingin override label/icon default */
  options?: SelectGroupOption[]
  /** Tampilkan icon saja tanpa label (default true) */
  iconOnly?: boolean
}

/**
 * Komponen siap pakai untuk toggle Dark/Light Mode.
 * Menggunakan SelectGroup di balik layar untuk konsistensi UI.
 */
export function ThemeToggle({
  value,
  onChange,
  size = 'sm',
  radius = 'md',
  className = '',
  options,
  iconOnly = true
}: ThemeToggleProps) {
  // Sesuaikan ukuran ikon berdasarkan prop size
  const iconSize = size === 'sm' ? 15 : 17

  const defaultOptions = [
    { label: <Icon name="sun" size={iconSize} className={value === 'dark' ? 'text-amber-400' : undefined} />, value: 'light', color: 'primary', ariaLabel: 'Ganti ke tema terang', title: 'Tema Terang' },
    { label: <Icon name="moon" size={iconSize} />, value: 'dark', color: 'primary', ariaLabel: 'Ganti ke tema gelap', title: 'Tema Gelap' },
  ]

  return (
    <div className={className}>
      <SelectGroup
        size={size}
        radius={radius}
        iconOnly={iconOnly}
        value={value}
        onChange={(val) => onChange(val as 'light' | 'dark')}
        options={options || defaultOptions}
      />
    </div>
  )
}
