// @ts-nocheck
import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/utils'
import { Check, File as FileIcon, X, Eye, EyeOff, AlertCircle, Wand2, Copy } from 'lucide-react'
import { Input, type InputProps } from './input'
import { resolveIcon, type IconComponent, Icon } from '../../lib/icon'
import { Dropdown, DropdownTrigger, DropdownContent } from './dropdown'
import { HexColorPicker, HexAlphaColorPicker, HexColorInput } from 'react-colorful'
import { Button } from './button'
import { fontStyle } from '../../lib/font/engine'
import { SelectOptionRow } from './form-advanced'
import { useFormContext } from './form-context'
import { Label } from './label'

/**
 * Diadaptasi dari D:\Project\SBR\Cyclopedia-New\app\components\ui\Form.tsx
 * -- aksen 'brand-neon' diganti brand (BrandGuide.dc.html, 2026-07-26).
 * `Input` dasar sudah ada di input.tsx (dipakai luas di project ini) --
 * di sini cuma tambah komponen form lain yang belum ada: Textarea, Select,
 * Checkbox, MultiSelect, FilterSelection, NumberRangeInput, PhoneInput,
 * RangeSlider, DualRangeSlider, Radio, FileInput, PrefixInput, TagInput.
 *
 * `CustomSelect` (searchable combobox dengan value berupa object {value, label})
 * DIHAPUS 2026-07-28 -- API-nya divergen dari keluarga Select (form-advanced.tsx,
 * value primitive string|number) dan jarang dipakai, digantikan sepenuhnya oleh
 * `Select` dengan `searchable={true}`.
 */

/**
 * Border/radius/padding/font-size DISAMAKAN PERSIS <Input inputSize="default"> (2026-07-28,
 * "Textarea border-nya samakan dengan Input") -- sebelumnya rounded-lg (12px, beda dari
 * Input rounded-md/8px), px-4 (16px, beda dari px-3), text-sm (14px, beda dari text-[13px]).
 * py-2.5 (bukan h-9 fixed) SENGAJA dipertahankan -- Textarea butuh tinggi mengikuti `rows`,
 * beda dari Input yang tinggi fixed 1 baris.
 * `icon` (2026-07-29) -- default false. Posisi kiri-ATAS (bukan center-vertical seperti Input
 * satu-baris) -- Textarea multi-baris, icon center-vertical akan bertabrakan dengan baris teks
 * kedua dst.
 */
export function Textarea({ className = '', icon = false, label, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { icon?: boolean | IconComponent, label?: React.ReactNode }) {
  const { labelPosition, labelWidth } = useFormContext()
  const Icon = resolveIcon(icon, 'text')
  const textarea = (
    <textarea
      className={`w-full resize-none rounded-md border border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] px-3 text-[13px] leading-[19px] text-[color:var(--color-input-foreground)] outline-none transition-all duration-200 hover:border-[color:var(--color-border-hover)] focus:border-[color:var(--color-primary)] focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] disabled:bg-[var(--color-muted)] disabled:text-[color:var(--color-text-color)] disabled:opacity-70 ${Icon ? 'pl-9 pt-2.5 pb-2' : 'py-2.5'} ${className}`}
      {...props}
    />
  )
  const textareaContent = Icon ? (
    <div className="relative w-full">
      <Icon size={16} className="pointer-events-none absolute left-3 text-[color:var(--color-text-color)]" style={{ top: 19.5 }} />
      {textarea}
    </div>
  ) : textarea

  if (label) {
    if (labelPosition === 'left') {
      return (
        <div className="flex items-start gap-4">
          <div style={{ width: labelWidth }} className="shrink-0 mt-2">
            <Label className="text-[13px] font-medium text-[color:var(--color-foreground)]">{label}</Label>
          </div>
          <div className="flex-1 min-w-0">
            {textareaContent}
          </div>
        </div>
      )
    } else {
      return (
        <div className="flex flex-col gap-1.5">
          <Label className="text-[13px] font-medium text-[color:var(--color-foreground)]">{label}</Label>
          {textareaContent}
        </div>
      )
    }
  }

  return textareaContent
}

export function SelectNative({ className = '', children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`w-full appearance-none rounded-md border border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] h-9 px-3 pr-9 text-[13px] text-[color:var(--color-input-foreground)] outline-none transition-all duration-200 hover:border-[color:var(--color-border-hover)] focus:border-[color:var(--color-primary)] focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] disabled:bg-[var(--color-muted)] disabled:text-[color:var(--color-text-color)] disabled:opacity-70 ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
        backgroundPosition: 'right 0.5rem center',
        backgroundRepeat: 'no-repeat',
        backgroundSize: '1.2em 1.2em',
      }}
      {...props}
    >
      {children}
    </select>
  )
}

/**
 * CheckboxIndicator -- bagian VISUAL murni dari Checkbox (box + ikon centang), diextract
 * (2026-07-28) supaya CardCheckbox (form-advanced.tsx) bisa pakai tampilan yang SAMA PERSIS
 * tanpa duplikasi markup/style manual. Terima `checked: boolean` langsung -- dipakai untuk
 * kasus CONTROLLED-ONLY dari luar (CardCheckbox tidak punya native <input>, state-nya
 * murni prop). Checkbox (native, di bawah) SENGAJA TIDAK diubah untuk pakai komponen ini
 * -- Checkbox mendukung uncontrolled (`defaultChecked`, dipakai di PagesKitPage.tsx) lewat
 * peer-checked CSS sibling selector yang otomatis merespon DOM state native input; kalau
 * dipaksa baca `checked` prop langsung, pemakaian uncontrolled itu akan rusak visualnya
 * (defaultChecked tidak tercermin ke prop checked). Class box (h-4 w-4 rounded border ...)
 * TETAP disamakan manual sebagai satu sumber ukuran/warna, redudansi kecil ini sengaja demi
 * tidak merusak mekanisme peer-checked yang sudah teruji.
 */
export function CheckboxIndicator({ checked, disabled = false }: { checked: boolean; disabled?: boolean }) {
  if (disabled) {
    return <div className="h-4 w-4 rounded-[4px] border border-[color:var(--color-border)] bg-[var(--color-muted)]" />
  }
  return (
    <div
      className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-[4px] border transition-all duration-200 group-focus-within:border-[color:var(--color-primary)] group-focus-within:ring-[3px] group-focus-within:ring-[var(--color-primary-dimmy)] ${
        checked
          ? 'border-[color:var(--color-primary)] bg-[var(--color-primary)] group-hover:bg-[var(--color-primary)]/90 group-hover:border-[color:var(--color-primary)]/90'
          : 'border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] group-hover:border-[color:var(--color-border-hover)]'
      }`}
    >
      <Check size={12} strokeWidth={4} className={`text-[color:var(--color-primary-foreground)] transition-opacity ${checked ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  )
}

export const Checkbox = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className = '', disabled, ...props }, ref) => (
    <label className={`relative flex items-center justify-center ${className} ${disabled ? 'cursor-not-allowed opacity-50' : 'group cursor-pointer'}`}>
      <input type="checkbox" className="peer sr-only" disabled={disabled} ref={ref} {...props} />
      <div className="h-4 w-4 rounded-[4px] border border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] transition-all duration-200 peer-checked:border-[color:var(--color-primary)] peer-checked:bg-[var(--color-primary)] peer-checked:group-hover:bg-[var(--color-primary)]/90 peer-checked:group-hover:border-[color:var(--color-primary)]/90 group-hover:border-[color:var(--color-border-hover)] peer-focus:border-[color:var(--color-primary)] peer-focus:ring-[3px] peer-focus:ring-[var(--color-primary-dimmy)] peer-[:disabled:not(:checked)]:border-[color:var(--color-border-field-normal)] peer-[:disabled:not(:checked)]:bg-[var(--color-muted)] peer-[[aria-invalid=true]]:border-[color:var(--color-danger)] peer-[[aria-invalid=true]:focus]:ring-[var(--color-danger-dimmy)]" />
      {/* Check (lucide) -- disamakan dengan CheckboxIndicator (ikon centang dulu SVG path
          manual berbeda dari CheckboxIndicator yang pakai Check lucide, dilaporkan
          2026-07-28: "checkbox ga pake element Checkbox UI kit, iconya beda"). */}
      <Check size={13} strokeWidth={3.5} className="pointer-events-none absolute text-white opacity-0 transition-opacity peer-checked:opacity-100" />
    </label>
  ),
)
Checkbox.displayName = 'Checkbox'

export function MultiSelect({
  options,
  selectedValues,
  onChange,
  className = '',
  name,
  disabled = false,
}: {
  options: { label: string; value: string }[]
  selectedValues: string[]
  onChange: (values: string[]) => void
  placeholder?: string
  className?: string
  /** Native `name` diteruskan ke SEMUA checkbox (pola HTML standar multi-checkbox --
   *  browser otomatis kumpulkan semua value yang checked jadi array di FormData saat
   *  `name` sama-sama dipakai berulang). Sebelumnya tidak ada sama sekali -- gap
   *  "MultiSelect tidak bisa native FormData submit" (2026-07-28). */
  name?: string
  disabled?: boolean
}) {
  function toggle(value: string) {
    if (disabled) return
    onChange(selectedValues.includes(value) ? selectedValues.filter((v) => v !== value) : [...selectedValues, value])
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {options.map((option) => (
        <label key={option.value} className={`group flex items-center gap-3 ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
          <input type="checkbox" name={name} value={option.value} className="sr-only" checked={selectedValues.includes(option.value)} disabled={disabled} onChange={() => toggle(option.value)} />
          <CheckboxIndicator checked={selectedValues.includes(option.value)} disabled={disabled} />
          <span className="text-sm font-medium text-[color:var(--color-input-foreground)]">{option.label}</span>
        </label>
      ))}
    </div>
  )
}

/**
 * SelectGroup -- gaya toggle "Low/Normal/High" yang sebelumnya cuma implementasi
 * inline di ComponentKitPage (Border Radius & Box-shadow demo), dijadikan komponen resmi
 * (2026-07-28). Beda dari FilterSelection: SATU container dengan tombol yang berpindah di
 * dalamnya (bukan pill-pill terpisah) -- cocok untuk pilihan singkat yang salah satunya
 * SELALU aktif (mis. mode/level/tab kecil), FilterSelection lebih cocok untuk filter yang
 * general options-nya bisa banyak. Warna/effect disamakan FilterSelection (bg-[var(--color-primary)] +
 * text-white untuk selected).
 *
 * Efek "lava" (2026-07-28, request eksplisit "pake efek lava seperti Tabs, jadi ga kaku
 * transisinya") -- pill background TIDAK lagi toggle className per-tombol (yang bikin
 * warna "meloncat" instan antar tombol), tapi SATU elemen persisten yang posisi/lebarnya
 * di-measure dari tombol selected (getBoundingClientRect) lalu meluncur lewat CSS
 * transition left/width -- pola identik ActiveUnderline di tabs.tsx (lihat komentar
 * panjang di sana soal reference point yang harus konsisten).
 */
export interface SelectGroupOption {
  label: React.ReactNode
  value: string
  /** Warna pill saat option ini selected. Default 'primary'. Bisa menerima nama warna CSS variables apa saja. */
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'mist' | (string & {})
  /** Request eksplisit 2026-07-28 -- biasa dipakai untuk product variant yang out-of-stock. */
  disabled?: boolean
  /** Label aksesibilitas untuk screen reader (WCAG compliance, penting untuk icon-only) */
  ariaLabel?: string
  /** Title tooltip bawaan browser */
  title?: string
}

