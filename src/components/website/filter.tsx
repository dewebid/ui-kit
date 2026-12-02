import React, { useState, useEffect } from 'react'
import { cn } from '../../lib/utils'
import { Icon } from '../../lib/icon'
import { Collapsible, CollapsibleContent } from '../ui/collapsible'
import { DualRangeSlider, InputCurrency, CheckboxIndicator, RadioIndicator } from '../ui/form'
import { SelectColor, SelectPill } from '../ui/form-advanced'
import { Input } from '../ui/input'
import { Search } from 'lucide-react'

// Internal hook for debouncing inputs
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(handler)
  }, [value, delay])
  return debouncedValue
}

/* =================================================================================
 * 1. FILTER CONTAINER
 * ================================================================================= */
export interface FilterProps {
  title?: string
  onReset?: () => void
  resetLabel?: string
  showReset?: boolean
  onApply?: () => void
  applyLabel?: string
  children: React.ReactNode
  className?: string
}

export function Filter({
  title = 'Filter',
  onReset,
  resetLabel = 'RESET',
  showReset = true,
  onApply,
  applyLabel = 'TERAPKAN',
  children,
  className
}: FilterProps) {
  return (
    <div className={cn("w-full max-w-xs bg-[var(--color-background)] border border-[color:var(--color-border)] rounded-2xl overflow-hidden flex flex-col", className)}>
      <div className="flex items-center justify-between p-4 border-b border-[color:var(--color-border)] shrink-0">
        <h3 className="font-bold text-[color:var(--color-foreground)] text-base">{title}</h3>
        {showReset && onReset && (
          <button
            onClick={onReset}
            className="text-xs font-semibold text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-foreground)] transition-colors"
          >
            {resetLabel}
          </button>
        )}
      </div>
      <div className="p-4 flex flex-col gap-1 divide-y divide-[var(--color-border)] overflow-y-auto">
        {children}
      </div>
      {onApply && (
        <div className="p-4 border-t border-[color:var(--color-border)] shrink-0">
          <button
            onClick={onApply}
            className="w-full flex items-center justify-center py-2.5 rounded-lg bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)] text-sm font-bold hover:brightness-110 transition-all active:scale-[0.98]"
          >
            {applyLabel}
          </button>
        </div>
      )}
    </div>
  )
}

/* =================================================================================
 * 2. FILTER GROUP (Collapsible Wrapper)
 * ================================================================================= */
export interface FilterGroupProps {
  title: string
  defaultOpen?: boolean
  searchable?: boolean
  searchPlaceholder?: string
  searchValue?: string
  onSearchChange?: (val: string) => void
  onClear?: () => void
  clearLabel?: string
  children: React.ReactNode
  className?: string
}

export function FilterGroup({
  title,
  defaultOpen = true,
  searchable = false,
  searchPlaceholder = 'Cari...',
  searchValue,
  onSearchChange,
  onClear,
  clearLabel = 'Hapus',
  children,
  className
}: FilterGroupProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  // Local state for instant typing feel, debounced before notifying parent
  const [localSearch, setLocalSearch] = useState(searchValue || '')
  const debouncedSearch = useDebounce(localSearch, 300)

  useEffect(() => {
    setLocalSearch(searchValue || '')
  }, [searchValue])

  useEffect(() => {
    // Only trigger if it actually changed to avoid initial render cycles
    if (debouncedSearch !== searchValue) {
      onSearchChange?.(debouncedSearch)
    }
  }, [debouncedSearch])

  return (
    <div className={cn("flex flex-col py-3 first:pt-2 last:pb-2", className)}>
      <div className="flex items-center justify-between w-full py-1 px-1 -mx-1 group">
        <button className="flex-1 flex items-center justify-between" onClick={() => setIsOpen(!isOpen)}>
          <span className="text-[11px] font-bold tracking-widest uppercase text-[color:var(--color-foreground)]">{title}</span>
        </button>
        <div className="flex items-center gap-2">
          {onClear && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onClear()
              }}
              className="text-[10px] uppercase font-bold text-[color:var(--color-primary)] hover:underline"
            >
              {clearLabel}
            </button>
          )}
          <button onClick={() => setIsOpen(!isOpen)}>
            <Icon name={isOpen ? 'chevronDown' : 'chevronRight'} size={14} className="text-[color:var(--color-muted-foreground)] group-hover:text-[color:var(--color-foreground)] transition-colors" />
          </button>
        </div>
      </div>
      <div className="-mx-1">
        <Collapsible open={isOpen}>
          <CollapsibleContent>
            <div className="pt-1 pb-4 px-1 flex flex-col gap-3">
              {searchable && (
                <Input
                  type="text"
                  placeholder={searchPlaceholder}
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className="text-sm h-9"
                  icon={Search}
                />
              )}
              {children}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  )
}

