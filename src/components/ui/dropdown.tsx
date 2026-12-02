import * as React from 'react'
import { Icon } from '../../lib/icon/engine'
import { cn } from '../../lib/utils'
import type { ButtonVariantsProps } from './button'
import { buttonVariants } from './button'
import { useRipple, RippleEffect } from '../effect/action-animation'
import { getDropdownAnimationClass, type DropdownAnimationType } from './dropdown-animation'
import type { DewebRadius } from '../../lib/theme/types'

/**
 * Pola sama dengan Select dropdown (form-advanced.tsx): relative container + panel
 * absolute + mousedown outside-click listener. Tidak pakai portal -- konsisten dengan
 * kit ini yang sejauh ini semua floating panel-nya inline (bukan portal-based), cukup
 * untuk kebutuhan menu di dalam Card/Table row yang tidak butuh escape overflow-hidden.
 */
interface DropdownContextValue {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  align: 'start' | 'end'
  alignOffset: number
  sideOffset?: number
  containerRef: React.RefObject<HTMLDivElement | null>
  size: 'default' | 'sm'
  connected?: boolean
  isUp: boolean
  setIsUp: (up: boolean) => void
  noGradient?: boolean
  side: 'bottom' | 'top' | 'left' | 'right'
  triggerAction?: 'click' | 'hover'
  animation?: DropdownAnimationType
  animationDuration?: number
  radius?: DewebRadius
  id: string
  parentId?: string
}

const DropdownContext = React.createContext<DropdownContextValue | null>(null)

function useDropdownContext(component: string) {
  const ctx = React.useContext(DropdownContext)
  if (!ctx) throw new Error(`<${component}> harus dipakai di dalam <Dropdown>`)
  return ctx
}

export interface DropdownProps {
  children: React.ReactNode
  className?: string
  /** Posisi panel relatif trigger. Default 'start' (rata kiri). */
  align?: 'start' | 'end'
  /** Offset dalam pixel untuk menggeser panel secara horizontal (x-axis) */
  alignOffset?: number
  /** Jarak vertikal dalam pixel antara trigger dengan panel mengambang. Default 8px (atau 0 jika connected). */
  sideOffset?: number
  size?: 'default' | 'sm'
  open?: boolean
  onOpenChange?: (open: boolean) => void
  connected?: boolean
  noGradient?: boolean
  /** Posisi menu relatif terhadap trigger. Default 'bottom'. */
  side?: 'bottom' | 'top' | 'left' | 'right'
  triggerAction?: 'click' | 'hover'
  animation?: DropdownAnimationType
  animationDuration?: number
  /** Lengkung sudut panel dropdown. Default 'md' mengikuti preset Form & Theme Styler */
  radius?: DewebRadius
}

export function getDynamicDropdownOffset(): number {
  if (typeof document === 'undefined') return 6
  const ringRaw = getComputedStyle(document.documentElement).getPropertyValue('--ui-focus-ring-width').trim()
  const ringPx = parseFloat(ringRaw)
  return Number.isFinite(ringPx) ? ringPx * 2 : 6
}

