import React, { useEffect, useState, useRef } from 'react'
import { ButtonIcon } from './button-icon'
import { cn } from '../../lib/utils'

export interface DrawerProps {
  /** Status buka / tutup drawer */
  isOpen?: boolean
  /** Alias untuk isOpen */
  open?: boolean
  onClose?: () => void
  onOpen?: () => void
  /**
   * Gaya render drawer:
   * - 'overlay': Melayang di atas viewport dengan backdrop (default)
   * - 'inline': Tertanam di dalam layout flex lokal dengan physical margin push
   * - 'push': Mendorong target selector (seperti body atau main container)
   * - 'hide': Mode swipe/hide tersembunyi
   * - 'responsive' | 'auto': Otomatis 'inline' di layar desktop (>=1024px) dan 'overlay' di layar mobile/tablet (<1024px)
   */
  variant?: 'overlay' | 'push' | 'inline' | 'hide' | 'responsive' | 'auto'
  position?: 'left' | 'right' | 'top' | 'bottom'
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full' | 'auto' | (string & {})
  /** Override lebar eksplisit untuk panel vertikal (left/right), misal 340, "320px", "24rem" */
  width?: string | number
  /** Override tinggi eksplisit untuk panel horizontal (top/bottom) */
  height?: string | number
  children?: React.ReactNode

  /** Judul di header bar bawaan */
  title?: React.ReactNode
  /** Deskripsi / subjudul di bawah title */
  description?: React.ReactNode
  /** Aksi tambahan di sebelah tombol close header */
  actions?: React.ReactNode
  /** Konten footer di bagian bawah drawer */
  footer?: React.ReactNode
  /** Kelas CSS tambahan untuk kontainer footer drawer */
  footerClassName?: string
  /** Tampilkan tombol silang (✕) di pojok kanan atas */
  showCloseButton?: boolean

  /** Sembunyikan backdrop overlay (otomatis true pada variant="inline") */
  hideBackdrop?: boolean
  backdropClassName?: string
  closeOnBackdropClick?: boolean
  /** Tutup drawer saat tombol ESC ditekan. Default true */
  closeOnEsc?: boolean
  /** Kunci scroll body saat drawer overlay terbuka. Default true untuk overlay, false untuk inline */
  lockScroll?: boolean

  /**
   * Jika true, overlay dirender absolute di dalam parent container (relative)
   * alih-alih fixed di seluruh viewport window. Sangat cocok untuk canvas/preview box.
   */
  contained?: boolean

  className?: string
  pushTarget?: string
  trigger?: React.ReactNode
  draggable?: boolean
}

