import React from 'react'
import { cn } from '../../lib/utils'

export type MegamenuWidth = 'full' | 'wrapper' | 'auto' | 'custom'

export interface MegamenuProps {
  width?: MegamenuWidth
  customWidth?: string
  columns?: number
  children: React.ReactNode
  className?: string
}

export function Megamenu({ 
  width = 'auto', 
  customWidth, 
  columns = 1, 
  children,
  className = ''
}: MegamenuProps) {
  
  // Compute width styles based on mode
  let widthClass = ''
  let style: React.CSSProperties = {}
  
  if (width === 'full') {
    widthClass = '!fixed !left-0 !w-screen !transform-none px-4 sm:px-6 lg:px-8'
  } else if (width === 'wrapper') {
    widthClass = '!fixed !left-1/2 !w-full !max-w-[1400px] !-translate-x-1/2 px-4 sm:px-6 lg:px-8'
  } else if (width === 'custom' && customWidth) {
    style = { width: customWidth }
  } else {
    // auto
    widthClass = 'min-w-[400px]'
  }

  return (
    <div 
      className={cn(
        "bg-[var(--color-background)] border-b md:border border-[color:var(--color-border)] md:rounded-xl shadow-lg p-6 overflow-hidden", 
        widthClass,
        className
      )} 
      style={style}
    >
      <div 
        className="grid gap-8" 
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {children}
      </div>
    </div>
  )
}

