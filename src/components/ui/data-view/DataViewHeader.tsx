import * as React from 'react'
import { ActionBar, type ActionBarItem } from '../action-bar'
import { Input } from '../input'
import { Select } from '../form-advanced'
import { SelectGroup } from '../form'
import { ButtonIcon } from '../button-icon'
import { Icon } from '../../../lib/icon/engine'
import { useDataViewContext } from './DataView'
import type { DataViewSchema, SortConfig, FilterNode, FilterGroup, FilterRule } from '@deweb/dev-kit'
import { Button } from '../button'
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from '../dropdown'
import { Modal } from '../modal'
import { cn } from '../../../lib/utils'

import { DataViewFilter } from './DataViewFilter'

export interface DataViewHeaderProps {
  isStuck?: boolean
  actions?: ActionBarItem[]
  filters?: ActionBarItem[]
  searchPlaceholder?: string
  hideSearch?: boolean
  hideViewSwitcher?: boolean
  availableViews?: Array<{ id: string; icon: string; label: string }>
  schema?: DataViewSchema
  /** Jika diisi, ActionBar akan dirender ke dalam elemen dengan ID ini menggunakan React Portal */
  portalTargetId?: string
  /** Ukuran seragam untuk komponen Action Bar (default: auto) */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'auto'
}