export function SelectGroup({
  options,
  value,
  onChange,
  className = '',
  iconOnly = false,
  size = 'normal',
  radius,
}: {
  options: SelectGroupOption[]
  value: string
  onChange: (value: string) => void
  className?: string
  iconOnly?: boolean
  size?: 'sm' | 'normal'
  radius?: DewebRadius | 'squircle'
}) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  // btnRefs: Map bukan array-by-index -- container.children TIDAK BOLEH dipakai untuk
  // mencari tombol selected (bug awal: pill (elemen kondisional) numpuk jadi children[0]
  // begitu pernah dirender sekali, menggeser index semua tombol +1, measure jadi salah
  // posisi/lebar total -- dilaporkan 2026-07-28: "efek lava tidak jalan, text color tidak
  // beraturan"). Ref per-tombol via Map immune dari masalah itu.
  const btnRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map())
  const [pill, setPill] = React.useState<{ left: number; width: number } | null>(null)
  const selectedOptionColor = options.find((o) => o.value === value)?.color ?? 'primary'
  const selectedColor = {
    bg: `var(--color-${selectedOptionColor})`,
    fg: `var(--color-${selectedOptionColor}-foreground)`
  }

  const isFullWidth = className.includes('w-full')

  React.useLayoutEffect(() => {
    const container = containerRef.current
    const activeEl = btnRefs.current.get(value)
    if (!container || !activeEl) return
    
    const updatePill = () => {
      // Menggunakan offsetLeft lebih akurat daripada getBoundingClientRect 
      // karena offsetLeft dan property CSS `left` sama-sama relatif terhadap padding-box container.
      setPill({ left: activeEl.offsetLeft, width: activeEl.offsetWidth })
    }

    updatePill()

    // Observasi perubahan ukuran (e.g. karena font load lambat, atau window resize)
    const observer = new ResizeObserver(updatePill)
    observer.observe(activeEl)
    if (container) observer.observe(container)
    
    // Khusus untuk memastikan web font (Inter/Outfit) selesai loading
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updatePill)
    }

    return () => observer.disconnect()
  }, [value])

  // Aturan resmi Deweb UI Kit:
  // - Container luar mengikuti radius Input & Localize (rounded-[var(--ui-input-radius,var(--ui-radius-md,8px))])
  // - Area biru/elemen aksi (pill & button) resmi mengikuti radius Button (rounded-[var(--ui-btn-radius,var(--ui-radius-md,8px))])
  // - Full: Kapsul penuh (9999px) jika diminta secara eksplisit.
  const radiusMap: Record<DewebRadius | 'squircle', { container: string; pill: string; btn: string }> = {
    none: { container: 'rounded-none', pill: 'rounded-none', btn: 'rounded-none' },
    sm: { container: 'rounded-sm', pill: 'rounded-sm', btn: 'rounded-sm' },
    md: {
      container: 'rounded-[var(--ui-input-radius,var(--ui-radius-md,8px))]',
      pill: 'rounded-[var(--ui-btn-radius,var(--ui-radius-md,8px))]',
      btn: 'rounded-[var(--ui-btn-radius,var(--ui-radius-md,8px))]',
    },
    lg: { container: 'rounded-lg', pill: 'rounded-lg', btn: 'rounded-lg' },
    squircle: {
      container: size === 'sm' ? 'rounded-[14px]' : 'rounded-[16px]',
      pill: size === 'sm' ? 'rounded-[10px]' : 'rounded-[12px]',
      btn: size === 'sm' ? 'rounded-[10px]' : 'rounded-[12px]',
    },
    full: {
      container: 'rounded-full',
      pill: 'rounded-full',
      btn: 'rounded-full',
    },
  }

  const currentRadius = radius ? (radiusMap[radius] || radiusMap.md) : radiusMap.md
  const containerRadius = currentRadius.container
  const pillRadius = currentRadius.pill
  const buttonRadius = currentRadius.btn

  const containerClasses = size === 'sm' ? `h-[30px] gap-0.5 p-[2px] ${containerRadius}` : `h-[38px] gap-1 p-[3px] ${containerRadius}`
  const pillClasses = size === 'sm' ? `top-[2px] bottom-[2px] ${pillRadius}` : `top-[3px] bottom-[3px] ${pillRadius}`

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative items-center border border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] transition-all duration-200 focus-within:border-[color:var(--color-primary)] focus-within:ring-[length:var(--ui-focus-ring-width,3px)] focus-within:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] overflow-x-auto hide-scrollbar max-w-full",
        isFullWidth ? "flex w-full" : "inline-flex shrink-0",
        containerClasses,
        className
      )}
    >
      {pill && (
        <div
          // background + left/width SAMA-SAMA di-transition -- pill meluncur DAN ganti
          // warna sekaligus saat pindah ke option berwarna beda (bukan snap warna).
          className={`pointer-events-none absolute transition-[left,width,background-color] duration-300 ease-out shadow-xs ${pillClasses}`}
          style={{ left: pill.left, width: pill.width, backgroundColor: selectedColor.bg }}
        />
      )}
      {options.map((option) => {
        const isSelected = value === option.value
        return (
          <button
            key={option.value}
            ref={(el) => {
              if (el) btnRefs.current.set(option.value, el)
              else btnRefs.current.delete(option.value)
            }}
            type="button"
            aria-label={option.ariaLabel || option.title || (typeof option.label === 'string' ? option.label : `Pilihan ${option.value}`)}
            title={option.title || option.ariaLabel || (typeof option.label === 'string' ? option.label : undefined)}
            disabled={option.disabled}
            onClick={() => onChange(option.value)}
            style={fontStyle('small-text')}
            className={cn(
              "relative flex h-full items-center justify-center transition-colors focus:outline-none",
              buttonRadius,
              isFullWidth ? "flex-1 min-w-0" : "shrink-0",
              iconOnly
                ? (size === 'sm' ? 'w-[26px]' : 'w-[32px]')
                : (size === 'sm' ? 'px-2.5 text-[11.5px] sm:text-[12px] gap-1.5' : 'px-3.5 text-[13px] gap-1.5'),
              option.disabled
                ? 'cursor-not-allowed opacity-30 line-through'
                : isSelected
                  ? '' // Text color diatur via inline style di bawah
                  : 'text-[color:var(--color-input-foreground)] hover:bg-[var(--color-secondary)] hover:text-[color:var(--color-secondary-foreground)]'
            )}
          >
            {/* Bungkus teks agar bisa diwarnai khusus saat isSelected, kalau tidak dia mewarisi warna */}
            <span style={isSelected ? { color: selectedColor.fg } : {}} className={cn("whitespace-nowrap flex items-center justify-center", isFullWidth && "truncate")}>
              {option.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Alias -- beberapa consumer (deweb-portal-admin) sudah lama pakai nama "SegmentedControl"
 * (nama generik/umum untuk pola UI ini) sebelum komponen ini resmi dinamai SelectGroup di kit
 * (2026-07-28). Export alias ini dipertahankan supaya import lama tidak perlu diubah satu-satu --
 * SATU-SATUNYA sumber implementasi tetap SelectGroup di atas. Ditemukan hilang & ditambahkan
 * kembali 2026-08-16 (import error "does not provide an export named 'SegmentedControl'"). */
export const SegmentedControl = SelectGroup
export type SegmentedControlOption = SelectGroupOption

/**
 * Switch -- Komponen toggle boolean (Yes/No) yang dibangun di atas SelectGroup (SegmentedControl).
 * Menampilkan 2 opsi eksplisit berdampingan dengan slider/thumb ala "saklar fisik".
 * Cocok untuk preferensi On/Off.
 */
export function Switch({
  checked,
  onChange,
  disabled = false,
  labelOn = 'On',
  labelOff = 'Off',
  color = 'success',
  size = 'normal',
  className = ''
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  labelOn?: React.ReactNode
  labelOff?: React.ReactNode
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'mist' | (string & {})
  size?: 'sm' | 'normal'
  className?: string
}) {
  return (
    <SelectGroup
      options={[
        { label: labelOn, value: 'true', color, disabled },
        { label: labelOff, value: 'false', color: 'mist', disabled }
      ]}
      value={checked ? 'true' : 'false'}
      onChange={(v) => onChange(v === 'true')}
      size={size}
      className={className}
    />
  )
}

export interface FilterSelectionOption {
  label: React.ReactNode
  value: string
  /** Request eksplisit 2026-07-28 -- biasa dipakai untuk product variant yang out-of-stock. */
  disabled?: boolean
}

export function FilterSelection({
  options,
  selectedValue,
  onChange,
  className = '',
}: {
  options: FilterSelectionOption[]
  selectedValue?: string
  onChange: (value: string) => void
  className?: string
}) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {options.map((option) => {
        const isSelected = selectedValue === option.value
        return (
          <button
            key={option.value}
            type="button"
            disabled={option.disabled}
            onClick={() => onChange(option.value)}
            className={`inline-flex items-center justify-center rounded-full border h-[24px] px-2.5 text-[11px] font-medium transition-all duration-200 focus:outline-none focus:border-[color:var(--color-primary)] focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] ${
              option.disabled
                ? 'cursor-not-allowed border-[color:var(--color-border)] bg-[var(--color-secondary)] text-[color:var(--color-secondary-foreground)] opacity-50 line-through'
                : isSelected
                  ? 'border-[color:var(--color-filter)] bg-[var(--color-filter)] text-[color:var(--color-filter-foreground)]'
                  : 'border-[color:var(--color-border)] bg-[var(--color-background)] hover:bg-hover'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export function NumberRangeInput({
  minLabel = 'Min',
  maxLabel = 'Max',
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
  className = '',
  name,
  disabled = false,
}: {
  minLabel?: string
  maxLabel?: string
  minValue?: number | string
  maxValue?: number | string
  onMinChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  onMaxChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  className?: string
  /** Diteruskan sebagai `${name}Min`/`${name}Max` ke 2 native <input type="number"> --
   *  sebelumnya tidak ada prop `name`/`disabled` sama sekali (gap 2026-07-28). */
  name?: string
  disabled?: boolean
}) {
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <Input type="number" name={name ? `${name}Min` : undefined} placeholder={minLabel} value={minValue} onChange={onMinChange} disabled={disabled} />
      <span className="font-medium text-[color:var(--color-text-color)]">-</span>
      <Input type="number" name={name ? `${name}Max` : undefined} placeholder={maxLabel} value={maxValue} onChange={onMaxChange} disabled={disabled} />
    </div>
  )
}

export function PhoneInput({ className = '', onChange, ...props }: InputProps) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    let val = e.target.value
    const hasPlus = val.startsWith('+')
    val = val.replace(/[^\d]/g, '')
    if (hasPlus) val = '+' + val
    e.target.value = val
    onChange?.(e)
  }

  return <Input type="tel" className={className} onChange={handleChange} placeholder="+62 812 3456 7890" {...props} />
}

/**
 * Pesan error inline SHARED antara InputEmail/InputUrl (2026-07-28, "Form -- Base Input").
 * Pola SAMA PERSIS dengan "Simulasi Validasi Form" (ComponentKitPage.tsx): border merah
 * pada field + teks kecil merah di bawahnya, TAPI validasi baru muncul setelah blur
 * (dikonfirmasi user) -- supaya tidak langsung merah saat user baru mulai mengetik.
 */
export function InputErrorText({ message }: { message: string }) {
  return (
    <p className="mt-1 mx-[2px] flex items-start gap-1 text-[11.5px] leading-tight text-[color:var(--color-danger)]">
      <AlertCircle size={13} className="shrink-0 mt-[1px]" />
      <span>{message}</span>
    </p>
  )
}

/**
 * InputPassword -- toggle show/hide (Eye/EyeOff) di kanan field, style icon disamakan
 * PickerTriggerIcon (date-time-picker.tsx) supaya konsisten dengan icon-in-input lain di kit.
 * `icon` (kiri) -- default false, `true` pakai iconLibrary.lock (lihat lib/icon/config.tsx).
 */
function calculatePasswordStrength(password: string, minLength: number, requireAlphanumeric: boolean, requireSymbol: boolean, requireUpperLower: boolean) {
  let score = 0
  if (!password) return 0
  
  if (password.length >= minLength) score += 1
  if (requireAlphanumeric && /[a-zA-Z]/.test(password) && /[0-9]/.test(password)) score += 1
  else if (!requireAlphanumeric && /[a-zA-Z0-9]/.test(password)) score += 1
  if (requireSymbol && /[^a-zA-Z0-9]/.test(password)) score += 1
  else if (!requireSymbol && password.length >= minLength + 2) score += 1
  if (requireUpperLower && /[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  else if (!requireUpperLower && password.length >= minLength + 4) score += 1

  return Math.min(4, score)
}

function generateSecurePassword(minLength: number, requireAlphanumeric: boolean, generateSymbolCount: number, requireUpperLower: boolean) {
  const lower = 'abcdefghijklmnopqrstuvwxyz'
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const num = '0123456789'
  const sym = '!@#$%^&*()_+~`|}{[]:;?><,./-='
  
  let chars = lower
  if (requireUpperLower) chars += upper
  if (requireAlphanumeric) chars += num
  if (generateSymbolCount > 0) chars += sym
  
  let pwd = ''
  if (requireUpperLower) {
    pwd += lower[Math.floor(Math.random() * lower.length)]
    pwd += upper[Math.floor(Math.random() * upper.length)]
  }
  if (requireAlphanumeric) {
    pwd += num[Math.floor(Math.random() * num.length)]
  }
  for (let i = 0; i < generateSymbolCount; i++) {
    pwd += sym[Math.floor(Math.random() * sym.length)]
  }
  
  const targetLength = Math.max(minLength, 12)
  while (pwd.length < targetLength) {
    pwd += chars[Math.floor(Math.random() * chars.length)]
  }
  return pwd.split('').sort(() => 0.5 - Math.random()).join('')
}

export function InputPassword({ 
  className = '', 
  size,
  icon = false, 
  showToggle = true,
  renderToggle,
  showStrength = false,
  minLength = 8,
  requireAlphanumeric = true,
  requireSymbol = false,
  requireUpperLower = false,
  showGenerate = false,
  generateLabel = 'Generate',
  generateIcon,
  renderGenerate,
  generateSymbolCount = 1,
  onGenerate,
  matchValue,
  hasError,
  isSuccess,
  isLoading,
  ...props 
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> & { 
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  icon?: boolean | IconComponent
  showToggle?: boolean
  renderToggle?: (visible: boolean, toggle: () => void) => React.ReactNode
  showStrength?: boolean
  minLength?: number
  requireAlphanumeric?: boolean
  requireSymbol?: boolean
  requireUpperLower?: boolean
  showGenerate?: boolean
  generateLabel?: React.ReactNode
  generateIcon?: React.ReactNode
  renderGenerate?: (onGenerate: () => void) => React.ReactNode
  generateSymbolCount?: number
  onGenerate?: (password: string) => void
  matchValue?: string
  hasError?: boolean
  isSuccess?: boolean
  isLoading?: boolean
}) {
  const [visible, setVisible] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const Icon = resolveIcon(icon, 'lock')
  
  const valueStr = String(props.value ?? props.defaultValue ?? '')
  const strengthScore = showStrength ? calculatePasswordStrength(valueStr, minLength, requireAlphanumeric, requireSymbol, requireUpperLower) : 0
  
  let strengthColor = 'bg-[var(--color-border-field-normal)]'
  let strengthLabel = 'Sangat Lemah'
  if (strengthScore === 1) { strengthColor = 'bg-[var(--color-danger)]'; strengthLabel = 'Lemah' }
  else if (strengthScore === 2) { strengthColor = 'bg-warning'; strengthLabel = 'Sedang' }
  else if (strengthScore >= 3) { strengthColor = 'bg-success'; strengthLabel = 'Kuat' }

  const isMatched = matchValue !== undefined ? valueStr === matchValue : undefined
  const hasValue = valueStr.length > 0

  const toggleVisible = () => setVisible((v) => !v)

  const handleGenerate = () => {
    const pwd = generateSecurePassword(minLength, requireAlphanumeric, generateSymbolCount, requireUpperLower)
    if (inputRef.current && props.value === undefined) {
      inputRef.current.value = pwd
    }
    if (props.onChange) {
      const event = {
        target: { value: pwd, name: props.name },
        currentTarget: { value: pwd, name: props.name },
      } as React.ChangeEvent<HTMLInputElement>
      props.onChange(event)
    }
    setVisible(true) // auto-show generated password
    onGenerate?.(pwd)
  }

  const toggleNode = showToggle
    ? (renderToggle ? renderToggle(visible, toggleVisible) : (
        <Button
          type="button"
          variant="ghost"
          color="muted"
          size="icon"
          tabIndex={-1}
          onClick={toggleVisible}
          aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}
          title={visible ? 'Sembunyikan password' : 'Tampilkan password'}
        >
          <span className="sr-only">{visible ? 'Sembunyikan password' : 'Tampilkan password'}</span>
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </Button>
      ))
    : null

  const generateNode = showGenerate
    ? (renderGenerate ? renderGenerate(handleGenerate) : (
        <Button
          type="button"
          variant="soft"
          color="primary"
          tabIndex={-1}
          onClick={handleGenerate}
          title="Generate Password"
          className={generateIcon ? 'gap-1' : undefined}
        >
          {generateIcon}
          <span>{generateLabel}</span>
        </Button>
      ))
    : null

  const buttons = toggleNode && generateNode ? (
    <div className="flex items-center gap-1">
      {toggleNode}
      {generateNode}
    </div>
  ) : (toggleNode || generateNode || undefined)

  return (
    <div className="w-full flex flex-col gap-1.5">
      <Input 
        ref={inputRef}
        type={visible ? 'text' : 'password'} 
        size={size}
        icon={Icon ?? undefined} 
        className={className} 
        inputClassName={`${matchValue !== undefined && hasValue && !isMatched ? '!border-[color:var(--color-danger)]' : ''}`}
        hasError={hasError}
        isSuccess={isSuccess}
        isLoading={isLoading}
        showPasswordToggle={false}
        buttonInside={buttons}
        {...props} 
      />
      
      {showStrength && hasValue && (
        <div className="flex items-center gap-2 px-1">
          <div className="flex h-1.5 flex-1 gap-1">
            {[1, 2, 3, 4].map((level) => (
              <div 
                key={level} 
                className={`h-full flex-1 rounded-full transition-colors ${strengthScore >= level ? strengthColor : 'bg-[var(--color-border-field-normal)]'}`}
              />
            ))}
          </div>
          <span className={`text-[10px] font-semibold uppercase tracking-wider ${strengthScore >= 3 ? 'text-success' : strengthScore === 2 ? 'text-warning' : 'text-[color:var(--color-danger)]'}`}>
            {strengthLabel}
          </span>
        </div>
      )}

      {matchValue !== undefined && hasValue && (
        <p className={`mt-1 flex items-center gap-1 text-[11.5px] ${isMatched ? 'text-success' : 'text-[color:var(--color-danger)]'}`}>
          {isMatched ? (
            <><Check size={12} className="flex-none" /> Password cocok</>
          ) : (
            <><AlertCircle size={12} className="flex-none" /> Password tidak cocok</>
          )}
        </p>
      )}
    </div>
  )
}

export interface PasswordTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Nilai teks password/rahasia sebenarnya. */
  value: string
  /** Jumlah karakter masker saat tersembunyi (default mengikuti panjang value, maks 12). */
  maskedLength?: number
  /** Karakter masker (default: '•'). */
  maskChar?: string
  /** Controlled visibility state. */
  visible?: boolean
  /** Initial visibility state untuk mode uncontrolled. */
  defaultVisible?: boolean
  /** Callback saat status visibility berubah. */
  onVisibleChange?: (visible: boolean) => void
  /** Tampilkan tombol salin di samping tombol mata. */
  copyable?: boolean
  /** Guard otorisasi: jika false, teks tidak bisa di-reveal dan memanggil onRevealDenied. */
  canReveal?: boolean
  /** Callback saat reveal ditolak karena canReveal === false atau onBeforeReveal() mengembalikan false. */
  onRevealDenied?: () => void
  /** Hook opsional (sync/async) sebelum reveal, mis. cek sesi login atau konfirmasi ulang. */
  onBeforeReveal?: () => boolean | Promise<boolean>
  /** Ukuran teks & tombol ikon. */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** Gunakan font monospace agar karakter mudah dibedakan (default: true). */
  mono?: boolean
}

/**
 * PasswordText -- tampilan teks password/rahasia inline dengan toggle Show/Hide,
 * tombol salin opsional, dan dukungan auth guard (canReveal / onBeforeReveal / onRevealDenied).
 */
export function PasswordText({
  value,
  maskedLength,
  maskChar = '•',
  visible: controlledVisible,
  defaultVisible = false,
  onVisibleChange,
  copyable = true,
  canReveal = true,
  onRevealDenied,
  onBeforeReveal,
  size = 'sm',
  mono = true,
  className = '',
  ...props
}: PasswordTextProps) {
  const [internalVisible, setInternalVisible] = React.useState(defaultVisible)
  const [copied, setCopied] = React.useState(false)
  const [checking, setChecking] = React.useState(false)

  const isControlled = controlledVisible !== undefined
  const rawVisible = isControlled ? controlledVisible : internalVisible
  const isVisible = canReveal ? rawVisible : false

  React.useEffect(() => {
    if (!canReveal && internalVisible && !isControlled) {
      setInternalVisible(false)
    }
  }, [canReveal, internalVisible, isControlled])

  const setVisibility = (next: boolean) => {
    if (!isControlled) setInternalVisible(next)
    onVisibleChange?.(next)
  }

  const handleToggle = async () => {
    if (isVisible) {
      setVisibility(false)
      return
    }
    if (!canReveal) {
      onRevealDenied?.()
      return
    }
    if (onBeforeReveal) {
      setChecking(true)
      try {
        const allowed = await onBeforeReveal()
        if (!allowed) {
          onRevealDenied?.()
          return
        }
      } finally {
        setChecking(false)
      }
    }
    setVisibility(true)
  }

  const handleCopy = async () => {
    if (!canReveal) {
      onRevealDenied?.()
      return
    }
    if (onBeforeReveal && !isVisible) {
      setChecking(true)
      try {
        const allowed = await onBeforeReveal()
        if (!allowed) {
          onRevealDenied?.()
          return
        }
      } finally {
        setChecking(false)
      }
    }
    try {
      await navigator.clipboard?.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // ignore clipboard error in restricted contexts
    }
  }

  const sizeMap = {
    xs: { text: 'text-[11px]', icon: 12, btn: '!h-5 !w-5' },
    sm: { text: 'text-[13px]', icon: 14, btn: '!h-6 !w-6' },
    md: { text: 'text-[14px]', icon: 15, btn: '!h-7 !w-7' },
    lg: { text: 'text-[16px]', icon: 16, btn: '!h-8 !w-8' },
  }[size]

  const dotsCount = maskedLength ?? Math.min(Math.max(value.length, 6), 12)
  const displayValue = isVisible ? value : maskChar.repeat(dotsCount)

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 align-middle text-[color:var(--color-foreground)]',
        sizeMap.text,
        mono && 'font-mono',
        className
      )}
      {...props}
    >
      <span className={cn(!isVisible && 'tracking-widest select-none')}>{displayValue}</span>
      <Button
        type="button"
        variant="ghost"
        color="muted"
        size="icon"
        disabled={checking}
        onClick={handleToggle}
        className={cn(sizeMap.btn, '!p-0 rounded-md')}
        aria-label={isVisible ? 'Sembunyikan teks' : 'Tampilkan teks'}
        title={isVisible ? 'Sembunyikan' : 'Tampilkan'}
      >
        {isVisible ? <EyeOff size={sizeMap.icon} /> : <Eye size={sizeMap.icon} />}
      </Button>
      {copyable && canReveal && (
        <Button
          type="button"
          variant="ghost"
          color="muted"
          size="icon"
          disabled={checking}
          onClick={handleCopy}
          className={cn(sizeMap.btn, '!p-0 rounded-md')}
          aria-label="Salin teks"
          title={copied ? 'Tersalin!' : 'Salin'}
        >
          {copied ? <Check size={sizeMap.icon} className="text-success" /> : <Copy size={sizeMap.icon} />}
        </Button>
      )}
    </span>
  )
}

/**
 * InputEmail -- validasi format email real-time TAPI pesan error cuma ditampilkan SETELAH
 * blur (dikonfirmasi user, "border merah + pesan error muncul setelah blur"). Regex validasi
 * sengaja simpel (bukan RFC 5322 penuh -- itu overkill untuk validasi client-side, server
 * tetap harus validasi ulang saat submit sungguhan).
 * `icon` -- default false (2026-07-29, "default iconya false"). `true` pakai iconLibrary.mail
 * (default lucide-react `Mail`, bisa diganti Heroicons/FontAwesome dst lewat `setIconLibrary()`
 * TANPA ubah kode pemanggilan `<InputEmail icon />` di manapun). Terima juga icon custom
 * per-instance: `<InputEmail icon={MyMailIcon} />`.
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function InputEmail({
  className = '',
  onBlur,
  errorMessage = 'Format email tidak valid.',
  icon = false,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & { errorMessage?: string; icon?: boolean | IconComponent }) {
  const [touched, setTouched] = React.useState(false)
  const value = String(props.value ?? props.defaultValue ?? '')
  const isInvalid = touched && value.length > 0 && !EMAIL_REGEX.test(value)

  return (
    <div>
      <Input
        type="email"
        icon={resolveIcon(icon, 'mail') ?? undefined}
        className={`${isInvalid ? '!border-[color:var(--color-danger)]' : ''} ${className}`}
        onBlur={(e) => {
          setTouched(true)
          onBlur?.(e)
        }}
        {...props}
      />
      {isInvalid && <InputErrorText message={errorMessage} />}
    </div>
  )
}

/**
 * InputNumber -- filter karakter selain digit (+ tanda minus di depan kalau `allowNegative`,
 * + 1 titik desimal kalau `allowDecimal`). SENGAJA tanpa tombol +/- (dikonfirmasi user,
 * "cukup filter angka polos" -- stepper +/- sudah ada perannya di QuantityPill, tidak perlu
 * duplikasi fungsi di sini). `icon` -- default false, `true` pakai iconLibrary.hash.
 */
export function InputNumber({
  className = '',
  onChange,
  allowDecimal = false,
  allowNegative = false,
  icon = false,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & { allowDecimal?: boolean; allowNegative?: boolean; icon?: boolean | IconComponent }) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    let val = e.target.value
    const isNegative = allowNegative && val.startsWith('-')
    val = val.replace(allowDecimal ? /[^\d.]/g : /[^\d]/g, '')
    if (allowDecimal) {
      const firstDot = val.indexOf('.')
      if (firstDot !== -1) val = val.slice(0, firstDot + 1) + val.slice(firstDot + 1).replace(/\./g, '')
    }
    e.target.value = isNegative ? '-' + val : val
    onChange?.(e)
  }

  return <Input type="text" inputMode={allowDecimal ? 'decimal' : 'numeric'} icon={resolveIcon(icon, 'hash') ?? undefined} className={className} onChange={handleChange} {...props} />
}

/**
 * InputCurrency -- filter selain angka, diformat otomatis dengan pemisah ribuan.
 * `icon` -- default false, `true` pakai iconLibrary.banknote. Bisa diset string (mis. "Rp" atau "$").
 */
export function InputCurrency({
  className = '',
  onChange,
  onBlur,
  icon = false,
  min,
  max,
  separator = '.',
  decimals = 0,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'min' | 'max'> & {
  icon?: boolean | IconComponent | string
  min?: number
  max?: number
  separator?: '.' | ','
  decimals?: number
}) {
  const decimalSep = separator === '.' ? ',' : '.'

  function formatValue(num: number, enforceDecimals: boolean) {
    if (isNaN(num)) return ''
    let [intPart, decPart] = num.toString().split('.')
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, separator)
    if (decimals > 0) {
      if (enforceDecimals) {
        decPart = (decPart || '').padEnd(decimals, '0').slice(0, decimals)
      } else if (decPart) {
        decPart = decPart.slice(0, decimals)
      }
      if (decPart) return intPart + decimalSep + decPart
    }
    return intPart
  }

  const formatInitial = (val: string | number | readonly string[] | undefined) => {
    if (val === undefined || val === null || val === '') return val
    if (typeof val === 'number') return formatValue(val, false)
    const strVal = val.toString()
    if (/^\d+$/.test(strVal)) {
      return formatValue(parseInt(strVal, 10), false)
    }
    return strVal
  }

  const finalValue = props.value !== undefined ? formatInitial(props.value) : undefined
  const finalDefaultValue = props.defaultValue !== undefined ? formatInitial(props.defaultValue) : undefined

  function parseValue(val: string) {
    if (!val) return NaN
    let cleanVal = val.split(separator).join('')
    cleanVal = cleanVal.replace(decimalSep, '.')
    return parseFloat(cleanVal)
  }



  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    let val = e.target.value
    const dSep = decimalSep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    val = val.replace(new RegExp(`[^\\d${dSep}]`, 'g'), '')
    
    const parts = val.split(decimalSep)
    if (parts.length > 2) {
      parts[1] = parts.slice(1).join('')
      val = parts[0] + decimalSep + parts[1]
    }
    
    let [intPart, decPart] = val.split(decimalSep) as [string, string | undefined]
    intPart = intPart.replace(/^0+(?=\d)/, '')
    
    if (intPart || decPart !== undefined) {
      let num = parseFloat((intPart || '0') + '.' + (decPart || '0'))
      if (max !== undefined && num > max) {
        num = max
        let numStrParts = num.toString().split('.')
        intPart = numStrParts[0]
        if (numStrParts[1] !== undefined) decPart = numStrParts[1]
      }
      
      if (intPart) {
        intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, separator)
      } else if (decPart !== undefined) {
        intPart = '0'
      }
      
      if (decimals > 0 && decPart !== undefined) {
        decPart = decPart.slice(0, decimals)
      } else if (decimals === 0) {
        decPart = undefined
      }
      
      let finalVal = intPart
      if (decPart !== undefined && decimals > 0) {
        finalVal += decimalSep + decPart
      } else if (val.endsWith(decimalSep) && decimals > 0) {
        finalVal += decimalSep
      }
      e.target.value = finalVal
    } else {
      e.target.value = ''
    }
    
    onChange?.(e)
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    let val = e.target.value
    let num = parseValue(val)
    if (!isNaN(num)) {
      if (min !== undefined && num < min) num = min
      if (max !== undefined && num > max) num = max
      const formatted = formatValue(num, true)
      if (formatted !== val) {
        e.target.value = formatted
        const event = { ...e, target: e.target, type: 'change' } as unknown as React.ChangeEvent<HTMLInputElement>
        onChange?.(event)
      }
    }
    onBlur?.(e)
  }

  const isStringIcon = typeof icon === 'string'
  const resolvedIcon = isStringIcon ? icon : (icon === true ? resolveIcon(true, 'banknote') : icon)

  return <Input type="text" inputMode={decimals > 0 ? 'decimal' : 'numeric'} icon={resolvedIcon ?? undefined} className={className} onChange={handleChange} onBlur={handleBlur} {...props} value={finalValue} defaultValue={finalDefaultValue} />
}

/**
 * InputAlphanumeric -- filter selain huruf (termasuk unicode letter) dan angka. Spasi
 * TIDAK diizinkan by default -- set `allowSpace` kalau butuh (mis. "kode voucher ABC 123").
 * `icon` -- default false, `true` pakai iconLibrary.text.
 */
export function InputAlphanumeric({
  className = '',
  onChange,
  allowSpace = false,
  icon = false,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & { allowSpace?: boolean; icon?: boolean | IconComponent }) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const pattern = allowSpace ? /[^\p{L}\p{N} ]/gu : /[^\p{L}\p{N}]/gu
    e.target.value = e.target.value.replace(pattern, '')
    onChange?.(e)
  }

  return <Input type="text" icon={resolveIcon(icon, 'text') ?? undefined} className={className} onChange={handleChange} {...props} />
}

/**
 * InputColor -- gabungan native `<input type="color">` (swatch persegi kecil, buka native
 * color-picker OS/browser saat diklik) + text input hex di sampingnya (bisa ketik manual
 * `#RRGGBB`). Keduanya SELALU sinkron -- ubah dari swatch update teks, ketik hex valid
 * update swatch. Validasi hex sengaja permisif saat mengetik (biarkan user selesai ngetik),
 * cuma commit ke `onChange` kalau formatnya valid `#RRGGBB` lengkap.
 */
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : ''
}

