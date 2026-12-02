import * as React from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Check, X, Loader2 } from 'lucide-react'
import { Button } from './button'
import { ButtonIcon } from './button-icon'
import { Input } from './input'
import { Modal } from './modal'
import { PortalTooltip } from './tooltip'
import { RadioIndicator, CheckboxIndicator } from './form'
import { useFormContext } from './form-context'
import { Label } from './label'
import { cn } from '../../lib/utils'
import type { DewebRadius } from '../../lib/theme/types'
import { useRipple, RippleEffect } from '../effect/action-animation'
import { getDropdownAnimationClass, type DropdownAnimationType } from './dropdown-animation'

/**
 * Diadaptasi dari D:\Project\SBR\Cyclopedia-New\app\components\ui\FormAdvanced.tsx
 * -- aksen 'brand-neon' diganti brand (BrandGuide.dc.html, 2026-07-26).
 */

/**
 * CardSelection -- base component untuk semua "card yang bisa dipilih" (2026-07-28).
 * RadioCard (radio-style, single-select) dan VoucherCard (checkbox-style/klik-toggle)
 * SAMA-SAMA turunan dari ini -- request eksplisit: "bordernya bisa mengikuti parent, walau
 * nanti dalemnya itu beda, biar seragam". Sebelumnya RadioCard dan VoucherCard masing-
 * masing punya border/shadow logic sendiri (border-2 vs border-2, warna beda-beda) yang
 * gampang divergen kalau salah satu diubah tanpa yang lain ikut -- sekarang SATU sumber
 * kebenaran untuk border+shadow-ring "selected", styling konten (icon/title/dst) tetap
 * sepenuhnya ditentukan oleh children masing-masing turunan.
 *
 * Border SELALU 1px di semua state -- border-2 khusus selected sempat dicoba, tapi
 * ketebalan border yang beda antar state bikin card sedikit "geser"/reflow (box-sizing
 * beda ketebalan), transisinya kurang smooth (dilaporkan 2026-07-28: "agak aneh"). Efek
 * "solid/menonjol" untuk selected sekarang dari box-shadow ring (shadow-[0_0_0_1px_...] --
 * inset tambahan 1px yang menumpuk di ATAS border asli, TIDAK mempengaruhi dimensi/layout
 * elemen sama sekali karena shadow tidak ambil ruang, beda dari border yang mengubah
 * box-sizing).
 */
import { SelectCard, type SelectCardProps } from './select-card'
export { SelectCard, type SelectCardProps }

// 1. RadioCard
export function RadioCard({
  title,
  price,
  description,
  selected,
  onChange,
  icon,
  disabled,
  name,
  value,
}: {
  title: React.ReactNode
  price?: React.ReactNode
  description?: React.ReactNode
  selected: boolean
  onChange: () => void
  icon?: React.ReactNode
  disabled?: boolean
  /** Native <input type="radio"> tersembunyi (2026-07-28, gap "tidak ada native input di
   *  baliknya") -- `name` sama untuk grup RadioCard yang saling eksklusif, `value` identifier
   *  unik tiap opsi. Keduanya opsional -- kalau tidak di-set, RadioCard tetap berfungsi penuh
   *  sebagai controlled component seperti sebelumnya, cuma tidak native-form-integratable. */
  name?: string
  value?: string
}) {
  return (
    <SelectCard selected={selected} disabled={disabled} onClick={onChange} className="group relative flex items-center gap-4 p-4">
      {name && <input type="radio" name={name} value={value} checked={selected} disabled={disabled} onChange={onChange} className="sr-only" />}
      {icon && <div className="flex-shrink-0 text-[color:var(--color-input-foreground)] opacity-70">{icon}</div>}
      <div className="flex-1">
        <div className="mb-1 text-[15px] font-bold leading-tight text-[color:var(--color-input-foreground)]">{title}</div>
        {price && <div className="mb-2 text-[15px] font-bold leading-tight text-[color:var(--color-input-foreground)]">{price}</div>}
        {description && <div className="text-sm text-[color:var(--color-input-foreground)] opacity-70">{description}</div>}
      </div>
      {/* RadioIndicator (form.tsx) -- SATU sumber visual yang sama persis dipakai Radio
          biasa, bukan markup terpisah lagi (dilaporkan 2026-07-28: "checkbox ga pake
          element Checkbox UI kit, iconya beda" -- masalah sama juga berlaku ke Radio). */}
      <div className="ml-4 flex-shrink-0">
        <RadioIndicator checked={selected} disabled={disabled} />
      </div>
    </SelectCard>
  )
}

/**
 * CheckboxCard -- turunan CardSelection sama seperti RadioCard, BEDA cuma di semantik +
 * bentuk indicator: kotak (rounded, bukan rounded-full) dengan ikon centang, untuk
 * multiple-select (bukan single-choice seperti RadioCard). Struktur JSX identik RadioCard
 * di luar indicator-nya -- request eksplisit 2026-07-28: "single choice dan multiple
 * seperti checkbox".
 */
export function CheckboxCard({
  title,
  price,
  description,
  checked,
  onChange,
  icon,
  disabled,
  name,
  value,
}: {
  title: React.ReactNode
  price?: React.ReactNode
  description?: React.ReactNode
  checked: boolean
  onChange: () => void
  icon?: React.ReactNode
  disabled?: boolean
  /** Native <input type="checkbox"> tersembunyi (2026-07-28, gap "tidak ada native input
   *  di baliknya") -- opsional, sama filosofi RadioCard. */
  name?: string
  value?: string
}) {
  return (
    <SelectCard selected={checked} disabled={disabled} onClick={onChange} className="group relative flex items-center gap-4 p-4">
      {name && <input type="checkbox" name={name} value={value} checked={checked} disabled={disabled} onChange={onChange} className="sr-only" />}
      {icon && <div className="flex-shrink-0 text-[color:var(--color-input-foreground)] opacity-70">{icon}</div>}
      <div className="flex-1">
        <div className="mb-1 text-[15px] font-bold leading-tight text-[color:var(--color-input-foreground)]">{title}</div>
        {price && <div className="mb-2 text-[15px] font-bold leading-tight text-[color:var(--color-input-foreground)]">{price}</div>}
        {description && <div className="text-sm text-[color:var(--color-input-foreground)] opacity-70">{description}</div>}
      </div>
      {/* CheckboxIndicator (form.tsx) -- SATU sumber visual yang sama persis dipakai
          Checkbox/MultiSelect biasa. */}
      <div className="ml-4 flex-shrink-0">
        <CheckboxIndicator checked={checked} disabled={disabled} />
      </div>
    </SelectCard>
  )
}

