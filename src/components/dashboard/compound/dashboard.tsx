import * as React from 'react'
import { cn } from '../../../lib/utils'
import { DashboardContext, useDashboardContext, type DashboardTheme, type DashboardVariant } from './context'

export interface DashboardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: DashboardVariant
  theme?: DashboardTheme
  defaultSidebarOpen?: boolean
  onSidebarChange?: (open: boolean) => void
  sidebarOpen?: boolean
}

export const DashboardRoot = React.forwardRef<HTMLDivElement, DashboardProps>(
  ({ 
    variant = 'standard', 
    theme = 'auto', 
    defaultSidebarOpen = true, 
    onSidebarChange,
    sidebarOpen: controlledSidebarOpen,
    className, 
    children, 
    ...props 
  }, ref) => {
    
    // Internal state for uncontrolled mode
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(defaultSidebarOpen)
    const [isMobile, setIsMobile] = React.useState(false)

    // Handle responsive behavior
    React.useEffect(() => {
      const handleResize = () => {
        setIsMobile(window.innerWidth < 768)
        if (window.innerWidth < 768) {
          setIsSidebarOpen(false)
        } else {
          setIsSidebarOpen(defaultSidebarOpen)
        }
      }
      handleResize()
      window.addEventListener('resize', handleResize)
      return () => window.removeEventListener('resize', handleResize)
    }, [defaultSidebarOpen])

    // Use controlled value if provided, otherwise use internal state
    const currentSidebarOpen = controlledSidebarOpen !== undefined ? controlledSidebarOpen : isSidebarOpen

    const setSidebarOpen = React.useCallback((open: boolean) => {
      if (controlledSidebarOpen === undefined) {
        setIsSidebarOpen(open)
      }
      onSidebarChange?.(open)
    }, [controlledSidebarOpen, onSidebarChange])

    const toggleSidebar = React.useCallback(() => {
      setSidebarOpen(!currentSidebarOpen)
    }, [currentSidebarOpen, setSidebarOpen])

    const contextValue = React.useMemo(() => ({
      sidebarOpen: currentSidebarOpen,
      setSidebarOpen,
      toggleSidebar,
      isMobile,
      theme,
      variant
    }), [currentSidebarOpen, setSidebarOpen, toggleSidebar, isMobile, theme, variant])

    let layoutBaseClasses = 'flex h-screen w-full bg-background text-foreground transition-colors overflow-hidden relative'
    if (theme === 'dark') layoutBaseClasses += ' dark'
    if (theme === 'light') layoutBaseClasses += ' light'

    return (
      <DashboardContext.Provider value={contextValue}>
        <div 
          ref={ref} 
          className={cn(layoutBaseClasses, theme === 'dark' ? 'deweb-dark-scope' : '', className)}
          dir={variant === 'rtl' ? 'rtl' : undefined}
          {...props}
        >
          {children}
        </div>
      </DashboardContext.Provider>
    )
  }
)
DashboardRoot.displayName = 'Dashboard'

// -----------------------------
// DashboardLayout
// -----------------------------
export interface DashboardLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

export const DashboardLayout = React.forwardRef<HTMLDivElement, DashboardLayoutProps>(
  ({ className, children, ...props }, ref) => {
    const { variant } = useDashboardContext()

    let contentWrapperClasses = 'flex flex-1 flex-col overflow-hidden min-w-0'
    
    if (variant === 'rounded') {
      contentWrapperClasses = 'flex flex-1 flex-col overflow-hidden min-w-0 bg-[color:var(--color-background)] text-[color:var(--color-foreground)] rounded-2xl border border-[color:var(--color-border)] shadow-sm m-3 ml-0'
    } else if (variant === 'floating') {
      contentWrapperClasses = 'flex flex-1 flex-col overflow-hidden min-w-0 bg-[color:var(--color-background)] text-[color:var(--color-foreground)] rounded-2xl border border-[color:var(--color-border)] shadow-sm m-3'
    }

    return (
      <div ref={ref} className={cn(contentWrapperClasses, className)} {...props}>
        {children}
      </div>
    )
  }
)
DashboardLayout.displayName = 'Dashboard.Layout'
