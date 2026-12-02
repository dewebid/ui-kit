// @ts-nocheck
import * as React from 'react'
import { cn } from '../../lib/utils'
import { Icon } from '../../lib/icon/engine'
import { ButtonIcon } from '../ui/button-icon'

// ==========================================
// 1. DataView (Wrapper Utama)
// ==========================================
export type DataViewWidth = 'full' | 'wide' | 'narrow'

const WIDTH_CLASS: Record<DataViewWidth, string> = {
  full: '',
  wide: 'max-w-6xl mx-auto w-full',
  narrow: 'max-w-3xl mx-auto w-full',
}

const DataViewWidthContext = React.createContext<DataViewWidth>('full')

export interface DataViewProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: DataViewWidth
}

export const DataView = React.forwardRef<HTMLDivElement, DataViewProps>(
  ({ className, width = 'full', children, ...props }, ref) => {
    return (
      <DataViewWidthContext.Provider value={width}>
        <div ref={ref} className={cn("flex flex-col w-full gap-4", className)} {...props}>
          {children}
        </div>
      </DataViewWidthContext.Provider>
    )
  }
)
DataView.displayName = 'DataView'

// ==========================================
// 2. DataViewHead
// ==========================================
import { DashboardHead, type DashboardHeadProps } from './dashboard-head'

export interface DataViewHeadProps extends Omit<DashboardHeadProps, 'badge' | 'bottom'> {}

export const DataViewHead = React.forwardRef<HTMLDivElement, DataViewHeadProps>(
  ({ className, bordered, ...props }, ref) => {
    const width = React.useContext(DataViewWidthContext)
    const showBorder = bordered ?? width !== 'full'
    
    return (
      <DashboardHead 
        ref={ref} 
        bordered={showBorder}
        className={cn(WIDTH_CLASS[width], className)} 
        {...props} 
      />
    )
  }
)
DataViewHead.displayName = 'DataViewHead'

// ==========================================
// 3. DataViewActionBar
// ==========================================
export interface DataViewActionBarProps extends React.HTMLAttributes<HTMLDivElement> {
  left?: React.ReactNode
  center?: React.ReactNode
  right?: React.ReactNode
}

export const DataViewActionBar = React.forwardRef<HTMLDivElement, DataViewActionBarProps>(
  ({ left, center, right, className, ...props }, ref) => {
    const width = React.useContext(DataViewWidthContext)
    
    return (
      <div ref={ref} className={cn("flex flex-wrap items-center justify-between w-full gap-4", WIDTH_CLASS[width], className)} {...props}>
        {/* Sisi Kiri: Biasanya Action Buttons (Tambah, Export) atau Search */}
        {left && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {left}
          </div>
        )}
        
        {/* Sisi Tengah: Fleksibel, misal untuk Search bar yang besar atau filter utama */}
        {center && (
          <div className="flex-1 flex flex-wrap items-center justify-center gap-2 min-w-[200px]">
            {center}
          </div>
        )}
        
        {/* Sisi Kanan: Biasanya View Switcher (SegmentedControl), Filter kompleks, Sort */}
        {right && (
          <div className="flex flex-wrap items-center gap-2 shrink-0 ml-auto">
            {right}
          </div>
        )}
      </div>
    )
  }
)
DataViewActionBar.displayName = 'DataViewActionBar'

// ==========================================
// 4. DataViewContent
// ==========================================
export interface DataViewContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export const DataViewContent = React.forwardRef<HTMLDivElement, DataViewContentProps>(
  ({ className, ...props }, ref) => {
    const width = React.useContext(DataViewWidthContext)
    
    return (
      <div ref={ref} className={cn("w-full flex flex-col gap-4", WIDTH_CLASS[width], className)} {...props} />
    )
  }
)
DataViewContent.displayName = 'DataViewContent'
