// @ts-nocheck
import * as React from 'react'
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem, getDynamicDropdownOffset } from '../ui/dropdown'
import { Icon } from '../../lib/icon/engine'
import { cn } from '../../lib/utils'

import { LANGUAGES, CURRENCIES, type LocalizeItem } from '../../lib/localize/data'

export interface LocalizeOption extends Omit<Partial<LocalizeItem>, 'label' | 'flag'> {
  label: string | React.ReactNode
  value: string
  flag?: React.ReactNode
}

export interface LocalizeProps {
  /** Nilai bahasa yang sedang aktif */
  languageValue?: string
  /** Callback saat bahasa berubah */
  onLanguageChange?: (value: string) => void
  /** Opsi custom bahasa */
  languageOptions?: LocalizeOption[]

  /** Nilai mata uang yang sedang aktif */
  currencyValue?: string
  /** Callback saat mata uang berubah */
  onCurrencyChange?: (value: string) => void
  /** Opsi custom mata uang */
  currencyOptions?: LocalizeOption[]

  /** Tampilkan ikon bendera/simbol jika ada */
  showFlag?: boolean

  /** Ukuran segmented control */
  size?: 'sm' | 'normal' | 'lg'
  className?: string
}

const DEFAULT_LANGUAGES: LocalizeOption[] = LANGUAGES
const DEFAULT_CURRENCIES: LocalizeOption[] = CURRENCIES

function renderOptionLabel(opt: LocalizeOption, showFlag: boolean) {
  const hasFlagIcon = opt.countryCode || opt.flag
  return (
    <div className="flex items-center gap-2 flex-1 w-full overflow-hidden">
      {showFlag && hasFlagIcon && (
        opt.countryCode ? (
          <img
            src={`https://flagcdn.com/w20/${opt.countryCode.toLowerCase()}.png`}
            srcSet={`https://flagcdn.com/w40/${opt.countryCode.toLowerCase()}.png 2x`}
            alt={opt.countryCode}
            className="w-4 h-auto object-contain rounded-[1px] border border-[color:var(--color-border)] shadow-sm bg-white shrink-0"
          />
        ) : (
          <span className="flex items-center justify-center w-4 shrink-0 text-[13px]">{opt.flag}</span>
        )
      )}
      <span className="font-medium">{opt.label}</span>
      {opt.name && (
        <span className="text-[11px] opacity-70 ml-auto truncate pl-2">
          {opt.name}
        </span>
      )}
    </div>
  )
}

