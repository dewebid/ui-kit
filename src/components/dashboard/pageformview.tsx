// @ts-nocheck
import * as React from 'react'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { ButtonIcon } from '../ui/button-icon'
import { Badge } from '../ui/badge'
import { Drawer } from '../ui/drawer'
import { SelectGroup, type SelectGroupOption } from '../ui/form'
import {
  Monitor,
  Tablet,
  Smartphone,
  ArrowLeft,
  PanelLeft,
  PanelRight,
  ChevronLeft,
  ChevronRight,
  X,
  SlidersHorizontal,
} from 'lucide-react'

export type PageFormViewViewport = 'desktop' | 'tablet' | 'mobile'

export interface PageFormViewContextValue {
  viewport: PageFormViewViewport
  setViewport: (viewport: PageFormViewViewport) => void
  isLeftOpen: boolean
  setLeftOpen: (open: boolean) => void
  toggleLeft: () => void
  isRightOpen: boolean
  setRightOpen: (open: boolean) => void
  toggleRight: () => void
  hasLeftSidebar: boolean
  setHasLeftSidebar: (has: boolean) => void
  hasRightSidebar: boolean
  setHasRightSidebar: (has: boolean) => void
}

export const PageFormViewContext = React.createContext<PageFormViewContextValue>({
  viewport: 'desktop',
  setViewport: () => { },
  isLeftOpen: false,
  setLeftOpen: () => { },
  toggleLeft: () => { },
  isRightOpen: true,
  setRightOpen: () => { },
  toggleRight: () => { },
  hasLeftSidebar: false,
  setHasLeftSidebar: () => { },
  hasRightSidebar: false,
  setHasRightSidebar: () => { },
})

export function usePageFormView(): PageFormViewContextValue {
  return React.useContext(PageFormViewContext)
}

export interface PageFormViewProps extends React.HTMLAttributes<HTMLDivElement> {
  viewport?: PageFormViewViewport
  onViewportChange?: (viewport: PageFormViewViewport) => void
  defaultViewport?: PageFormViewViewport
  defaultLeftOpen?: boolean
  defaultRightOpen?: boolean
}

const VIEWPORT_OPTIONS: SelectGroupOption[] = [
  {
    value: 'desktop',
    label: (
      <span className="flex items-center gap-1.5 font-medium">
        <Monitor className="w-3.5 h-3.5" />
        <span>Desktop</span>
      </span>
    ),
  },
  {
    value: 'tablet',
    label: (
      <span className="flex items-center gap-1.5 font-medium">
        <Tablet className="w-3.5 h-3.5" />
        <span>Tablet</span>
      </span>
    ),
  },
  {
    value: 'mobile',
    label: (
      <span className="flex items-center gap-1.5 font-medium">
        <Smartphone className="w-3.5 h-3.5" />
        <span>Mobile</span>
      </span>
    ),
  },
]

