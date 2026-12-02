// @ts-nocheck
import * as React from 'react'
import { cn } from '../../lib/utils'
import { Icon } from '../../lib/icon/engine'
import { SelectPill, SelectPillList } from './form-advanced'
import { Input } from './input'

export interface FilterBarTab {
  key: string
  label: string
  count?: number | string
  icon?: string
  disabled?: boolean
}

export interface FilterBarSearchConfig {
  value?: string
  defaultValue?: string
  placeholder?: string
  onChange?: (value: string) => void
  onSearch?: (value: string) => void
  onClear?: () => void
  className?: string
  borderless?: boolean
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'full'
}

export interface FilterBarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Daftar tab/pills filter di sebelah kiri */
  tabs?: FilterBarTab[]
  /** Key dari tab yang sedang aktif */
  activeTab?: string
  /** Callback saat tab dipilih */
  onTabChange?: (key: string) => void
  /** Konfigurasi search input di sebelah kanan (atau boolean true untuk default search) */
  search?: FilterBarSearchConfig | boolean
  /** Konten kustom tambahan di sisi kiri */
  leftContent?: React.ReactNode
  /** Konten aksi di sisi kanan (seperti tombol sortir, toggle grid/list, refresh) */
  actions?: React.ReactNode
  /** Varian visual tampilan: 'default' | 'card' | 'subtle' | 'transparent' */
  variant?: 'default' | 'card' | 'subtle' | 'transparent'
  /** Varian pill tab aktif: 'solid' (modern tegas, default) | 'soft' | 'outline' */
  pillVariant?: 'solid' | 'soft' | 'outline'
  /** Ukuran elemen di dalam FilterBar */
  size?: 'sm' | 'md'
  /** Radius sudut (default mengikuti Card: 'lg') */
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'full'
  /** Hilangkan border pada SelectPill (default: true) */
  pillBorderless?: boolean
  /** Hilangkan border pada Search bar (default: false untuk tampilan modern tegas) */
  searchBorderless?: boolean
  /** Radius sudut khusus Search bar (default: mewarisi radius FilterBar atau 'lg') */
  searchRadius?: 'none' | 'sm' | 'md' | 'lg' | 'full'
  /** Children jika ingin melakukan komposisi bebas di dalam bar */
  children?: React.ReactNode
}

export function FilterBar({
  tabs = [],
  activeTab,
  onTabChange,
  search,
  leftContent,
  actions,
  variant = 'default',
  pillVariant = 'solid',
  size = 'md',
  radius,
  pillBorderless = true,
  searchBorderless = false,
  searchRadius,
  className = '',
  children,
  ...props
}: FilterBarProps) {
  // Extract search config
  const searchConfig: FilterBarSearchConfig | null = React.useMemo(() => {
    if (!search) return null
    if (typeof search === 'boolean') {
      return { placeholder: 'Cari...' }
    }
    return search
  }, [search])

  const [internalSearch, setInternalSearch] = React.useState(
    searchConfig?.value ?? searchConfig?.defaultValue ?? ''
  )

  React.useEffect(() => {
    if (searchConfig?.value !== undefined) {
      setInternalSearch(searchConfig.value)
    }
  }, [searchConfig?.value])

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setInternalSearch(val)
    searchConfig?.onChange?.(val)
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      searchConfig?.onSearch?.(internalSearch)
    }
  }

  const handleClearSearch = () => {
    setInternalSearch('')
    searchConfig?.onChange?.('')
    searchConfig?.onClear?.()
  }

  const radiusMap: Record<string, string> = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    full: 'rounded-full',
  }
  const customRadiusClass = radius ? radiusMap[radius] : ''

  // Variant wrapper styles (modern, bersih, berbasis semantic design tokens)
  const variantStyles = {
    default: 'bg-[var(--color-muted)]/35 border border-[var(--color-border)] rounded-lg',
    card: 'bg-[var(--color-card)] border border-[var(--color-border)] shadow-sm rounded-lg',
    subtle: 'bg-[var(--color-muted)]/15 border border-[var(--color-border)]/50 rounded-lg',
    transparent: 'bg-transparent border-b border-[var(--color-border)]/60 rounded-none px-0',
  }

  const sizeStyles = {
    sm: {
      bar: 'p-2 gap-2.5',
    },
    md: {
      bar: 'p-3 gap-3',
    },
  }[size]

  return (
    <div
      className={cn(
        'flex flex-col md:flex-row md:items-center justify-between min-w-0 transition-colors',
        variantStyles[variant],
        customRadiusClass,
        sizeStyles.bar,
        className
      )}
      {...props}
    >
      {/* 1. SISI KIRI: Filter Pills / Tabs / Custom Left Content */}
      <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
        {leftContent}

        {tabs.length > 0 && (
          <SelectPillList arrows={false} className="w-full" listClassName="py-0.5 px-0.5 gap-1.5">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key
              return (
                <SelectPill
                  key={tab.key}
                  disabled={tab.disabled}
                  selected={isActive}
                  variant={pillVariant}
                  borderless={pillBorderless}
                  radius={radius}
                  size={size === 'sm' ? 'sm' : 'md'}
                  count={tab.count}
                  icon={tab.icon ? <Icon name={tab.icon as any} size={13} /> : undefined}
                  onClick={() => onTabChange?.(tab.key)}
                >
                  {tab.label}
                </SelectPill>
              )
            })}
          </SelectPillList>
        )}

        {/* Children slot jika digunakan bebas */}
        {children}
      </div>

      {/* 2. SISI KANAN: Search Box & Actions */}
      {(searchConfig || actions) && (
        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
          {searchConfig && (
            <div className={cn('w-full sm:w-64 shrink-0', searchConfig.className)}>
              <Input
                size={size === 'sm' ? 'sm' : 'md'}
                radius={searchConfig.radius ?? searchRadius ?? radius}
                borderless={searchConfig.borderless ?? searchBorderless}
                icon="search"
                clearable
                placeholder={searchConfig.placeholder || 'Cari...'}
                value={internalSearch}
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyDown}
                onClear={handleClearSearch}
              />
            </div>
          )}

          {actions && <div className="flex items-center gap-1.5">{actions}</div>}
        </div>
      )}
    </div>
  )
}
