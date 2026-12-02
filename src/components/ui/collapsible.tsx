// @ts-nocheck
import React, { useState, useRef, useEffect, createContext, useContext } from 'react'
import { cn } from '../../lib/utils'

/* =================================================================================
 * 1. CONTEXT
 * ================================================================================= */
interface CollapsibleContextValue {
  open: boolean
  onOpenChange: (open: boolean) => void
  disabled?: boolean
}

const CollapsibleContext = createContext<CollapsibleContextValue | undefined>(undefined)

function useCollapsibleContext() {
  const context = useContext(CollapsibleContext)
  if (!context) {
    throw new Error('Collapsible components must be used within a <Collapsible> root.')
  }
  return context
}

/* =================================================================================
 * 2. ROOT
 * ================================================================================= */
export interface CollapsibleProps {
  /** If true, the state is controlled externally */
  open?: boolean
  /** Initial state for uncontrolled usage */
  defaultOpen?: boolean
  /** Callback for when the state changes */
  onOpenChange?: (open: boolean) => void
  /** Disables the trigger */
  disabled?: boolean
  className?: string
  children: React.ReactNode
}

export function Collapsible({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled,
  className,
  children,
}: CollapsibleProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  
  const isControlled = openProp !== undefined
  const open = isControlled ? openProp : uncontrolledOpen

  const handleOpenChange = (newOpen: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(newOpen)
    }
    onOpenChange?.(newOpen)
  }

  return (
    <CollapsibleContext.Provider value={{ open, onOpenChange: handleOpenChange, disabled }}>
      <div className={cn('relative w-full', className)} data-state={open ? 'open' : 'closed'} data-disabled={disabled ? '' : undefined}>
        {children}
      </div>
    </CollapsibleContext.Provider>
  )
}

/* =================================================================================
 * 3. TRIGGER
 * ================================================================================= */
export interface CollapsibleTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function CollapsibleTrigger({
  asChild = false,
  className,
  children,
  onClick,
  ...props
}: CollapsibleTriggerProps) {
  const { open, onOpenChange, disabled } = useCollapsibleContext()

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return
    onClick?.(e)
    onOpenChange(!open)
  }

  if (asChild) {
    // Basic asChild implementation assuming the child accepts standard props.
    // In a real robust system, we would use React.cloneElement or @radix-ui/react-slot
    if (React.isValidElement(children)) {
      return React.cloneElement(children as React.ReactElement<any>, {
        onClick: (e: React.MouseEvent<any>) => {
          children.props.onClick?.(e)
          handleClick(e as any)
        },
        'data-state': open ? 'open' : 'closed',
        'data-disabled': disabled ? '' : undefined,
        disabled: disabled || children.props.disabled,
      })
    }
  }

  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      data-state={open ? 'open' : 'closed'}
      data-disabled={disabled ? '' : undefined}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}

/* =================================================================================
 * 4. CONTENT
 * ================================================================================= */
export interface CollapsibleContentProps {
  children: React.ReactNode
  className?: string
  collapsedHeight?: number | string
  animation?: 'default' | 'slide' | 'bounce' | 'fade'
}

export function CollapsibleContent({
  children,
  className = '',
  collapsedHeight = 0,
  animation = 'slide',
}: CollapsibleContentProps) {
  const { open } = useCollapsibleContext()
  const contentRef = useRef<HTMLDivElement>(null)
  const isFirstRender = useRef(true)
  
  const formattedCollapsedHeight = typeof collapsedHeight === 'number' ? `${collapsedHeight}px` : collapsedHeight
  const [maxHeight, setMaxHeight] = useState<string>(open ? 'none' : formattedCollapsedHeight)

  useEffect(() => {
    const el = contentRef.current
    if (!el) return

    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    let timer: NodeJS.Timeout | null = null
    let raf1: number | null = null
    let raf2: number | null = null

    if (open) {
      // Toggle OPEN: start from collapsed height -> scrollHeight -> 'none'
      setMaxHeight(formattedCollapsedHeight)
      raf1 = requestAnimationFrame(() => {
        setMaxHeight(`${el.scrollHeight}px`)
      })
      timer = setTimeout(() => {
        setMaxHeight('none')
      }, 310)
    } else {
      // Toggle CLOSE: set explicit scrollHeight first, force reflow, then animate to collapsed height
      setMaxHeight(`${el.scrollHeight}px`)
      // Force DOM reflow so browser recognizes the starting pixel height before animating to 0
      void el.offsetHeight
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setMaxHeight(formattedCollapsedHeight)
        })
      })
    }

    return () => {
      if (timer) clearTimeout(timer)
      if (raf1) cancelAnimationFrame(raf1)
      if (raf2) cancelAnimationFrame(raf2)
    }
  }, [open, formattedCollapsedHeight])

  // ResizeObserver when open and height is dynamic
  useEffect(() => {
    if (!open) return
    const el = contentRef.current
    if (!el) return
    const resizeObserver = new ResizeObserver(() => {
      if (maxHeight !== 'none') {
        setMaxHeight(`${el.scrollHeight}px`)
      }
    })
    resizeObserver.observe(el)
    return () => resizeObserver.disconnect()
  }, [open, maxHeight])

  const getAnimationClass = () => {
    switch (animation) {
      case 'default': return ''
      case 'slide': return 'transition-[max-height] duration-300 ease-in-out'
      case 'bounce': return 'transition-[max-height] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]'
      case 'fade': return 'transition-all duration-300 ease-in-out'
      default: return 'transition-[max-height] duration-300 ease-in-out'
    }
  }

  return (
    <div
      className={cn(
        maxHeight === 'none' ? 'overflow-visible' : 'overflow-hidden',
        getAnimationClass(),
        className
      )}
      style={{ maxHeight: maxHeight === 'none' ? undefined : maxHeight }}
      data-state={open ? 'open' : 'closed'}
    >
      <div ref={contentRef} className="w-full">
        {children}
      </div>
    </div>
  )
}
