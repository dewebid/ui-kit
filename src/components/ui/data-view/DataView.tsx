import * as React from 'react'
import type { FilterNode } from '@deweb/dev-kit'

export interface DataViewContextValue {
  viewMode: string
  setViewMode: (mode: string) => void
  
  availableViews: Array<{ id: string; icon: string; label: string }>
  registerView: (view: { id: string; icon?: string; label?: string }) => void
  
  page: number
  setPage: (page: number) => void
  limit: number
  setLimit: (limit: number) => void
  totalData?: number
  
  search: string
  searchInput: string
  setSearchInput: (val: string) => void
  
  filters: Record<string, any>
  setFilters: (filters: Record<string, any>) => void
  
  advancedFilters?: FilterNode
  setAdvancedFilters: React.Dispatch<React.SetStateAction<FilterNode | undefined>>
  
  sorts?: any[]
  setSorts?: (sorts: any[]) => void
  
  groupBy?: string
  setGroupBy?: (groupBy: string) => void
  
  data: any[]
  isLoading?: boolean
}

const DataViewContext = React.createContext<DataViewContextValue | undefined>(undefined)

export function useDataViewContext() {
  const context = React.useContext(DataViewContext)
  if (!context) {
    throw new Error('DataView components must be rendered within a DataView provider')
  }
  return context
}

export interface DataViewProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'data'> {
  state: Omit<DataViewContextValue, 'data' | 'availableViews' | 'registerView'>
  data: any[]
  totalData?: number
  isLoading?: boolean
}

import { cn } from '../../../lib/utils'

export const STANDARD_VIEW_METADATA: Record<string, { icon: string; label: string }> = {
  list: { icon: 'list', label: 'List' },
  table: { icon: 'table', label: 'Tabel' },
  grid: { icon: 'grid', label: 'Grid' },
  kanban: { icon: 'kanban', label: 'Kanban' },
  pivot: { icon: 'pivot', label: 'Pivot' },
  calendar: { icon: 'calendar', label: 'Kalender' },
}

export function DataView({ state, data, totalData, isLoading, children, className, ...props }: DataViewProps) {
  const [registeredViews, setRegisteredViews] = React.useState<Array<{ id: string; icon: string; label: string }>>([])

  const registerView = React.useCallback((view: { id: string; icon?: string; label?: string }) => {
    setRegisteredViews((prev) => {
      if (prev.some((v) => v.id === view.id)) return prev
      const meta = STANDARD_VIEW_METADATA[view.id] || { icon: 'rows3', label: view.id }
      return [...prev, {
        id: view.id,
        icon: view.icon || meta.icon,
        label: view.label || meta.label
      }]
    })
  }, [])

  const contextValue = React.useMemo(() => ({
    ...state,
    availableViews: registeredViews,
    registerView,
    data,
    totalData,
    isLoading: isLoading !== undefined ? isLoading : Boolean((state as any)?.isLoading),
  }), [state, registeredViews, registerView, data, totalData, isLoading])

  return (
    <DataViewContext.Provider value={contextValue}>
      <div className={cn('flex flex-col', className)} {...props}>
        {children}
      </div>
    </DataViewContext.Provider>
  )
}
