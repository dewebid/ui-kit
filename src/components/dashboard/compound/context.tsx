import * as React from 'react'

export type DashboardTheme = 'light' | 'dark' | 'auto'
export type DashboardVariant = 'standard' | 'rounded' | 'floating' | 'rtl'

export interface DashboardContextValue {
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  isMobile: boolean
  theme: DashboardTheme
  variant: DashboardVariant
}

const DashboardContext = React.createContext<DashboardContextValue | undefined>(undefined)

export function useDashboardContext() {
  const context = React.useContext(DashboardContext)
  if (!context) {
    throw new Error('Dashboard components must be used within a <Dashboard> wrapper.')
  }
  return context
}

export { DashboardContext }