export function Dropdown({ children, className = '', align = 'start', alignOffset = 0, sideOffset, size = 'default', open, onOpenChange, connected = false, noGradient = false, side = 'bottom', triggerAction = 'click', animation = 'default', animationDuration, radius = 'md' }: DropdownProps) {
  const parentCtx = React.useContext(DropdownContext)
  const [internalOpen, setInternalOpen] = React.useState(false)
  const [isUp, setIsUp] = React.useState(false)
  const isControlled = open !== undefined
  const isOpen = isControlled ? open : internalOpen
  const containerRef = React.useRef<HTMLDivElement>(null)
  const hoverTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const id = React.useId()

  function setIsOpen(next: boolean) {
    if (!isControlled) setInternalOpen(next)
    onOpenChange?.(next)
  }

  React.useEffect(() => {
    if (!isOpen) return
    function handleClick(e: MouseEvent) {
      // Because we use portal, we must check if click is inside the portal content or the trigger
      const menu = document.getElementById(id)
      if (
        (containerRef.current && containerRef.current.contains(e.target as Node)) ||
        (menu && menu.contains(e.target as Node))
      ) {
        return
      }

      let targetElement = e.target as HTMLElement | null
      let isInsideChild = false
      while (targetElement) {
        const portal = targetElement.closest('[role="menu"]') as HTMLElement | null
        if (!portal) break

        let currentPortal: HTMLElement | null = portal
        let found = false
        while (currentPortal) {
          const parentId = currentPortal.getAttribute('data-parent-id')
          if (!parentId) break
          if (parentId === id) {
            found = true
            break
          }
          currentPortal = document.getElementById(parentId) as HTMLElement | null
        }

        if (found) {
          isInsideChild = true
          break
        }
        break
      }

      if (isInsideChild) return

      setIsOpen(false)
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setIsOpen(false)
    }
    function handleScroll(e: Event) {
      const menu = document.getElementById(id)
      if (menu && e.target instanceof Node && menu.contains(e.target)) {
        return
      }
      setIsOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleEscape)
    window.addEventListener('scroll', handleScroll, true) // capture phase
    window.addEventListener('resize', handleScroll)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleEscape)
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', handleScroll)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  const handleMouseEnter = () => {
    if (triggerAction !== 'hover') return
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
    setIsOpen(true)
  }

  const handleMouseLeave = () => {
    if (triggerAction !== 'hover') return
    hoverTimeoutRef.current = setTimeout(() => {
      setIsOpen(false)
    }, 150)
  }

  return (
    <DropdownContext.Provider value={{ isOpen, setIsOpen, align, alignOffset, sideOffset, containerRef, size, connected, isUp, setIsUp, noGradient, side, triggerAction, animation, animationDuration, radius, id, parentId: parentCtx?.id }}>
      <div
        ref={containerRef}
        className={cn('relative inline-block', className)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {children}
      </div>
    </DropdownContext.Provider>
  )
}

import { ChevronDown } from 'lucide-react'

interface DropdownTriggerProps extends React.HTMLAttributes<HTMLDivElement>, ButtonVariantsProps {
  asChild?: boolean;
  disabled?: boolean;
  showChevron?: boolean;
  icon?: React.ReactNode;
  iconOpen?: React.ReactNode;
}

export const DropdownTrigger = React.forwardRef<HTMLDivElement, DropdownTriggerProps>(({ children, className = '', asChild, disabled, showChevron = false, icon, iconOpen, color, hoverColor, variant, size, radius, shadow, ...props }, forwardedRef) => {
  const ctx = useDropdownContext('DropdownTrigger')
  const { ripples, onRippleClick } = useRipple()

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      ...props,
      ref: (node: any) => {
        if (forwardedRef) { if (typeof forwardedRef === 'function') forwardedRef(node); else (forwardedRef as any).current = node; }
        ; (ctx.containerRef as any).current = node
        const { ref } = children as any
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      },
      onClick: (e: any) => {
        ctx.setIsOpen(!ctx.isOpen)
        if ((children.props as any).onClick) (children.props as any).onClick(e)
      },
      'aria-haspopup': 'menu',
      'aria-expanded': ctx.isOpen,
    })
  }

  const isButtonVariant = variant || color || size || radius || shadow
  const triggerClassName = isButtonVariant
    ? cn('relative overflow-hidden', buttonVariants({ color, hoverColor, variant, size, radius, shadow }), 'active:scale-100 active:translate-y-0', className)
    : cn('relative overflow-hidden inline-flex items-center gap-1 cursor-pointer outline-none text-sm font-medium text-[color:var(--color-foreground)] transition-colors', className)

  return (
    <div
      ref={(node) => { (ctx.containerRef as any).current = node; if (forwardedRef) { if (typeof forwardedRef === 'function') forwardedRef(node); else (forwardedRef as any).current = node; } }}
      className={triggerClassName}
      role="button"
      tabIndex={0}
      aria-haspopup="menu"
      aria-expanded={ctx.isOpen}
      onClick={(e) => {
        if (!disabled) {
          onRippleClick(e)
          ctx.setIsOpen(!ctx.isOpen)
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          ctx.setIsOpen(!ctx.isOpen)
        }
      }}
    >
      {ctx.connected && ctx.isOpen && React.isValidElement(children)
        ? React.cloneElement(children, {
          className: [
            (children.props as any).className,
            ctx.isUp
              ? cn('!rounded-t-none !border-t-[color:var(--color-card)] !shadow-none z-[121] relative !bg-[var(--color-card)] !text-[color:var(--color-text-color)] focus:!ring-0')
              : cn('!rounded-b-none !border-b-[color:var(--color-card)] !shadow-none z-[121] relative !bg-[var(--color-card)] !text-[color:var(--color-text-color)] focus:!ring-0')
          ].filter(Boolean).join(' ')
        } as any)
        : children}
      {showChevron && (
        <span className={cn("inline-flex ml-1 opacity-70", !iconOpen && "transition-transform duration-300", !iconOpen && ctx.isOpen && "rotate-180")}>
          {ctx.isOpen && iconOpen ? iconOpen : (icon || <ChevronDown size={14} />)}
        </span>
      )}
      <RippleEffect ripples={ripples} />
    </div>
  )
})

