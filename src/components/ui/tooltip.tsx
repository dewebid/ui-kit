import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/utils'

export interface PortalTooltipProps {
  content: React.ReactNode
  children: React.ReactElement
  side?: 'top' | 'right' | 'bottom' | 'left'
  delayDuration?: number
  className?: string
}

export function PortalTooltip({
  content,
  children,
  side = 'right',
  delayDuration = 200,
  className,
  disabled
}: PortalTooltipProps & { disabled?: boolean }) {
  const [open, setOpen] = React.useState(false)
  const [coords, setCoords] = React.useState({ x: 0, y: 0 })
  const triggerRef = React.useRef<HTMLElement>(null)
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const showTooltip = () => {
    if (disabled) return
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect()
        let x = 0
        let y = 0
        
        // Simple positioning (assuming side='right', align='center')
        if (side === 'right') {
          x = rect.right + 8
          y = rect.top + (rect.height / 2)
        } else if (side === 'top') {
          x = rect.left + (rect.width / 2)
          y = rect.top - 8
        } else if (side === 'bottom') {
          x = rect.left + (rect.width / 2)
          y = rect.bottom + 8
        } else if (side === 'left') {
          x = rect.left - 8
          y = rect.top + (rect.height / 2)
        }
        
        setCoords({ x, y })
        setOpen(true)
      }
    }, delayDuration)
  }

  const hideTooltip = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setOpen(false)
  }

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const child = React.Children.only(children)
  const clone = React.cloneElement(child as React.ReactElement<any>, {
    ref: triggerRef,
    onMouseEnter: (e: React.MouseEvent) => {
      showTooltip()
      if ((child.props as any).onMouseEnter) (child.props as any).onMouseEnter(e)
    },
    onMouseLeave: (e: React.MouseEvent) => {
      hideTooltip()
      if ((child.props as any).onMouseLeave) (child.props as any).onMouseLeave(e)
    },
    onFocus: (e: React.FocusEvent) => {
      showTooltip()
      if ((child.props as any).onFocus) (child.props as any).onFocus(e)
    },
    onBlur: (e: React.FocusEvent) => {
      hideTooltip()
      if ((child.props as any).onBlur) (child.props as any).onBlur(e)
    }
  })

  return (
    <>
      {clone}
      {open && typeof document !== 'undefined' && createPortal(
        <div 
          className={cn(
            "fixed z-[9999] pointer-events-none rounded-md border border-[color:var(--color-border)] bg-tooltip px-2.5 py-1.5 text-xs font-medium text-tooltip-foreground shadow-md animate-in fade-in zoom-in-95 duration-100",
            side === 'right' && "origin-left -translate-y-1/2 ml-1.5",
            side === 'top' && "origin-bottom -translate-x-1/2 -translate-y-full mb-1.5",
            side === 'bottom' && "origin-top -translate-x-1/2 mt-1.5",
            side === 'left' && "origin-right -translate-x-full -translate-y-1/2 mr-1.5",
            className
          )}
          style={{ top: coords.y, left: coords.x }}
        >
          {content}
          <div className={cn(
            "absolute w-2 h-2 rotate-45 bg-tooltip pointer-events-none",
            side === 'right' && "right-full top-1/2 -translate-y-1/2 translate-x-1 border-l border-b border-[color:var(--color-border)]",
            side === 'left' && "left-full top-1/2 -translate-y-1/2 -translate-x-1 border-r border-t border-[color:var(--color-border)]",
            side === 'top' && "top-full left-1/2 -translate-x-1/2 -translate-y-1 border-r border-b border-[color:var(--color-border)]",
            side === 'bottom' && "bottom-full left-1/2 -translate-x-1/2 translate-y-1 border-l border-t border-[color:var(--color-border)]"
          )} />
        </div>,
        document.body
      )}
    </>
  )
}
