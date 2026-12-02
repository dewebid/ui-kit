// @ts-nocheck
import * as React from 'react'
import { cn } from '../../../lib/utils'
import { useDashboardContext } from './context'

// -----------------------------
// DashboardMain
// -----------------------------
export interface DashboardMainProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

export const DashboardMain = React.forwardRef<HTMLDivElement, DashboardMainProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div 
        ref={ref} 
        id="deweb-dashboard-scroll"
        className={cn("flex-1 overflow-x-hidden overflow-y-auto flex flex-col [scrollbar-gutter:stable] [overflow-anchor:none]", className)} 
        {...props}
      >
        {children}
      </div>
    )
  }
)
DashboardMain.displayName = 'Dashboard.Main'


// -----------------------------
// DashboardSubNav
// -----------------------------
export interface DashboardSubNavProps extends React.HTMLAttributes<HTMLDivElement> {
  left?: React.ReactNode
  right?: React.ReactNode
  children?: React.ReactNode
  sticky?: boolean
  borderVariant?: 'solid' | 'subtle' | 'none'
}

export const DashboardSubNav = React.forwardRef<HTMLDivElement, DashboardSubNavProps>(
  ({ className, left, right, children, sticky, borderVariant = 'none', ...props }, ref) => {
    const borderClass = {
      none: 'border-b-0',
      subtle: 'border-b border-[color:var(--color-border)]/40',
      solid: 'border-b border-[color:var(--color-border)]',
    }[borderVariant] || 'border-b-0'

    return (
      <div 
        ref={ref}
        className={cn(
          "px-6 md:px-8 py-2 md:py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--color-background)]",
          borderClass,
          sticky && "sticky top-0 z-20",
          className
        )}
        {...props}
      >
        {children ? (
          children
        ) : (
          <>
            <div className="flex items-center gap-3">{left}</div>
            {right && <div className="flex items-center gap-2">{right}</div>}
          </>
        )}
      </div>
    )
  }
)
DashboardSubNav.displayName = 'Dashboard.SubNav'


// -----------------------------
// DashboardHeader
// -----------------------------
export interface DashboardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

export const DashboardHeader = React.forwardRef<HTMLDivElement, DashboardHeaderProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <header 
        ref={ref}
        className={cn("flex h-9 md:h-14 flex-none items-center justify-between border-b border-[color:var(--color-border)] bg-[var(--color-background)] px-6", className)}
        {...props}
      >
        {children}
      </header>
    )
  }
)
DashboardHeader.displayName = 'Dashboard.Header'


// -----------------------------
// DashboardMainContent
// -----------------------------
export interface DashboardMainContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

export const DashboardMainContent = React.forwardRef<HTMLDivElement, DashboardMainContentProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <main 
        ref={ref}
        className={cn("flex-1 flex flex-col px-6 md:px-8 pt-3 pb-6", className)}
        {...props}
      >
        {children}
      </main>
    )
  }
)
DashboardMainContent.displayName = 'Dashboard.MainContent'


// -----------------------------
// DashboardMainFooter
// -----------------------------
export interface DashboardMainFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

export const DashboardMainFooter = React.forwardRef<HTMLDivElement, DashboardMainFooterProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <footer 
        ref={ref}
        className={cn("flex-none border-t border-[color:var(--color-border)] bg-[var(--color-background)] p-4 md:p-6", className)}
        {...props}
      >
        {children}
      </footer>
    )
  }
)
DashboardMainFooter.displayName = 'Dashboard.MainFooter'