import { createPortal } from 'react-dom'

export function DropdownContent({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ctx = useDropdownContext('DropdownContent')
  const [style, setStyle] = React.useState<React.CSSProperties>({
    position: 'fixed',
    visibility: 'hidden',
  })
  const [baseTransform, setBaseTransform] = React.useState('none')
  const [isEntering, setIsEntering] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  const [isDarkScope, setIsDarkScope] = React.useState(false)
  React.useLayoutEffect(() => {
    if (ctx.isOpen && ctx.containerRef.current) {
      setIsDarkScope(ctx.containerRef.current.closest('.deweb-dark-scope') !== null)
      setIsEntering(false)
    } else {
      setIsEntering(false)
    }
  }, [ctx.isOpen, ctx.containerRef])

  React.useLayoutEffect(() => {
    if (ctx.isOpen && ctx.containerRef.current && menuRef.current) {
      const rect = ctx.containerRef.current.getBoundingClientRect()
      const menuHeight = menuRef.current.offsetHeight
      const menuWidth = menuRef.current.offsetWidth

      let shouldBeUp = false
      if (ctx.side === 'top' || (ctx.side === 'bottom' && rect.bottom + menuHeight + 20 > window.innerHeight && rect.top > menuHeight + 20)) {
        shouldBeUp = true
      }
      if (ctx.isUp !== shouldBeUp) {
        ctx.setIsUp(shouldBeUp)
      }

      const effectiveOffset = ctx.connected ? 0 : (ctx.sideOffset ?? getDynamicDropdownOffset())

      if (ctx.side === 'right' || ctx.side === 'left') {
        let effectiveSide = ctx.side
        if (effectiveSide === 'right' && rect.right + effectiveOffset + menuWidth > window.innerWidth && rect.left - effectiveOffset - menuWidth >= 0) {
          effectiveSide = 'left'
        } else if (effectiveSide === 'left' && rect.left - effectiveOffset - menuWidth < 0 && rect.right + effectiveOffset + menuWidth <= window.innerWidth) {
          effectiveSide = 'right'
        }

        let finalTop = ctx.align === 'end' ? rect.bottom : rect.top
        let finalLeft = (effectiveSide === 'right' ? rect.right + effectiveOffset : rect.left - effectiveOffset) + (ctx.alignOffset || 0)

        // Clamp top/bottom
        const MARGIN = 12
        let actualBottom = ctx.align === 'end' ? finalTop : finalTop + menuHeight
        if (actualBottom > window.innerHeight - MARGIN) finalTop -= (actualBottom - (window.innerHeight - MARGIN))
        let actualTop = ctx.align === 'end' ? finalTop - menuHeight : finalTop
        if (actualTop < MARGIN) finalTop += (MARGIN - actualTop)

        const transformY = ctx.align === 'end' ? 'translateY(-100%)' : 'none'
        const transformX = effectiveSide === 'left' ? 'translateX(-100%)' : 'none'
        const finalBaseTransform = `${transformX} ${transformY}`.trim() === 'none none' ? 'none' : `${transformX} ${transformY}`.replace('none', '').trim()

        setBaseTransform(finalBaseTransform)
        setStyle({
          position: 'fixed',
          top: finalTop,
          left: finalLeft,
        })
      } else {
        let effectiveAlign = ctx.align
        if (ctx.align === 'start' && rect.left + menuWidth + 20 > window.innerWidth && rect.right - menuWidth >= 10) {
          effectiveAlign = 'end'
        } else if (ctx.align === 'end' && rect.right - menuWidth - 20 < 0 && rect.left + menuWidth <= window.innerWidth - 10) {
          effectiveAlign = 'start'
        }

        let finalLeft = (effectiveAlign === 'end' ? rect.right : rect.left) + (ctx.alignOffset || 0)
        const transform = effectiveAlign === 'end' ? 'translateX(-100%)' : 'none'

        // Clamp to screen edges with 12px margin
        const MARGIN = 12
        let actualRight = effectiveAlign === 'end' ? finalLeft : finalLeft + menuWidth
        if (actualRight > window.innerWidth - MARGIN) {
          finalLeft -= (actualRight - (window.innerWidth - MARGIN))
        }

        let actualLeft = effectiveAlign === 'end' ? finalLeft - menuWidth : finalLeft
        if (actualLeft < MARGIN) {
          finalLeft += (MARGIN - actualLeft)
        }

        setBaseTransform(transform)
        if (shouldBeUp) {
          setStyle({
            position: 'fixed',
            bottom: window.innerHeight - (ctx.connected ? rect.top + 1 : rect.top - effectiveOffset),
            left: finalLeft,
            maxHeight: Math.min(320, Math.max(rect.top - 16, 80)),
          })
        } else {
          setStyle({
            position: 'fixed',
            top: ctx.connected ? rect.bottom - 1 : rect.bottom + effectiveOffset,
            left: finalLeft,
            maxHeight: Math.min(320, Math.max(window.innerHeight - rect.bottom - 16, 80)),
          })
        }
      }

      const raf = requestAnimationFrame(() => {
        setIsEntering(true)
      })
      return () => cancelAnimationFrame(raf)
    } else if (!ctx.isOpen) {
      setStyle({
        position: 'fixed',
        visibility: 'hidden',
      })
      setIsEntering(false)
      if (ctx.isUp) {
        ctx.setIsUp(false)
      }
    }
  }, [ctx.isOpen, ctx.align, ctx.alignOffset, ctx.side, ctx.connected, ctx.isUp, ctx.containerRef])

  if (!ctx.isOpen) return null

  let originClass = ctx.isUp ? 'origin-bottom' : 'origin-top'
  if (ctx.align === 'end') {
    originClass = ctx.isUp ? 'origin-bottom-right' : 'origin-top-right'
  } else if (ctx.align === 'start') {
    originClass = ctx.isUp ? 'origin-bottom-left' : 'origin-top-left'
  }

  // Calculate hidden transform state
  let hiddenTransform = ''
  let visibleTransform = ''
  if (ctx.animation === 'zoom') {
    hiddenTransform = 'scale(0.90)'
    visibleTransform = 'scale(1)'
  } else if (ctx.animation === 'slide') {
    hiddenTransform = ctx.isUp ? 'translateY(8px)' : 'translateY(-8px)'
    visibleTransform = 'translateY(0)'
  } else if (ctx.animation === 'bounce') {
    hiddenTransform = `scale(0.90) ${ctx.isUp ? 'translateY(1rem)' : 'translateY(-1rem)'}`
    visibleTransform = 'scale(1) translateY(0)'
  } else if (ctx.animation === 'fade' || ctx.animation === 'none') {
    hiddenTransform = ''
    visibleTransform = ''
  } else {
    // default: subtle slide-fade (translate 8px)
    hiddenTransform = ctx.isUp ? 'translateY(8px)' : 'translateY(-8px)'
    visibleTransform = 'translateY(0)'
  }

  const baseT = baseTransform === 'none' ? '' : baseTransform
  const initialTransform = `${baseT} ${hiddenTransform}`.trim() || 'none'
  const finalTransformStr = `${baseT} ${visibleTransform}`.trim() || 'none'
  const currentTransform = isEntering ? finalTransformStr : initialTransform
  const currentOpacity = isEntering ? 1 : 0

  // Determine transition duration & easing
  let finalDuration = ctx.animationDuration ? `${ctx.animationDuration}ms` : 'var(--ui-animation-speed, 200ms)'
  let easeClass = 'ease-out'
  if (!ctx.animationDuration) {
    if (ctx.animation === 'bounce') finalDuration = '500ms'
  }
  if (ctx.animation === 'bounce') easeClass = 'ease-[cubic-bezier(0.34,1.56,0.64,1)]'

  const animClass = isEntering && ctx.animation !== 'none' ? `transition-all ${easeClass} ${originClass}` : originClass

  const radiusMap: Record<DewebRadius, string> = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    full: 'rounded-full'
  }
  const radiusClass = ctx.radius ? (radiusMap[ctx.radius] || 'rounded-md') : 'rounded-md'

  let adaptiveShadow = 'var(--ui-shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.05))'
  if (ctx.isUp) {
    adaptiveShadow = 'var(--ui-shadow-up-lg, 0 -10px 15px -3px rgba(0, 0, 0, 0.1), 0 -4px 6px -4px rgba(0, 0, 0, 0.05))'
  } else if (ctx.side === 'left') {
    adaptiveShadow = '-10px 0 15px -3px rgba(0, 0, 0, 0.1), -4px 0 6px -4px rgba(0, 0, 0, 0.05)'
  } else if (ctx.side === 'right') {
    adaptiveShadow = '10px 0 15px -3px rgba(0, 0, 0, 0.1), 4px 0 6px -4px rgba(0, 0, 0, 0.05)'
  }

  return createPortal(
    <div
      ref={menuRef}
      id={ctx.id}
      data-parent-id={ctx.parentId}
      role="menu"
      style={{
        ...style,
        opacity: currentOpacity,
        transform: currentTransform,
        boxShadow: adaptiveShadow,
        transitionProperty: 'opacity, transform',
        transitionDuration: isEntering && ctx.animation !== 'none' ? finalDuration : '0s',
        transitionTimingFunction: ctx.animation === 'bounce' ? 'cubic-bezier(0.34,1.56,0.64,1)' : 'var(--ui-animation-timing, cubic-bezier(0.16, 1, 0.3, 1))'
      }}
      className={cn(
        isDarkScope ? 'deweb-dark-scope-portal' : '',
        'z-[120] overflow-y-auto border border-[color:var(--color-border)] bg-[var(--color-card)] text-[color:var(--color-foreground)]',
        animClass,
        ctx.size === 'sm' ? 'min-w-[8rem] p-1 flex flex-col gap-0.5' : 'min-w-[12rem] p-1.5 flex flex-col gap-1',
        ctx.connected
          ? (ctx.isUp
            ? (ctx.align === 'end' ? 'rounded-bl-md rounded-t-md rounded-br-none' : 'rounded-br-md rounded-t-md rounded-bl-none')
            : (ctx.align === 'end' ? 'rounded-tl-md rounded-b-md rounded-tr-none' : 'rounded-tr-md rounded-b-md rounded-tl-none'))
          : radiusClass,
        className
      )}
    >
      {ctx.connected && (
        <div
          className="absolute bg-[var(--color-card)]"
          style={{
            height: '3px',
            ...(ctx.isUp ? { bottom: '-2px' } : { top: '-2px' }),
            [ctx.align === 'end' ? 'right' : 'left']: '1px',
            width: ctx.containerRef.current ? ctx.containerRef.current.offsetWidth - 2 : 0,
            zIndex: 10
          }}
        />
      )}
      {children}
    </div>,
    document.body
  )
}