function rgbToHex(rgb: string) {
  const parts = rgb.split(',').map(s => parseInt(s.trim(), 10))
  if (parts.length !== 3 || parts.some(isNaN)) return null
  const [r, g, b] = parts
  return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1).toUpperCase()
}

export function InputColor({
  value,
  onChange,
  className = '',
  name,
  disabled = false,
  required = false,
  icon = false,
  allowTransparent = false,
  alpha = false,
  hideInput = false,
  size = 'default',
}: {
  value: string
  onChange: (hex: string) => void
  className?: string
  /** Hidden native <input type="hidden"> untuk FormData/native form submission */
  name?: string
  disabled?: boolean
  required?: boolean
  /** Icon kiri di text-input hex -- default false, `true` pakai iconLibrary.color. */
  icon?: boolean | IconComponent
  /** Mendukung alpha channel (opacity) e.g. #RRGGBBAA */
  alpha?: boolean
  allowTransparent?: boolean
  /** Sembunyikan input text hex (hanya tampilkan swatch kotak warna) */
  hideInput?: boolean
  /** Ukuran tinggi input (sm: 30px, default: 36px, lg: 42px) */
  size?: 'sm' | 'default' | 'lg'
}) {
  const [text, setText] = React.useState(value)
  const [isOpen, setIsOpen] = React.useState(false)
  const [colorMode, setColorMode] = React.useState<'HEX' | 'RGB'>('HEX')
  const initialColor = React.useRef(value)

  React.useEffect(() => setText(value), [value])
  
  React.useEffect(() => {
    if (isOpen) {
      initialColor.current = value
    }
  }, [isOpen, value])

  function commitValue(raw: string) {
    let val = raw.trim().replace(/\s/g, '')
    if (val && !val.startsWith('#')) val = '#' + val
    setText(val)
    if (HEX_COLOR_REGEX.test(val)) onChange(val.toUpperCase())
  }

  const handleEyeDropper = async () => {
    if (!('EyeDropper' in window)) {
      alert("Browser Anda belum mendukung fitur EyeDropper.")
      return
    }
    try {
      const eyeDropper = new (window as any).EyeDropper()
      const result = await eyeDropper.open()
      if (result.sRGBHex) {
        onChange(result.sRGBHex.toUpperCase())
        setText(result.sRGBHex.toUpperCase())
      }
    } catch (e) {
      console.log('EyeDropper dibatalkan', e)
    }
  }

  const handleReset = () => {
    onChange(initialColor.current)
    setText(initialColor.current)
  }

  const isTransparent = allowTransparent && (!value || value === 'transparent')
  const displayHex = isTransparent ? (alpha ? '#00000000' : '#ffffff') : (HEX_COLOR_REGEX.test(value) ? value : '#000000')
  const Picker = alpha ? HexAlphaColorPicker : HexColorPicker

  const SIZES = { sm: 'h-[30px]', default: 'h-9', lg: 'h-[42px]' }
  const BOX_SIZES = { sm: 'h-[30px] w-[30px]', default: 'h-9 w-9', lg: 'h-[42px] w-[42px]' }

  return (
    <div className={`flex items-stretch gap-2 ${className}`}>
      {name && <input type="hidden" name={name} value={value} />}
      <Dropdown open={isOpen} onOpenChange={setIsOpen}>
        <DropdownTrigger className={`flex-none flex items-center ${SIZES[size]}`}>
          <div 
            className={`${BOX_SIZES[size]} flex-none rounded-md shadow-sm outline-none overflow-hidden relative ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            title="Pilih warna"
          >
            {isTransparent ? (
              <div className="absolute inset-0 z-0 opacity-20 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAIklEQVQIW2NkQAKrVq36zwjjgzhhYWGMYAEYB8RmROaABADeOQ8CXl/xfgAAAABJRU5ErkJggg==')] bg-repeat" />
            ) : (
              <div 
                className="absolute inset-0 z-10"
                style={{ backgroundColor: displayHex }}
              />
            )}
            {/* If alpha is enabled, also show checkerboard BEHIND the color so opacity is visible */}
            {alpha && !isTransparent && (
              <div className="absolute inset-0 z-0 opacity-20 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAIklEQVQIW2NkQAKrVq36zwjjgzhhYWGMYAEYB8RmROaABADeOQ8CXl/xfgAAAABJRU5ErkJggg==')] bg-repeat" />
            )}
          </div>
        </DropdownTrigger>
        {!disabled && (
          <DropdownContent className="min-w-0 w-[200px] p-3">
            <div className="flex flex-col gap-3">
              <Picker color={displayHex} onChange={(val) => {
                const upper = val.toUpperCase()
                onChange(upper)
                setText(upper)
              }} style={{ width: '100%' }} />
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost"
                  size="sm"
                  onClick={() => setColorMode(colorMode === 'HEX' ? 'RGB' : 'HEX')}
                  className="px-2 shrink-0"
                >
                  {colorMode}
                </Button>
                {(() => {
                  const canReset = Boolean(
                    initialColor.current &&
                    initialColor.current.toLowerCase() !== value.toLowerCase() &&
                    !allowTransparent
                  )
                  const insideActions = (
                    <div className="flex items-center gap-0.5">
                      {canReset && (
                        <Button
                          type="button"
                          variant="ghost"
                          icon="rotateCcw"
                          onClick={handleReset}
                          title="Reset color"
                        />
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        icon="pipette"
                        onClick={handleEyeDropper}
                        title="Pick Color"
                      />
                    </div>
                  )
                  const inputPad = 'w-full min-w-0 uppercase'

                  return colorMode === 'HEX' ? (
                    <Input
                      inputSize="sm"
                      inputClassName={inputPad}
                      value={displayHex.toUpperCase()}
                      onChange={(e) => {
                        let val = e.target.value.toUpperCase()
                        if (!val.startsWith('#')) val = '#' + val.replace(/#/g, '')
                        const maxLen = alpha ? 9 : 7
                        if (val.length <= maxLen && /^#[0-9A-F]*$/.test(val)) {
                          setText(val)
                          if (val.length === 7 || (alpha && val.length === 9)) {
                            onChange(val)
                          }
                        }
                      }}
                      buttonInside={insideActions}
                    />
                  ) : (
                    <Input
                      inputSize="sm"
                      inputClassName={inputPad}
                      value={hexToRgb(displayHex)}
                      onChange={(e) => {
                        const newHex = rgbToHex(e.target.value)
                        if (newHex) {
                          onChange(newHex)
                          setText(newHex)
                        }
                      }}
                      buttonInside={insideActions}
                    />
                  )
                })()}
              </div>
              {allowTransparent && (
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[color:var(--color-border)]">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[color:var(--color-danger)] hover:text-[color:var(--color-danger)] hover:bg-[var(--color-danger)]/10"
                    onClick={() => {
                      onChange('transparent')
                      setText('transparent')
                      setIsOpen(false)
                    }}
                  >
                    <Icon name="X" size={14} />
                    No Color
                  </Button>
                </div>
              )}
            </div>
          </DropdownContent>
        )}
      </Dropdown>
      {!hideInput && (
        <Input
          type="text"
          inputSize={size}
          icon={resolveIcon(icon, 'color') ?? undefined}
          value={isTransparent ? 'transparent' : text}
          onChange={(e) => {
            setText(e.target.value)
          }}
          onBlur={() => commitValue(text)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              commitValue(text)
            }
          }}
          disabled={disabled}
          required={required}
          placeholder="#3377BB"
          className={`font-mono uppercase flex-1 ${!HEX_COLOR_REGEX.test(text) && text.length > 0 && text !== 'transparent' ? '!border-[color:var(--color-danger)]' : ''}`}
        />
      )}
    </div>
  )
}

/**
 * InputUrl -- auto-prepend `https://` saat blur kalau user ketik domain tanpa protokol
 * (mis. "example.com" -> "https://example.com") -- UX umum di form modern, user jarang mau
 * ketik "https://" manual. Validasi format URL dasar, error SETELAH blur (sama pola InputEmail).
 * `icon` -- default false, `true` pakai iconLibrary.link.
 */
export function InputUrl({
  className = '',
  onBlur,
  onChange,
  errorMessage = 'Format URL tidak valid.',
  icon = false,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & { errorMessage?: string; icon?: boolean | IconComponent }) {
  const [touched, setTouched] = React.useState(false)
  const [internalValue, setInternalValue] = React.useState(String(props.value ?? props.defaultValue ?? ''))
  const value = props.value !== undefined ? String(props.value) : internalValue

  function isValidUrl(val: string) {
    if (!val) return true
    try {
      new URL(val)
      return true
    } catch {
      return false
    }
  }

  const isInvalid = touched && value.length > 0 && !isValidUrl(value)

  return (
    <div>
      <div className="relative">
        <Input
          type="text"
          icon={resolveIcon(icon, 'link') ?? undefined}
          className={`${isInvalid ? '!border-[color:var(--color-danger)]' : ''} ${className}`}
          onChange={(e) => {
            setInternalValue(e.target.value)
            onChange?.(e)
          }}
          onBlur={(e) => {
            let val = e.target.value
            if (val && !/^[a-zA-Z][a-zA-Z\d+.-]*:\/\//.test(val)) {
              val = 'https://' + val
              e.target.value = val
              setInternalValue(val)
              onChange?.(e)
            }
            setTouched(true)
            onBlur?.(e)
          }}
          {...props}
          value={value}
        />
      </div>
      {isInvalid && <InputErrorText message={errorMessage} />}
    </div>
  )
}

// Dot size (2026-07-28, request eksplisit "DOT dikurangi lagi besarnya, tapi waktu area
// slider di-hover, besarnya jadi seperti sekarang dengan efek zoom bounce") -- IDLE lebih
// kecil dari sebelumnya (h-3.5/14px -> 10px), HOVER kembali ke ukuran lama (14px) via scale,
// bukan ubah width/height langsung (transform lebih murah + gampang dikombinasi easing
// bounce, sama pola seperti ProgressBarWithValue mode comet sebelumnya).
const SLIDER_DOT_SIZE = 13
const SLIDER_DOT_HOVER_SCALE = 1.15 // 13px * 1.15 ~= 15px saat hover/drag (dikecilkan 2026-07-28, "hover efek terlalu besar").

/**
 * Dot DITEMPEL di ujung bar fill (`left-full`/`right-full` relatif terhadap bar itu
 * sendiri, BUKAN `left: percent%` relatif terhadap track terpisah) -- fix 2026-07-28
 * ("harus ada rujukan utama, kalau masing-masing bergerak sendiri ga bakal selesai").
 * Sebelumnya dot & bar sama-sama menghitung posisi dari `percentage` secara independen
 * (dua sumber kebenaran paralel) -- walau angkanya identik, dua elemen berbeda TETAP bisa
 * terlihat tidak presisi kalau ada micro-diff reflow/repaint timing antar elemen sibling.
 * Sekarang dot HANYA scale (tidak punya `left` sendiri), harus dirender sebagai CHILD dari
 * elemen bar fill supaya posisinya otomatis ikut `width` bar -- satu-satunya rujukan posisi.
 *
 * `side`: 'end' (default) -- nempel ujung kanan bar (RangeSlider, dan max-thumb
 * DualRangeSlider). 'start' -- nempel ujung KIRI bar (min-thumb DualRangeSlider, yang
 * posisinya di awal bar bukan di akhir).
 */
function SliderDot({ isHovering, isDragging, side = 'end' }: { isHovering: boolean; isDragging: boolean; side?: 'start' | 'end' }) {
  return (
    <div
      style={{
        width: SLIDER_DOT_SIZE,
        height: SLIDER_DOT_SIZE,
        marginLeft: side === 'end' ? -SLIDER_DOT_SIZE / 2 : undefined,
        marginRight: side === 'start' ? -SLIDER_DOT_SIZE / 2 : undefined,
        transform: `translateY(-50%) scale(${isHovering || isDragging ? SLIDER_DOT_HOVER_SCALE : 1})`,
        transitionDuration: isDragging ? '0ms' : '300ms',
        transitionTimingFunction: 'cubic-bezier(0.34, 1.15, 0.64, 1)',
        transitionProperty: isDragging ? 'none' : 'transform',
      }}
      className={`pointer-events-none absolute top-1/2 rounded-full bg-[var(--color-primary)] shadow-sm ${
        side === 'end' ? 'left-full' : 'right-full'
      }`}
    />
  )
}

export function RangeSlider({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  const [internalValue, setInternalValue] = React.useState(Number(props.defaultValue || props.value || 0))
  const [isDragging, setIsDragging] = React.useState(false)
  const [isHovering, setIsHovering] = React.useState(false)
  const trackRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const dragTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    if (props.value !== undefined) setInternalValue(Number(props.value))
  }, [props.value])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInternalValue(Number(e.target.value))
    props.onChange?.(e)
  }

  function handlePointerDown() {
    dragTimeout.current = setTimeout(() => setIsDragging(true), 60)
  }
  function handlePointerUp() {
    if (dragTimeout.current) clearTimeout(dragTimeout.current)
    setIsDragging(false)
  }

  function handleTrackClick(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).tagName.toLowerCase() === 'input') return
    if (!trackRef.current || !inputRef.current) return
    const rect = trackRef.current.getBoundingClientRect()
    const clickPercent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const min = Number(props.min || 0)
    const max = Number(props.max || 100)
    const step = Number(props.step || 1)
    
    let clickedValue = min + (max - min) * clickPercent
    if (step > 0) {
      clickedValue = Math.round((clickedValue - min) / step) * step + min
    }
    clickedValue = Math.max(min, Math.min(max, clickedValue))
    
    setInternalValue(clickedValue)

    // Simulate native change so parent onChange and form validation triggers
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
    nativeInputValueSetter?.call(inputRef.current, clickedValue)
    const event = new Event('input', { bubbles: true })
    inputRef.current.dispatchEvent(event)
    const changeEvent = new Event('change', { bubbles: true })
    inputRef.current.dispatchEvent(changeEvent)
  }

  const min = Number(props.min || 0)
  const max = Number(props.max || 100)
  const percentage = max > min ? ((internalValue - min) / (max - min)) * 100 : 0

  return (
    // Track h-1.5 (dari h-2) -- disamakan dengan ProgressBar/ProgressBarWithValue
    // (loading.tsx), dilaporkan 2026-07-28: "tebal linebar dan besaran dot sesuaikan
    // dengan LoadingBar Line, yang sekarang terlalu besar".
    // onMouseEnter/Leave di CONTAINER (bukan cuma dot) -- area trigger hover diperluas ke
    // seluruh slider (sama pola seperti ProgressBarWithValue mode comet), dot 10px terlalu
    // kecil untuk jadi target hover yang nyaman sendirian.
    <div
      ref={trackRef}
      onPointerDown={handleTrackClick}
      className={`relative flex h-1.5 w-full cursor-pointer items-center rounded-lg bg-[var(--color-input-lighter)] ${className}`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className={`absolute h-full rounded-lg bg-[var(--color-primary)] ${isDragging ? '' : 'transition-all duration-300 ease-out'}`} style={{ width: `${percentage}%` }}>
        <SliderDot isHovering={isHovering} isDragging={isDragging} />
      </div>
      <input
        ref={inputRef}
        type="range"
        {...props}
        aria-label={props['aria-label'] || props.name || props.placeholder || 'Slider'}
        className="pointer-events-none absolute z-10 h-1.5 w-full cursor-pointer appearance-none opacity-0 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:appearance-none"
        value={props.value !== undefined ? props.value : internalValue}
        onChange={handleChange}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />
    </div>
  )
}

export function DualRangeSlider({
  min,
  max,
  step,
  value,
  onChange,
  className = '',
  name,
}: {
  min: number
  max: number
  /** Step increment untuk kedua native <input type="range"> (default: 1, sama seperti
   *  RangeSlider). Sebelumnya prop ini diterima tapi didrop diam-diam -- caller yang sudah
   *  pass step= (mis. filter.tsx) tidak pernah benar-benar dapat efeknya (gap 2026-08-13). */
  step?: number
  value: [number, number]
  onChange: (value: [number, number]) => void
  className?: string
  /** Diteruskan sebagai `${name}Min`/`${name}Max` ke 2 native <input type="range"> --
   *  keduanya sudah native jadi otomatis form-integratable, sebelumnya cuma tidak expose
   *  prop `name` sama sekali (gap 2026-07-28). */
  name?: string
}) {
  const [minVal, maxVal] = value
  const [isDragging, setIsDragging] = React.useState(false)
  const [isHovering, setIsHovering] = React.useState(false)
  const trackRef = React.useRef<HTMLDivElement>(null)
  
  function handlePointerDown() {
    setIsDragging(true)
  }
  function handlePointerUp() {
    setIsDragging(false)
  }

  function handleTrackClick(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).tagName.toLowerCase() === 'input') return
    if (!trackRef.current) return
    const rect = trackRef.current.getBoundingClientRect()
    const clickPercent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const clickedValue = Math.round(min + (max - min) * clickPercent)
    const distToMin = Math.abs(clickedValue - minVal)
    const distToMax = Math.abs(clickedValue - maxVal)
    if (distToMin < distToMax) onChange([Math.min(clickedValue, maxVal - 1), maxVal])
    else onChange([minVal, Math.max(clickedValue, minVal + 1)])
  }

  const minPercent = max > min ? ((minVal - min) / (max - min)) * 100 : 0
  const maxPercent = max > min ? ((maxVal - min) / (max - min)) * 100 : 0

  return (
    // Track h-1.5 (dari h-2) -- disamakan RangeSlider/ProgressBar. onMouseEnter/Leave di
    // container -- area trigger hover diperluas ke seluruh slider (pola sama RangeSlider).
    <div
      ref={trackRef}
      onPointerDown={handleTrackClick}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className={`relative flex h-1.5 w-full cursor-pointer items-center rounded-lg bg-[var(--color-input-lighter)] ${className}`}
    >
      <div className={`absolute h-full rounded-lg bg-[var(--color-primary)] ${isDragging ? '' : 'transition-all duration-300 ease-out'}`} style={{ left: `${minPercent}%`, width: `${maxPercent - minPercent}%` }}>
        <SliderDot side="start" isHovering={isHovering} isDragging={isDragging} />
        <SliderDot side="end" isHovering={isHovering} isDragging={isDragging} />
      </div>
      <input
        type="range"
        name={name ? `${name}Min` : undefined}
        aria-label={name ? `${name} minimum` : 'Rentang nilai minimum'}
        min={min}
        max={max}
        step={step}
        value={minVal}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onChange={(e) => onChange([Math.min(Number(e.target.value), maxVal - 1), maxVal])}
        className="pointer-events-none absolute z-20 h-1.5 w-full cursor-pointer appearance-none opacity-0 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:appearance-none"
      />
      <input
        type="range"
        name={name ? `${name}Max` : undefined}
        aria-label={name ? `${name} maksimum` : 'Rentang nilai maksimum'}
        min={min}
        max={max}
        step={step}
        value={maxVal}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onChange={(e) => onChange([minVal, Math.max(Number(e.target.value), minVal + 1)])}
        className="pointer-events-none absolute z-30 h-1.5 w-full cursor-pointer appearance-none opacity-0 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:appearance-none"
      />
    </div>
  )
}

