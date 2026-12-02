import React, { useState, useRef, useEffect, useMemo } from 'react'
import { SearchIcon, X } from 'lucide-react'
import { buttonVariants } from '../ui/button'
import { Modal } from '../ui/modal'
import { cn } from '../../lib/utils'

export interface SearchSuggestion {
  label: string
  value?: string
  href?: string
  icon?: React.ReactNode
}

export interface SearchProps {
  placeholder?: string
  maxWidth?: string
  height?: string
  icon?: React.ReactNode
  triggerMode?: 'always-open' | 'expandable' | 'modal'
  hasButton?: boolean
  suggestions?: SearchSuggestion[]
  onSearch?: (value: string) => void
  onChange?: (value: string) => void
  onDebouncedSearch?: (value: string) => void
  debounceMs?: number
  onSuggestionClick?: (suggestion: SearchSuggestion) => void
  buttonText?: React.ReactNode
  className?: string
  variant?: 'default' | 'primary' | 'secondary' | 'ghost' | 'outline' | 'muted'
  modalTitle?: React.ReactNode
  modalMaxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl' | 'full'
  modalPosition?: 'center' | 'bottom' | 'top' | 'left' | 'right'
  rounded?: 'inherit' | 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
  size?: 'xs' | 'sm' | 'default' | 'md' | 'lg'
}

const SEARCH_HEIGHTS: Record<string, string> = {
  xs: 'var(--ui-input-h-xs, 24px)',
  sm: 'var(--ui-input-h-sm, 30px)',
  default: 'var(--ui-input-h-md, 36px)',
  md: 'var(--ui-input-h-md, 36px)',
  lg: 'var(--ui-input-h-lg, 42px)',
}

const SEARCH_ICONS: Record<string, number> = {
  xs: 13,
  sm: 15,
  default: 17,
  md: 17,
  lg: 19,
}