export interface DropdownItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode | string
  danger?: boolean
  disabled?: boolean
  asChild?: boolean
  /** Tandai item ini sebagai pilihan yang sedang aktif/terpilih (mis. locale saat ini di
   *  dropdown Localize) -- sebelumnya caller sudah pass prop ini tapi didrop diam-diam
   *  karena tidak pernah didefinisikan di interface (gap 2026-08-13). */
  active?: boolean
}

export const DropdownItem = React.forwardRef<HTMLButtonElement, DropdownItemProps>(({ children, className = '', icon, danger, disabled, asChild, active, onClick, ...props }, forwardedRef) => {
  const ctx = useDropdownContext('DropdownItem')

  const renderIcon = () => {
    if (!icon) return null
    if (typeof icon === 'string') return <Icon name={icon} className={ctx.size === 'sm' ? "h-3.5 w-3.5" : "h-4 w-4"} />
    return icon
  }

  const baseClasses = 'flex w-full items-center text-left transition-colors whitespace-nowrap'
  const sizeClasses = ctx.size === 'sm' ? 'gap-1.5 px-2 py-1.5 text-[11.5px] rounded-sm' : 'gap-2 px-2.5 py-1.5 text-[13px] rounded-sm'
  const stateClasses = disabled
    ? 'cursor-not-allowed text-[color:var(--color-text-color)] opacity-50'
    : danger
      ? 'text-[color:var(--color-danger)] hover:bg-[var(--color-danger)]/10 hover:text-[color:var(--color-danger)]'
      : active
        ? 'bg-[var(--color-muted)] text-[color:var(--color-foreground)] font-medium'
        : 'text-[color:var(--color-foreground)] hover:bg-hover hover:text-[color:var(--color-foreground)]'
  const dangerClasses = ''

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return
    ctx.setIsOpen(false)
    if (onClick) onClick(e)
  }

  const Component = asChild ? React.cloneElement(children as React.ReactElement<any>, {
    className: cn(baseClasses, sizeClasses, stateClasses, dangerClasses, className, (children as React.ReactElement<any>).props.className),
    onClick: (e: any) => {
      handleClick(e)
      if ((children as React.ReactElement<any>).props.onClick) (children as React.ReactElement<any>).props.onClick(e)
    },
    ...props
  }) : (
    <button
      ref={forwardedRef}
      type="button"
      role="menuitem"
      className={cn(baseClasses, sizeClasses, stateClasses, dangerClasses, className)}
      disabled={disabled}
      onClick={handleClick}
      {...props}
    >
      {icon && <span className="flex-none flex items-center justify-center">{renderIcon()}</span>}
      {children}
    </button>
  )

  return Component
})

export function DropdownLabel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ctx = React.useContext(DropdownContext)
  return <div className={cn('font-semibold uppercase tracking-wider text-[color:var(--color-muted-foreground)] opacity-70 select-none', ctx?.size === 'sm' ? 'px-2.5 py-1 text-[10px]' : 'px-3 py-1 text-[10.5px]', className)}>{children}</div>
}

export function DropdownSeparator({ className = '' }: { className?: string }) {
  return <div className={cn('border-t border-[color:var(--color-border)]', className)} />
}

export function DropdownHeader({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('px-2.5 py-1.5 font-medium', className)}>
      {children}
    </div>
  )
}

export function DropdownScrollArea({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('overflow-y-auto max-h-[300px] py-1', className)}>
      {children}
    </div>
  )
}

export function DropdownFooter({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('px-2.5 py-1.5', className)}>
      {children}
    </div>
  )
}