export function LocalizeDropdown({
  value,
  onChange,
  options,
  showFlag,
  size,
  align = 'start',
  alignOffset = 0
}: {
  value: string,
  onChange: (val: string) => void,
  options: LocalizeOption[],
  showFlag: boolean,
  size: 'sm' | 'normal' | 'lg',
  align?: 'start' | 'end',
  alignOffset?: number
}) {
  const [search, setSearch] = React.useState('')
  const selectedOption = options.find(o => o.value === value) || options[0]

  const triggerClasses = size === 'sm'
    ? 'px-2 text-[12px] h-[24px]'
    : 'px-3 text-[13px] h-[30px]'

  const filteredOptions = options.filter(o => {
    const term = search.toLowerCase()
    const matchLabel = typeof o.label === 'string' && o.label.toLowerCase().includes(term)
    const matchValue = o.value.toLowerCase().includes(term)
    const matchName = o.name?.toLowerCase().includes(term)
    return matchLabel || matchValue || matchName
  })

  const effectiveSideOffset = getDynamicDropdownOffset() + (size === 'sm' ? 3 : 4)

  return (
    <Dropdown align={align} alignOffset={alignOffset} sideOffset={effectiveSideOffset} size={size === 'sm' ? 'sm' : 'default'} animation="slide">
      <DropdownTrigger
        className={cn(
          "relative flex items-center justify-center gap-1.5 transition-all focus:outline-none rounded-sm font-medium",
          "text-[color:var(--color-foreground)] opacity-70 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10",
          "data-[state=open]:opacity-100 data-[state=open]:bg-[var(--color-primary)]/10 data-[state=open]:text-[color:var(--color-primary)]",
          triggerClasses
        )}
      >
        {showFlag && selectedOption?.countryCode ? (
          <img
            src={`https://flagcdn.com/w20/${selectedOption.countryCode.toLowerCase()}.png`}
            srcSet={`https://flagcdn.com/w40/${selectedOption.countryCode.toLowerCase()}.png 2x`}
            alt={selectedOption.countryCode}
            className="w-4 h-auto object-contain rounded-[1px] border border-[color:var(--color-border)] shadow-sm bg-white shrink-0"
          />
        ) : showFlag && selectedOption?.flag ? (
          <span>{selectedOption.flag}</span>
        ) : null}
        <span>{selectedOption?.label}</span>
        <Icon name="chevronDown" className="h-3.5 w-3.5 opacity-50 ml-0.5 transition-transform duration-300 [[aria-expanded=true]_&]:rotate-180" />
      </DropdownTrigger>

      <DropdownContent className="w-[220px] !p-0 z-[200] overflow-hidden rounded-md border border-[color:var(--color-border)]">
        <div className="sticky top-0 z-10 bg-[var(--color-card)] p-2 border-b border-[color:var(--color-border)]">
          <div className="relative flex items-center">
            <Icon name="search" className="absolute left-2 h-3.5 w-3.5 text-[color:var(--color-foreground)] opacity-50" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
              className="h-7 w-full rounded-sm border border-[color:var(--color-border)] bg-[var(--color-input)] pl-7 pr-2 text-xs focus:outline-none focus:ring-1 focus:ring-[color:var(--color-primary)] text-[color:var(--color-foreground)]"
              onKeyDown={e => e.stopPropagation()}
            />
          </div>
        </div>

        <div className="max-h-[250px] overflow-y-auto p-1 flex flex-col gap-1">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt) => (
              <DropdownItem
                key={opt.value}
                active={opt.value === value}
                onClick={() => {
                  onChange(opt.value)
                  setSearch('') // reset search on select
                }}
              >
                {renderOptionLabel(opt, showFlag)}
              </DropdownItem>
            ))
          ) : (
            <div className="py-4 px-2 text-center text-xs text-[color:var(--color-foreground)] opacity-50">
              No results found
            </div>
          )}
        </div>
      </DropdownContent>
    </Dropdown>
  )
}

export function Localize({
  languageValue,
  onLanguageChange,
  languageOptions = DEFAULT_LANGUAGES,
  currencyValue,
  onCurrencyChange,
  currencyOptions = DEFAULT_CURRENCIES,
  showFlag = false,
  size = 'sm',
  className
}: LocalizeProps) {

  const hasLanguage = languageValue !== undefined && onLanguageChange !== undefined
  const hasCurrency = currencyValue !== undefined && onCurrencyChange !== undefined

  const containerClasses = size === 'sm' ? 'h-[30px] gap-0.5 p-[2px] rounded-md' : 'h-9 gap-1 p-[3px] rounded-md'

  return (
    <div className={cn(
      "relative inline-flex shrink-0 items-center border border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] transition-all duration-200 hover:border-[color:var(--color-border-hover)] focus-within:border-[color:var(--color-primary)] focus-within:ring-[length:var(--ui-focus-ring-width,3px)] focus-within:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))]",
      containerClasses,
      className
    )}>
      {hasLanguage && (
        <LocalizeDropdown
          value={languageValue}
          onChange={onLanguageChange}
          options={languageOptions}
          showFlag={showFlag}
          size={size}
          align="start"
          alignOffset={-3}
        />
      )}

      {hasLanguage && hasCurrency && (
        <div className="h-2 w-px bg-[var(--color-border)] mx-0.5" />
      )}

      {hasCurrency && (
        <LocalizeDropdown
          value={currencyValue}
          onChange={onCurrencyChange}
          options={currencyOptions}
          showFlag={showFlag}
          size={size}
          align="end"
          alignOffset={3}
        />
      )}
    </div>
  )
}
