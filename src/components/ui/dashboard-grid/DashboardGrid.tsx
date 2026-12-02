import * as React from 'react'

export interface DashboardGridProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export const DashboardGrid = React.forwardRef<HTMLDivElement, DashboardGridProps>(({ className = '', children, ...props }, ref) => {
  return (
    <div ref={ref} className={`grid grid-cols-1 gap-4 lg:grid-cols-4 ${className}`} {...props}>
      {children}
    </div>
  )
})
DashboardGrid.displayName = 'DashboardGrid'