export const Drawer = React.forwardRef<HTMLDivElement, DrawerProps>(
  (
    {
      isOpen,
      open,
      onClose,
      onOpen,
      variant = 'overlay',
      position = 'right',
      size = 'sm',
      width,
      height,
      children,
      title,
      description,
      actions,
      footer,
      footerClassName,
      showCloseButton,
      hideBackdrop = false,
      backdropClassName = 'bg-black/40',
      closeOnBackdropClick = true,
      closeOnEsc = true,
      lockScroll,
      contained = false,
      className = '',
      pushTarget = 'body',
      trigger,
      draggable = false
    },
    ref
  ) => {
    const effectiveIsOpen = Boolean(isOpen ?? open)

    // Deteksi breakpoint untuk variant='responsive' / 'auto'
    const [isDesktop, setIsDesktop] = useState(() => {
      if (typeof window !== 'undefined' && window.matchMedia) {
        return window.matchMedia('(min-width: 1024px)').matches
      }
      return true
    })

    useEffect(() => {
      if (typeof window === 'undefined' || !window.matchMedia) return
      const mql = window.matchMedia('(min-width: 1024px)')
      const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
      if (mql.addEventListener) {
        mql.addEventListener('change', handler)
      } else {
        mql.addListener(handler)
      }
      return () => {
        if (mql.removeEventListener) {
          mql.removeEventListener('change', handler)
        } else {
          mql.removeListener(handler)
        }
      }
    }, [])

    const activeVariant =
      variant === 'responsive' || variant === 'auto'
        ? (isDesktop ? 'inline' : 'overlay')
        : variant

    const [isRendered, setIsRendered] = useState(effectiveIsOpen || !!trigger)
    const [isVisible, setIsVisible] = useState(false)
    const timerRef = useRef<NodeJS.Timeout | null>(null)

    const [dragOffset, setDragOffset] = useState(0)
    const [isDragging, setIsDragging] = useState(false)
    const startPosRef = useRef(0)
    const panelRef = useRef<HTMLDivElement>(null)
    const wasDraggedRef = useRef(false)

    const isVertical = position === 'left' || position === 'right'
    const _isHorizontal = position === 'top' || position === 'bottom'
    void _isHorizontal

    const exactSizes = isVertical
      ? {
          sm: '24rem',
          md: '28rem',
          lg: '32rem',
          xl: '36rem',
          full: '100%',
          auto: '300px'
        }
      : {
          sm: '16rem',
          md: '24rem',
          lg: '32rem',
          xl: '48rem',
          full: '100%',
          auto: '200px'
        }

    // Resolusi ukuran dimensi utama (width untuk vertikal, height untuk horizontal)
    const explicitDimension = isVertical ? width : (height ?? width)
    const resolvedSize = explicitDimension
      ? (typeof explicitDimension === 'number' ? `${explicitDimension}px` : explicitDimension)
      : (exactSizes[size as keyof typeof exactSizes] || size || exactSizes.sm)

    // Lifecycle buka & tutup dengan transisi mulus
    useEffect(() => {
      if (effectiveIsOpen) {
        setIsRendered(true)
        if (onOpen) onOpen()
      } else {
        setIsVisible(false)
        if (!trigger) {
          timerRef.current = setTimeout(() => setIsRendered(false), 300)
        }
      }
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current)
      }
    }, [effectiveIsOpen, trigger, onOpen])

    useEffect(() => {
      if (!isRendered) return

      if (panelRef.current) {
        void panelRef.current.offsetHeight
      }

      let raf2 = 0
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setIsVisible(effectiveIsOpen))
      })

      return () => {
        cancelAnimationFrame(raf1)
        cancelAnimationFrame(raf2)
      }
    }, [isRendered, effectiveIsOpen, trigger])

    // ESC to close
    useEffect(() => {
      if (!closeOnEsc || !effectiveIsOpen || !onClose) return
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onClose()
        }
      }
      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
    }, [closeOnEsc, effectiveIsOpen, onClose])

    // Lock scroll untuk overlay
    useEffect(() => {
      const shouldLock = lockScroll ?? (activeVariant === 'overlay' && !contained)
      if (!shouldLock || !effectiveIsOpen || typeof document === 'undefined') return
      const prevOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = prevOverflow
      }
    }, [lockScroll, activeVariant, contained, effectiveIsOpen])

    // Push target transform untuk 'push' dan 'hide'
    useEffect(() => {
      if (activeVariant !== 'push' && activeVariant !== 'hide') return

      const target = document.querySelector(pushTarget) as HTMLElement
      if (!target) return

      target.style.transition = isDragging
        ? 'none'
        : 'transform 300ms cubic-bezier(0, 0, 0.2, 1), box-shadow 300ms cubic-bezier(0, 0, 0.2, 1)'

      if (isVisible || isDragging) {
        let pushAmount = resolvedSize
        if (isDragging && panelRef.current) {
          const sizePx = isVertical ? panelRef.current.offsetWidth : panelRef.current.offsetHeight
          let openRatio = 0
          if (position === 'right') openRatio = effectiveIsOpen ? 1 - dragOffset / sizePx : -(dragOffset / sizePx)
          else if (position === 'left') openRatio = effectiveIsOpen ? 1 + dragOffset / sizePx : dragOffset / sizePx
          else if (position === 'bottom') openRatio = effectiveIsOpen ? 1 - dragOffset / sizePx : -(dragOffset / sizePx)
          else if (position === 'top') openRatio = effectiveIsOpen ? 1 + dragOffset / sizePx : dragOffset / sizePx

          openRatio = Math.max(0, Math.min(1, openRatio))
          pushAmount = `calc(${resolvedSize} * ${openRatio})`
        }

        if (position === 'left') target.style.transform = `translateX(${pushAmount})`
        else if (position === 'right') target.style.transform = `translateX(calc(-1 * ${pushAmount}))`
        else if (position === 'top') target.style.transform = `translateY(${pushAmount})`
        else if (position === 'bottom') target.style.transform = `translateY(calc(-1 * ${pushAmount}))`

        if (activeVariant === 'hide') {
          target.style.boxShadow =
            position === 'left'
              ? '-10px 0 25px -5px rgba(0,0,0,0.15)'
              : position === 'right'
              ? '10px 0 25px -5px rgba(0,0,0,0.15)'
              : position === 'top'
              ? '0 -10px 25px -5px rgba(0,0,0,0.15)'
              : '0 10px 25px -5px rgba(0,0,0,0.15)'
        }
      } else {
        target.style.transform = ''
        target.style.boxShadow = ''
      }

      return () => {
        if (!isVisible && !isDragging) {
          target.style.transform = ''
          target.style.boxShadow = ''
        }
      }
    }, [isVisible, activeVariant, position, pushTarget, resolvedSize, isDragging, dragOffset, effectiveIsOpen, isVertical])

    if (!isRendered) return null

    const hasHeaderContent = Boolean(title || description || actions || (showCloseButton ?? (activeVariant === 'overlay')))

    // =========================================================================
    // 1. INLINE VARIANT (Docked Physical Push Drawer untuk Editor/Dashboard)
    // =========================================================================
    if (activeVariant === 'inline') {
      const marginProp =
        position === 'left'
          ? 'marginLeft'
          : position === 'right'
          ? 'marginRight'
          : position === 'top'
          ? 'marginTop'
          : 'marginBottom'

      const inlineStyle: React.CSSProperties = isVertical
        ? {
            width: resolvedSize,
            maxWidth: '100%',
            [marginProp]: isVisible ? 0 : `calc(-1 * (${resolvedSize}))`,
          }
        : {
            height: resolvedSize,
            maxHeight: '100%',
            [marginProp]: isVisible ? 0 : `calc(-1 * (${resolvedSize}))`,
          }

      return (
        <div
          ref={ref}
          className={cn(
            'transition-[margin] duration-300 ease-in-out shrink-0 bg-[var(--color-surface)] flex flex-col',
            !isVisible ? 'pointer-events-none' : '',
            className
          )}
          style={inlineStyle}
          aria-hidden={!isVisible}
        >
          <div
            className="flex flex-col h-full w-full shrink-0 overflow-hidden"
            style={{
              width: '100%',
              height: '100%'
            }}
          >
            {hasHeaderContent && (
              <div className="h-12 border-b border-[color:var(--color-border)] px-4 flex items-center justify-between shrink-0 bg-[var(--color-surface)]">
                <div className="flex flex-col min-w-0 pr-2">
                  {title && (
                    typeof title === 'string' ? (
                      <span className="text-xs font-semibold tracking-wide uppercase text-[color:var(--color-text-muted)] truncate">
                        {title}
                      </span>
                    ) : (
                      title
                    )
                  )}
                  {description && (
                    <span className="text-xs text-[color:var(--color-text-muted)] truncate">
                      {description}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {actions}
                  {showCloseButton && onClose && (
                    <ButtonIcon
                      icon="x"
                      size="sm"
                      variant="ghost"
                      color="muted"
                      onClick={onClose}
                      aria-label="Close"
                    />
                  )}
                </div>
              </div>
            )}

            <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
              {children}
            </div>

            {footer && (
              <div className={cn("border-t border-[color:var(--color-border)] shrink-0 bg-[var(--color-surface)]", footerClassName ? footerClassName : "p-4")}>
                {footer}
              </div>
            )}
          </div>
        </div>
      )
    }

    // =========================================================================
    // 2. OVERLAY & PUSH & HIDE VARIANTS
    // =========================================================================
    const positionClass = {
      right: 'right-0 inset-y-0',
      left: 'left-0 inset-y-0',
      top: 'top-0 inset-x-0',
      bottom: 'bottom-0 inset-x-0'
    }[position]

    // Handle manual dragging transform
    let customTransformStyle: React.CSSProperties = {}
    if (isDragging && panelRef.current) {
      const sizePx = isVertical ? panelRef.current.offsetWidth : panelRef.current.offsetHeight
      let currentOffset = 0

      if (position === 'right') {
        currentOffset = effectiveIsOpen ? Math.max(0, dragOffset) : Math.max(0, sizePx + dragOffset)
        customTransformStyle = { transform: `translateX(${currentOffset}px)` }
      } else if (position === 'left') {
        currentOffset = effectiveIsOpen ? Math.min(0, dragOffset) : Math.min(0, -sizePx + dragOffset)
        customTransformStyle = { transform: `translateX(${currentOffset}px)` }
      } else if (position === 'bottom') {
        currentOffset = effectiveIsOpen ? Math.max(0, dragOffset) : Math.max(0, sizePx + dragOffset)
        customTransformStyle = { transform: `translateY(${currentOffset}px)` }
      } else if (position === 'top') {
        currentOffset = effectiveIsOpen ? Math.min(0, dragOffset) : Math.min(0, -sizePx + dragOffset)
        customTransformStyle = { transform: `translateY(${currentOffset}px)` }
      }
    } else if (!isVisible) {
      if (position === 'right') customTransformStyle = { transform: 'translateX(100%)' }
      else if (position === 'left') customTransformStyle = { transform: 'translateX(-100%)' }
      else if (position === 'bottom') customTransformStyle = { transform: 'translateY(100%)' }
      else if (position === 'top') customTransformStyle = { transform: 'translateY(-100%)' }
    } else {
      customTransformStyle = { transform: 'translate(0)' }
    }

    const handlePointerDown = (e: React.PointerEvent) => {
      if (!draggable) return
      setIsDragging(true)
      wasDraggedRef.current = false
      startPosRef.current = isVertical ? e.clientX : e.clientY
      setDragOffset(0)
    }

    const handlePointerMove = (e: React.PointerEvent) => {
      if (!isDragging || !draggable) return
      const currentPos = isVertical ? e.clientX : e.clientY
      let delta = currentPos - startPosRef.current

      if (Math.abs(delta) > 5) {
        if (!wasDraggedRef.current) {
          try {
            e.currentTarget.setPointerCapture(e.pointerId)
          } catch {}
        }
        wasDraggedRef.current = true
      }

      if (panelRef.current) {
        const sizePx = isVertical ? panelRef.current.offsetWidth : panelRef.current.offsetHeight
        if (position === 'right') {
          delta = effectiveIsOpen ? Math.max(0, Math.min(sizePx, delta)) : Math.max(-sizePx, Math.min(0, delta))
        } else if (position === 'left') {
          delta = effectiveIsOpen ? Math.max(-sizePx, Math.min(0, delta)) : Math.max(0, Math.min(sizePx, delta))
        }
      }
      setDragOffset(delta)
    }

    const handlePointerUp = (e: React.PointerEvent) => {
      if (!isDragging || !draggable) return
      if (wasDraggedRef.current) {
        try {
          e.currentTarget.releasePointerCapture(e.pointerId)
        } catch {}
      }
      setIsDragging(false)

      if (panelRef.current && wasDraggedRef.current) {
        const sizePx = isVertical ? panelRef.current.offsetWidth : panelRef.current.offsetHeight
        const threshold = sizePx * 0.25

        let shouldToggle = false
        if (position === 'right') {
          if (effectiveIsOpen && dragOffset > threshold) shouldToggle = true
          else if (!effectiveIsOpen && dragOffset < -threshold) shouldToggle = true
        } else if (position === 'left') {
          if (effectiveIsOpen && dragOffset < -threshold) shouldToggle = true
          else if (!effectiveIsOpen && dragOffset > threshold) shouldToggle = true
        }

        if (shouldToggle) {
          if (effectiveIsOpen && onClose) onClose()
          else if (!effectiveIsOpen && onOpen) onOpen()
        }
      }
      setDragOffset(0)
    }

    const handleClickCapture = (e: React.MouseEvent) => {
      if (wasDraggedRef.current) {
        e.stopPropagation()
        e.preventDefault()
        setTimeout(() => {
          wasDraggedRef.current = false
        }, 0)
      }
    }

    const triggerContainerClass =
      position === 'right'
        ? 'absolute top-1/2 -translate-y-1/2 right-full'
        : position === 'left'
        ? 'absolute top-1/2 -translate-y-1/2 left-full'
        : position === 'top'
        ? 'absolute left-1/2 -translate-x-1/2 top-full'
        : 'absolute left-1/2 -translate-x-1/2 bottom-full'

    const containerWrapperClass = contained
      ? 'absolute inset-0 z-40 overflow-hidden'
      : `fixed inset-0 ${activeVariant === 'hide' ? 'z-[-1]' : 'z-50'}`

    const isPushOrHide = activeVariant === 'push' || activeVariant === 'hide'

    const overlayPanelStyle: React.CSSProperties = {
      ...customTransformStyle,
      ...(isVertical
        ? { width: resolvedSize, maxWidth: '100vw' }
        : { height: resolvedSize, maxHeight: '100vh' })
    }

    return (
      <div
        ref={ref}
        className={cn(containerWrapperClass, isPushOrHide ? 'pointer-events-none' : '')}
      >
        {!hideBackdrop && (
          <div
            className={cn(
              'absolute inset-0 transition-opacity duration-300 ease-in-out',
              backdropClassName,
              isVisible ? 'opacity-100' : 'opacity-0',
              isPushOrHide ? 'pointer-events-auto' : '',
              !effectiveIsOpen && trigger ? 'hidden' : ''
            )}
            onClick={closeOnBackdropClick ? onClose : undefined}
          />
        )}

        <div
          ref={panelRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={overlayPanelStyle}
          className={cn(
            'absolute bg-[var(--color-background)] flex flex-col',
            positionClass,
            position === 'bottom'
              ? 'shadow-[0_-4px_15px_-3px_rgba(0,0,0,0.1)]'
              : position === 'right'
              ? 'shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.1)]'
              : position === 'left'
              ? 'shadow-[4px_0_15px_-3px_rgba(0,0,0,0.1)]'
              : 'shadow-md',
            activeVariant === 'hide'
              ? 'border-[color:var(--color-border)] ' +
                  (position === 'left'
                    ? 'border-r'
                    : position === 'right'
                    ? 'border-l'
                    : position === 'top'
                    ? 'border-b'
                    : 'border-t')
              : '',
            isDragging ? '' : 'transition-[transform,height,width] duration-300 ease-out',
            isPushOrHide ? 'pointer-events-auto' : '',
            className
          )}
        >
          {activeVariant === 'hide' && (
            <div
              className={`absolute inset-0 bg-black/40 pointer-events-none transition-opacity duration-300 ease-in-out z-10 ${
                isVisible ? 'opacity-0' : 'opacity-100'
              }`}
            />
          )}

          {trigger && (
            <div
              className={`${triggerContainerClass} cursor-grab active:cursor-grabbing`}
              onClickCapture={handleClickCapture}
            >
              {trigger}
            </div>
          )}

          {hasHeaderContent && (
            <div className="h-12 border-b border-[color:var(--color-border)] px-4 flex items-center justify-between shrink-0 bg-[var(--color-surface)]">
              <div className="flex flex-col min-w-0 pr-2">
                {title && (
                  typeof title === 'string' ? (
                    <span className="text-xs font-semibold tracking-wide uppercase text-[color:var(--color-text-muted)] truncate">
                      {title}
                    </span>
                  ) : (
                    title
                  )
                )}
                {description && (
                  <span className="text-xs text-[color:var(--color-text-muted)] truncate">
                    {description}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {actions}
                {(showCloseButton ?? true) && onClose && (
                  <ButtonIcon
                    icon="x"
                    size="sm"
                    variant="ghost"
                    color="muted"
                    onClick={onClose}
                    aria-label="Close"
                  />
                )}
              </div>
            </div>
          )}

          <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
            {children}
          </div>

          {footer && (
            <div className={cn("border-t border-[color:var(--color-border)] shrink-0 bg-[var(--color-surface)]", footerClassName ? footerClassName : "p-4")}>
              {footer}
            </div>
          )}
        </div>
      </div>
    )
  }
)
Drawer.displayName = 'Drawer'

export function DrawerHeader({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('px-4 py-3 border-b border-[color:var(--color-border)] flex-shrink-0 bg-[var(--color-surface)]', className)}>
      {children}
    </div>
  )
}

export function DrawerBody({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex-1 overflow-y-auto p-4', className)}>
      {children}
    </div>
  )
}

export function DrawerFooter({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('px-4 py-3 border-t border-[color:var(--color-border)] flex-shrink-0 bg-[var(--color-surface)]', className)}>
      {children}
    </div>
  )
}

export function DrawerCloseButton({
  onClick,
  className = ''
}: {
  onClick?: () => void
  className?: string
}) {
  return (
    <ButtonIcon
      icon="x"
      size="sm"
      variant="ghost"
      color="muted"
      onClick={onClick}
      className={className}
      aria-label="Close"
    />
  )
}