/* =================================================================================
 * 3. FILTER RANGE (Dual Range Slider + Currency Inputs)
 * ================================================================================= */
export interface FilterRangeProps {
  min: number
  max: number
  value: [number, number]
  onChange: (value: [number, number]) => void
  step?: number
  currencyPrefix?: string
}

export function FilterRange({
  min,
  max,
  value,
  onChange,
  step = 1000,
  currencyPrefix = 'Rp'
}: FilterRangeProps) {
  const [localValue, setLocalValue] = useState<[number, number]>(value)
  const debouncedValue = useDebounce(localValue, 300)

  // Sync local state when parent value changes (e.g. from reset)
  useEffect(() => {
    setLocalValue(value)
  }, [value])

  // Notify parent only when debounced value changes
  useEffect(() => {
    if (debouncedValue[0] !== value[0] || debouncedValue[1] !== value[1]) {
      onChange(debouncedValue)
    }
  }, [debouncedValue])
  return (
    <div className="flex flex-col gap-5 pt-1">
      <div className="px-3">
        <DualRangeSlider
          min={min}
          max={max}
          step={step}
          value={[
            Math.max(min, Math.min(localValue[0], max)),
            Math.max(min, Math.min(localValue[1], max))
          ]}
          onChange={setLocalValue}
        />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5">
        <div className="min-w-0">
          <InputCurrency
            size="sm"
            value={localValue[0] <= min ? '' : new Intl.NumberFormat('id-ID').format(localValue[0])}
            onChange={(e) => {
              const val = parseInt(e.target.value.replace(/[^0-9]/g, ''))
              setLocalValue([isNaN(val) ? min : val, localValue[1]])
            }}
            placeholder="Min"
            icon={currencyPrefix}
          />
        </div>
        <span className="text-[color:var(--color-muted-foreground)]">-</span>
        <div className="min-w-0">
          <InputCurrency
            size="sm"
            value={localValue[1] >= max ? '' : new Intl.NumberFormat('id-ID').format(localValue[1])}
            onChange={(e) => {
              const val = parseInt(e.target.value.replace(/[^0-9]/g, ''))
              setLocalValue([localValue[0], isNaN(val) ? max : val])
            }}
            placeholder="Max"
            icon={currencyPrefix}
          />
        </div>
      </div>
    </div>
  )
}

/* =================================================================================
 * 4. FILTER RADIO
 * ================================================================================= */
export interface FilterRadioOption {
  label: string
  value: string
}

export interface FilterRadioProps {
  options: FilterRadioOption[]
  value: string
  onChange: (value: string) => void
  className?: string
}

export function FilterRadio({ options, value, onChange, className }: FilterRadioProps) {
  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {options.map((opt) => (
        <label key={opt.value} className="flex items-start gap-3 cursor-pointer group pl-1">
          <input
            type="radio"
            className="sr-only peer"
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
          />
          <div className="pt-0.5">
            <RadioIndicator checked={value === opt.value} />
          </div>
          <span className="text-sm leading-tight text-[color:var(--color-muted-foreground)] group-hover:text-[color:var(--color-foreground)] transition-colors select-none peer-checked:text-[color:var(--color-foreground)] peer-checked:font-medium">
            {opt.label}
          </span>
        </label>
      ))}
    </div>
  )
}

/* =================================================================================
 * 5. FILTER CHECKBOX (List with optional scroll)
 * ================================================================================= */
export interface FilterCheckboxOption {
  label: React.ReactNode
  value: string | number
}

export interface FilterCheckboxProps {
  options: FilterCheckboxOption[]
  selectedValues: (string | number)[]
  onChange: (values: (string | number)[]) => void
  maxVisible?: number
  className?: string
  showMoreLabel?: (count: number) => string
  showLessLabel?: string
}

