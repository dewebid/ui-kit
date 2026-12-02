import * as React from 'react'
import { cn } from '../../../lib/utils'
import { useDashboardContext } from './context'

export interface DashboardSidebarProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode
}

export const DashboardSidebar = React.forwardRef<HTMLElement, DashboardSidebarProps>(
  ({ className, children, style, ...props }, ref) => {
    const { sidebarOpen, isMobile, theme, variant, setSidebarOpen } = useDashboardContext()

    // Base classes copied from AppShell logic
    const sidebarWidth = sidebarOpen ? 'w-[240px]' : 'w-[68px]'
    const sidebarBgClass = 'bg-[color:var(--color-sidebar)]'
    
    let sidebarBaseClasses = ''

    if (variant === 'standard') {
      sidebarBaseClasses = `border-r border-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)] transition-[width] duration-150 ${sidebarBgClass}`
    } else if (variant === 'rtl') {
      sidebarBaseClasses = `border-l border-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)] transition-[width] duration-150 ${sidebarBgClass}`
    } else if (variant === 'rounded') {
      sidebarBaseClasses = `transition-[width] duration-150 border-r border-transparent ${sidebarBgClass}`
    } else if (variant === 'floating') {
      sidebarBaseClasses = `rounded-xl shadow-sm transition-all duration-150 m-3 ${sidebarBgClass} border border-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)]`
    }

    if (isMobile) {
      sidebarBaseClasses += ` absolute inset-y-0 ${variant === 'rtl' ? 'right-0' : 'left-0'} z-50 shadow-xl`
      sidebarBaseClasses += sidebarOpen ? ' w-[240px]' : (variant === 'rtl' ? ' w-0 translate-x-full' : ' w-0 -translate-x-full')
    } else {
      sidebarBaseClasses += ` flex flex-none flex-col overflow-hidden text-sidebar-foreground ${sidebarWidth}`
    }

    return (
      <>
        {/* Mobile Overlay */}
        {isMobile && sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-zinc-950/20 backdrop-blur-sm transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          ref={ref}
          className={cn(sidebarBaseClasses, "relative flex flex-none flex-col overflow-hidden text-sidebar-foreground", className)}
          style={{
            backgroundColor: 'var(--color-sidebar, #18181b)',
            color: 'var(--color-sidebar-foreground, #fafafa)',
            ...(theme === 'dark' ? { '--color-sidebar-foreground': '#ffffff' } : {}),
            ...style,
          } as React.CSSProperties}
          {...props}
        >
          {children}
        </aside>
      </>
    )
  }
)
DashboardSidebar.displayName = 'Dashboard.Sidebar'
