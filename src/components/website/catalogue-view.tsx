import React, { useState, useMemo } from 'react'
import { cn } from '../../lib/utils'
import { Search as SearchIcon, X } from 'lucide-react'
import { Pagination } from '../ui/pagination'
import { SelectPill, SelectPillList } from '../ui/form-advanced'

/* =================================================================================
 * CATALOGUE VIEW TYPES & INTERFACES
 * ================================================================================= */

export type CatalogueViewLayout = 'inline' | 'stacked'

export interface CatalogueCategory {
  id: string
  label: string
  count?: number
  barColor?: string
}

export interface CataloguePaginationConfig {
  page: number
  pageSize: number
  total: number
  onPageChange: (newPage: number) => void
  mode?: 'numbered' | 'simple'
  autoSlice?: boolean // If true, CatalogueView will automatically slice items on client-side
}

export interface CatalogueProps<T> {
  /**
   * Layout mode:
   * - 'inline': Storefront / Editorial style (Gambar 1). Centered or editorial header,
   *             with single-row action bar (category pills on left, search on right).
   * - 'stacked': Directory / Utility style (Gambar 2). Split header with title on left
   *              and search on right, followed by a dedicated full-width category pills row below.
   */
  layout?: CatalogueViewLayout

  /** Raw dataset or pre-filtered dataset */
  items: T[]

  /** Polymorphic card renderer */
  renderItem: (item: T, index: number) => React.ReactNode

  /** Optional unique key extractor for items */
  keyExtractor?: (item: T, index: number) => string | number

  /** Section Title & Subtitle */
  title?: React.ReactNode
  subtitle?: React.ReactNode
  titleAlign?: 'left' | 'center'

  /** Extra action slot next to title or search (e.g. view toggle, sorting, filter drawer button) */
  actionSlot?: React.ReactNode

  /** Category filter list */
  categories?: CatalogueCategory[]
  activeCategory?: string
  defaultCategory?: string
  onCategoryChange?: (categoryId: string) => void

  /**
   * Key on item T used to match category (for automatic client-side filtering).
   * E.g. 'category' or 'type'.
   */
  categoryKey?: keyof T

  /**
   * Search input options
   */
  searchable?: boolean
  searchPlaceholder?: string
  searchQuery?: string
  defaultSearchQuery?: string
  onSearchChange?: (query: string) => void
  /** Keys on item T to search against (for automatic client-side filtering) */
  searchKeys?: (keyof T)[]

  /**
   * Category grouping divider:
   * When true and activeCategory is 'all' (or not set), groups items into sub-sections
   * with a divider heading e.g. "| Core (46)" as seen in Gambar 2.
   */
  groupByCategory?: boolean

  /**
   * Grid column layout (responsive defaults provided)
   */
  gridCols?: 2 | 3 | 4 | 5 | 6

  /**
   * Custom gap class (defaults to gap-4 sm:gap-5)
   */
  gridGap?: string

  /** Custom Empty State */
  emptyState?: React.ReactNode

  /** Pagination configuration */
  pagination?: CataloguePaginationConfig

  /** Extra wrapper className */
  className?: string
}

export type CatalogueViewProps<T> = CatalogueProps<T>

/* =================================================================================
 * CATALOGUE COMPONENT (Alias: CatalogueView)
 * ================================================================================= */