// 1. Root Component
const PageFormViewRoot = React.forwardRef<HTMLDivElement, PageFormViewProps>(
  (
    {
      viewport: controlledViewport,
      onViewportChange,
      defaultViewport = 'desktop',
      defaultLeftOpen = false,
      defaultRightOpen = true,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const [uncontrolledViewport, setUncontrolledViewport] = React.useState<PageFormViewViewport>(defaultViewport)
    const effectiveViewport = controlledViewport ?? uncontrolledViewport
    const setEffectiveViewport = React.useCallback(
      (nextVp: PageFormViewViewport) => {
        if (onViewportChange) {
          onViewportChange(nextVp)
        } else {
          setUncontrolledViewport(nextVp)
        }
      },
      [onViewportChange]
    )

    const [isLeftOpen, setLeftOpen] = React.useState<boolean>(defaultLeftOpen)
    const [isRightOpen, setRightOpen] = React.useState<boolean>(defaultRightOpen)
    const [hasLeftSidebar, setHasLeftSidebar] = React.useState<boolean>(false)
    const [hasRightSidebar, setHasRightSidebar] = React.useState<boolean>(false)

    const toggleLeft = React.useCallback(() => setLeftOpen((prev) => !prev), [])
    const toggleRight = React.useCallback(() => setRightOpen((prev) => !prev), [])

    // Prevent parent #deweb-app-shell-scroll from scrolling while PageFormView is active
    React.useEffect(() => {
      const scrollEl = document.getElementById('deweb-app-shell-scroll')
      if (scrollEl) {
        const prevOverflow = scrollEl.style.overflow
        scrollEl.scrollTo(0, 0)
        scrollEl.style.overflow = 'hidden'
        return () => {
          scrollEl.style.overflow = prevOverflow
        }
      }
    }, [])

    // Filter children to automatically hoist Header and wrap body
    const headerNode: React.ReactNode[] = []
    const bodyNodes: React.ReactNode[] = []
    let hasExplicitBody = false

    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child)) {
        bodyNodes.push(child)
        return
      }

      const type = child.type as any
      if (
        type === PageFormViewHeader ||
        type?.displayName === 'PageFormViewHeader' ||
        type?.displayName === 'Header'
      ) {
        headerNode.push(child)
      } else if (
        type === PageFormViewBody ||
        type?.displayName === 'PageFormViewBody' ||
        type?.displayName === 'Body'
      ) {
        hasExplicitBody = true
        bodyNodes.push(child)
      } else {
        bodyNodes.push(child)
      }
    })

    return (
      <PageFormViewContext.Provider
        value={{
          viewport: effectiveViewport,
          setViewport: setEffectiveViewport,
          isLeftOpen,
          setLeftOpen,
          toggleLeft,
          isRightOpen,
          setRightOpen,
          toggleRight,
          hasLeftSidebar,
          setHasLeftSidebar,
          hasRightSidebar,
          setHasRightSidebar,
        }}
      >
        <div
          ref={ref}
          className={cn(
            'flex flex-col flex-1 w-full h-[calc(100vh-5rem)] max-h-[calc(100vh-5rem)] bg-[color:var(--color-surface-ground)] text-[color:var(--color-text-color)] overflow-hidden select-none',
            className
          )}
          {...props}
        >
          {headerNode}
          {hasExplicitBody ? (
            bodyNodes
          ) : (
            <PageFormViewBody>{bodyNodes}</PageFormViewBody>
          )}
        </div>
      </PageFormViewContext.Provider>
    )
  }
)
PageFormViewRoot.displayName = 'PageFormView'

// 2. Header Component
export interface PageFormViewHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: React.ReactNode
  subtitle?: React.ReactNode
  backUrl?: string
  onBack?: () => void
  badge?: React.ReactNode
  showViewportSwitcher?: boolean
  showLeftToggle?: boolean
  showRightToggle?: boolean
  viewport?: PageFormViewViewport
  onViewportChange?: (v: PageFormViewViewport) => void
  actions?: React.ReactNode
  leftExtras?: React.ReactNode
  rightExtras?: React.ReactNode
  centerExtras?: React.ReactNode
  viewportExtras?: React.ReactNode
}

