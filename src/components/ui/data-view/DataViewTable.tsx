import * as React from 'react'
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  TablePagination,
  TablePages,
  TableSortHead,
  TableFilterHead,
  type TableFilterOption,
} from '../table'
import { Select } from '../form-advanced'
import { Skeleton } from '../loading'
import { useDataViewContext } from './DataView'
import { cn } from '../../../lib/utils'
import { Icon } from '../../../lib/icon'
import { DataEmpty } from '../data-empty'

export interface DataViewTableColumn<T = any> {
  key: string
  label: React.ReactNode
  className?: string
  sortable?: boolean
  filterOptions?: (TableFilterOption | string)[]
  filterMode?: 'multiple' | 'single'
  filterIcon?: string
  renderHeader?: (col: DataViewTableColumn<T>) => React.ReactNode
}

export interface DataViewTableProps<T = any> {
  viewId: string // Used by DataViewContent to match
  columns: DataViewTableColumn<T>[]
  groups?: Array<{
    key: string
    label: string
    items: T[]
  }>
  renderDesktopRow: (item: T) => React.ReactNode
  renderMobileCard?: (item: T) => React.ReactNode
  renderSkeletonRow?: () => React.ReactNode
  isLoading?: boolean
  emptyMessage?: string
  hidePaginationWhenGrouped?: boolean
  hideColumnFilters?: boolean
  /** Jarak offset sticky dari atas viewport/scroll container saat floating clone header aktif. Default 80px */
  stickyTop?: number | string
  /** Opsi untuk menonaktifkan fitur floating clone header jika tidak diperlukan */
  disableFloatingHeader?: boolean
}