// 4. Select -- keluarga select terunifikasi (2026-07-28)
export interface SelectOption {
  value: string | number
  /** Label teks biasa (mode dropdown/typesearch/modal-list default). */
  name?: string
  /** Alias label untuk fleksibilitas konsumsi API standar */
  label?: string
  /** Kalau di-set (bersama `subtitle`/`avatarUrl`/`icon`), opsi dirender sebagai
   *  "user card" (avatar + title + subtitle) alih-alih baris teks biasa -- dipakai
   *  mode `user-picker` MAUPUN bisa dipasang ke opsi mode lain (list konten "rich" ini
   *  independen dari mode bukaan dropdown/modal, 2026-07-28: "itu kan tipe list, bukan
   *  tipe bukaan"). `name` tetap dipakai untuk pencarian & sebagai fallback title. */
  subtitle?: string
  avatarUrl?: string
  icon?: React.ReactNode
  /** Ikon khusus yang dirender langsung tanpa dibungkus kotak avatar besar (untuk warna dsb) */
  inlineIcon?: React.ReactNode
  /** Sembunyikan avatar bundar meskipun opsi memiliki subtitle / icon */
  hideAvatar?: boolean
  /** Opsi ini tidak bisa dipilih (mis. produk out-of-stock) -- pola sama FilterSelection/SelectGroup. */
  disabled?: boolean
}

/**
 * SelectTrigger -- FIELD SERAGAM dipakai SEMUA mode Select (2026-07-28, request
 * eksplisit "border, size, radius, box shadow harus seragam... icon juga harus seragam
 * dari besarnya, jaraknya"). Acuan persis styling `DropdownSelect` versi lama:
 * `Input` (border-[color:var(--color-border-field-normal)], rounded-md, h-9) + ChevronDown
 * size=18 di kanan (right-3), TANPA border/shadow tambahan di luar itu. Kalau opsi terpilih
 * punya avatar/icon (rich), avatar/icon ikut dirender DI DALAM trigger (kiri, sebelum teks)
 * -- bukan cuma teks polos, konsisten dengan bagaimana opsi itu muncul di dalam dropdown.
 *
 * `tabIndex`/`onKeyDown`/`role`/`aria-*` (2026-07-28, gap ditemukan saat audit "parameter
 * yang biasa dipakai user") -- SEBELUMNYA trigger cuma `onClick`, mode dropdown TANPA
 * `searchable` (tidak ada `<input>` fokusable di dalamnya) SAMA SEKALI tidak bisa
 * dioperasikan lewat keyboard (Tab tidak bisa fokus ke situ, apalagi buka/pilih opsi).
 * Sekarang `<div>` trigger jadi fokusable (`tabIndex=0`, kecuali disabled) dan merespon
 * Enter/Space (buka) langsung di sini -- ArrowDown/ArrowUp/Escape untuk navigasi opsi
 * tetap didengarkan di root `Select` (lihat `handleTriggerKeyDown` di sana) supaya
 * index aktif bisa diakses.
 *
 * `disabled` dan `invalid` (2026-07-28, gap validasi form) -- `invalid` border merah,
 * pola SAMA seperti `!border-[color:var(--color-danger)]` di Input biasa (lihat "Simulasi Validasi Form").
 * `onClear` (2026-07-28, gap "clearable") -- tombol X kecil sebelum ChevronDown untuk
 * reset value ke kosong TANPA perlu buka dropdown dulu, cuma muncul kalau ada value dan
 * field tidak disabled.
 */