export const PageFormViewHeader = React.forwardRef<HTMLDivElement, PageFormViewHeaderProps>(
  (
    {
      title,
      subtitle,
      backUrl,
      onBack,
      badge,
      showViewportSwitcher = true,
      showLeftToggle,
      showRightToggle = true,
      viewport: controlledViewport,
      onViewportChange,
      actions,
      leftExtras,
      rightExtras,
      centerExtras,
      viewportExtras,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const ctx = React.useContext(PageFormViewContext)
    const effectiveViewport = controlledViewport ?? ctx.viewport
    const setEffectiveViewport = onViewportChange ?? ctx.setViewport

    const shouldShowLeftToggle = showLeftToggle ?? ctx.hasLeftSidebar

    const handleBack = () => {
      if (onBack) {
        onBack()
      } else if (backUrl && typeof window !== 'undefined') {
        window.location.href = backUrl
      }
    }

    if (children) {
      return (
        <header
          ref={ref}
          className={cn(
            'sticky top-0 z-40 w-full h-14 bg-[color:var(--color-surface)] border-b border-[color:var(--color-border)] px-4 flex items-center justify-between shrink-0 shadow-2xs',
            className
          )}
          {...props}
        >
          {children}
        </header>
      )
    }

    return (
      <header
        ref={ref}
        className={cn(
          'sticky top-0 z-40 w-full h-14 bg-[color:var(--color-surface)] border-b border-[color:var(--color-border)] px-4 flex items-center justify-between shrink-0 shadow-2xs gap-3',
          className
        )}
        {...props}
      >
        {/* Left Section: Back, Left Toggle, Title & Badge */}
        {/* Left Section: Back, Left Toggle, Title & Badge */}
        <div className="flex items-center gap-1.5 min-w-0 shrink">
          {(onBack || backUrl) && (
            <ButtonIcon
              type="button"
              variant="ghost"
              size="md"
              iconSize={18}
              icon="arrow-left"
              onClick={handleBack}
              title="Kembali"
              aria-label="Kembali"
            />
          )}

          {shouldShowLeftToggle && (
            <ButtonIcon
              type="button"
              variant={ctx.isLeftOpen ? 'secondary' : 'ghost'}
              size="md"
              iconSize={18}
              icon="panel-left-open"
              onClick={ctx.toggleLeft}
              title={ctx.isLeftOpen ? 'Sembunyikan Sidebar Kiri' : 'Tampilkan Sidebar Kiri'}
              aria-label="Toggle Sidebar Kiri"
            />
          )}

          {leftExtras}

          <div className="flex items-center gap-2 min-w-0 ml-1">
            {typeof title === 'string' ? (
              <h1 className="text-sm font-semibold truncate text-[color:var(--color-text-color)] max-w-[200px] sm:max-w-xs md:max-w-md">
                {title}
              </h1>
            ) : (
              title
            )}

            {subtitle && (
              <span className="hidden lg:inline text-xs text-[color:var(--color-text-muted)] truncate max-w-[150px]">
                {subtitle}
              </span>
            )}

            {badge && (typeof badge === 'string' ? <Badge size="xs" variant="muted">{badge}</Badge> : badge)}
          </div>
        </div>

        {/* Center Section: Device Viewport Switcher & Center Extras (Using SelectGroup UI Kit) */}
        {(showViewportSwitcher || centerExtras) && (
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            {centerExtras}
            {centerExtras && showViewportSwitcher && (
              <div className="h-4 w-[1px] bg-[color:var(--color-border)]" />
            )}
            {showViewportSwitcher && (
              <SelectGroup
                size="sm"
                options={VIEWPORT_OPTIONS}
                value={effectiveViewport}
                onChange={(val) => setEffectiveViewport(val as PageFormViewViewport)}
                className="[&_button]:!px-2.5"
              />
            )}
            {viewportExtras}
          </div>
        )}

        {/* Right Section: Actions & Right Sidebar Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {actions}
          {rightExtras}

          {showRightToggle && (
            <ButtonIcon
              type="button"
              variant={ctx.isRightOpen ? 'secondary' : 'ghost'}
              size="md"
              iconSize={18}
              icon="panel-right-open"
              onClick={ctx.toggleRight}
              title={ctx.isRightOpen ? 'Sembunyikan Panel Pengaturan' : 'Tampilkan Panel Pengaturan'}
              aria-label="Toggle Panel Pengaturan"
            />
          )}
        </div>
      </header>
    )
  }
)
PageFormViewHeader.displayName = 'PageFormViewHeader'

// 3. Body Component (Flex row container)
export interface PageFormViewBodyProps extends React.HTMLAttributes<HTMLDivElement> { }

export const PageFormViewBody = React.forwardRef<HTMLDivElement, PageFormViewBodyProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('flex-1 flex flex-row w-full min-h-0 overflow-hidden relative', className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)
PageFormViewBody.displayName = 'PageFormViewBody'

// 4. Sidebar Component (Docked Left or Right)
export interface PageFormViewSidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  position?: 'left' | 'right'
  width?: number | string
  title?: React.ReactNode
  icon?: React.ReactNode
  collapsible?: boolean
  actions?: React.ReactNode
  isOpen?: boolean
  onToggle?: () => void
  noPadding?: boolean
  bodyClassName?: string
  footer?: React.ReactNode
}

export const PageFormViewSidebar = React.forwardRef<HTMLDivElement, PageFormViewSidebarProps>(
  (
    {
      position = 'right',
      width,
      title,
      icon,
      collapsible = true,
      actions,
      isOpen: controlledIsOpen,
      onToggle: controlledOnToggle,
      noPadding = false,
      bodyClassName,
      className,
      children,
      footer,
      ...props
    },
    ref
  ) => {
    const ctx = React.useContext(PageFormViewContext)

    // Register presence in context for auto-toggle in Header
    React.useEffect(() => {
      if (position === 'left') {
        ctx.setHasLeftSidebar(true)
        return () => ctx.setHasLeftSidebar(false)
      } else {
        ctx.setHasRightSidebar(true)
        return () => ctx.setHasRightSidebar(false)
      }
    }, [position])

    const isLeft = position === 'left'
    const defaultWidth = isLeft ? '340px' : '340px'
    const sidebarWidth = typeof width === 'number' ? `${width}px` : width || defaultWidth

    const isOpen = controlledIsOpen ?? (isLeft ? ctx.isLeftOpen : ctx.isRightOpen)
    const handleToggle = controlledOnToggle ?? (isLeft ? ctx.toggleLeft : ctx.toggleRight)

    return (
      <Drawer
        ref={ref}
        isOpen={isOpen}
        onClose={handleToggle}
        variant="inline"
        position={position}
        width={sidebarWidth}
        className={cn(
          'h-full select-text shrink-0 bg-[color:var(--color-surface)] z-20',
          isLeft
            ? cn('order-first border-r border-[color:var(--color-border)]/50')
            : cn('order-last border-l border-[color:var(--color-border)]/50'),
          className
        )}
      >
        {/* Sidebar Header Bar - Hanya render jika ada title atau actions eksplisit */}
        {(title || actions) && (
          <div className="h-12 border-b border-[color:var(--color-border)] px-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              {icon && <span className="text-[color:var(--color-text-muted)]">{icon}</span>}
              {typeof title === 'string' ? (
                <span className="text-xs font-semibold tracking-wide uppercase text-[color:var(--color-text-muted)] truncate">
                  {title}
                </span>
              ) : (
                title
              )}
            </div>

            {actions && (
              <div className="flex items-center gap-1">
                {actions}
              </div>
            )}
          </div>
        )}

        {/* Sidebar Content */}
        <div
          className={cn(
            'flex-1 overflow-y-auto flex flex-col custom-scrollbar min-h-0',
            noPadding ? '' : 'p-4 gap-5 text-sm',
            bodyClassName
          )}
        >
          {children}
        </div>

        {/* Sidebar Footer */}
        {footer && (
          <div className="shrink-0 border-t border-[color:var(--color-border)] p-2.5 bg-[color:var(--color-surface)]">
            {footer}
          </div>
        )}
      </Drawer>
    )
  }
)
PageFormViewSidebar.displayName = 'PageFormViewSidebar'

// 5. Main Component (Page Preview Canvas Workspace)
export interface PageFormViewMainProps extends React.HTMLAttributes<HTMLDivElement> {
  viewport?: PageFormViewViewport
  paper?: boolean
  canvasClassName?: string
}

export const PageFormViewMain = React.forwardRef<HTMLDivElement, PageFormViewMainProps>(
  (
    {
      viewport: controlledViewport,
      paper = true,
      canvasClassName,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const ctx = React.useContext(PageFormViewContext)
    const effectiveViewport = controlledViewport ?? ctx.viewport

    return (
      <main
        ref={ref}
        className={cn(
          'flex-1 min-w-0 h-full overflow-y-auto bg-[#f1f3f5] dark:bg-[#090a0c] flex flex-col items-center relative select-text transition-colors duration-200 custom-scrollbar p-2 sm:p-2.5 md:p-3',
          className
        )}
        {...props}
      >
        {paper ? (
          <div
            className={cn(
              'transition-all duration-300 ease-in-out w-full flex flex-col items-center',
              effectiveViewport === 'tablet' && 'w-[768px] max-w-full',
              effectiveViewport === 'mobile' && 'w-[390px] max-w-full',
              canvasClassName
            )}
          >
            {children}
          </div>
        ) : (
          <div className={cn('w-full flex-1 flex flex-col items-center', canvasClassName)}>{children}</div>
        )}
      </main>
    )
  }
)
PageFormViewMain.displayName = 'PageFormViewMain'

// 6. Action Bar Component
export interface PageFormViewActionBarProps extends React.HTMLAttributes<HTMLDivElement> {
  sticky?: boolean
  position?: 'top' | 'bottom'
}

export const PageFormViewActionBar = React.forwardRef<HTMLDivElement, PageFormViewActionBarProps>(
  ({ sticky = true, position = 'top', className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center gap-2',
          sticky && (position === 'bottom' ? 'sticky bottom-0 z-30' : 'sticky top-0 z-40'),
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
PageFormViewActionBar.displayName = 'PageFormViewActionBar'

// ==========================================
// 7. Compound Object Assignment & Aliases
// ==========================================
export const PageFormView = Object.assign(PageFormViewRoot, {
  Header: PageFormViewHeader,
  Head: PageFormViewHeader,
  ActionBar: PageFormViewActionBar,
  Body: PageFormViewBody,
  Sidebar: PageFormViewSidebar,
  Main: PageFormViewMain,
})