export function Catalogue<T>({
  layout = 'inline',
  items = [],
  renderItem,
  keyExtractor,
  title,
  subtitle,
  titleAlign,
  actionSlot,
  categories,
  activeCategory: controlledCategory,
  defaultCategory = 'all',
  onCategoryChange,
  categoryKey,
  searchable = true,
  searchPlaceholder = 'Cari...',
  searchQuery: controlledSearch,
  defaultSearchQuery = '',
  onSearchChange,
  searchKeys,
  groupByCategory = false,
  gridCols = 4,
  gridGap,
  emptyState,
  pagination,
  className,
}: CatalogueViewProps<T>) {
  // Internal state for uncontrolled mode
  const [internalCategory, setInternalCategory] = useState<string>(defaultCategory)
  const [internalSearch, setInternalSearch] = useState<string>(defaultSearchQuery)

  const currentCategory = controlledCategory !== undefined ? controlledCategory : internalCategory
  const currentSearch = controlledSearch !== undefined ? controlledSearch : internalSearch

  const handleCategorySelect = (catId: string) => {
    if (controlledCategory === undefined) {
      setInternalCategory(catId)
    }
    onCategoryChange?.(catId)
  }

  const handleSearchInput = (val: string) => {
    if (controlledSearch === undefined) {
      setInternalSearch(val)
    }
    onSearchChange?.(val)
  }

  const handleClearSearch = () => {
    handleSearchInput('')
  }

  // 1. Client-Side Filtering (if categoryKey or searchKeys provided)
  const filteredItems = useMemo(() => {
    let result = items

    // Filter by Category
    if (categoryKey && currentCategory && currentCategory !== 'all') {
      result = result.filter(item => {
        const val = item[categoryKey]
        return String(val).toLowerCase() === currentCategory.toLowerCase()
      })
    }

    // Filter by Search Query
    if (searchKeys && searchKeys.length > 0 && currentSearch.trim()) {
      const q = currentSearch.toLowerCase().trim()
      result = result.filter(item => {
        return searchKeys.some(key => {
          const val = item[key]
          return val !== undefined && val !== null && String(val).toLowerCase().includes(q)
        })
      })
    }

    return result
  }, [items, categoryKey, currentCategory, searchKeys, currentSearch])

  // 2. Client-Side Pagination Slicing (if autoSlice is true or pagination total matches filtered length)
  const displayedItems = useMemo(() => {
    if (!pagination) return filteredItems
    if (pagination.autoSlice) {
      const start = (pagination.page - 1) * pagination.pageSize
      return filteredItems.slice(start, start + pagination.pageSize)
    }
    return filteredItems
  }, [filteredItems, pagination])

  // 3. Grid Columns Class
  const colsClass = useMemo(() => {
    switch (gridCols) {
      case 2:
        return 'grid-cols-1 sm:grid-cols-2'
      case 3:
        return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
      case 5:
        return 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
      case 6:
        return 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'
      case 4:
      default:
        return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
    }
  }, [gridCols])

  // 4. Default Alignment
  const resolvedAlign = titleAlign ?? (layout === 'inline' ? 'center' : 'left')

  // 5. Category Counts Helper
  const computedCategories = useMemo(() => {
    if (!categories) return []
    if (!categoryKey) return categories

    return categories.map(cat => {
      if (cat.count !== undefined) return cat
      const count =
        cat.id === 'all'
          ? items.length
          : items.filter(it => String(it[categoryKey]).toLowerCase() === cat.id.toLowerCase()).length
      return { ...cat, count }
    })
  }, [categories, categoryKey, items])

  // 6. Grouped Items (for groupByCategory mode)
  const groupedSections = useMemo(() => {
    if (!groupByCategory || !categoryKey) return null
    if (currentCategory !== 'all' && currentCategory !== '') return null

    const groups: Array<{
      category: CatalogueCategory
      items: T[]
    }> = []

    computedCategories.forEach(cat => {
      if (cat.id === 'all') return
      const groupItems = filteredItems.filter(
        it => String(it[categoryKey]).toLowerCase() === cat.id.toLowerCase()
      )
      if (groupItems.length > 0) {
        groups.push({
          category: cat,
          items: groupItems,
        })
      }
    })

    return groups
  }, [groupByCategory, categoryKey, currentCategory, computedCategories, filteredItems])

  // Helper for key
  const getItemKey = (item: T, idx: number) => {
    if (keyExtractor) return keyExtractor(item, idx)
    if (typeof item === 'object' && item !== null && 'id' in item) {
      return String((item as any).id)
    }
    return idx
  }

  // Render Category Pills (Official SelectPillList with built-in scroll arrows, drag-scroll, & tactile ripple)
  const renderCategoryPills = () => {
    if (!computedCategories || computedCategories.length === 0) return null

    return (
      <SelectPillList scrollable arrows className="w-full">
        {computedCategories.map(cat => {
          const isActive = currentCategory === cat.id
          return (
            <SelectPill
              key={cat.id}
              selected={isActive}
              variant="solid"
              size="sm"
              radius="full"
              count={cat.count}
              onClick={() => handleCategorySelect(cat.id)}
            >
              {cat.label}
            </SelectPill>
          )
        })}
      </SelectPillList>
    )
  }

  // Render Search Box
  const renderSearchBox = (widthClass: string = 'w-full sm:w-[240px]') => {
    if (!searchable) return null

    return (
      <div className={cn("relative", widthClass)}>
        <SearchIcon
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--color-muted-foreground)] pointer-events-none"
        />
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={currentSearch}
          onChange={e => handleSearchInput(e.target.value)}
          className={cn(
            "w-full rounded-full border border-[color:var(--color-border)] bg-[var(--color-background)]",
            "py-1.5 pl-8 pr-7 text-xs text-[color:var(--color-foreground)] placeholder:text-[color:var(--color-muted-foreground)]",
            "outline-none transition-all duration-150",
            "focus:border-[color:var(--color-primary)] focus:ring-[3px] focus:ring-[var(--color-primary-dimmy)]"
          )}
        />
        {currentSearch && (
          <button
            type="button"
            onClick={handleClearSearch}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-foreground)] p-0.5"
            aria-label="Hapus pencarian"
          >
            <X size={12} />
          </button>
        )}
      </div>
    )
  }

  return (
    <div className={cn("w-full space-y-6", className)}>
      {/* =========================================================================
       * 1. HEADER SECTION
       * ========================================================================= */}
      {layout === 'inline' ? (
        // MODE INLINE (Gambar 1: Storefront / Editorial)
        <div className="space-y-6">
          {(title || subtitle) && (
            <div
              className={cn(
                "space-y-2",
                resolvedAlign === 'center' ? 'text-center max-w-2xl mx-auto' : 'text-left'
              )}
            >
              {typeof title === 'string' ? (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[color:var(--color-foreground)]">
                  {title}
                </h2>
              ) : (
                title
              )}
              {subtitle && (
                <p className="text-sm text-[color:var(--color-muted-foreground)] leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {/* Action Row: Pills on Left, Search & Actions on Right */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              {renderCategoryPills()}
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto w-full sm:w-auto">
              {renderSearchBox('w-full sm:w-[240px]')}
              {actionSlot}
            </div>
          </div>
        </div>
      ) : (
        // MODE STACKED (Gambar 2: Directory / Utility)
        <div className="space-y-4">
          {/* Top Bar: Title on Left, Search & Action Slot on Right */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-1 border-b border-[color:var(--color-border)]/60">
            <div>
              {typeof title === 'string' ? (
                <h3 className="text-sm font-bold uppercase tracking-wider text-[color:var(--color-muted-foreground)] flex items-center gap-2">
                  {title}
                  {computedCategories.find(c => c.id === 'all')?.count !== undefined && (
                    <span className="text-xs font-normal normal-case opacity-75">
                      ({computedCategories.find(c => c.id === 'all')?.count})
                    </span>
                  )}
                </h3>
              ) : (
                title
              )}
              {subtitle && (
                <p className="text-xs text-[color:var(--color-muted-foreground)] mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {renderSearchBox('w-full sm:w-[220px]')}
              {actionSlot}
            </div>
          </div>

          {/* Bottom Bar: Full-Width Category SelectPills */}
          <div>{renderCategoryPills()}</div>
        </div>
      )}

      {/* =========================================================================
       * 2. MAIN CONTENT (CARDS GRID OR GROUPED SECTIONS)
       * ========================================================================= */}
      {filteredItems.length === 0 ? (
        // Empty State
        emptyState || (
          <div className="flex flex-col items-center justify-center py-16 text-center rounded-xl border border-dashed border-[color:var(--color-border)] bg-[var(--color-secondary)]/10 px-4">
            <div className="w-12 h-12 rounded-full bg-[var(--color-secondary)]/50 flex items-center justify-center text-[color:var(--color-muted-foreground)] mb-3">
              <SearchIcon size={20} />
            </div>
            <h4 className="text-sm font-semibold text-[color:var(--color-foreground)]">
              Tidak ada data ditemukan
            </h4>
            <p className="text-xs text-[color:var(--color-muted-foreground)] max-w-sm mt-1">
              {currentSearch
                ? `Tidak ada hasil yang cocok dengan kata kunci "${currentSearch}".`
                : 'Belum ada item yang terdaftar dalam kategori ini.'}
            </p>
            {currentSearch && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="mt-3 text-xs font-medium text-[color:var(--color-primary)] hover:underline"
              >
                Reset pencarian
              </button>
            )}
          </div>
        )
      ) : groupedSections && groupedSections.length > 0 ? (
        // Grouped by Category Divider Mode (Gambar 2: | Core (46))
        <div className="space-y-8">
          {groupedSections.map(({ category, items: groupItems }) => (
            <div key={category.id} className="space-y-3">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "h-3.5 w-1 rounded-full",
                    category.barColor || "bg-[var(--color-primary)]"
                  )}
                />
                <h4 className="text-xs sm:text-sm font-bold text-[color:var(--color-foreground)]">
                  {category.label}
                </h4>
                <span className="rounded-full bg-[var(--color-muted)] border border-[color:var(--color-border)]/60 px-2 py-0.5 text-[10px] font-bold text-[color:var(--color-muted-foreground)]">
                  {groupItems.length}
                </span>
              </div>

              <div className={cn("grid", colsClass, gridGap || "gap-3 sm:gap-4")}>
                {groupItems.map((item, idx) => (
                  <React.Fragment key={getItemKey(item, idx)}>
                    {renderItem(item, idx)}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Standard Grid Mode (Gambar 1 or single active category)
        <div className={cn("grid", colsClass, gridGap || "gap-4 sm:gap-5")}>
          {displayedItems.map((item, idx) => (
            <React.Fragment key={getItemKey(item, idx)}>
              {renderItem(item, idx)}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* =========================================================================
       * 3. PAGINATION BAR
       * ========================================================================= */}
      {pagination && pagination.total > pagination.pageSize && (
        <div className="flex items-center justify-between pt-4 border-t border-[color:var(--color-border)]/60">
          <span className="text-xs text-[color:var(--color-muted-foreground)]">
            Menampilkan{' '}
            <strong className="text-[color:var(--color-foreground)]">
              {(pagination.page - 1) * pagination.pageSize + 1}
            </strong>{' '}
            -{' '}
            <strong className="text-[color:var(--color-foreground)]">
              {Math.min(pagination.page * pagination.pageSize, pagination.total)}
            </strong>{' '}
            dari{' '}
            <strong className="text-[color:var(--color-foreground)]">
              {pagination.total}
            </strong>{' '}
            data
          </span>

          <Pagination
            page={pagination.page}
            totalPages={Math.ceil(pagination.total / pagination.pageSize)}
            onPageChange={pagination.onPageChange}
            onPrevious={() => pagination.onPageChange(Math.max(1, pagination.page - 1))}
            onNext={() =>
              pagination.onPageChange(
                Math.min(
                  Math.ceil(pagination.total / pagination.pageSize),
                  pagination.page + 1
                )
              )
            }
            canPrevious={pagination.page > 1}
            canNext={
              pagination.page < Math.ceil(pagination.total / pagination.pageSize)
            }
            mode={pagination.mode || 'numbered'}
          />
        </div>
      )}
    </div>
  )
}

export const CatalogueView = Catalogue