export function DataViewHeader({
  isStuck,
  actions,
  filters = [],
  searchPlaceholder = 'Cari...',
  hideSearch = false,
  hideViewSwitcher = false,
  availableViews: customViews,
  schema,
  portalTargetId,
  size = 'auto',
}: DataViewHeaderProps) {
  const {
    viewMode,
    setViewMode,
    availableViews: contextViews = [],
    searchInput,
    setSearchInput,
    groupBy,
    setGroupBy,
    sorts,
    setSorts,
    filters: activeFilters = {},
    setFilters,
    advancedFilters,
    setAdvancedFilters
  } = useDataViewContext()

  const [isDesktop, setIsDesktop] = React.useState(typeof window !== 'undefined' ? window.innerWidth >= 768 : true)
  React.useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const finalSize = size === 'auto' 
    ? (isStuck ? 'sm' : (isDesktop ? 'md' : 'sm')) 
    : (isStuck && size === 'md' ? 'sm' : size);
  const availableViews = customViews || (contextViews.length > 0 ? contextViews : [{ id: 'list', icon: 'list', label: 'List' }])

  // Build View Switcher Item
  const viewSwitcherItem: ActionBarItem | undefined = hideViewSwitcher || availableViews.length <= 1
    ? undefined
    : {
      id: 'view-switcher',
      node: (
        <SelectGroup
          size={(finalSize === 'md' ? 'normal' : finalSize) as any}
          iconOnly={true}
          value={viewMode}
          onChange={(val) => setViewMode(val as any)}
          options={availableViews.map((v) => ({
            value: v.id,
            label: <Icon name={v.icon} size={finalSize === 'xs' ? 13 : finalSize === 'sm' ? 16 : 18} />,
            color: 'primary'
          }))}
        />
      ),
    }

  const [isFilterOpen, setIsFilterOpen] = React.useState(false)
  const [tempFilter, setTempFilter] = React.useState<FilterNode | undefined>()
  const [tempGroupBy, setTempGroupBy] = React.useState<string>('none')
  const [tempSortField, setTempSortField] = React.useState<string>('none')
  const [tempSortOrder, setTempSortOrder] = React.useState<'asc' | 'desc'>('desc')
  const [isSummaryOpen, setIsSummaryOpen] = React.useState(false)

  // Build Dynamic Group By Item from Schema
  const groupableFields = schema?.fields?.filter(f => f.groupable) || []
  const groupOptions = [
    { name: 'Tidak dikelompokkan', value: 'none' },
    ...groupableFields.map(f => ({ name: f.label, value: f.id }))
  ]

  // Build Dynamic Sort By Item from Schema
  const sortableFields = schema?.fields?.filter(f => f.sortable) || []
  const sortOptions = [
    { name: 'Tidak diurutkan', value: 'none' },
    ...sortableFields.map(f => ({ name: f.label, value: f.id }))
  ]

  React.useEffect(() => {
    if (isFilterOpen) {
      let initialGroup: FilterGroup = advancedFilters && advancedFilters.type === 'group'
        ? JSON.parse(JSON.stringify(advancedFilters))
        : {
            type: 'group',
            id: Math.random().toString(36).substring(2, 9),
            logicalOperator: 'AND',
            children: []
          }

      if (activeFilters && typeof activeFilters === 'object') {
        Object.entries(activeFilters).forEach(([key, val]) => {
          const hasVal = val !== '' && val !== undefined && val !== null && (!Array.isArray(val) || val.length > 0)
          if (!hasVal) return

          const exists = initialGroup.children.some(c => c.type === 'rule' && c.field === key)
          if (!exists) {
            const actualVal = Array.isArray(val) ? val[0] : val
            initialGroup.children.push({
              type: 'rule',
              id: `col-${key}-${Math.random().toString(36).substring(2, 7)}`,
              field: key,
              operator: '=',
              value: actualVal
            })
          }
        })
      }

      setTempFilter(initialGroup.children.length > 0 ? initialGroup : advancedFilters)
      setTempGroupBy(groupBy || 'none')
      setTempSortField(sorts?.[0]?.field || 'none')
      setTempSortOrder(sorts?.[0]?.order || 'desc')
    }
  }, [isFilterOpen, advancedFilters, groupBy, sorts, activeFilters])

  const handleApplyFilter = () => {
    const cleanNode = (node: FilterNode): FilterNode | undefined => {
      if (node.type === 'rule') {
        return node;
      } else {
        const seen = new Set<string>();
        const newChildren: FilterNode[] = [];
        for (const child of (node.children || [])) {
          if (child.type === 'rule') {
            const key = `${child.field}|${child.operator}|${child.value}`;
            if (!seen.has(key)) {
              seen.add(key);
              newChildren.push(child);
            }
          } else {
            const cleanedChild = cleanNode(child);
            if (cleanedChild) newChildren.push(cleanedChild);
          }
        }
        // If a group ends up empty, don't include it unless it's the root (but root handles undefined gracefully)
        if (newChildren.length === 0) return undefined;
        return { ...node, children: newChildren };
      }
    };

    const finalFilter = tempFilter ? cleanNode(tempFilter) : undefined;
    setAdvancedFilters(finalFilter)
    setGroupBy(tempGroupBy)
    if (tempSortField === 'none') {
      setSorts?.([])
    } else {
      setSorts?.([{ field: tempSortField, order: tempSortOrder }])
    }

    // Sinkronkan column filters jika aturan di advanced modal diubah atau dihapus
    if (setFilters && activeFilters) {
      const updatedFilters = { ...activeFilters }
      Object.keys(updatedFilters).forEach(key => {
        const rule = finalFilter?.type === 'group'
          ? (finalFilter.children.find(c => c.type === 'rule' && c.field === key) as FilterRule | undefined)
          : undefined
        if (rule) {
          updatedFilters[key] = rule.value
        } else {
          if (updatedFilters[key]) {
            updatedFilters[key] = Array.isArray(updatedFilters[key]) ? [] : ''
          }
        }
      })
      setFilters?.(updatedFilters)
    }

    // Update tempFilter to reflect the cleaned version
    if (isFilterOpen) {
      setTempFilter(finalFilter)
    }
    setIsFilterOpen(false)
  }

  const handleResetFilter = () => {
    setTempFilter(undefined)
    setTempGroupBy('none')
    setTempSortField('none')
    setTempSortOrder('desc')
  }

  // ----------------------------------------------------
  // FILTER SUMMARIZATION LOGIC
  // ----------------------------------------------------
  const summarizeNode = React.useCallback((node: FilterNode): string => {
    if (node.type === 'rule') {
      const fieldObj = schema?.fields?.find((f: any) => f.id === node.field);
      const fieldLabel = fieldObj?.label || node.field;
      let opLabel: string = node.operator;
      if (node.operator === 'ilike') opLabel = 'Mengandung';
      if (node.operator === 'not ilike') opLabel = 'Tidak Mengandung';
      if (node.operator === '=') opLabel = '=';
      if (node.operator === '!=') opLabel = '!=';
      if (node.operator === 'between') opLabel = 'Antara';

      let valLabel = node.value;
      if (fieldObj?.type === 'enum' && fieldObj.options) {
        valLabel = fieldObj.options.find((o: any) => o.value === node.value)?.label || node.value;
      } else if (node.operator === 'between' && Array.isArray(node.value)) {
        valLabel = `${node.value[0]} & ${node.value[1]}`;
      }

      return `${fieldLabel} ${opLabel} "${valLabel}"`;
    } else {
      if (!node.children || node.children.length === 0) return '';
      const childStrs = node.children.map(c => summarizeNode(c)).filter(s => s !== '');
      if (childStrs.length === 0) return '';
      if (childStrs.length === 1) return childStrs[0];
      const joiner = node.logicalOperator === 'AND' ? ' DAN ' : ' ATAU ';
      return `(${childStrs.join(joiner)})`;
    }
  }, [schema]);

  const handleRemoveFilterChild = (childId: string) => {
    if (!advancedFilters || advancedFilters.type !== 'group') return;
    const newChildren = advancedFilters.children.filter(c => c.id !== childId);
    if (newChildren.length === 0) {
      setAdvancedFilters(undefined);
      setTempFilter(undefined);
    } else {
      const newFilter = { ...advancedFilters, children: newChildren };
      setAdvancedFilters(newFilter);
      setTempFilter(newFilter);
    }
  }

  const activeFilterChips = React.useMemo(() => {
    const chips: React.ReactNode[] = [];

    if (advancedFilters && advancedFilters.type === 'group') {
      advancedFilters.children.forEach(child => {
        chips.push(
          <div key={child.id} className="flex min-w-0 items-center gap-1 rounded-md bg-[var(--color-secondary)] py-0.5 pl-2 pr-1 text-[13px] text-[color:var(--color-secondary-foreground)] whitespace-nowrap">
            <span className="truncate">{summarizeNode(child)}</span>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleRemoveFilterChild(child.id); }}
              className="flex h-[18px] w-[18px] shrink-0 flex-none items-center justify-center rounded-full text-[color:var(--color-secondary-foreground)] opacity-80 hover:opacity-100 hover:bg-white/20 focus:outline-none transition-colors cursor-pointer"
            >
              <Icon name="close" size={11} />
            </button>
          </div>
        );
      });
    }

    // Include active column filters from table headers
    if (activeFilters && typeof activeFilters === 'object') {
      Object.entries(activeFilters).forEach(([key, val]) => {
        const hasVal = val !== '' && val !== undefined && val !== null && (!Array.isArray(val) || val.length > 0)
        if (!hasVal) return

        // Skip if already in advancedFilters
        const isAlreadyInAdvanced = advancedFilters && advancedFilters.type === 'group' &&
          advancedFilters.children.some(c => c.type === 'rule' && c.field === key)
        if (isAlreadyInAdvanced) return

        const fieldDef = schema?.fields?.find((f: any) => f.id === key)
        const fieldLabel = fieldDef?.label || key
        let valLabel = ''
        if (Array.isArray(val)) {
          valLabel = val.map((v: any) => fieldDef?.options?.find((o: any) => o.value === v)?.label || v).join(', ')
        } else {
          valLabel = fieldDef?.options?.find((o: any) => o.value === val)?.label || String(val)
        }

        chips.push(
          <div key={`col-filter-${key}`} className="flex min-w-0 items-center gap-1 rounded-md bg-[var(--color-secondary)] py-0.5 pl-2 pr-1 text-[13px] text-[color:var(--color-secondary-foreground)] whitespace-nowrap">
            <span className="truncate">{fieldLabel}: {valLabel}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (setFilters) {
                  setFilters({
                    ...activeFilters,
                    [key]: Array.isArray(val) ? [] : ''
                  });
                }
              }}
              className="flex h-[18px] w-[18px] shrink-0 flex-none items-center justify-center rounded-full text-[color:var(--color-secondary-foreground)] opacity-80 hover:opacity-100 hover:bg-white/20 focus:outline-none transition-colors cursor-pointer"
            >
              <Icon name="close" size={11} />
            </button>
          </div>
        );
      });
    }

    if (groupBy && groupBy !== 'none') {
      const label = groupOptions.find(o => o.value === groupBy)?.name || groupBy;
      chips.push(
        <div key="groupBy" className="flex min-w-0 items-center gap-1 rounded-md bg-[var(--color-secondary)] py-0.5 pl-2 pr-1 text-[13px] text-[color:var(--color-secondary-foreground)] whitespace-nowrap">
          <span className="truncate">Grup: {label}</span>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setGroupBy?.('none'); }}
            className="flex h-[18px] w-[18px] shrink-0 flex-none items-center justify-center rounded-full text-[color:var(--color-secondary-foreground)] opacity-80 hover:opacity-100 hover:bg-white/20 focus:outline-none transition-colors cursor-pointer"
          >
            <Icon name="close" size={11} />
          </button>
        </div>
      );
    }

    if (sorts && sorts.length > 0) {
      sorts.forEach((sort, idx) => {
        const label = sortOptions.find(o => o.value === sort.field)?.name || sort.field;
        chips.push(
          <div key={`sort-${idx}`} className="flex min-w-0 items-center gap-1 rounded-md bg-[var(--color-secondary)] py-0.5 pl-2 pr-1 text-[13px] text-[color:var(--color-secondary-foreground)] whitespace-nowrap">
            <span className="truncate">Urut: {label}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSorts?.(sorts.filter((_, i) => i !== idx));
              }}
              className="flex h-[18px] w-[18px] shrink-0 flex-none items-center justify-center rounded-full text-[color:var(--color-secondary-foreground)] opacity-80 hover:opacity-100 hover:bg-white/20 focus:outline-none transition-colors cursor-pointer"
            >
              <Icon name="close" size={11} />
            </button>
          </div>
        );
      });
    }

    if (chips.length === 0) return null;

    if (chips.length > 2) {
      return (
        <div className="flex items-center gap-1.5 px-1 h-full min-w-0 max-w-[250px]">
          <div className="flex min-w-0 items-center gap-1 rounded-md bg-[var(--color-secondary)] py-0.5 px-2 text-[13px] font-medium text-[color:var(--color-secondary-foreground)] whitespace-nowrap">
            {chips.length} Filter Aktif
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-1.5 px-1 h-full min-w-0 max-w-[300px]">
        {chips}
      </div>
    );
  }, [advancedFilters, summarizeNode, groupBy, groupOptions, sorts, sortOptions, setGroupBy, setSorts, activeFilters, setFilters, schema]);

  // Build Search Item
  const searchItem: ActionBarItem | undefined = hideSearch
    ? undefined
    : {
      id: 'search',
      node: (
        <>
          <Input
            placeholder={searchPlaceholder}
            icon={(props) => <Icon name="search" {...props} />}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            size={finalSize}
            className={cn("w-full transition-all", activeFilterChips ? "sm:w-[450px]" : "sm:w-64")}
            buttonInsideRight={
              <div className="flex items-center">
                {activeFilterChips}
                <Button
                  variant="ghost"
                  color="muted"
                  size="icon"
                  onClick={() => setIsFilterOpen(true)}
                  title="Filter Lanjutan"
                >
                  <Icon name="slidersHorizontal" size={finalSize === 'sm' ? 16 : 18} />
                </Button>
              </div>
            }
          />
          <Modal
            isOpen={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
            layout="header_body_footer"
            title="Filter Lanjutan"
            maxWidth="2xl"
            body={
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                  <div className="text-[14px] font-semibold text-[color:var(--color-foreground)]">
                    Kondisi Filter
                  </div>
                  <div className="px-4">
                    <DataViewFilter schema={schema} value={tempFilter} onChange={setTempFilter} />
                  </div>
                </div>

                {(groupableFields.length > 0 || sortableFields.length > 0) && (
                  <div className="flex flex-col gap-3 mt-2">
                    <div className="py-3 flex flex-col gap-3">
                      {groupableFields.length > 0 && (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-[14px] font-semibold text-[color:var(--color-foreground)]">
                            <Icon name="layers" size={16} className="text-[color:var(--color-muted-foreground)]" />
                            Pengelompokan (Group By)
                          </div>
                          <Select
                            size="sm"
                            value={tempGroupBy}
                            onChange={(val) => setTempGroupBy(val)}
                            options={groupOptions}
                            className="w-[200px]"
                          />
                        </div>
                      )}
                      {sortableFields.length > 0 && (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-[14px] font-semibold text-[color:var(--color-foreground)]">
                            <Icon name="arrowUpDown" size={16} className="text-[color:var(--color-muted-foreground)]" />
                            Pengurutan (Sort By)
                          </div>
                          <div className="flex items-center gap-2">
                            <Select
                              size="sm"
                              value={tempSortField}
                              onChange={(val) => setTempSortField(val)}
                              options={sortOptions}
                              className="w-[160px]"
                            />
                            {tempSortField !== 'none' && (
                              <Select
                                size="sm"
                                value={tempSortOrder}
                                onChange={(val) => setTempSortOrder(val as any)}
                                options={[
                                  { name: 'Menaik', value: 'asc' },
                                  { name: 'Menurun', value: 'desc' }
                                ]}
                                className="w-[120px]"
                              />
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {(() => {
                  const hasConditions = !!(
                    (tempFilter && 'children' in tempFilter && tempFilter.children.length > 0) ||
                    (tempFilter && !('children' in tempFilter))
                  );
                  const hasQuerySummary = searchInput || hasConditions || (tempGroupBy && tempGroupBy !== 'none') || (tempSortField && tempSortField !== 'none');

                  if (!hasQuerySummary) return null;

                  return (
                    <div className="mb-4">
                      <div
                        className="flex items-center gap-4 cursor-pointer opacity-70 hover:opacity-100 transition-opacity"
                        onClick={() => setIsSummaryOpen(!isSummaryOpen)}
                      >
                        <div className="h-px flex-1 bg-[color:var(--color-border)]"></div>
                        <span className="text-[11px] font-medium text-[color:var(--color-text-color)] tracking-wider uppercase">
                          {isSummaryOpen ? 'Sembunyikan Ringkasan Kueri' : 'Lihat Ringkasan Kueri'}
                          <Icon name={isSummaryOpen ? 'chevronUp' : 'chevronDown'} size={12} className="inline ml-1 -mt-0.5" />
                        </span>
                        <div className="h-px flex-1 bg-[color:var(--color-border)]"></div>
                      </div>

                      {isSummaryOpen && (
                        <div className="mt-4 p-3 bg-[color:var(--color-secondary)]/10 rounded-lg border border-[color:var(--color-border)] text-[12px] text-[color:var(--color-text-color)] flex gap-2 items-start">
                          <Icon name="info" size={16} className="mt-0.5 shrink-0 text-brand" />
                          <div>
                            Menampilkan data
                            {searchInput ? <strong> dengan kata kunci "{searchInput}"</strong> : ''}
                            {(() => {
                              const summary = tempFilter ? summarizeNode(tempFilter) : '';
                              return summary ? <span>, di mana <strong>{summary}</strong></span> : '';
                            })()}
                            {tempGroupBy && tempGroupBy !== 'none' ? (
                              <span>, dikelompokkan berdasarkan <strong>{groupOptions.find(o => o.value === tempGroupBy)?.name || tempGroupBy}</strong></span>
                            ) : ''}
                            {tempSortField && tempSortField !== 'none' ? (
                              <span>, diurutkan berdasarkan <strong>{sortOptions.find(o => o.value === tempSortField)?.name || tempSortField}</strong> ({tempSortOrder === 'asc' ? 'Menaik' : 'Menurun'})</span>
                            ) : ''}
                            .
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

              </div>
            }
            footer={
              <div className="flex justify-between w-full">
                <Button variant="ghost" onClick={() => setIsFilterOpen(false)}>
                  Batal
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleResetFilter} className="text-[color:var(--color-danger)] border-[color:var(--color-danger)]/30 hover:bg-[color:var(--color-danger)]/10">
                    Reset
                  </Button>
                  <Button variant="primary" onClick={handleApplyFilter}>
                    Terapkan
                  </Button>
                </div>
              </div>
            }
          />
        </>
      ),
    }

  const { filters: filterState, setFilters: setFilterState } = useDataViewContext()

  // Build Dynamic Filter Items from Schema (Enum fields only for now)
  const filterableEnumFields = schema?.fields?.filter(f => f.filterable && f.type === 'enum' && f.options) || []
  const dynamicFilterItems: ActionBarItem[] = filterableEnumFields.map(f => {
    const options = [{ name: `Semua ${f.label}`, value: '' }, ...(f.options?.map(o => ({ name: o.label, value: o.value })) || [])]
    return {
      id: `filter-${f.id}`,
      node: (
        <Select
          value={filterState[f.id] || ''}
          onChange={(val) => setFilterState({ [f.id]: val })}
          options={options}
          className="min-w-[160px]"
          size={(finalSize === 'xl' ? 'lg' : finalSize) as any}
        />
      ),
      dropdownNode: (
        <Select
          value={filterState[f.id] || ''}
          onChange={(val) => setFilterState({ [f.id]: val })}
          options={options}
          className="min-w-[200px]"
          size={(finalSize === 'xl' ? 'lg' : finalSize) as any}
        />
      ),
      dropdownLabel: `Filter ${f.label}`,
      dropdownIcon: 'filter'
    }
  })

  // Combine dynamic items with user-provided filters
  const combinedFilters = [
    ...(filters || []),
    ...dynamicFilterItems,
  ]

  return (
    <ActionBar
      size={finalSize}
      isStuck={isStuck}
      actions={actions}
      search={searchItem}
      filters={combinedFilters}
      views={viewSwitcherItem ? [viewSwitcherItem] : []}
      portalTargetId={portalTargetId}
    />
  )
}