export interface StepSliderStep {
  label: string
  value: string | number
}

/**
 * StepSlider -- slider dengan pilihan DISKRIT (bukan range kontinu), untuk kasus seperti
 * varian produk VPS (RAM: 0.5GB/1GB/2GB/4GB -- interval TIDAK rata, tidak bisa direpresentasi
 * `min`/`max`/`step` numerik polos seperti RangeSlider). Request eksplisit 2026-07-28,
 * "biasanya buat ngatur di product VPS". Internal state = INDEX di array `steps` (bukan
 * value asli) -- native <input type="range"> cuma paham angka linear berurutan, index selalu
 * 0..steps.length-1 apapun value aslinya (termasuk non-numerik/tidak berurutan).
 * Titik-titik di sepanjang track menandai posisi tiap step, label ditampilkan di bawahnya.
 */
export function StepSlider({
  steps,
  value,
  onChange,
  className = '',
  name,
}: {
  steps: StepSliderStep[]
  value: string | number
  onChange: (value: string | number) => void
  className?: string
  /** Diteruskan ke native <input type="range"> internal (index step, bukan value asli) --
   *  sebelumnya tidak ada prop `name` sama sekali (gap 2026-07-28). */
  name?: string
}) {
  const [isDragging, setIsDragging] = React.useState(false)
  const [isHovering, setIsHovering] = React.useState(false)
  const dragTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const currentIndex = Math.max(0, steps.findIndex((s) => s.value === value))
  const percent = steps.length > 1 ? (currentIndex / (steps.length - 1)) * 100 : 0

  function handlePointerDown() {
    dragTimeout.current = setTimeout(() => setIsDragging(true), 100)
  }
  function handlePointerUp() {
    if (dragTimeout.current) clearTimeout(dragTimeout.current)
    setIsDragging(false)
  }

  return (
    <div className={`w-full ${className}`}>
      <div
        className="relative flex h-1.5 w-full items-center rounded-lg bg-[var(--color-input-lighter)]"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div className={`absolute h-full rounded-lg bg-[var(--color-primary)] ${isDragging ? '' : 'transition-all duration-300 ease-out'}`} style={{ width: `${percent}%` }}>
          <SliderDot isHovering={isHovering} isDragging={isDragging} />
        </div>
        {/* Titik penanda posisi tiap step -- pointer-events-none supaya tidak menghalangi
            drag native <input>. Ukuran di antara track (h-1.5/6px) dan dot aktif
            (SLIDER_DOT_SIZE/13px) -- lebih besar dari track, lebih kecil dari dot. Warna
            SAMA dengan dot aktif (bg-[var(--color-primary)]) begitu terlewati, bukan putih (2026-07-28,
            "warnanya juga sama dengan DOT aktif, bukan beda warna seperti yg sudah dibuat"). */}
        {steps.map((step, idx) => {
          const stepPercent = steps.length > 1 ? (idx / (steps.length - 1)) * 100 : 0
          const passed = idx <= currentIndex
          return (
            <div
              key={step.value}
              className={`pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 rounded-full transition-colors duration-300 ${passed ? 'bg-[var(--color-primary)]' : 'bg-border'}`}
              style={{ left: `${stepPercent}%` }}
            />
          )
        })}
        <input
          type="range"
          name={name}
          aria-label={name || 'Pilihan langkah nilai slider'}
          min={0}
          max={steps.length - 1}
          step={1}
          value={currentIndex}
          onChange={(e) => onChange(steps[Number(e.target.value)].value)}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="absolute z-10 h-1.5 w-full cursor-pointer appearance-none opacity-0"
        />
      </div>
      {/* `relative` + posisi `absolute` per-label pakai `stepPercent` yang SAMA PERSIS dengan
          titik penanda di track (bukan `flex justify-between`) -- fix 2026-07-28 ("label RAM
          nya ga presisi"). `justify-between` mendistribusikan label berdasarkan LEBAR TEKS
          masing-masing (titik tengah bergeser kalau lebar span beda, mis. "1GB" bold vs
          "0.5GB" biasa), bukan garis lurus persentase -- makin banyak step/makin beda lebar
          label, makin ga sejajar dengan dot. Label ujung (idx 0 dan terakhir) di-clamp ke
          kiri/kanan container (translate-x 0%/-100%) supaya tidak keluar batas, sisanya
          di-center (-translate-x-1/2) persis di atas titik step masing-masing. */}
      <div className="relative mt-2 h-4 w-full">
        {steps.map((step, idx) => {
          const stepPercent = steps.length > 1 ? (idx / (steps.length - 1)) * 100 : 0
          const translate = idx === 0 ? '0%' : idx === steps.length - 1 ? '-100%' : '-50%'
          return (
          <span
            key={step.value}
            className={`absolute top-0 inline-block whitespace-nowrap text-[11px] transition-all duration-300 ${
              idx === currentIndex
                ? 'scale-125 font-bold text-[color:var(--color-input-foreground)]'
                : 'scale-100 font-medium text-[color:var(--color-text-color)]'
            }`}
            style={{
              left: `${stepPercent}%`,
              transform: `translateX(${translate})`,
              transitionTimingFunction: idx === currentIndex ? 'cubic-bezier(0.34, 1.35, 0.64, 1)' : 'ease-in',
            }}
          >
            {step.label}
          </span>
          )
        })}
      </div>
    </div>
  )
}