function SelectTrigger({
  displayName,
  selectedOption,
  placeholder,
  isOpen,
  disabled = false,
  invalid = false,
  onClick,
  onKeyDown,
  onClear,
  size = 'default',
  radiusClass = 'rounded-md',
}: {
  displayName: string
  selectedOption?: SelectOption
  placeholder: string
  isOpen: boolean
  disabled?: boolean
  invalid?: boolean
  onClick: () => void
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void
  onClear?: () => void
  size?: 'xs' | 'sm' | 'md' | 'default' | 'lg'
  radiusClass?: string
}) {
  const showAvatar = Boolean(!selectedOption?.hideAvatar && (selectedOption?.avatarUrl || selectedOption?.icon || (selectedOption?.subtitle && !selectedOption?.inlineIcon)))
  
  const sizeClasses = {
    xs: 'h-[24px] pl-2 text-[11px]',
    sm: 'h-[30px] pl-2.5 text-xs',
    md: 'h-[36px] pl-3 text-[13px]',
    default: 'h-[36px] pl-3 text-[13px]',
    lg: 'h-[42px] pl-4 text-sm'
  }[size || 'default'] || 'h-[36px] pl-3 text-[13px]'
  
  const iconPadding = {
    xs: onClear && displayName ? 'pr-11' : 'pr-5',
    sm: onClear && displayName ? 'pr-13' : 'pr-7',
    md: onClear && displayName ? 'pr-15' : 'pr-8',
    default: onClear && displayName ? 'pr-15' : 'pr-8',
    lg: onClear && displayName ? 'pr-16' : 'pr-9'
  }[size || 'default'] || 'pr-8'

  const clearButtonSizes = {
    xs: '!h-[16px] !w-[16px] !p-0 rounded-sm text-[10px]',
    sm: '!h-[20px] !w-[20px] !p-0 rounded-md text-[11px]',
    md: '!h-[22px] !w-[22px] !p-0 rounded-md text-xs',
    default: '!h-[22px] !w-[22px] !p-0 rounded-md text-xs',
    lg: '!h-[26px] !w-[26px] !p-0 rounded-md text-xs',
  }[size || 'default'] || '!h-[22px] !w-[22px] !p-0 rounded-md text-xs'

  const clearIconSizes = {
    xs: 10,
    sm: 11,
    md: 12,
    default: 12,
    lg: 13,
  }[size || 'default'] || 12

  const clearButtonPositions = {
    xs: 'right-5',
    sm: 'right-6',
    md: 'right-7',
    default: 'right-7',
    lg: 'right-7.5',
  }[size || 'default'] || 'right-7'

  return (
    <div
      role="combobox"
      aria-expanded={isOpen}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      className={`group relative ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      onClick={() => !disabled && onClick()}
      onKeyDown={(e) => {
        if (disabled) return
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick()
        }
        onKeyDown?.(e)
      }}
    >
      <div
        className={`flex w-full items-center gap-2 ${radiusClass} [border-width:var(--ui-border-width,1px)] border-solid transition-all duration-200 group-focus:border-[color:var(--color-primary)] group-focus:ring-[length:var(--ui-focus-ring-width,3px)] group-focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] ${sizeClasses} ${iconPadding} ${
          disabled ? 'border-[color:var(--ui-border-input)] bg-[var(--color-muted)] opacity-70' : invalid ? 'border-[color:var(--color-danger)] bg-[var(--color-input)] group-focus:ring-[var(--color-danger)]/20' : isOpen ? 'border-[color:var(--color-primary)] ring-[length:var(--ui-focus-ring-width,3px)] ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] bg-[var(--color-input)]' : 'border-[color:var(--ui-border-input)] group-hover:border-[color:var(--color-border-hover)] bg-[var(--color-input)]'
        }`}
      >
        {showAvatar && selectedOption && <SelectOptionAvatar option={selectedOption} size={20} />}
        {selectedOption?.inlineIcon && selectedOption.inlineIcon}
        <span className={`flex-1 min-w-0 truncate text-left ${disabled ? 'text-[color:var(--color-text-color)]' : 'text-[color:var(--color-input-foreground)]'} ${!displayName ? 'opacity-70' : ''}`}>{displayName || placeholder}</span>
      </div>
      {onClear && displayName && !disabled && (
        <div className={`absolute ${clearButtonPositions} top-1/2 -translate-y-1/2 z-10 flex items-center`}>
          <Button
            type="button"
            variant="soft"
            color="default"
            size="icon-xs"
            onClick={(e) => {
              e.stopPropagation()
              onClear()
            }}
            title="Kosongkan pilihan"
            className={`${clearButtonSizes} flex items-center justify-center text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-foreground)] transition-colors`}
          >
            <X size={clearIconSizes} />
          </Button>
        </div>
      )}
      <div className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${disabled ? 'text-[color:var(--color-text-color)]' : 'text-[color:var(--color-input-foreground)]'} opacity-70 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
        <ChevronDown size={15} />
      </div>
    </div>
  )
}

export function getSelectOptionLabel(option?: SelectOption): string {
  if (!option) return ''
  return option.name || option.label || (option.value !== undefined && option.value !== null ? String(option.value) : '')
}

/** Avatar/icon/inisial kecil dipakai di trigger DAN di baris opsi -- satu sumber visual
 *  supaya keduanya identik (2026-07-28, konsisten dengan prinsip RadioIndicator/CheckboxIndicator). */
function SelectOptionAvatar({ option, size = 40, isSelected = false }: { option: SelectOption; size?: number; isSelected?: boolean }) {
  const optName = getSelectOptionLabel(option)
  if (option.avatarUrl) {
    return <img src={option.avatarUrl} alt={optName} className="flex-shrink-0 rounded-full border border-[color:var(--color-border)] object-cover" style={{ width: size, height: size }} />
  }
  if (option.icon) {
    return (
      <div
        className={`flex flex-shrink-0 items-center justify-center rounded-full ${
          isSelected
            ? 'bg-white/20 text-[color:var(--color-primary-foreground)]'
            : 'bg-[var(--color-secondary)] text-[color:var(--color-secondary-foreground)] opacity-70'
        }`}
        style={{ width: size, height: size }}
      >
        {option.icon}
      </div>
    )
  }
  return (
    <div
      className={`flex flex-shrink-0 items-center justify-center rounded-full font-bold ${
        isSelected
          ? 'bg-white/20 text-[color:var(--color-primary-foreground)]'
          : 'bg-[var(--color-secondary)] text-[color:var(--color-secondary-foreground)] opacity-70'
      }`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {(optName.charAt(0) || '?').toUpperCase()}
    </div>
  )
}

/** Satu baris opsi di dalam dropdown/modal-list -- dipakai SEMUA mode (2026-07-28, "hover
 *  dan active harus seragam dari border, color, dan stylingnya, bungkusnya beda tapi ada
 *  hal yang bikin seragam"). State visual (idle/hover/selected) SAMA di semua mode -- yang
 *  beda cuma WADAH-nya (dropdown panel vs modal panel). Rich (avatar+subtitle) dan simple
 *  (teks saja) sama-sama pakai fungsi ini, isRich ditentukan otomatis dari data opsi.
 *
 * `option.disabled` (2026-07-28, gap "disabled per-opsi") -- styling sama seperti
 * FilterSelection/SelectGroup (abu-abu, cursor-not-allowed), `isActive` (keyboard
 * highlight) SENGAJA tidak pernah true untuk opsi disabled (di-skip di keyboard nav
 * Select), klik tidak memanggil `onClick`.
 */
export function SelectOptionRow({
  option,
  isSelected,
  isActive = false,
  size = 'default',
  onClick,
}: {
  option: SelectOption
  isSelected: boolean
  isActive?: boolean
  size?: 'default' | 'sm' | 'md' | 'normal' | 'lg' | string
  onClick: () => void
}) {
  const showAvatar = Boolean(!option.hideAvatar && (option.avatarUrl || option.icon || (option.subtitle && !option.inlineIcon)))
  const sizeClasses = {
    xs: 'gap-1.5 px-2 py-1 text-[11px]',
    sm: 'gap-2 px-2.5 py-1.5 text-xs',
    md: 'gap-2.5 px-2.5 py-1.5 text-[13px]',
    normal: 'gap-2.5 px-2.5 py-1.5 text-[13px]',
    default: 'gap-2.5 px-2.5 py-1.5 text-[13px]',
    lg: 'gap-3 px-3 py-2 text-sm'
  }[size || 'default'] || 'gap-2.5 px-2.5 py-1.5 text-[13px]'
  
  const displaySubtitle = option.subtitle || null

  if (option.disabled && (String(option.value).startsWith('__section_') || String(option.value).startsWith('__header_'))) {
    return (
      <div className="px-2.5 pt-3 pb-1 text-[11px] font-bold tracking-wider text-[color:var(--color-muted-foreground)] uppercase select-none border-b border-[color:var(--color-border)]/40 first:pt-1">
        {getSelectOptionLabel(option)}
      </div>
    )
  }

  // Render inlineIcon dengan garansi kontras tinggi saat baris aktif terpilih (isSelected)
  const renderInlineIcon = () => {
    if (!option.inlineIcon) return null
    if (isSelected && React.isValidElement(option.inlineIcon)) {
      const el = option.inlineIcon as React.ReactElement<any>
      const originalClass = el.props?.className || ''
      const sanitizedClass = originalClass
        .replace(/\btext-primary\b/g, '')
        .replace(/\btext-[a-z0-9-]+(?:\/[0-9]+)?\b/g, '')
        .trim()
      return (
        <span
          className="inline-flex shrink-0 items-center justify-center text-[color:var(--color-primary-foreground)]"
          style={{ color: 'var(--color-primary-foreground)' }}
        >
          {React.cloneElement(el, {
            className: `${sanitizedClass} text-[color:var(--color-primary-foreground)] stroke-current`,
            style: { ...el.props?.style, color: 'var(--color-primary-foreground)', stroke: 'currentColor' }
          })}
        </span>
      )
    }
    return (
      <span className="inline-flex shrink-0 items-center justify-center">
        {option.inlineIcon}
      </span>
    )
  }

  return (
    <div
      onClick={() => !option.disabled && onClick()}
      className={`flex items-center rounded-md transition-colors ${sizeClasses} ${
        option.disabled
          ? 'cursor-not-allowed bg-[var(--color-muted)] text-[color:var(--color-muted-foreground)] opacity-60'
          : `cursor-pointer ${
              isSelected 
                ? 'bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)]' 
                : isActive 
                  ? 'bg-hover text-[color:var(--color-foreground)]' 
                  : 'text-[color:var(--color-foreground)] hover:bg-hover hover:text-[color:var(--color-foreground)]'
            }`
      }`}
    >
      {showAvatar && <SelectOptionAvatar option={option} size={size === 'lg' ? 36 : 30} isSelected={isSelected} />}
      {renderInlineIcon()}
      <div className="min-w-0 flex-1">
        <div className={`truncate ${isSelected ? 'font-semibold' : 'font-medium'}`}>{getSelectOptionLabel(option)}</div>
        {displaySubtitle && (
          <div className={`truncate text-xs ${isSelected ? 'text-[color:var(--color-primary-foreground)] opacity-80' : option.disabled ? 'text-[color:var(--color-muted-foreground)] opacity-70' : 'text-[color:var(--color-input-foreground)] opacity-70'}`}>
            {displaySubtitle}
          </div>
        )}
      </div>
      {isSelected && <Check size={16} className="ml-2 flex-shrink-0" />}
    </div>
  )
}

/**
 * Select -- pengganti terunifikasi DropdownSelect/ModalSelect/
 * RichModalSelect/WheelSelect (2026-07-28, request eksplisit "border, size,
 * radius harus seragam" + "Select ada banyak Mode: Dropdown, TypeSearch, Modal Select,
 * Multiple Select" + "mode pilih User, ada Icon/Avatar, Nama dan @username").
 *
 * DUA SUMBU independen (2026-07-28, "itu kan tipe list, bukan tipe bukaan"):
 * - `openMode`: 'dropdown' (panel muncul di bawah trigger) | 'modal' (Modal terpusat,
 *   cocok mobile/opsi banyak).
 * - Tipe render OPSI: otomatis "rich" (avatar+title+@username) begitu opsi punya
 *   `avatarUrl`/`icon`/`subtitle`, atau "simple" (teks polos) kalau tidak -- BUKAN prop
 *   terpisah, supaya satu set `options` yang sama bisa dipasang ke openMode manapun.
 * - `searchable`: tampilkan search box di dalam panel/modal (typeahead filter by `name`
 *   DAN `subtitle`). Menggantikan `searchMode='show'|'hide'|'auto'` yang lama -- boolean
 *   lebih predictable daripada heuristik "auto tampil kalau opsi >= 5".
 * - `multiple`: SELALU tampil sebagai chip di dalam trigger (pola sama TagInput/form.tsx)
 *   -- dropdown/modal TETAP terbuka setelah pilih satu opsi (beda dari single-select yang
 *   langsung tutup), supaya user bisa pilih beberapa berturut-turut.
 *
 * SEMUA mode berbagi SelectTrigger (field seragam) dan SelectOptionRow (baris opsi
 * seragam: idle/hover/selected identik) -- HANYA wadah (dropdown panel vs Modal) yang beda.
 */
export function Select({
  options = [],
  value,
  onChange,
  placeholder = 'Pilih...',
  searchPlaceholder = 'Cari...',
  className = '',
  openMode = 'dropdown',
  searchable = false,
  multiple = false,
  disabled = false,
  invalid = false,
  clearable = false,
  loading = false,
  size = 'default',
  radius = 'md',
  animation = 'default',
  menuMaxHeight = 'max-h-60',
  name,
  label,
  theme = 'auto',
  align = 'auto',
}: {
  options: SelectOption[]
  value?: string | number | (string | number)[]
  onChange: (val: any) => void
  placeholder?: string
  /** Placeholder search box, dulu hardcode "Cari...". */
  searchPlaceholder?: string
  className?: string
  openMode?: 'dropdown' | 'modal'
  searchable?: boolean
  multiple?: boolean
  /** Nonaktifkan seluruh field (mis. saat form submit/loading). */
  disabled?: boolean
  /** Border merah, pola sama `!border-[color:var(--color-danger)]` di Input biasa -- untuk validasi form. */
  invalid?: boolean
  /** Tombol X untuk reset ke kosong (mode single saja) tanpa perlu buka dropdown. */
  clearable?: boolean
  /** Spinner di dalam panel + trigger disabled -- untuk `options` yang di-fetch async. */
  loading?: boolean
  /** Ukuran baris dropdown dan tinggi trigger */
  size?: 'xs' | 'sm' | 'md' | 'default' | 'lg'
  /** Lengkung sudut komponen Select (trigger & menu). Default 'md' mengikuti preset Form & Theme Styler */
  radius?: DewebRadius
  /** Efek animasi saat dropdown muncul ('default' | 'slide' | 'fade' | 'zoom' | 'bounce' | 'none') */
  animation?: DropdownAnimationType
  /** Maksimal tinggi dropdown */
  menuMaxHeight?: string
  /** Hidden native <input> untuk native form submission (FormData/<form onSubmit>). */
  name?: string
  label?: React.ReactNode
  /** Tema tampilan Select: 'light' | 'dark' | 'auto' (default: 'auto', otomatis adaptasi dengan .deweb-dark-scope / .dark terdekat) */
  theme?: 'light' | 'dark' | 'auto'
  /** Penjajaran horizontal menu dropdown: 'left' | 'right' | 'auto' (default 'auto', rata kanan otomatis jika dekat tepi kanan layar) */
  align?: 'left' | 'right' | 'auto'
}) {
  const { labelPosition, labelWidth } = useFormContext()
  const [isOpen, setIsOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [activeIndex, setActiveIndex] = React.useState(0)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const isDisabled = disabled || loading

  const radiusMap: Record<DewebRadius, string> = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-[var(--ui-input-radius,var(--ui-radius-md,8px))]',
    lg: 'rounded-lg',
    full: 'rounded-full'
  }
  const radiusClass = radius ? (radiusMap[radius] || radiusMap.md) : radiusMap.md

  const [isDarkScope, setIsDarkScope] = React.useState(false)
  React.useLayoutEffect(() => {
    if (theme === 'dark') {
      setIsDarkScope(true)
      return
    }
    if (theme === 'light') {
      setIsDarkScope(false)
      return
    }
    if (containerRef.current) {
      const isDark =
        containerRef.current.closest('.deweb-dark-scope') !== null ||
        containerRef.current.closest('.dark') !== null ||
        (typeof document !== 'undefined' && (
          document.documentElement.classList.contains('deweb-dark-scope') ||
          document.documentElement.classList.contains('dark')
        ))
      setIsDarkScope(Boolean(isDark))
    }
  }, [isOpen, theme])

  const selectedValues: (string | number)[] = multiple ? (Array.isArray(value) ? value : []) : value !== undefined && value !== null ? [value as string | number] : []
  const selectedOptions = options.filter((o) => selectedValues.includes(o.value))
  const displayName = multiple ? (selectedOptions.length > 0 ? `${selectedOptions.length} dipilih` : '') : getSelectOptionLabel(selectedOptions[0])

  const filteredOptions = query === '' ? options : options.filter((o) => getSelectOptionLabel(o).toLowerCase().includes(query.toLowerCase()) || o.subtitle?.toLowerCase().includes(query.toLowerCase()))
  const selectableIndexes = filteredOptions.reduce<number[]>((acc, o, idx) => (o.disabled ? acc : [...acc, idx]), [])

  const menuRef = React.useRef<HTMLDivElement>(null)
  const [isUp, setIsUp] = React.useState(false)
  // Posisi menu dihitung manual (bukan CSS absolute biasa) karena menu di-render lewat
  // Portal ke document.body -- lihat catatan Portal di bawah kenapa ini perlu.
  const [menuPos, setMenuPos] = React.useState<{
    top: number
    bottomOffset: number
    left: number
    width: number
    spaceAbove: number
    spaceBelow: number
  } | null>(null)

  React.useEffect(() => {
    if (isOpen) {
      if (selectedValues.length > 0) {
        const firstSelectedVal = selectedValues[0]
        const idx = filteredOptions.findIndex(o => o.value === firstSelectedVal)
        if (idx !== -1) {
          setActiveIndex(idx)
          setTimeout(() => {
            document.getElementById(`deweb-select-opt-${firstSelectedVal}`)?.scrollIntoView({ block: 'nearest' })
          }, 10)
          return
        }
      }
      setActiveIndex(selectableIndexes[0] ?? 0)
    }
  }, [isOpen])

  React.useLayoutEffect(() => {
    if (!isOpen || !containerRef.current) {
      if (!isOpen) setIsUp(false)
      return
    }
    function reposition() {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      // Estimasikan tinggi menu jika menuRef belum ter-mount di DOM pada render pertama
      const estimatedHeight = Math.min((filteredOptions.length || 1) * 36 + (searchable ? 48 : 16), 260)
      const menuHeight = menuRef.current?.offsetHeight || estimatedHeight

      const spaceBelow = window.innerHeight - rect.bottom
      const spaceAbove = rect.top
      // Flip ke atas jika ruang di bawah tidak cukup DAN ruang di atas lebih besar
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
    // Scroll bisa terjadi di ancestor manapun (MainContent, Card, dst) BUKAN cuma
    // window -- capture:true supaya event scroll dari ancestor manapun ke-tangkap.
    window.addEventListener('scroll', reposition, true)
    window.addEventListener('resize', reposition)
    return () => {
      window.removeEventListener('scroll', reposition, true)
      window.removeEventListener('resize', reposition)
    }
  }, [isOpen, filteredOptions.length, searchable])

  // Pengukuran presisi setelah elemen menu ter-mount di DOM
  React.useLayoutEffect(() => {
    if (!isOpen || !containerRef.current || !menuRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const actualHeight = menuRef.current.offsetHeight
    const actualWidth = menuRef.current.offsetWidth
    const spaceBelow = window.innerHeight - rect.bottom
    const spaceAbove = rect.top
    const shouldFlipUp = spaceBelow < actualHeight + 12 && spaceAbove > spaceBelow
    if (shouldFlipUp !== isUp) {
      setIsUp(shouldFlipUp)
    }

    if (align === 'right') {
      const targetLeft = Math.max(12, rect.right - actualWidth)
      menuRef.current.style.left = `${targetLeft}px`
    } else if (align === 'left') {
      menuRef.current.style.left = `${Math.max(12, rect.left)}px`
    } else {
      // Default: Rata kiri dengan trigger Select
      // Namun jika melebar dan menembus batas kanan layar, beralih menjadi Rata Kanan (sisi kanan sejajar lurus dengan sisi kanan trigger)
      const fitsOnRight = rect.left + actualWidth <= window.innerWidth - 12
      if (fitsOnRight) {
        menuRef.current.style.left = `${rect.left}px`
      } else {
        const targetLeft = Math.max(12, rect.right - actualWidth)
        menuRef.current.style.left = `${targetLeft}px`
      }
    }
  }, [isOpen, menuPos, isUp, align])

  React.useEffect(() => {
    if (openMode !== 'dropdown' || !isOpen) return
    function handleClick(e: MouseEvent) {
      const target = e.target as Node
      // Menu di-render via Portal ke document.body (BUKAN descendant containerRef lagi
      // -- lihat catatan Portal di render bawah), jadi klik di dalam menu juga harus
      // dianggap "di dalam", bukan cuma containerRef. Tanpa cek menuRef, SETIAP klik
      // opsi dropdown ke-anggap outside-click dan nutup dropdown SEBELUM onClick opsi
      // sempat jalan -- bug nyata dilaporkan 2026-08-06, "onChange tidak berubah value,
      // berdampak ke SEMUA selection dropdown" (regresi dari fix portal-render).
      if (containerRef.current?.contains(target)) return
      if (menuRef.current?.contains(target)) return
      setIsOpen(false)
      setQuery('')
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [isOpen, openMode])

  function openPanel() {
    if (isDisabled) return
    setActiveIndex(0)
    setIsOpen(true)
  }

  function handleSelect(option: SelectOption) {
    if (option.disabled) return
    if (multiple) {
      const next = selectedValues.includes(option.value) ? selectedValues.filter((v) => v !== option.value) : [...selectedValues, option.value]
      onChange(next)
      return
    }
    onChange(option.value)
    setIsOpen(false)
    setQuery('')
  }

  function isSelected(option: SelectOption) {
    return selectedValues.includes(option.value)
  }

  function handleTriggerKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (searchable) return 
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!isOpen) return openPanel()
      const next = selectableIndexes.find((i) => i > activeIndex) ?? selectableIndexes[0]
      if (next !== undefined) setActiveIndex(next)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const prev = [...selectableIndexes].reverse().find((i) => i < activeIndex) ?? selectableIndexes[selectableIndexes.length - 1]
      if (prev !== undefined) setActiveIndex(prev)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (isOpen && filteredOptions[activeIndex]) handleSelect(filteredOptions[activeIndex])
    } else if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = selectableIndexes.find((i) => i > activeIndex) ?? selectableIndexes[0]
      if (next !== undefined) {
        setActiveIndex(next)
        document.getElementById(`deweb-select-opt-${filteredOptions[next]?.value}`)?.scrollIntoView({ block: 'nearest' })
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const prev = [...selectableIndexes].reverse().find((i) => i < activeIndex) ?? selectableIndexes[selectableIndexes.length - 1]
      if (prev !== undefined) {
        setActiveIndex(prev)
        document.getElementById(`deweb-select-opt-${filteredOptions[prev]?.value}`)?.scrollIntoView({ block: 'nearest' })
      }
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (isOpen && filteredOptions[activeIndex]) handleSelect(filteredOptions[activeIndex])
    } else if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  const triggerContent = multiple ? (
    <div
      role="button"
      tabIndex={isDisabled ? -1 : 0}
      onClick={openPanel}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          openPanel()
        }
      }}
      className={`flex min-h-[36px] w-full flex-wrap items-center gap-1.5 ${radiusClass} [border-width:var(--ui-border-width,1px)] border-solid px-2 py-1.5 pr-8 text-[13px] transition-all duration-200 focus:border-[color:var(--color-primary)] focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] ${
        isDisabled ? 'cursor-not-allowed [border-color:var(--ui-border-input,color-mix(in_srgb,var(--color-foreground)_20%,transparent))] bg-[var(--color-secondary)] opacity-50' : invalid ? 'cursor-pointer border-[color:var(--color-danger)] bg-[var(--color-input)]' : isOpen ? 'cursor-pointer border-[color:var(--color-primary)] ring-[length:var(--ui-focus-ring-width,3px)] ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] bg-[var(--color-input)]' : 'cursor-pointer [border-color:var(--ui-border-input,color-mix(in_srgb,var(--color-foreground)_20%,transparent))] bg-[var(--color-input)] focus-within:border-[color:var(--color-primary)] focus-within:ring-[length:var(--ui-focus-ring-width,3px)] focus-within:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))]'
      }`}
    >
      {selectedOptions.length === 0 && <span className="px-1 text-[color:var(--color-input-foreground)] opacity-70">{placeholder}</span>}
      {selectedOptions.map((opt) => (
        <span key={opt.value} className="flex items-center gap-1 rounded-md bg-[var(--color-secondary)] py-0.5 pl-2 pr-1 text-[13px] text-[color:var(--color-secondary-foreground)]">
          {opt.name}
          <button
            type="button"
            disabled={isDisabled}
            onClick={(e) => {
              e.stopPropagation()
              handleSelect(opt)
            }}
            className="flex h-[18px] w-[18px] flex-none items-center justify-center rounded text-[color:var(--color-input-foreground)] opacity-70 hover:bg-[var(--color-input)] hover:text-[color:var(--color-input-foreground)] focus:outline-none disabled:cursor-not-allowed"
          >
            <span className="sr-only">Hapus {opt.name}</span>
            <X size={11} />
          </button>
        </span>
      ))}
      <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--color-input-foreground)] opacity-70">
        {loading ? <Loader2 size={16} className="animate-spin" /> : <ChevronDown size={18} />}
      </div>
    </div>
  ) : (
    <SelectTrigger
      displayName={displayName}
      selectedOption={selectedOptions[0]}
      placeholder={placeholder}
      isOpen={isOpen}
      disabled={isDisabled}
      invalid={invalid}
      size={size}
      radiusClass={radiusClass}
      onClick={() => (isOpen ? setIsOpen(false) : openPanel())}
      onKeyDown={handleTriggerKeyDown}
      onClear={clearable ? () => onChange(undefined) : undefined}
    />
  )

  // untuk `options` kosong dari awal -- pesan salah, itu untuk hasil SEARCH kosong,
  // bukan data yang belum ter-load/kosong dari API).
  const optionsList = loading ? (
    <div className="flex items-center justify-center gap-2 px-3 py-8 text-sm text-[color:var(--color-input-foreground)] opacity-70">
      <Loader2 size={16} className="animate-spin" />
      Memuat opsi...
    </div>
  ) : options.length === 0 ? (
    <div className="px-3 py-8 text-center text-sm text-[color:var(--color-input-foreground)] opacity-70">Belum ada opsi.</div>
  ) : filteredOptions.length > 0 ? (
    filteredOptions.map((opt, idx) => (
      <div key={opt.value} id={`deweb-select-opt-${opt.value}`}>
        <SelectOptionRow option={opt} isSelected={isSelected(opt)} isActive={idx === activeIndex} size={size} onClick={() => handleSelect(opt)} />
      </div>
    ))
  ) : (
    <div className="px-3 py-8 text-center text-sm text-[color:var(--color-input-foreground)] opacity-70">Tidak ditemukan.</div>
  )

  const searchBox = searchable && (
    <div className="mb-1.5 px-1 pt-1">
      <Input
        autoFocus
        icon="search"
        type="text"
        placeholder={searchPlaceholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleSearchKeyDown}
        className="w-full"
      />
    </div>
  )

  // Hidden native input -- 2026-07-28, gap "native form integration". Value multiple
  // di-join koma (pola umum untuk hidden field representasi array di FormData biasa).
  const hiddenInput = name && (
    <input type="hidden" name={name} value={multiple ? selectedValues.join(',') : (value !== undefined && value !== null ? String(value) : '')} />
  )

  if (openMode === 'modal') {
    return (
      <div className={`relative ${multiple ? '' : className}`}>
        {hiddenInput}
        {multiple ? <div className={className}>{triggerContent}</div> : triggerContent}
        <Modal isOpen={isOpen && !isDisabled} onClose={() => setIsOpen(false)} maxWidth="sm" title={placeholder}>
          <div className="flex flex-col gap-1">
            {searchBox}
            <div className={`hide-scrollbar flex ${menuMaxHeight} flex-col gap-0.5 overflow-y-auto px-1 pb-1`}>{optionsList}</div>
          </div>
        </Modal>
      </div>
    )
  }

  // Menu di-render lewat createPortal ke document.body (BUKAN absolute biasa di dalam
  // containerRef) -- kalau tetap absolute, ancestor manapun yang overflow-hidden/
  // overflow-y-auto (Card, MainContent, Modal, dst) akan MEMOTONG dropdown yang
  // harusnya muncul di luar batas ancestor itu (bug nyata dilaporkan 2026-08-06,
  // dropdown Select di dalam Tabs > CardContent > MainContent kepotong karena
  // MainContent overflow-y-auto). position:fixed + posisi dihitung manual dari
  const maxAvailableHeight = menuPos
    ? (isUp
        ? Math.min(280, Math.max(menuPos.spaceAbove - 16, 80))
        : Math.min(280, Math.max(menuPos.spaceBelow - 16, 80)))
    : 260

  const menu = isOpen && !isDisabled && menuPos && (
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        left: menuPos.left,
        minWidth: menuPos.width,
        width: 'max-content',
        maxWidth: `min(90vw, max(${menuPos.width}px, 480px))`,
        maxHeight: maxAvailableHeight,
        boxShadow: isUp
          ? 'var(--ui-shadow-up-lg, 0 -10px 15px -3px rgba(0, 0, 0, 0.1), 0 -4px 6px -4px rgba(0, 0, 0, 0.05))'
          : 'var(--ui-shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.05))',
        ...(isUp
          ? { bottom: menuPos.bottomOffset, marginBottom: 'var(--ui-dropdown-offset, 6px)' }
          : { top: menuPos.top, marginTop: 'var(--ui-dropdown-offset, 6px)' })
      }}
      className={cn(
        `z-[120] flex flex-col overflow-hidden ${radiusClass} border border-[color:var(--color-border-field-normal)] bg-[var(--color-card)] text-[color:var(--color-foreground)]`,
        isDarkScope ? "deweb-dark-scope-portal" : "",
        getDropdownAnimationClass(animation, isUp)
      )}
    >
      {searchBox}
      <div className="flex flex-1 min-h-0 flex-col gap-1 overflow-y-auto p-1">{optionsList}</div>
    </div>
  )

  const selectContent = (
    <div ref={containerRef} className={cn("relative", isDarkScope ? "deweb-dark-scope" : "", className)}>
      {hiddenInput}
      {triggerContent}
      {menu && createPortal(menu, document.body)}
    </div>
  )

  if (label) {
    if (labelPosition === 'left') {
      return (
        <div className="flex items-start gap-4">
          <div style={{ width: labelWidth }} className="shrink-0 mt-2">
            <Label className="text-[13px] font-medium text-[color:var(--color-foreground)]">{label}</Label>
          </div>
          <div className="flex-1 min-w-0">
            {selectContent}
          </div>
        </div>
      )
    } else {
      return (
        <div className="flex flex-col gap-1.5">
          <Label className="text-[13px] font-medium text-[color:var(--color-foreground)]">{label}</Label>
          {selectContent}
        </div>
      )
    }
  }

  return selectContent
}

/** Alias -- beberapa consumer (deweb-portal-admin) sudah lama pakai nama "SelectInput"
 * sebelum komponen ini resmi dinamai `Select` di kit. Dipertahankan supaya import lama
 * tidak perlu diubah satu-satu -- SATU-SATUNYA sumber implementasi tetap `Select` di atas.
 * Ditemukan hilang & ditambahkan kembali 2026-08-16 (import error "does not provide an
 * export named 'SelectInput'"). */
export const SelectInput = Select
export type SelectInputOption = SelectOption

export interface SelectPillProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg'
  radius?: DewebRadius
  variant?: 'solid' | 'soft' | 'outline' | 'ghost'
  borderless?: boolean
  count?: number | string
  icon?: React.ReactNode
}

export const SelectPill = React.forwardRef<HTMLButtonElement, SelectPillProps>(
  ({ children, selected = false, disabled = false, className = "", size = 'md', radius = 'full', variant = 'soft', borderless = false, count, icon, onClick, ...props }, ref) => {
    const { ripples, onRippleClick } = useRipple()

    // Styling size pill (diselaraskan dengan standar Button dan Input UI Kit):
    // xs: h-[24px], px-2.5, text-[11.5px]
    // sm: h-[30px], px-3, text-[12px]
    // md: h-[36px], px-3.5, text-[13px]
    // lg: h-[42px], px-4, text-[14px]
    const sizeClasses = {
      xs: 'h-[24px] px-2.5 text-[11.5px]',
      sm: 'h-[30px] px-3 text-[12px]',
      md: 'h-[36px] px-3.5 text-[13px]',
      lg: 'h-[42px] px-4 text-[14px]'
    }

    const radiusMap: Record<string, string> = {
      none: 'rounded-none',
      sm: 'rounded-sm',
      md: 'rounded-md',
      lg: 'rounded-lg',
      full: 'rounded-full'
    }
    const radiusClass = radius ? (radiusMap[radius] || 'rounded-full') : 'rounded-full'

    const isGhost = variant === 'ghost' || borderless

    let selectedClass = ''
    if (variant === 'soft') {
      selectedClass = isGhost
        ? "bg-[var(--color-primary-dimmy)] text-[color:var(--color-primary-text)] hover:opacity-90"
        : "border-[color:var(--color-primary)] bg-[var(--color-primary-dimmy)] text-[color:var(--color-primary-text)] hover:opacity-90"
    } else {
      selectedClass = isGhost
        ? "bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)] shadow-2xs hover:opacity-90"
        : "border-[color:var(--color-primary)] bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)] shadow-2xs hover:opacity-90"
    }

    const unselectedClass = isGhost
      ? "bg-transparent hover:bg-hover text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-foreground)]"
      : "border-[color:var(--color-border)] bg-[var(--color-background)] hover:border-[color:var(--color-border-hover)] hover:bg-hover text-[color:var(--color-foreground)]"

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onRippleClick(e)
      if (onClick) {
        onClick(e)
      }
    }

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        onClick={handleClick}
        className={cn(
          "relative overflow-hidden inline-flex items-center justify-center font-medium transition-all duration-200 select-none whitespace-nowrap shrink-0",
          !isGhost && "border",
          radiusClass,
          "focus:outline-none focus:border-[color:var(--color-primary)] focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))]",
          sizeClasses[size],
          disabled 
            ? "cursor-not-allowed border-[color:var(--color-border)] bg-[var(--color-secondary)] text-[color:var(--color-secondary-foreground)] opacity-50 relative overflow-hidden" 
            : selected
              ? selectedClass
              : unselectedClass,
          className
        )}
        {...props}
      >
        <RippleEffect ripples={ripples} />
        <span
          className="relative z-10 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          {icon && <span className="inline-flex shrink-0 items-center">{icon}</span>}
          {children}
          {count !== undefined && (
            <span
              className={cn(
                "ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none tracking-tight",
                selected
                  ? variant === 'soft'
                    ? "bg-primary/15 text-primary"
                    : "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {count}
            </span>
          )}
        </span>
        {disabled && (
          <svg className="absolute inset-0 h-full w-full opacity-60 text-current" preserveAspectRatio="none" viewBox="0 0 100 100">
            <line x1="0" y1="100" x2="100" y2="0" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        )}
      </button>
    )
  }
)
SelectPill.displayName = "SelectPill"

export interface PillListProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  scrollable?: boolean
  arrows?: boolean
  className?: string
  listClassName?: string
}

export const PillList = React.forwardRef<HTMLDivElement, PillListProps>(
  ({ children, scrollable = true, arrows = true, className = "", listClassName = "", ...props }, ref) => {
    const internalRef = React.useRef<HTMLDivElement>(null)
    const listRef = (ref as React.RefObject<HTMLDivElement>) || internalRef
    const [overflowState, setOverflowState] = React.useState({ showLeft: false, showRight: false })
    const [isDragging, setIsDragging] = React.useState(false)
    const dragState = React.useRef({ startX: 0, scrollLeft: 0, isDown: false, hasMoved: false })

    const checkOverflow = React.useCallback(() => {
      const el = listRef.current
      if (!el || !scrollable) return
      const hasOverflow = el.scrollWidth > el.clientWidth + 1
      if (!hasOverflow) {
        setOverflowState({ showLeft: false, showRight: false })
        return
      }
      const atStart = el.scrollLeft <= 1
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
      setOverflowState({ showLeft: !atStart, showRight: !atEnd })
    }, [listRef, scrollable])

    React.useEffect(() => {
      if (!scrollable) return
      const el = listRef.current
      if (!el) return
      checkOverflow()
      el.addEventListener('scroll', checkOverflow, { passive: true })
      const ro = new ResizeObserver(checkOverflow)
      ro.observe(el)
      return () => {
        el.removeEventListener('scroll', checkOverflow)
        ro.disconnect()
      }
    }, [listRef, scrollable, checkOverflow, children])

    const scroll = (direction: 'left' | 'right') => {
      const el = listRef.current
      if (!el) return
      const distance = el.clientWidth * 0.75
      el.scrollBy({ left: direction === 'left' ? -distance : distance, behavior: 'smooth' })
    }

    const onMouseDown = (e: React.MouseEvent) => {
      if (!scrollable) return
      const el = listRef.current
      if (!el) return
      dragState.current = {
        startX: e.pageX,
        scrollLeft: el.scrollLeft,
        isDown: true,
        hasMoved: false
      }
    }

    React.useEffect(() => {
      if (!scrollable) return
      const onMouseMove = (e: MouseEvent) => {
        if (!dragState.current.isDown) return
        const el = listRef.current
        if (!el) return
        const walk = e.pageX - dragState.current.startX
        if (Math.abs(walk) > 4) {
          dragState.current.hasMoved = true
          setIsDragging(true)
        }
        el.scrollLeft = dragState.current.scrollLeft - walk
      }

      const onMouseUp = () => {
        if (dragState.current.isDown) {
          dragState.current.isDown = false
          setTimeout(() => setIsDragging(false), 50)
        }
      }

      window.addEventListener('mousemove', onMouseMove)
      window.addEventListener('mouseup', onMouseUp)
      return () => {
        window.removeEventListener('mousemove', onMouseMove)
        window.removeEventListener('mouseup', onMouseUp)
      }
    }, [listRef, scrollable])

    const onClickCapture = (e: React.MouseEvent) => {
      if (dragState.current.hasMoved) {
        e.stopPropagation()
        e.preventDefault()
      }
    }

    return (
      <div className={cn("relative overflow-hidden group/pill-list", className)} {...props}>
        {arrows && overflowState.showLeft && (
          <div className="absolute left-0 top-0 bottom-0 z-20 flex items-center pr-4 pl-0 bg-gradient-to-r from-[var(--color-surface,var(--color-background))] via-[var(--color-surface,var(--color-background))]/90 to-transparent pointer-events-none">
            <ButtonIcon
              type="button"
              variant="ghost"
              size="xs"
              icon="chevronLeft"
              iconSize={14}
              onClick={() => scroll('left')}
              aria-label="Scroll pill ke kiri"
              className="pointer-events-auto !h-6 !w-6 rounded-md hover:bg-hover text-[color:var(--color-foreground)]"
            />
          </div>
        )}

        {arrows && overflowState.showRight && (
          <div className="absolute right-0 top-0 bottom-0 z-20 flex items-center pl-4 pr-0 bg-gradient-to-l from-[var(--color-surface,var(--color-background))] via-[var(--color-surface,var(--color-background))]/90 to-transparent pointer-events-none">
            <ButtonIcon
              type="button"
              variant="ghost"
              size="xs"
              icon="chevronRight"
              iconSize={14}
              onClick={() => scroll('right')}
              aria-label="Scroll pill ke kanan"
              className="pointer-events-auto !h-6 !w-6 rounded-md hover:bg-hover text-[color:var(--color-foreground)]"
            />
          </div>
        )}

        <div
          ref={listRef}
          onMouseDown={onMouseDown}
          onClickCapture={onClickCapture}
          className={cn(
            "flex items-center gap-1.5 hide-scrollbar py-1.5 px-0.5",
            scrollable ? "overflow-x-auto" : "flex-wrap",
            isDragging ? "cursor-grabbing select-none scroll-auto" : (scrollable ? "cursor-grab scroll-smooth" : ""),
            listClassName
          )}
        >
          {children}
        </div>
      </div>
    )
  }
)
PillList.displayName = "PillList"
export const SelectPillList = PillList

export type SelectColorState = 'idle' | 'hover' | 'active' | 'focused' | 'disabled'

export interface SelectColorProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  colorHex: string
  selected?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg'
  animatedRing?: boolean
  imageUrl?: string
  radius?: DewebRadius
  tooltip?: React.ReactNode
  /** State override visual untuk dokumentasi / showcase galeri state */
  state?: SelectColorState
}

export const SelectColor = React.forwardRef<HTMLButtonElement, SelectColorProps>(
  ({ 
    colorHex, 
    selected = false, 
    disabled = false, 
    className = "", 
    size = 'md', 
    animatedRing = false, 
    imageUrl, 
    radius, 
    tooltip, 
    title, 
    onClick, 
    state,
    ...props 
  }, ref) => {
    // Sizing luar (ring/button outer)
    const outerSizeClasses = {
      xs: 'w-5 h-5',
      sm: 'w-6 h-6',
      md: 'w-8 h-8',
      lg: 'w-10 h-10'
    }
    
    // Border widths for the outer ring (1px tipis seragam)
    const ringBorderClasses = {
      xs: 'border',
      sm: 'border',
      md: 'border',
      lg: 'border'
    }
    
    // Sizing dalam (color box)
    const innerSizeClasses = {
      xs: 'w-3.5 h-3.5',
      sm: 'w-[18px] h-[18px]',
      md: 'w-6 h-6',
      lg: 'w-[30px] h-[30px]'
    }

    const radiusMap: Record<string, string> = {
      none: 'rounded-none',
      sm: 'rounded-sm',
      md: 'rounded-md',
      lg: 'rounded-lg',
      full: 'rounded-full'
    }
    const radiusClass = radius ? (radiusMap[radius] || 'rounded-md') : 'rounded-md'
    const innerRadiusClass = radius ? (radiusMap[radius] || 'rounded-sm') : 'rounded-sm'

    // Aturan State Interaksi Standar Deweb UI Kit (Seragam dengan Input):
    // 1. Idle (Default): border netral tipis, tanpa outline ring
    // 2. Hover: border kontras (hover:border-[color:var(--color-border-hover)])
    // 3. Active (Selected): border primary, TANPA outline ring saat idle
    // 4. Focused: border primary + outline ring-[3px] menempel flush (tanpa gap/offset 1px, persis Input)
    // 5. Disabled: opacity-40, garis diagonal
    const forcedStateClasses: Record<SelectColorState, string> = {
      idle: "border-[color:var(--color-border)] bg-[var(--color-background)]",
      hover: "border-[color:var(--color-border-hover)] bg-[var(--color-background)]",
      active: "border-[color:var(--color-primary)] bg-[var(--color-background)] shadow-2xs",
      focused: "border-[color:var(--color-primary)] ring-[length:var(--ui-focus-ring-width,3px)] ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] bg-[var(--color-background)] shadow-2xs",
      disabled: "opacity-40 cursor-not-allowed border-[color:var(--color-border)] bg-[var(--color-background)] pointer-events-none"
    }

    const isEffectivelyDisabled = disabled || state === 'disabled'

    const stateClasses = state
      ? forcedStateClasses[state]
      : isEffectivelyDisabled
      ? "opacity-40 cursor-not-allowed border-[color:var(--color-border)] bg-[var(--color-background)] pointer-events-none"
      : selected
      ? cn(
          "border-[color:var(--color-primary)] bg-[var(--color-background)] shadow-2xs hover:opacity-90",
          "focus:outline-none focus:border-[color:var(--color-primary)] focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))]",
          animatedRing && "animate-pulse"
        )
      : cn(
          "border-[color:var(--color-border)] bg-[var(--color-background)]",
          "hover:border-[color:var(--color-border-hover)]",
          "focus:outline-none focus:border-[color:var(--color-primary)] focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))]"
        )

    const tooltipContent = tooltip || title

    const buttonEl = (
      <button
        ref={ref}
        type="button"
        disabled={isEffectivelyDisabled}
        onClick={onClick}
        className={cn(
          "relative flex items-center justify-center transition-all duration-150 ease-out select-none shrink-0",
          radiusClass,
          outerSizeClasses[size],
          ringBorderClasses[size],
          stateClasses,
          className
        )}
        {...props}
      >
        {/* Inner Color Box */}
        <span 
          className={cn(
            "relative flex items-center justify-center overflow-hidden transition-all duration-150 border border-black/10 dark:border-white/15",
            innerRadiusClass,
            innerSizeClasses[size]
          )}
          style={{
            backgroundColor: imageUrl ? 'transparent' : colorHex,
            backgroundImage: imageUrl ? `url(${imageUrl})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          {isEffectivelyDisabled && (
            <svg 
              className="absolute inset-0 h-full w-full pointer-events-none text-foreground/50 opacity-70" 
              viewBox="0 0 24 24" 
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <line x1="3" y1="21" x2="21" y2="3" />
            </svg>
          )}
        </span>
      </button>
    )

    if (tooltipContent) {
      return (
        <PortalTooltip content={tooltipContent} side="top">
          {disabled ? (
            <span className="inline-flex cursor-not-allowed">
              {buttonEl}
            </span>
          ) : (
            buttonEl
          )}
        </PortalTooltip>
      )
    }

    return buttonEl
  }
)
SelectColor.displayName = "SelectColor"