export function FilterCheckbox({
  options = [],
  selectedValues = [],
  onChange,
  maxVisible = 6,
  className,
  showMoreLabel = (count) => `Lihat ${count} lainnya...`,
  showLessLabel = 'Tutup'
}: FilterCheckboxProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleToggle = (val: string | number, checked: boolean) => {
    if (checked) {
      onChange([...selectedValues, val])
    } else {
      onChange(selectedValues.filter(v => v !== val))
    }
  }

  const isExpandable = options.length > maxVisible
  const visibleOptions = isExpanded ? options : options.slice(0, maxVisible)

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {visibleOptions.map((opt) => {
        const isChecked = selectedValues.includes(opt.value)
        return (
          <div key={String(opt.value)} className="flex items-start gap-2 relative group/node pl-1">
            <label className="flex items-start gap-3 cursor-pointer group flex-1">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={isChecked}
                onChange={(e) => handleToggle(opt.value, e.target.checked)}
              />
              <div className="pt-0.5">
                <CheckboxIndicator checked={isChecked} />
              </div>
              <span className={cn(
                "text-sm leading-tight transition-colors select-none flex-1",
                isChecked ? "text-[color:var(--color-foreground)] font-medium" : "text-[color:var(--color-muted-foreground)] group-hover:text-[color:var(--color-foreground)]"
              )}>
                {opt.label}
              </span>
            </label>
          </div>
        )
      })}

      {isExpandable && (
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-left text-[12px] font-bold text-[color:var(--color-primary)] hover:underline self-start mt-1 pl-1"
        >
          {isExpanded ? showLessLabel : showMoreLabel(options.length - maxVisible)}
        </button>
      )}
    </div>
  )
}

/* =================================================================================
 * 6. FILTER TREE (Recursive Checkbox Tree)
 * ================================================================================= */
export interface FilterTreeNode {
  id: string | number
  label: string
  children?: FilterTreeNode[]
}

export interface FilterTreeProps {
  data: FilterTreeNode[]
  selectedIds: (string | number)[]
  onChange: (ids: (string | number)[]) => void
  className?: string
}

export function FilterTree({ data, selectedIds, onChange, className }: FilterTreeProps) {
  // Helper to find a node by id
  const findNode = (nodes: FilterTreeNode[], targetId: string | number, currentPath: FilterTreeNode[] = []): { node: FilterTreeNode, path: FilterTreeNode[] } | null => {
    for (const node of nodes) {
      if (node.id === targetId) return { node, path: currentPath }
      if (node.children) {
        const found = findNode(node.children, targetId, [...currentPath, node])
        if (found) return found
      }
    }
    return null
  }

  // Helper to get all descendant ids
  const getDescendants = (node: FilterTreeNode): (string | number)[] => {
    let ids: (string | number)[] = []
    if (node.children) {
      for (const child of node.children) {
        ids.push(child.id)
        ids = ids.concat(getDescendants(child))
      }
    }
    return ids
  }

  const handleToggle = (id: string | number, checked: boolean) => {
    const found = findNode(data, id)
    let newIds = new Set(selectedIds)

    if (checked) {
      newIds.add(id)
      if (found) {
        getDescendants(found.node).forEach(descId => newIds.add(descId))
      }
    } else {
      newIds.delete(id)
      if (found) {
        getDescendants(found.node).forEach(descId => newIds.delete(descId))
        // Uncheck all parents
        found.path.forEach(parent => newIds.delete(parent.id))
      }
    }

    onChange(Array.from(newIds))
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {data.map((node) => (
        <FilterTreeNodeItem
          key={node.id}
          node={node}
          selectedIds={selectedIds}
          onToggle={handleToggle}
          level={0}
        />
      ))}
    </div>
  )
}

