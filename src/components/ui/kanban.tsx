import * as React from 'react'
import { cn } from '../../lib/utils'

export interface KanbanProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Kanban = React.forwardRef<HTMLDivElement, KanbanProps>(
  ({ className, children, onMouseDown, onMouseLeave, onMouseUp, onMouseMove, ...props }, ref) => {
    const containerRef = React.useRef<HTMLDivElement>(null)
    const isDown = React.useRef(false)
    const startX = React.useRef(0)
    const scrollLeft = React.useRef(0)

    React.useImperativeHandle(ref, () => containerRef.current as HTMLDivElement)

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
      if (onMouseDown) onMouseDown(e)
      isDown.current = true
      const container = containerRef.current
      if (!container) return
      // Tambahkan cursor grabbing agar lebih interaktif
      container.classList.add('cursor-grabbing')
      startX.current = e.pageX - container.offsetLeft
      scrollLeft.current = container.scrollLeft
    }

    const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
      if (onMouseLeave) onMouseLeave(e)
      isDown.current = false
      if (containerRef.current) containerRef.current.classList.remove('cursor-grabbing')
    }

    const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
      if (onMouseUp) onMouseUp(e)
      isDown.current = false
      if (containerRef.current) containerRef.current.classList.remove('cursor-grabbing')
    }

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      if (onMouseMove) onMouseMove(e)
      if (!isDown.current) return
      e.preventDefault()
      const container = containerRef.current
      if (!container) return
      const x = e.pageX - container.offsetLeft
      const walk = (x - startX.current) * 1.5 // Scroll speed
      container.scrollLeft = scrollLeft.current - walk
    }

    return (
      <div
        ref={containerRef}
        className={cn(
          "flex h-full w-full gap-4 overflow-x-auto pb-4 cursor-grab select-none",
          className
        )}
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        {...props}
      >
        {children}
      </div>
    )
  }
)
Kanban.displayName = 'Kanban'

export interface KanbanColumnProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode
  badge?: React.ReactNode
  variant?: 'classic' | 'modern'
  headerRight?: React.ReactNode
}

export const KanbanColumn = React.forwardRef<HTMLDivElement, KanbanColumnProps>(
  ({ className, title, badge, variant = 'classic', headerRight, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex h-full min-w-[320px] w-[320px] max-w-[320px] flex-col",
          variant === 'classic' 
            ? "rounded-lg bg-[var(--color-card)] border border-[color:var(--color-border)] overflow-hidden" 
            : "bg-transparent",
          className
        )}
        {...props}
      >
        <div className={cn(
          "flex items-center",
          variant === 'classic' 
            ? "justify-between border-b border-[color:var(--color-border)] bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_3%)] px-4 py-3" 
            : "justify-between px-4 py-3"
        )}>
          {variant === 'classic' ? (
            <>
              <h3 className="font-medium text-[14px] text-[color:var(--color-foreground)]">
                {title}
              </h3>
              {badge && (
                <div className="text-xs bg-[color-mix(in_srgb,var(--color-foreground),transparent_90%)] text-[color:var(--color-foreground)] rounded-full px-2 py-0.5 font-medium">
                  {badge}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-[15px] text-[color:var(--color-foreground)] flex items-center gap-2">
                  {title}
                </h3>
                {badge && (
                  <span className="text-sm font-medium text-muted-foreground">{badge}</span>
                )}
              </div>
              {headerRight && (
                <div className="text-muted-foreground flex items-center">
                  {headerRight}
                </div>
              )}
            </>
          )}
        </div>
        <div className={cn(
          "flex-1 overflow-y-auto space-y-3 overflow-x-hidden",
          variant === 'classic' ? "p-3" : "px-4 pb-4"
        )}>
          {children}
        </div>
      </div>
    )
  }
)
KanbanColumn.displayName = 'KanbanColumn'

export interface KanbanCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'classic' | 'modern'
  actionButton?: React.ReactNode
}

export const KanbanCard = React.forwardRef<HTMLDivElement, KanbanCardProps>(
  ({ className, variant = 'classic', actionButton, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "group relative flex cursor-pointer flex-col gap-2 bg-background transition-all",
          variant === 'classic' 
            ? "rounded-md border border-[color:var(--color-border)] p-3 shadow-sm hover:border-[color:var(--color-primary)]/50 hover:shadow-md"
            : "rounded-2xl border border-[color:var(--color-border)] p-4 shadow-sm hover:shadow hover:border-[color:var(--color-border)]",
          className
        )}
        {...props}
      >
        {actionButton && (
          <div className="absolute top-3 right-3 z-10">
            {actionButton}
          </div>
        )}
        {children}
      </div>
    )
  }
)
KanbanCard.displayName = 'KanbanCard'