export function Search({
  placeholder = 'Search...',
  maxWidth = '300px',
  height,
  icon,
  triggerMode = 'always-open',
  hasButton = false,
  suggestions = [],
  onSearch,
  onChange,
  onDebouncedSearch,
  debounceMs = 300,
  onSuggestionClick,
  buttonText = 'Search',
  className,
  variant = 'secondary',
  modalTitle = 'Pencarian',
  modalMaxWidth = 'md',
  modalPosition = 'top',
  rounded = 'md',
  size = 'default'
}: SearchProps) {
  const [isExpanded, setIsExpanded] = useState(triggerMode === 'always-open')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [value, setValue] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const defaultIcon = icon || <SearchIcon size={SEARCH_ICONS[size] || 20} />
  const computedHeight = height || SEARCH_HEIGHTS[size] || '40px'

  // Filter suggestions
  const filteredSuggestions = useMemo(() => {
    if (!value.trim()) return []
    const lowerVal = value.toLowerCase()
    return suggestions.filter(s => 
      s.label.toLowerCase().includes(lowerVal) || 
      (s.value && s.value.toLowerCase().includes(lowerVal))
    )
  }, [value, suggestions])

  const showSuggestions = isFocused && value.trim().length > 0 && filteredSuggestions.length > 0

  // Debounce effect
  useEffect(() => {
    if (!onDebouncedSearch) return
    const timer = setTimeout(() => {
      onDebouncedSearch(value)
    }, debounceMs)
    return () => clearTimeout(timer)
  }, [value, debounceMs, onDebouncedSearch])

  useEffect(() => {
    if (triggerMode === 'expandable' && isExpanded) {
      inputRef.current?.focus()
    }
  }, [isExpanded, triggerMode])

  useEffect(() => {
    if (triggerMode !== 'expandable') return
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        if (!value) setIsExpanded(false)
        setIsFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [triggerMode, value])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (onSearch && value.trim()) {
      onSearch(value)
      if (triggerMode === 'modal') setIsModalOpen(false)
    }
  }

  const toggleExpand = () => {
    if (triggerMode === 'expandable' && !isExpanded) {
      setIsExpanded(true)
    } else if (triggerMode === 'modal') {
      setIsModalOpen(true)
    }
  }

  const handleSuggestionClick = (s: SearchSuggestion) => {
    setValue(s.value || s.label)
    setIsFocused(false)
    if (onSuggestionClick) {
      onSuggestionClick(s)
    } else if (onSearch) {
      onSearch(s.value || s.label)
    }
    if (triggerMode === 'modal') setIsModalOpen(false)
  }

  // --- Render Suggestion Box ---
  const SuggestionBox = () => {
    if (!showSuggestions) return null
    
    return (
      <div
        className="absolute top-full left-0 right-0 bg-[var(--color-card)] border border-[color:var(--color-border-field-normal)] rounded-md z-[120] overflow-hidden max-h-[260px] overflow-y-auto p-1"
        style={{
          marginTop: 'var(--ui-dropdown-offset, 6px)',
          boxShadow: 'var(--ui-shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.05))',
        }}
      >
        <ul className="flex flex-col gap-0.5">
          {filteredSuggestions.map((s, idx) => {
            const Content = () => (
              <div className="flex items-center gap-2 min-w-0">
                {s.icon && <span className="text-[color:var(--color-muted-foreground)] flex-shrink-0">{s.icon}</span>}
                <span className="truncate">{s.label}</span>
              </div>
            )
            
            const liClass = "px-2.5 py-2 rounded-[calc(var(--ui-radius,6px)-2px)] hover:bg-[color-mix(in_srgb,var(--color-primary)_10%,transparent)] hover:text-[color:var(--color-primary)] cursor-pointer text-[13px] text-[color:var(--color-foreground)] transition-colors flex items-center justify-between"
            
            if (s.href) {
              return (
                <li key={idx}>
                  <a href={s.href} className={liClass} onClick={() => handleSuggestionClick(s)}>
                    <Content />
                  </a>
                </li>
              )
            }
            return (
              <li key={idx} className={liClass} onMouseDown={(e) => { e.preventDefault(); handleSuggestionClick(s); }}>
                <Content />
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  // --- Modal Mode Render ---
  if (triggerMode === 'modal') {
    return (
      <>
        <button 
          type="button"
          onClick={toggleExpand}
          className={cn(buttonVariants({ variant, size }), rounded !== 'inherit' && `rounded-${rounded}`, "outline-none w-auto aspect-square p-0", className)}
          style={{ height: computedHeight }}
          aria-label="Search"
        >
          {defaultIcon}
        </button>
        
        <Modal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)}
          title={modalTitle}
          position={modalPosition}
          maxWidth={modalMaxWidth}
        >
          <div className="relative w-full pb-2">
            <form 
              onSubmit={handleSubmit}
              className={cn(
                "flex items-center w-full transition-all duration-300 relative outline-none",
                rounded === 'inherit' ? 'rounded-md' : `rounded-${rounded}`,
                "border border-[color:var(--color-border-field-normal,var(--color-border))] bg-[var(--color-input,var(--color-card))] hover:border-[color:var(--color-border-hover)] focus-within:border-[color:var(--color-primary)] focus-within:ring-[length:var(--ui-focus-ring-width,3px)] focus-within:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))]"
              )}
              style={{ height: computedHeight }}
            >
              <span className="flex-shrink-0 h-full pl-3 pr-2 flex items-center justify-center text-[color:var(--color-muted-foreground)] -translate-y-[0.5px]">
                {defaultIcon}
              </span>
              
              <input
                autoFocus
                type="text"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value)
                  if (onChange) onChange(e.target.value)
                }}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                placeholder={placeholder}
                className="flex-grow h-full py-0 bg-transparent border-none outline-none text-[13px] leading-normal text-[color:var(--color-foreground)] placeholder:text-[color:var(--color-muted-foreground)] pl-0 pr-2"
              />
              
              {value && (
                <button type="button" onClick={() => setValue('')} className="p-1.5 mr-1 text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-foreground)] outline-none cursor-pointer">
                  <X size={15} />
                </button>
              )}

              {hasButton && (
                <button 
                  type="submit"
                  className={cn(buttonVariants({ variant: 'default', size: 'sm' }), rounded !== 'inherit' && `rounded-${rounded}`, "hidden sm:flex h-[calc(100%-8px)] mr-1 px-4")}
                >
                  {buttonText}
                </button>
              )}
            </form>
            <SuggestionBox />
          </div>
        </Modal>
      </>
    )
  }

  // --- Expandable & Always-Open Render ---
  return (
    <div 
      ref={containerRef}
      className={cn('relative flex items-center transition-all duration-300 ease-in-out', className)}
      style={{ 
        width: isExpanded ? maxWidth : computedHeight, 
        height: computedHeight 
      }}
    >
      <form 
        onSubmit={handleSubmit}
        className={cn(
          "flex items-center w-full h-full transition-all duration-300 relative outline-none",
          rounded === 'inherit' ? 'rounded-md' : `rounded-${rounded}`,
          isExpanded 
            ? "border border-[color:var(--color-border-field-normal,var(--color-border))] bg-[var(--color-input,var(--color-card))] hover:border-[color:var(--color-border-hover)] focus-within:border-[color:var(--color-primary)] focus-within:ring-[length:var(--ui-focus-ring-width,3px)] focus-within:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))]" 
            : "cursor-pointer border-transparent bg-transparent shadow-none"
        )}
        onClick={toggleExpand}
      >
        <button 
          type={isExpanded ? "submit" : "button"}
          className={cn(
            isExpanded 
              ? "text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-foreground)] bg-transparent pl-3 pr-2 -translate-y-[0.5px]"
              : cn(buttonVariants({ variant, size }), rounded !== 'inherit' && `rounded-${rounded}`, "aspect-square p-0"),
            "flex-shrink-0 h-full flex items-center justify-center transition-all duration-300 outline-none z-10"
          )}
          aria-label="Search"
        >
          {defaultIcon}
        </button>
        
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            if (onChange) onChange(e.target.value)
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          placeholder={placeholder}
          className={cn(
            "flex-grow h-full py-0 bg-transparent border-none outline-none text-[13px] leading-normal text-[color:var(--color-foreground)] placeholder:text-[color:var(--color-muted-foreground)] transition-all duration-300",
            isExpanded ? "pl-0 pr-2 opacity-100 w-full" : "w-0 px-0 opacity-0 overflow-hidden"
          )}
          disabled={!isExpanded}
        />
        
        {hasButton && isExpanded && (
          <button 
            type="submit"
            className={cn(buttonVariants({ variant: 'default', size: 'sm' }), rounded !== 'inherit' && `rounded-${rounded}`, "hidden sm:flex h-[calc(100%-8px)] mr-1 px-4")}
          >
            {buttonText}
          </button>
        )}
      </form>
      
      <SuggestionBox />
    </div>
  )
}