function FilterTreeNodeItem({
  node,
  selectedIds,
  onToggle,
  level
}: {
  node: FilterTreeNode
  selectedIds: (string | number)[]
  onToggle: (id: string | number, checked: boolean) => void
  level: number
}) {
  const hasChildren = node.children && node.children.length > 0
  const [isOpen, setIsOpen] = useState(false)
  const isChecked = selectedIds.includes(node.id)

  return (
    <div className="flex flex-col">
      <div
        className="flex items-start gap-2 relative group/node"
        style={{ paddingLeft: `${level === 0 ? 0.25 : level * 1.25}rem` }}
      >
        <label className="flex items-start gap-3 cursor-pointer group flex-1">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={isChecked}
            onChange={(e) => onToggle(node.id, e.target.checked)}
          />
          <div className="pt-0.5">
            <CheckboxIndicator checked={isChecked} />
          </div>
          <span className={cn(
            "text-sm leading-tight transition-colors select-none",
            isChecked ? "text-[color:var(--color-foreground)] font-medium" : "text-[color:var(--color-muted-foreground)] group-hover:text-[color:var(--color-foreground)]"
          )}>
            {node.label}
          </span>
        </label>
        {hasChildren && (
          <button
            type="button"
            className="w-6 h-6 ml-auto flex items-center justify-center text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-foreground)] transition-colors shrink-0"
            onClick={() => setIsOpen(!isOpen)}
          >
            <Icon name={isOpen ? 'chevronDown' : 'chevronRight'} size={14} />
          </button>
        )}
      </div>

      {hasChildren && (
        <Collapsible open={isOpen}>
          <CollapsibleContent>
            <div className="flex flex-col pt-0 pb-1 gap-2">
              {node.children!.map((child) => (
                <FilterTreeNodeItem
                  key={child.id}
                  node={child}
                  selectedIds={selectedIds}
                  onToggle={onToggle}
                  level={level + 1}
                />
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  )
}

/* =================================================================================
 * 7. FILTER COLOR (Visual Swatches)
 * ================================================================================= */
export interface FilterColorOption {
  label: string
  value: string
  colorHex: string
}

export interface FilterColorProps {
  options: FilterColorOption[]
  selectedValues: string[]
  onChange: (values: string[]) => void
  size?: 'xs' | 'sm' | 'md' | 'lg'
  className?: string
}

export function FilterColor({ options, selectedValues, onChange, size = 'md', className }: FilterColorProps) {
  const handleToggle = (val: string) => {
    if (selectedValues.includes(val)) {
      onChange(selectedValues.filter(v => v !== val))
    } else {
      onChange([...selectedValues, val])
    }
  }

  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {options.map((opt) => (
        <SelectColor
          key={opt.value}
          colorHex={opt.colorHex}
          aria-label={opt.label}
          title={opt.label}
          size={size}
          selected={selectedValues.includes(opt.value)}
          onClick={() => handleToggle(opt.value)}
        />
      ))}
    </div>
  )
}

/* =================================================================================
 * 8. FILTER PILLS (Size / Variants)
 * ================================================================================= */
export interface FilterPillsProps {
  options: { label: string; value: string }[]
  selectedValues: string[]
  onChange: (values: string[]) => void
  size?: 'xs' | 'sm' | 'md' | 'lg'
  className?: string
}

export function FilterPills({ options, selectedValues, onChange, size = 'md', className }: FilterPillsProps) {
  const handleToggle = (val: string) => {
    if (selectedValues.includes(val)) {
      onChange(selectedValues.filter(v => v !== val))
    } else {
      onChange([...selectedValues, val])
    }
  }

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map((opt) => (
        <SelectPill
          key={opt.value}
          size={size}
          selected={selectedValues.includes(opt.value)}
          onClick={() => handleToggle(opt.value)}
        >
          {opt.label}
        </SelectPill>
      ))}
    </div>
  )
}

/* =================================================================================
 * 9. FILTER ACTIVE TAGS (Dismissible Chips)
 * ================================================================================= */
export interface FilterActiveTag {
  label: string
  value: string | number
  group: string
  groupLabel?: string
}

export interface FilterActiveTagsProps {
  tags: FilterActiveTag[]
  onRemove: (tag: FilterActiveTag) => void
  onClearAll?: () => void
  clearAllLabel?: string
  className?: string
}

export function FilterActiveTags({ tags, onRemove, onClearAll, clearAllLabel = 'Hapus Semua', className }: FilterActiveTagsProps) {
  if (!tags.length) return null

  const groupedTags = tags.reduce((acc, tag) => {
    if (!acc[tag.group]) acc[tag.group] = []
    acc[tag.group].push(tag)
    return acc
  }, {} as Record<string, FilterActiveTag[]>)

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {Object.values(groupedTags).map((groupItems) => {
        const firstTag = groupItems[0]
        const prefix = firstTag.groupLabel ? `${firstTag.groupLabel}: ` : ''
        const labels = groupItems.map(t => t.label).join(', ')

        return (
          <span
            key={firstTag.group}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--color-primary)] border border-[color:var(--color-primary)] text-[color:var(--color-primary-foreground)]"
          >
            <span className="text-[11px] font-medium leading-none whitespace-nowrap">
              {prefix}{labels}
              <button
                type="button"
                onClick={() => onRemove(firstTag)}
                className="opacity-70 hover:opacity-100 transition-opacity rounded-full p-0.5 hover:bg-black/20"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
              </button>
            </span>
          </span>
        )
      })}
      {onClearAll && (
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs font-semibold text-[color:var(--color-primary)] hover:underline ml-1"
        >
          {clearAllLabel}
        </button>
      )}
    </div>
  )
}