export function DataViewTable<T = any>({
  columns,
  groups,
  renderDesktopRow,
  renderMobileCard,
  renderSkeletonRow,
  isLoading: propLoading,
  emptyMessage = 'Tidak ada data ditemukan.',
  hidePaginationWhenGrouped = true,
  hideColumnFilters = false,
  stickyTop = 80,
  disableFloatingHeader = false,
}: DataViewTableProps<T>) {
  const { data, page, setPage, limit, setLimit, totalData, isLoading: contextLoading, sorts, setSorts, filters, setFilters } = useDataViewContext()
  const isLoading = propLoading !== undefined ? propLoading : Boolean(contextLoading)

  const [collapsedGroups, setCollapsedGroups] = React.useState<Record<string, boolean>>({})
  const toggleGroup = (key: string) => setCollapsedGroups(prev => ({ ...prev, [key]: !prev[key] }))

  // Pagination Logic
  const total = totalData ?? data.length
  const totalPages = Math.ceil(total / limit)
  
  const isGrouped = Boolean(groups && groups.length > 0 && !(groups.length === 1 && !groups[0].label))
  const showPagination = isGrouped && hidePaginationWhenGrouped ? false : true

  const sortedData = React.useMemo(() => {
    if (!sorts || sorts.length === 0 || !data || data.length === 0) return data
    const sort = sorts[0]
    if (!sort?.field) return data
    return [...data].sort((a: any, b: any) => {
      const valA = a[sort.field]
      const valB = b[sort.field]
      if (valA === undefined || valA === null) return 1
      if (valB === undefined || valB === null) return -1
      if (typeof valA === 'string' && typeof valB === 'string') {
        return sort.order === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA)
      }
      if (valA < valB) return sort.order === 'asc' ? -1 : 1
      if (valA > valB) return sort.order === 'asc' ? 1 : -1
      return 0
    })
  }, [data, sorts])

  function renderPaginationFooter() {
    if (isLoading || !showPagination || total === 0) return null

    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 items-center border-t border-[color:var(--color-border)] px-5 py-3 gap-4 bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_4%)] rounded-b-[calc(var(--ui-card-radius,var(--ui-radius-md,8px))-1px)]">
        <div className="flex justify-center sm:justify-start">
          <TablePages
            start={(page - 1) * limit + 1}
            end={Math.min(page * limit, total)}
            total={total}
          />
        </div>
        
        <div className="flex justify-center">
          <TablePagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            onPrevious={() => setPage(Math.max(1, page - 1))}
            onNext={() => setPage(Math.min(totalPages, page + 1))}
            canPrevious={page > 1}
            canNext={page < totalPages}
          />
        </div>

        <div className="hidden sm:flex justify-end items-center gap-2">
          <span className="text-[13px] text-[color:var(--color-text-color)]">Limit:</span>
          <Select
            size="sm"
            options={[
              { name: '10', value: '10' },
              { name: '25', value: '25' },
              { name: '50', value: '50' },
              { name: '100', value: '100' },
            ]}
            value={String(limit)}
            onChange={(val) => setLimit(Number(val))}
            className="w-[70px]"
          />
        </div>
      </div>
    )
  }

  // --- Floating Clone Header Logic ---
  const [showFloatingHeader, setShowFloatingHeader] = React.useState(false)
  const [colWidths, setColWidths] = React.useState<number[]>([])
  const [tableWidth, setTableWidth] = React.useState<number>(0)
  const [stuckHeaderHeight, setStuckHeaderHeight] = React.useState<number>(
    typeof stickyTop === 'number' && stickyTop !== 80 ? stickyTop : 96
  )

  const tableContainerRef = React.useRef<HTMLDivElement>(null)
  const tableRef = React.useRef<HTMLTableElement>(null)
  const theadRef = React.useRef<HTMLTableSectionElement>(null)
  const floatingScrollWrapperRef = React.useRef<HTMLDivElement>(null)

  const updateDimensions = React.useCallback(() => {
    if (!tableRef.current || !theadRef.current) return
    const thElements = theadRef.current.querySelectorAll('th')
    if (thElements.length > 0) {
      const widths: number[] = []
      thElements.forEach((th) => {
        widths.push(Math.round(th.getBoundingClientRect().width))
      })
      setColWidths((prev) => {
        if (prev.length === widths.length && prev.every((w, i) => Math.abs(w - widths[i]) <= 1)) {
          return prev
        }
        return widths
      })
    }
    const currentTableWidth = Math.round(tableRef.current.getBoundingClientRect().width)
    setTableWidth((prev) => (Math.abs(prev - currentTableWidth) <= 1 ? prev : currentTableWidth))
  }, [])

  // Mengukur tinggi sticky header di atasnya secara stabil & dinamis menggunakan ResizeObserver
  React.useEffect(() => {
    if (typeof stickyTop === 'number' && stickyTop !== 80) {
      setStuckHeaderHeight(stickyTop)
      return
    }

    const getStuckEl = () => {
      return (
        document.querySelector('.is-stuck, [data-stuck="true"]') ||
        document.querySelector('#deweb-dashboard-scroll [data-stuck]') ||
        document.querySelector('#deweb-dashboard-scroll .sticky.top-0') ||
        document.querySelector('.sticky.top-0')
      ) as HTMLElement | null
    }

    let rafId: number | null = null
    let resizeObs: ResizeObserver | null = null

    const updateStuckHeight = () => {
      if (rafId !== null) return
      rafId = requestAnimationFrame(() => {
        rafId = null
        const el = getStuckEl()
        if (el && el.offsetHeight > 0) {
          const h = Math.round(el.getBoundingClientRect().height)
          setStuckHeaderHeight((prev) => (Math.abs(prev - h) <= 1 ? prev : h))
        }
      })
    }

    updateStuckHeight()

    // Amati perubahan ukuran header secara real-time (selama dan setelah animasi transisi CSS)
    const headerEl = getStuckEl()
    if (headerEl && typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(() => updateStuckHeight())
      resizeObs.observe(headerEl)
    }

    const scrollContainer =
      document.getElementById('deweb-dashboard-scroll') ||
      document.getElementById('deweb-app-shell-scroll')

    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', updateStuckHeight, { passive: true })
    }
    window.addEventListener('resize', updateStuckHeight, { passive: true })

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      if (resizeObs) resizeObs.disconnect()
      if (scrollContainer) scrollContainer.removeEventListener('scroll', updateStuckHeight)
      window.removeEventListener('resize', updateStuckHeight)
    }
  }, [stickyTop])

  // Listener scroll dengan koordinat DOM presisi agar tidak bablas atau muncul di luar konteks thead
  React.useEffect(() => {
    if (disableFloatingHeader) return

    const scrollContainer =
      document.getElementById('deweb-dashboard-scroll') ||
      document.getElementById('deweb-app-shell-scroll')

    let rafId: number | null = null

    const handleScroll = () => {
      if (rafId !== null) return
      rafId = requestAnimationFrame(() => {
        rafId = null
        if (!tableContainerRef.current || !theadRef.current) return

        const containerRect = tableContainerRef.current.getBoundingClientRect()
        const theadRect = theadRef.current.getBoundingClientRect()
        const theadHeight = theadRect.height || 40

        // Floating header aktif HANYA ketika thead asli sudah terdorong ke atas melewati batas bawah sticky header
        // dan tabel masih berada di dalam area pandang (belum habis tergulung)
        const isTheadPastHeader = theadRect.top <= (stuckHeaderHeight + 2)
        const isTableInView = containerRect.bottom > (stuckHeaderHeight + theadHeight)

        setShowFloatingHeader(isTheadPastHeader && isTableInView)
      })
    }

    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll, { passive: true })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll, { passive: true })

    handleScroll()

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      if (scrollContainer) {
        scrollContainer.removeEventListener('scroll', handleScroll)
      }
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [disableFloatingHeader, stuckHeaderHeight])

  React.useEffect(() => {
    if (disableFloatingHeader) return
    if (!tableRef.current) return

    const observer = new ResizeObserver(() => {
      updateDimensions()
    })

    observer.observe(tableRef.current)
    if (tableContainerRef.current) {
      observer.observe(tableContainerRef.current)
    }

    updateDimensions()

    return () => observer.disconnect()
  }, [disableFloatingHeader, updateDimensions, columns, isLoading])

  // Sinkronisasi horizontal scroll antara tabel utama dan floating clone header
  React.useEffect(() => {
    if (disableFloatingHeader) return

    const originalWrapper = tableRef.current?.parentElement
    const floatingWrapper = floatingScrollWrapperRef.current

    if (!originalWrapper || !floatingWrapper) return

    let isSyncing = false

    const handleOriginalScroll = () => {
      if (isSyncing) return
      isSyncing = true
      floatingWrapper.scrollLeft = originalWrapper.scrollLeft
      requestAnimationFrame(() => {
        isSyncing = false
      })
    }

    const handleFloatingScroll = () => {
      if (isSyncing) return
      isSyncing = true
      originalWrapper.scrollLeft = floatingWrapper.scrollLeft
      requestAnimationFrame(() => {
        isSyncing = false
      })
    }

    originalWrapper.addEventListener('scroll', handleOriginalScroll, { passive: true })
    floatingWrapper.addEventListener('scroll', handleFloatingScroll, { passive: true })

    return () => {
      originalWrapper.removeEventListener('scroll', handleOriginalScroll)
      floatingWrapper.removeEventListener('scroll', handleFloatingScroll)
    }
  }, [disableFloatingHeader, showFloatingHeader])

  const renderTableHeaderCells = (isFloating = false) => {
    return columns.map((col) => {
      const colIdentifier = col.key || (col as any).id || (col as any).accessorKey || String(col.label || '');
      const cellKey = isFloating ? `floating-${colIdentifier}` : colIdentifier;

      if (col.renderHeader) {
        return (
          <React.Fragment key={cellKey}>
            {col.renderHeader(col)}
          </React.Fragment>
        )
      }

      const isSortable = Boolean(col.sortable)
      const hasFilter = !hideColumnFilters && Boolean(col.filterOptions && col.filterOptions.length > 0)
      const currentSort = sorts?.[0]
      const isSortActive = currentSort?.field === col.key
      const sortDirection = isSortActive ? (currentSort?.order as 'asc' | 'desc') : undefined

      const handleSort = (dir?: 'asc' | 'desc') => {
        if (!setSorts) return
        const nextOrder = dir || (isSortActive && sortDirection === 'asc' ? 'desc' : 'asc')
        setSorts([{ field: col.key, order: nextOrder }])
      }

      if (hasFilter) {
        const currentFilterVal = filters?.[col.key]
        return (
          <TableFilterHead
            key={cellKey}
            className={col.className}
            title={col.label}
            options={col.filterOptions!}
            mode={col.filterMode || 'multiple'}
            icon={col.filterIcon}
            value={currentFilterVal}
            onChange={(val) => {
              if (setFilters) {
                setFilters({
                  ...filters,
                  [col.key]: val.length === 0 ? '' : (col.filterMode === 'single' ? val[0] : val),
                })
              }
            }}
            sortable={isSortable}
            sortActive={isSortActive}
            sortDirection={sortDirection}
            onSort={handleSort}
          />
        )
      }

      if (isSortable) {
        return (
          <TableSortHead
            key={cellKey}
            className={col.className}
            active={isSortActive}
            direction={sortDirection}
            onSort={() => handleSort()}
          >
            {col.label}
          </TableSortHead>
        )
      }

      return (
        <TableHead key={cellKey} className={col.className}>
          {col.label}
        </TableHead>
      )
    })
  }

  // --- Mobile Rendering ---
  const [isMobile, setIsMobile] = React.useState(false)
  React.useEffect(() => {
    const media = window.matchMedia('(max-width: 768px)')
    setIsMobile(media.matches)
    const listener = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    media.addEventListener('change', listener)
    return () => media.removeEventListener('change', listener)
  }, [])

  if (isMobile && renderMobileCard) {
    return (
      <div className="flex flex-col w-full h-full">
        {isLoading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="p-4 bg-card border border-[color:var(--color-border)] rounded-lg shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-16 rounded-full" />
                </div>
                <Skeleton className="h-3 w-1/3" />
              </div>
            ))}
          </div>
        ) : isGrouped && groups ? (
          <div className="flex flex-col gap-4">
            {groups.map((g) => {
              const isCollapsed = collapsedGroups[g.key]
              return (
              <div key={g.key} className="flex flex-col gap-2">
                <div 
                  className="font-semibold text-[13px] text-[color:var(--color-foreground)] px-1 flex items-center gap-2 cursor-pointer"
                  onClick={() => toggleGroup(g.key)}
                >
                  <Icon name={isCollapsed ? 'chevronRight' : 'chevronDown'} size={16} className="text-[color:var(--color-muted-foreground)] flex-none" />
                  {g.label} <span className="font-normal text-[color:var(--color-muted-foreground)]">({g.items.length})</span>
                </div>
                {!isCollapsed && g.items.map((item, idx) => (
                  <React.Fragment key={idx}>
                    {renderMobileCard!(item)}
                  </React.Fragment>
                ))}
              </div>
            )})}
          </div>
        ) : sortedData.length === 0 ? (
          <DataEmpty title={emptyMessage} size="sm" />
        ) : (
          <div className="flex flex-col gap-3">
            {sortedData.map((item, idx) => (
              <React.Fragment key={idx}>
                {renderMobileCard(item)}
              </React.Fragment>
            ))}
            {showPagination && (
              <div className="flex flex-col items-center gap-3 mt-4 bg-[var(--color-card)] p-4 rounded-md border border-[color:var(--color-border)]">
                <TablePagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  onPrevious={() => setPage(Math.max(1, page - 1))}
                  onNext={() => setPage(Math.min(totalPages, page + 1))}
                  canPrevious={page > 1}
                  canNext={page < totalPages}
                />
                <div className="flex items-center gap-2">
                  <Select
                    size="sm"
                    options={[
                      { name: '10', value: '10' },
                      { name: '25', value: '25' },
                      { name: '50', value: '50' },
                      { name: '100', value: '100' },
                    ]}
                    value={String(limit)}
                    onChange={(val) => setLimit(Number(val))}
                    className="w-[70px]"
                  />
                  <TablePages 
                    start={total === 0 ? 0 : (page - 1) * limit + 1} 
                    end={Math.min(total, page * limit)} 
                    total={total} 
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  // --- Desktop Rendering ---
  if (!isLoading && data.length === 0) {
    return <DataEmpty title={emptyMessage} size="md" />
  }

  return (
    <div
      ref={tableContainerRef}
      className="relative rounded-[var(--ui-card-radius,var(--ui-radius-md,8px))] border-[length:var(--ui-border-width,1px)] border-solid border-[color:var(--color-border)] bg-[var(--color-card)] text-[color:var(--color-card-foreground)] shadow-[var(--ui-card-shadow,var(--ui-shadow-sm))]"
    >
      {/* Floating Clone Header */}
      {!disableFloatingHeader && (
        <div
          className="sticky z-25 h-0 overflow-visible w-full pointer-events-none"
          style={{ top: `${stuckHeaderHeight - 1}px` }}
        >
          <div
            className={cn(
              "w-full transition-opacity duration-150 ease-out",
              showFloatingHeader
                ? "opacity-100 pointer-events-auto"
                : "opacity-0 pointer-events-none"
            )}
          >
            <div
              ref={floatingScrollWrapperRef}
              className="w-full overflow-x-auto border-b border-[color:var(--color-border)] bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_4%)] shadow-sm"
              style={{ scrollbarWidth: 'none' }}
            >
              <table
                className="w-full text-left text-sm text-[color:var(--color-card-foreground)] table-fixed"
                style={{
                  width: tableWidth ? `${tableWidth}px` : '100%',
                  minWidth: tableWidth ? `${tableWidth}px` : undefined,
                }}
              >
                {colWidths.length > 0 && (
                  <colgroup>
                    {colWidths.map((w, idx) => (
                      <col key={idx} style={{ width: `${w}px`, minWidth: `${w}px`, maxWidth: `${w}px` }} />
                    ))}
                  </colgroup>
                )}
                <thead>
                  <TableRow className="border-b-0 hover:bg-transparent">
                    {renderTableHeaderCells(true)}
                  </TableRow>
                </thead>
              </table>
            </div>
          </div>
        </div>
      )}

      <Table
        bare
        ref={tableRef}
        wrapperClassName="rounded-t-[calc(var(--ui-card-radius,var(--ui-radius-md,8px))-1px)] [&_thead>tr:first-child>th:first-child]:rounded-tl-[calc(var(--ui-card-radius,var(--ui-radius-md,8px))-1px)] [&_thead>tr:first-child>th:last-child]:rounded-tr-[calc(var(--ui-card-radius,var(--ui-radius-md,8px))-1px)]"
      >
        <TableHeader ref={theadRef}>
          <TableRow>
            {renderTableHeaderCells(false)}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: Math.min(limit || 5, 5) }).map((_, rIdx) => (
              renderSkeletonRow ? (
                <React.Fragment key={rIdx}>{renderSkeletonRow()}</React.Fragment>
              ) : (
                <TableRow key={rIdx} className="border-b border-[color:var(--color-border)] last:border-0 h-[64px]">
                  {columns.map((col, cIdx) => (
                    <TableCell key={col.key || cIdx} className="p-3.5 align-middle">
                      {cIdx === 0 ? (
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-9 w-9 rounded-lg flex-none" />
                          <div className="flex flex-col gap-1.5 w-full max-w-[220px]">
                            <Skeleton className="h-4 w-3/4 rounded" />
                            <Skeleton className="h-3 w-1/2 rounded" />
                          </div>
                        </div>
                      ) : cIdx === columns.length - 1 ? (
                        <div className="flex justify-end">
                          <Skeleton className="h-7 w-7 rounded-md" />
                        </div>
                      ) : (
                        <Skeleton className={cn("h-4 rounded", cIdx === 2 || cIdx === 3 ? "w-16 h-5 rounded-full" : "w-28")} />
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              )
            ))
          ) : isGrouped && groups ? (
            groups.map((g) => {
              const isCollapsed = collapsedGroups[g.key]
              return (
              <React.Fragment key={g.key}>
                <TableRow 
                  className="bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_2%)] hover:bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_2%)] cursor-pointer"
                  onClick={() => toggleGroup(g.key)}
                >
                  <TableCell colSpan={columns.length} className="py-2 text-[13px] font-semibold text-[color:var(--color-foreground)]">
                    <div className="flex items-center gap-2">
                      <Icon name={isCollapsed ? 'chevronRight' : 'chevronDown'} size={16} className="text-[color:var(--color-muted-foreground)] flex-none" />
                      {g.label} <span className="font-normal text-[color:var(--color-muted-foreground)]">({g.items.length})</span>
                    </div>
                  </TableCell>
                </TableRow>
                {!isCollapsed && g.items.map((item, idx) => (
                  <React.Fragment key={idx}>
                    {renderDesktopRow(item)}
                  </React.Fragment>
                ))}
              </React.Fragment>
            )})
          ) : (
            sortedData.map((item, idx) => (
              <React.Fragment key={idx}>
                {renderDesktopRow(item)}
              </React.Fragment>
            ))
          )}
        </TableBody>
      </Table>
      {renderPaginationFooter()}
    </div>
  )
}