/**
 * RadioIndicator -- bagian VISUAL murni dari Radio (lingkaran + dot), diextract (2026-07-28)
 * supaya CardRadio (form-advanced.tsx) pakai tampilan yang SAMA PERSIS, konsisten dengan
 * CheckboxIndicator di atas. Radio selalu controlled (tidak ada uncontrolled path seperti
 * Checkbox), jadi aman langsung diextract tanpa risiko regresi.
 */
export function RadioIndicator({ checked, disabled = false }: { checked: boolean; disabled?: boolean }) {
  if (disabled) {
    return <div className="h-4 w-4 rounded-full border border-[color:var(--color-border)] bg-[var(--color-muted)]" />
  }
  return (
    <div className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border transition-all duration-200 group-focus-within:border-[color:var(--color-primary)] group-focus-within:ring-[3px] group-focus-within:ring-[var(--color-primary-dimmy)] ${checked ? 'border-[color:var(--color-primary)] bg-[var(--color-primary)] group-hover:bg-[var(--color-primary)]/90 group-hover:border-[color:var(--color-primary)]/90' : 'border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] group-hover:border-[color:var(--color-border-hover)]'}`}>
      {checked && <div className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary-foreground)]" />}
    </div>
  )
}

export function Radio({
  className = '',
  label,
  checked,
  disabled,
  onChange,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: string }) {
  return (
    // disabled diteruskan ke RadioIndicator -- sebelumnya cuma sampai ke native <input>
    // (via ...props), RadioIndicator selalu default false, visual tidak pernah kelihatan
    // disabled walau input-nya sungguhan disabled (dilaporkan 2026-07-28, diminta demo
    // Radio disabled).
    <label className={`group flex items-center gap-3 ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} ${className}`}>
      <input type="radio" className="sr-only" checked={checked} disabled={disabled} onChange={onChange} {...props} />
      <RadioIndicator checked={Boolean(checked)} disabled={disabled} />
      <span className="text-sm text-[color:var(--color-input-foreground)]">{label}</span>
    </label>
  )
}

/** `1_234_567` -> `"1.2 MB"`. Dipakai FileInput variant="classic" (2026-07-28, tampilkan ukuran file). */
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Validasi 1 file terhadap `accept` (tipe MIME/ekstensi) dan `maxSizeMB` (ukuran) -- dipakai
 * bersama oleh FileInput dan FileInputMultiple (2026-07-28, request eksplisit "bisa validasi
 * type dan size nya ga?"). Return `null` kalau valid, atau pesan error kalau tidak.
 * Validasi TIPE & UKURAN dilakukan komponen ini (rejector) -- tapi CARA MENAMPILKAN pesan
 * error (inline alert / toast / dialog) sengaja diserahkan ke form pemanggil lewat
 * `onError(message)`, bukan dirender sendiri oleh FileInput -- ini keputusan Form Validation
 * system tiap project, bukan tanggung jawab komponen input dasar (dikonfirmasi user
 * 2026-07-28: "ini harusnya di-handle Form Validation yaa, di validation ada berbagai
 * method, inline/toast/dialog").
 */
function validateFile(file: File, accept: string | undefined, maxSizeMB: number | undefined): string | null {
  if (accept) {
    const acceptedTypes = accept.split(',').map((t) => t.trim())
    const matches = acceptedTypes.some((pattern) => {
      if (pattern.endsWith('/*')) return file.type.startsWith(pattern.slice(0, -1))
      return file.type === pattern || file.name.toLowerCase().endsWith(pattern.toLowerCase())
    })
    if (!matches) return `Tipe file "${file.name}" tidak diizinkan (harus ${accept}).`
  }
  if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
    return `Ukuran "${file.name}" (${formatFileSize(file.size)}) melebihi maksimal ${maxSizeMB}MB.`
  }
  return null
}

/**
 * FileInput -- 2 variant (2026-07-28, request eksplisit "bikin default input baru classic"):
 * - `dropzone` (default, behavior lama) -- box dashed-border, preview besar (gambar/video/PDF)
 *   ditampilkan DI DALAM box, nama file di bawah preview.
 * - `classic` -- 1 baris input-bar horizontal mirip text input biasa. Idle: label "Pilih
 *   file..." + tombol "Browse". Terisi: nama file + ukuran (format `1.2 MB`) menggantikan
 *   label, TANPA preview besar (ringkas, untuk konteks form yang padat, mis. multi-upload).
 *
 * Preview auto-detect dari `file.type` (dipakai variant="dropzone" saja, "classic" sengaja
 * tidak preview supaya tetap ringkas 1 baris) -- image/* -> <img>, video/* -> <video>,
 * application/pdf -> <embed>, selain itu tidak ada preview visual (cuma nama file).
 *
 * Validasi (2026-07-28): `maxSizeMB` -- ukuran maksimal per file dalam MB. `accept` (native
 * prop HTML, tetap dipakai) -- filter tipe di file-picker native SEKALIGUS divalidasi ulang
 * di JS (native `accept` cuma hint UI, browser TETAP bisa terima file lain lewat drag-drop
 * atau "All Files"). File yang tidak lolos validasi DITOLAK TOTAL -- tidak pernah sampai ke
 * `onChange` pemanggil, `onError(message)` dipanggil sebagai gantinya supaya form pemanggil
 * bisa tampilkan pesannya lewat sistem validasi masing-masing.
 */
export function FileInput({
  className = '',
  uploadLabel = '+ Upload File',
  helperText = 'JPG, PNG, PDF (Maks 2MB)',
  file,
  variant = 'dropzone',
  onRemove,
  maxSizeMB,
  onError,
  onChange,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onError'> & {
  uploadLabel?: string
  helperText?: string
  file?: File | null
  variant?: 'dropzone' | 'classic'
  /** Tombol "x" untuk hapus file terpilih -- dipakai demo multiple-upload (hapus 1 field dari list). */
  onRemove?: () => void
  /** Ukuran maksimal per file dalam MB. File lebih besar ditolak, tidak masuk ke onChange. */
  maxSizeMB?: number
  /** Dipanggil saat file ditolak validasi (`accept` tidak cocok atau melebihi `maxSizeMB`).
   *  BUKAN native HTML onError (image/video load error) -- nama sengaja sama tapi type
   *  berbeda total, native dikecualikan lewat Omit di atas supaya tidak bentrok.
   *  FileInput TIDAK merender pesan sendiri -- form pemanggil yang menentukan cara tampil
   *  (inline alert/toast/dialog) sesuai sistem validasi masing-masing. */
  onError?: (message: string) => void
}) {
  const [preview, setPreview] = React.useState<string | null>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0]
    if (!picked) return onChange?.(e)
    const error = validateFile(picked, props.accept, maxSizeMB)
    if (error) {
      onError?.(error)
      e.target.value = ''
      return
    }
    onChange?.(e)
  }

  React.useEffect(() => {
    if (!file || variant !== 'dropzone') {
      setPreview(null)
      return
    }
    if (file.type.startsWith('image/') || file.type.startsWith('video/') || file.type === 'application/pdf') {
      const objectUrl = URL.createObjectURL(file)
      setPreview(objectUrl)
      return () => URL.revokeObjectURL(objectUrl)
    }
    setPreview(null)
  }, [file, variant])

  if (variant === 'classic') {
    // Height/border-radius/padding DISAMAKAN PERSIS dengan <Input inputSize="default">
    // (input.tsx: h-9, rounded-md, px-3, text-[13px]) -- fix 2026-07-28, dilaporkan "height
    // untuk classic yang belum dipilih beda, harusnya tetap sama, ikuti style input field
    // regular". Sebelumnya height ikut konten (`py-2.5` tanpa `h-`), jadi beda tinggi
    // antara state kosong vs terisi tanpa sengaja.
    return (
      <label tabIndex={0} className={`group flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md border border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] px-3 text-[13px] transition-all duration-200 hover:border-[color:var(--color-border-hover)] focus:outline-none focus:border-[color:var(--color-primary)] focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] ${className}`}>
        <FileIcon size={16} className="flex-none text-[color:var(--color-text-color)]" />
        {file ? (
          <span className="flex min-w-0 flex-1 items-baseline gap-2">
            <span className="truncate font-medium text-[color:var(--color-input-foreground)]">{file.name}</span>
            <span className="flex-none text-xs text-[color:var(--color-text-color)]">{formatFileSize(file.size)}</span>
          </span>
        ) : (
          <span className="flex-1 text-[color:var(--color-text-color)]">{uploadLabel.replace(/^\+\s*/, '')}</span>
        )}
        <input type="file" className="hidden" {...props} onChange={handleFileChange} />
        {file && onRemove ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.preventDefault()
              onRemove()
            }}
            className="flex-none text-[color:var(--color-text-color)]"
          >
            <span className="sr-only">Hapus file</span>
            <X size={14} />
          </Button>
        ) : (
          <span className="flex-none text-xs font-medium text-[color:var(--color-primary)]">Browse</span>
        )}
      </label>
    )
  }

  return (
    // Border SOLID (bukan dashed) + rounded-md + warna border disamakan --color-border-field-normal
    // -- fix 2026-07-28, dilaporkan "harusnya seragam dengan general input field, border masih
    // dashed dan radiusnya beda" (Input/Textarea/Select semua rounded-md + border-field-normal).
    <label tabIndex={0} className={`group relative flex w-full cursor-pointer flex-col items-center justify-center rounded-md border border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] p-4 text-[color:var(--color-text-color)] transition-all duration-200 hover:border-[color:var(--color-border-hover)] focus:outline-none focus:border-[color:var(--color-primary)] focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] ${className}`}>
      {!preview && (
        <>
          <span className="text-xs font-medium">{uploadLabel}</span>
          {helperText && <span className="mt-1 text-[10px] text-[color:var(--color-text-color)]/70">{helperText}</span>}
        </>
      )}
      <input type="file" className="hidden" {...props} onChange={handleFileChange} />
      {preview && (
        // Frame checkerboard-bg -- fix 2026-07-28 ("gambar warnanya menyerupai BG, jadi
        // terkesan tidak ada file"): bingkai bg-[var(--color-input)] SOLID sempat dicoba tapi TETAP tidak
        // cukup -- gambar dengan warna dominan putih/abu terang (mis. logo abu-abu) masih
        // menyatu dengan card putih di sekitarnya. Checkerboard (pola sama dengan
        // Figma/Photoshop untuk preview transparansi) menjamin kontras tepi gambar SELALU
        // terlihat apapun warna dominan file-nya, tanpa perlu analisis pixel/kontras gambar.
        // shadow-sm dihapus (2026-07-28, "hapus juga box shadow di preview image") -- border
        // solid sendirian sudah cukup untuk pemisah visual, konsisten dengan Input/Textarea
        // yang juga tidak pakai shadow.
        <div className="checkerboard-bg relative mt-2 w-full overflow-hidden rounded-md border border-[color:var(--color-border-field-normal)] p-1">
          {file?.type === 'application/pdf' ? (
            <embed src={preview} type="application/pdf" className="h-48 w-full rounded" />
          ) : file?.type.startsWith('video/') ? (
            <video src={preview} controls className="h-48 w-full rounded object-contain" />
          ) : (
            <img src={preview} alt="Preview" className="h-32 w-full rounded object-contain" />
          )}
        </div>
      )}
      {file && (
        <div className="mt-2 flex w-full max-w-full items-center gap-2 px-2">
          <div className="min-w-0 flex-1 text-center">
            <div className="truncate text-xs font-bold text-[color:var(--color-primary)]">{file.name}</div>
            <div className="text-[10.5px] text-[color:var(--color-text-color)]">{formatFileSize(file.size)}</div>
          </div>
          {onRemove && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={(e) => {
                e.preventDefault()
                onRemove()
              }}
              className="flex-none text-[color:var(--color-text-color)]"
            >
              <span className="sr-only">Hapus file</span>
              <X size={14} />
            </Button>
          )}
        </div>
      )}
    </label>
  )
}

/**
 * FileInputMultiple -- komponen TERPISAH dari FileInput (2026-07-28, request eksplisit
 * "ada FileInputMultiple yang bisa memilih file lebih dari 1 sekaligus"). Beda pola dengan
 * FileInput yang di-"+Tambah kolom" (tetap 1 file per field, banyak field terpisah): di sini
 * SATU dropzone besar menerima BANYAK file sekaligus (native `multiple` + drag-n-drop),
 * lalu semua file yang terpilih ditampilkan sebagai LIST di bawah dropzone (icon generic +
 * nama + ukuran + tombol hapus per baris, TANPA thumbnail -- tetap ringan untuk banyak file).
 *
 * State `files` selalu dikontrol dari luar (`value`/`onChange`, pola sama seperti
 * DualRangeSlider) -- component ini TIDAK punya internal state file list, supaya caller bebas
 * gabung dengan file yang sudah ada di form / validasi total ukuran, dll.
 *
 * Validasi (2026-07-28, request eksplisit "bisa dibatasi file tertentu ga boleh upload?
 * maximal tambah file berapa, minimal upload file berapa"):
 * - `accept` -- filter TIPE file (native prop, sudah ada sejak awal).
 * - `maxSizeMB` -- ukuran maksimal PER FILE dalam MB.
 * - `maxFiles` -- jumlah file maksimal TOTAL (existing `files.length` + yang baru dipilih).
 *   Kalau batch yang dipilih/drop melebihi sisa kuota, KELEBIHANNYA ditolak (bukan semua
 *   batch ditolak) -- mis. sudah ada 8/10, drop 5 file -> 2 pertama diterima, 3 sisanya
 *   ditolak dengan pesan "batas maksimal N file".
 * - `minFiles` -- BUKAN divalidasi di sini (tidak ada aksi "tolak" yang masuk akal saat
 *   file KURANG dari minimum -- itu constraint di level SUBMIT form, bukan di level
 *   pemilihan file). Diekspos sebagai prop supaya form pemanggil bisa baca & tampilkan
 *   helper text / validasi saat submit ("`files.length < minFiles`" -> error).
 * - File yang gagal validasi (tipe/ukuran/kuota) DITOLAK TOTAL, tidak masuk `files` -- semua
 *   pesan digabung jadi 1 callback `onError(message)` per batch (bukan 1 alert per file kalau
 *   banyak yang gagal sekaligus), form pemanggil yang menentukan cara tampil.
 */
export function FileInputMultiple({
  className = '',
  uploadLabel = '+ Upload File (bisa lebih dari 1)',
  helperText,
  accept,
  files,
  onChange,
  maxSizeMB,
  maxFiles,
  minFiles,
  onError,
  disabled = false,
}: {
  className?: string
  uploadLabel?: string
  helperText?: string
  accept?: string
  files: File[]
  onChange: (files: File[]) => void
  /** Ukuran maksimal PER FILE dalam MB. */
  maxSizeMB?: number
  /** Jumlah file maksimal TOTAL (existing + baru). Kelebihan batch ditolak, sisa kuota tetap diterima. */
  maxFiles?: number
  /** Jumlah file minimal -- TIDAK divalidasi di sini (constraint level submit), murni info untuk form pemanggil. */
  minFiles?: number
  /** Dipanggil saat ada file ditolak validasi (tipe/ukuran/kuota) -- 1 ARRAY berisi semua pesan
   *  dari batch drop/pilih (bukan 1 string gabungan) supaya form pemanggil bebas render tiap
   *  pesan sebagai baris/list-item terpisah (2026-07-28, dilaporkan "belum rapi, masing-masing
   *  deskripsi harusnya sudah baris baru" -- gabungan `errors.join(' ')` sebelumnya jadi 1
   *  paragraf panjang, keputusan format tampilan HARUS di form pemanggil, bukan dipaksa
   *  `\n`/`<br>` di sini). */
  onError?: (messages: string[]) => void
  /** Nonaktifkan seluruh dropzone + tombol hapus (2026-07-28, gap "FileInputMultiple tidak
   *  bisa disabled sama sekali" -- sebelumnya props di-destructure eksplisit tanpa spread
   *  sisanya, jadi native `disabled` HTML tidak pernah sampai ke elemen manapun). */
  disabled?: boolean
}) {
  const [isDragOver, setIsDragOver] = React.useState(false)

  function addFiles(fileList: FileList | null) {
    if (disabled || !fileList) return
    const incoming = Array.from(fileList)
    const remainingQuota = maxFiles !== undefined ? Math.max(0, maxFiles - files.length) : Infinity

    const accepted: File[] = []
    const errors: string[] = []
    for (const f of incoming) {
      if (accepted.length >= remainingQuota) {
        errors.push(`Batas maksimal ${maxFiles} file tercapai, "${f.name}" tidak ditambahkan.`)
        continue
      }
      const error = validateFile(f, accept, maxSizeMB)
      if (error) {
        errors.push(error)
        continue
      }
      accepted.push(f)
    }

    if (accepted.length) onChange([...files, ...accepted])
    if (errors.length) onError?.(errors)
  }

  function removeAt(idx: number) {
    onChange(files.filter((_, i) => i !== idx))
  }

  return (
    <div className={`w-full ${className}`}>
      <label
        tabIndex={disabled ? -1 : 0}
        onDragOver={(e) => {
          if (disabled) return
          e.preventDefault()
          setIsDragOver(true)
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragOver(false)
          addFiles(e.dataTransfer.files)
        }}
        className={`flex w-full flex-col items-center justify-center rounded-md border p-6 text-center transition-all duration-200 focus:outline-none focus:border-[color:var(--color-primary)] focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] ${
          disabled
            ? 'cursor-not-allowed border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] text-[color:var(--color-text-color)] opacity-50'
            : `cursor-pointer text-[color:var(--color-text-color)] ${isDragOver ? 'border-[color:var(--color-primary)] bg-[var(--color-primary)]/5' : 'border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] hover:border-[color:var(--color-border-hover)] hover:bg-hover'}`
        }`}
      >
        <span className="text-xs font-medium">{uploadLabel}</span>
        {helperText && <span className="mt-1 text-[10px] text-[color:var(--color-text-color)]/70">{helperText}</span>}
        <span className="mt-1 text-[10px] text-[color:var(--color-text-color)]/70">Drag &amp; drop di sini, atau klik untuk pilih file</span>
        {(minFiles !== undefined || maxFiles !== undefined) && (
          <span className="mt-1 text-[10px] text-[color:var(--color-text-color)]/70">
            {minFiles !== undefined && maxFiles !== undefined
              ? `${minFiles}-${maxFiles} file`
              : maxFiles !== undefined
                ? `Maks ${maxFiles} file`
                : `Min ${minFiles} file`}
            {' -- '}
            {files.length} terpilih
          </span>
        )}
        <input type="file" multiple accept={accept} disabled={disabled} className="hidden" onChange={(e) => addFiles(e.target.files)} />
      </label>

      {files.length > 0 && (
        <div className="mt-3 flex flex-col gap-1.5">
          {files.map((f, idx) => (
            <div key={`${f.name}-${idx}`} className="flex items-center gap-2.5 rounded-md border border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] px-3 py-2 text-sm">
              <FileIcon size={16} className="flex-none text-[color:var(--color-text-color)]" />
              <span className="min-w-0 flex-1 truncate font-medium text-[color:var(--color-input-foreground)]">{f.name}</span>
              <span className="flex-none text-xs text-[color:var(--color-text-color)]">{formatFileSize(f.size)}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => removeAt(idx)}
                disabled={disabled}
                className="flex-none text-[color:var(--color-text-color)]"
              >
                <span className="sr-only">Hapus file</span>
                <X size={14} />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export interface TagInputOption {
  label: string
  value: string
}

/**
 * TagInput -- `<select multiple>` bergaya tag/chip (2026-07-28, request eksplisit "Input
 * Tags, itu dari multiple select input biasanya... opsinya sudah ditentukan tinggal
 * dipilih seperti tag mode"). BEDA dari MultiSelect (checkbox-list bertumpuk vertikal):
 * di sini opsi terpilih tampil sebagai CHIP di dalam SATU field, dropdown pencarian
 * (pola sama `CustomSelect` -- typeahead + keyboard nav) muncul untuk pilih opsi
 * berikutnya. Opsi SELALU dari `options` prop (daftar tetap) -- BUKAN teks bebas ketik
 * sendiri (percobaan pertama sempat begini, dikoreksi user: "itu kan dari <select
 * multiple> biasanya jadi selectionya sudah ditentukan").
 *
 * Backspace di input pencarian KOSONG menghapus chip TERAKHIR -- pola standar
 * tag-input, memudahkan koreksi cepat tanpa perlu klik tombol X tiap chip.
 */
export function TagInput({
  options,
  value,
  onChange,
  placeholder = 'Pilih...',
  maxTags,
  onError,
  className = '',
  name,
}: {
  options: TagInputOption[]
  /** Array `value` dari option yang terpilih (urutan sesuai urutan dipilih, bukan urutan `options`). */
  value: string[]
  onChange: (values: string[]) => void
  placeholder?: string
  /** Jumlah chip maksimal. Pemilihan berikutnya ditolak + `onError` dipanggil. */
  maxTags?: number
  /** Dipanggil saat pemilihan ditolak (melebihi maxTags) -- filosofi sama FileInput: form
   *  pemanggil yang menentukan cara tampil (inline/toast/dsb), komponen ini cuma callback. */
  onError?: (message: string) => void
  className?: string
  /** Hidden native <input type="hidden"> (value di-join koma) untuk FormData/native form
   *  submission -- pola sama Select multiple (2026-07-28, gap "TagInput tidak ada
   *  name/native hidden input"). */
  name?: string
}) {
  const [query, setQuery] = React.useState('')
  const [isOpen, setIsOpen] = React.useState(false)
  const [activeIndex, setActiveIndex] = React.useState(0)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [isUp, setIsUp] = React.useState(false)
  const [menuPos, setMenuPos] = React.useState<{
    top: number
    bottomOffset: number
    left: number
    width: number
    spaceAbove: number
    spaceBelow: number
  } | null>(null)

  // Opsi yang SUDAH terpilih disembunyikan dari daftar dropdown -- tidak ada gunanya
  // menampilkan opsi yang tidak bisa dipilih lagi (beda dari CustomSelect yang cuma
  // pilih 1 value, di sini semua yang belum dipilih tetap kandidat valid).
  const selectableOptions = options.filter((o) => !value.includes(o.value))
  const filteredOptions = query === '' ? selectableOptions : selectableOptions.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()))

  // Reposisi dropdown menu dengan Portal ke document.body (pola sama persis seperti Select)
  React.useLayoutEffect(() => {
    if (!isOpen || !containerRef.current) {
      if (!isOpen) setIsUp(false)
      return
    }
    function reposition() {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const estimatedHeight = Math.min((filteredOptions.length || 1) * 36 + 16, 260)
      const menuHeight = menuRef.current?.offsetHeight || estimatedHeight

      const spaceBelow = window.innerHeight - rect.bottom
      const spaceAbove = rect.top
      const flipUp = spaceBelow < menuHeight + 12 && spaceAbove > spaceBelow

      setIsUp(flipUp)
      setMenuPos({
        left: rect.left,
        width: rect.width,
        top: rect.bottom,
        bottomOffset: window.innerHeight - rect.top,
        spaceAbove,
        spaceBelow,
      })
    }
    reposition()
    window.addEventListener('scroll', reposition, true)
    window.addEventListener('resize', reposition)
    return () => {
      window.removeEventListener('scroll', reposition, true)
      window.removeEventListener('resize', reposition)
    }
  }, [isOpen, filteredOptions.length])

  React.useEffect(() => {
    if (!isOpen) return
    function handleClick(e: MouseEvent) {
      const target = e.target as Node
      if (containerRef.current?.contains(target)) return
      if (menuRef.current?.contains(target)) return
      setIsOpen(false)
      setQuery('')
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [isOpen])

  function selectOption(option: TagInputOption) {
    if (maxTags !== undefined && value.length >= maxTags) {
      onError?.(`Batas maksimal ${maxTags} tag tercapai, "${option.label}" tidak ditambahkan.`)
      return
    }
    onChange([...value, option.value])
    setQuery('')
    setActiveIndex(0)
    inputRef.current?.focus()
  }

  function removeAt(idx: number) {
    onChange(value.filter((_, i) => i !== idx))
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!isOpen) {
        setIsOpen(true)
        return
      }
      setActiveIndex((prev) => Math.min(prev + 1, filteredOptions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => Math.max(prev - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (isOpen && filteredOptions[activeIndex]) selectOption(filteredOptions[activeIndex])
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      setQuery('')
    } else if (e.key === 'Backspace' && query === '' && value.length > 0) {
      removeAt(value.length - 1)
    }
  }

  const menu = isOpen && menuPos && (
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        left: menuPos.left,
        minWidth: menuPos.width,
        width: 'max-content',
        maxWidth: `min(90vw, max(${menuPos.width}px, 480px))`,
        maxHeight: isUp ? Math.min(menuPos.spaceAbove - 16, 260) : Math.min(menuPos.spaceBelow - 16, 260),
        boxShadow: isUp
          ? 'var(--ui-shadow-up-lg, 0 -10px 15px -3px rgba(0, 0, 0, 0.1), 0 -4px 6px -4px rgba(0, 0, 0, 0.05))'
          : 'var(--ui-shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.05))',
        ...(isUp ? { bottom: menuPos.bottomOffset } : { top: menuPos.top }),
      }}
      className={`z-[120] flex flex-col overflow-hidden rounded-md border border-[color:var(--color-border-field-normal)] bg-[var(--color-card)] text-[color:var(--color-foreground)] ${isUp ? 'mb-1' : 'mt-1'}`}
    >
      <div className="flex flex-1 min-h-0 flex-col gap-0.5 overflow-y-auto p-1">
        {filteredOptions.length === 0 ? (
          <div className="px-3 py-2 text-xs text-[color:var(--color-text-color)]">
            {query !== '' ? 'Tidak ditemukan.' : 'Semua opsi sudah dipilih.'}
          </div>
        ) : (
          filteredOptions.map((option, idx) => (
            <div
              key={option.value}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActiveIndex(idx)}
            >
              <SelectOptionRow
                option={{ value: option.value, name: option.label }}
                isSelected={false}
                isActive={idx === activeIndex}
                onClick={() => selectOption(option)}
              />
            </div>
          ))
        )}
      </div>
    </div>
  )

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {name && <input type="hidden" name={name} value={value.join(',')} />}
      <div
        onClick={() => inputRef.current?.focus()}
        className={`flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-md border border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] px-2 py-1.5 transition-all duration-200 hover:border-[color:var(--color-border-hover)] focus-within:border-[color:var(--color-primary)] focus-within:ring-[length:var(--ui-focus-ring-width,3px)] focus-within:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] ${
          !options.length ? 'cursor-not-allowed opacity-70' : ''
        }`}
      >
        {value.map((v, idx) => {
          const option = options.find((o) => o.value === v)
          return (
            <span key={v} className="flex items-center gap-1 rounded-md bg-[var(--color-secondary)] py-0.5 pl-2 pr-1 text-[13px] text-[color:var(--color-secondary-foreground)]">
              {option?.label ?? v}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  removeAt(idx)
                }}
                className="flex h-[18px] w-[18px] flex-none items-center justify-center rounded-full text-[color:var(--color-secondary-foreground)] opacity-70 hover:opacity-100 hover:bg-[var(--color-input)] hover:text-[color:var(--color-input-foreground)] focus:outline-none"
              >
                <span className="sr-only">Hapus {option?.label ?? v}</span>
                <X size={11} />
              </button>
            </span>
          )
        })}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActiveIndex(0)
            if (!isOpen) setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? placeholder : ''}
          className="min-w-[80px] flex-1 border-none bg-transparent text-[13px] text-[color:var(--color-input-foreground)] outline-none placeholder:text-[color:var(--color-text-color)]"
        />
      </div>
      {typeof document !== 'undefined' && menu && createPortal(menu, document.body)}
    </div>
  )
}

/**
 * Border/radius/height DISAMAKAN PERSIS <Input inputSize="default"> (2026-07-28, "border
 * ngikut base Input default, radius dan size-nya ngikut bawaan global brand") -- sebelumnya
 * prefix box pakai rounded-l-lg (12px, beda dari Input rounded-md/8px) + border-[color:var(--color-border)]
 * (#e4e4e7, beda dari --color-border-field-normal yang dipakai Input) + tanpa height fixed
 * (ikut padding konten, bisa beda tinggi dari Input yang h-9 fixed). Sekarang keduanya satu
 * sistem visual yang sama, cuma disambung jadi 1 field.
 */
const PREFIX_INPUT_ICON_SIZE = { sm: 13, default: 16, lg: 16 } as const
const PREFIX_INPUT_ICON_LEFT = { sm: 8, default: 12, lg: 14 } as const
// Tinggi garis pemisah (border-right teks prefix) -- field h-9/30/42 dikurangi margin
// atas-bawah 2px (1px tiap sisi), garis nyaris full-height field (2026-07-29, dikoreksi
// user langsung via DevTools ke 34px/default -- sebelumnya 26px/default kurang tinggi).
const PREFIX_INPUT_DIVIDER_HEIGHT = { sm: 28, default: 34, lg: 40 } as const

export function PrefixInput({
  prefixNode,
  prefixClassName = '',
  className = '',
  inputSize = 'default',
  icon = false,
  ...props
}: React.ComponentProps<typeof Input> & { prefixNode: React.ReactNode; prefixClassName?: string }) {
  const heightClass = inputSize === 'sm' ? 'h-[30px]' : inputSize === 'lg' ? 'h-[42px]' : 'h-9'
  const isStringIcon = typeof icon === 'string'
  const Icon = isStringIcon ? null : resolveIcon(icon as boolean | IconComponent, 'text')
  const hasIcon = Icon || isStringIcon
  const prefixTextRef = React.useRef<HTMLSpanElement>(null)
  const [prefixTextLeft, setPrefixTextLeft] = React.useState(0)
  const [inputPaddingLeft, setInputPaddingLeft] = React.useState(0)

  // Lebar teks prefix ("https://") DIUKUR dinamis (getBoundingClientRect), bukan diestimasi
  // pakai unit `ch`/px statis -- prefixNode bisa apa saja (string pendek/panjang, custom
  // node), estimasi statis meleset begitu isinya beda dari asumsi awal. Pola sama
  // SelectGroup (measure via ref) di file ini.
  React.useLayoutEffect(() => {
    const iconLeft = PREFIX_INPUT_ICON_LEFT[inputSize]
    const iconSize = PREFIX_INPUT_ICON_SIZE[inputSize]
    const gapAfterIcon = 8
    const textLeft = hasIcon ? iconLeft + iconSize + gapAfterIcon : iconLeft
    setPrefixTextLeft(textLeft)
    // textWidth sudah termasuk pr-3 (12px, jarak teks ke border-right) karena diukur dari
    // getBoundingClientRect span (yang sudah punya padding-right built-in) -- +10 tambahan
    // di sini murni jarak border ke area input, supaya tidak mepet (2026-07-29, "bordernya
    // ... mepet dengan text inputnya").
    const textWidth = prefixTextRef.current?.getBoundingClientRect().width ?? 0
    setInputPaddingLeft(textLeft + textWidth + 10)
  }, [Icon, inputSize, prefixNode])

  // Mode icon (2026-07-29, "icon di kiri, lalu prefix, lebih simple") -- 1 FIELD TUNGGAL
  // (icon + prefix text + input semua dalam 1 border), BUKAN 2 box tersambung seperti mode
  // default. `prefixNode` di sini diasumsikan teks pendek ("https://") yang menyatu sebagai
  // bagian dari 1 input, bukan box terpisah -- prefixClassName tetap dipakai untuk styling
  // teks prefix (warna/font), TAPI tidak lagi punya border/bg sendiri.
  if (hasIcon) {
    return (
      <div className={`relative w-full ${className}`}>
        {isStringIcon ? (
          <span className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-[13px] font-medium text-[color:var(--color-text-color)]" style={{ left: PREFIX_INPUT_ICON_LEFT[inputSize] }}>{icon}</span>
        ) : Icon ? (
          <Icon size={PREFIX_INPUT_ICON_SIZE[inputSize]} className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-[color:var(--color-text-color)]" style={{ left: PREFIX_INPUT_ICON_LEFT[inputSize] }} />
        ) : null}
        <span
          ref={prefixTextRef}
          className={`pointer-events-none absolute top-1/2 flex items-center whitespace-nowrap border-r border-[color:var(--color-border-field-normal)] pr-3 text-[13px] text-[color:var(--color-text-color)] ${prefixClassName}`}
          style={{ left: prefixTextLeft, height: PREFIX_INPUT_DIVIDER_HEIGHT[inputSize], transform: 'translateY(calc(-53% + 1px))' }}
        >
          {prefixNode}
        </span>
        <Input inputSize={inputSize} {...props} style={{ paddingLeft: inputPaddingLeft || undefined, ...props.style }} />
      </div>
    )
  }

  return (
    // `className` consumer (margin/width eksternal, mis. "mt-2") ditaruh di WRAPPER LUAR --
    // BUKAN diteruskan ke <Input> (fix 2026-07-29, gap "className nempel ke <input> internal,
    // margin ikut dihitung sebagai bagian box wrapper icon Input, height auto jadi salah").
    // `!rounded-l-none` TETAP tetap eksklusif prop internal Input, tidak lagi digabung
    // dengan className consumer di 1 string yang sama (2 tujuan beda, dipisah total sekarang).
    <div className={`flex w-full items-stretch ${className}`}>
      <div className={`flex ${heightClass} flex-none items-center justify-center rounded-l-md border border-r-0 border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] px-3 text-[13px] text-[color:var(--color-input-foreground)] ${prefixClassName}`}>
        {prefixNode}
      </div>
      <Input inputSize={inputSize} {...props} className="!rounded-l-none" />
    </div>
  )
}

