import * as React from 'react'
import { cn } from '../../lib/utils'
import { ButtonIcon } from '../ui/button-icon'
import { DashboardHeadInfo, type DashboardHeadInfoItemConfig } from './dashboard-head-info'

export interface DashboardHeadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode
  subtitle?: React.ReactNode
  actionBack?: boolean
  onBack?: () => void
  left?: React.ReactNode
  center?: React.ReactNode
  right?: React.ReactNode | ((isStuck: boolean) => React.ReactNode)
  infos?: DashboardHeadInfoItemConfig[]
  top?: React.ReactNode
  bottom?: React.ReactNode | ((isStuck: boolean) => React.ReactNode)
  badge?: React.ReactNode
  sticky?: boolean
  bordered?: boolean
  containerClassName?: string
}

export const DashboardHead = React.forwardRef<HTMLDivElement, DashboardHeadProps>(
  ({ title, subtitle, actionBack, onBack, left, center, right, infos, top, bottom, badge, sticky, bordered, className, containerClassName, ...props }, ref) => {
    const [isScrolled, setIsScrolled] = React.useState(false)
    const [isStuck, setIsStuck] = React.useState(false)
    const sentinelRef = React.useRef<HTMLDivElement>(null)

    React.useEffect(() => {
      if (!sticky) return

      const scrollContainer =
        document.getElementById('deweb-dashboard-scroll') ||
        document.getElementById('deweb-app-shell-scroll') ||
        sentinelRef.current?.closest('.overflow-y-auto, .overflow-auto')

      let rafId: number | null = null

      const handleScroll = () => {
        if (rafId !== null) return
        rafId = requestAnimationFrame(() => {
          rafId = null
          const scrollTop = scrollContainer ? scrollContainer.scrollTop : window.scrollY
          // Begitu di-scroll sedikit saja (> 2px), langsung aktifkan border-b dan shadow
          setIsScrolled(scrollTop > 2)
          
          // Sensitivitas cepat & responsif (1x scroll langsung menyusut rapi):
          // Begitu scroll 1x (> 10px), langsung aktifkan mode menyusut (isStuck) secara instan.
          // Kembali mekar hanya jika scroll kembali ke puncak paling atas (<= 3px).
          const enterThreshold = 10
          const exitThreshold = 3

          setIsStuck((prev) => {
            if (prev) {
              return scrollTop > exitThreshold
            } else {
              return scrollTop > enterThreshold
            }
          })
        })
      }

      if (scrollContainer) {
        scrollContainer.addEventListener('scroll', handleScroll, { passive: true })
      }
      window.addEventListener('scroll', handleScroll, { passive: true })
      handleScroll()

      return () => {
        if (rafId !== null) cancelAnimationFrame(rafId)
        if (scrollContainer) scrollContainer.removeEventListener('scroll', handleScroll)
        window.removeEventListener('scroll', handleScroll)
      }
    }, [sticky])
    
    return (
      <>
        {top && (
          <div className="px-6 md:px-8 pt-3 pb-1">
            <div className={containerClassName}>
              {top}
            </div>
          </div>
        )}
        {sticky && <div ref={sentinelRef} className="w-full h-[1px] pointer-events-none opacity-0 [overflow-anchor:none]" />}
        <div 
          ref={ref} 
          data-stuck={isStuck ? "true" : undefined}
          style={{ overflowAnchor: 'none' }}
          className={cn(
            "transition-all duration-300 px-6 md:px-8 [overflow-anchor:none]",
            isStuck && "is-stuck",
            sticky && "sticky top-0 z-40 w-full bg-[color:var(--color-background)]",
            sticky
              ? (isStuck
                  ? (bottom ? "pt-2 pb-0" : "py-2")
                  : (bottom ? "pt-2.5 pb-0" : "pt-2.5 pb-3"))
              : (bordered
                  ? (bottom ? "border-b border-[color:var(--color-border)] pt-2.5 pb-0" : "border-b border-[color:var(--color-border)] pt-2.5 pb-3")
                  : (bottom ? "pt-2.5 pb-0" : "pt-2.5 pb-3") + " border-b border-transparent"),
            sticky && (isScrolled || isStuck
              ? "border-b border-[color:var(--color-border)] shadow-[0_8px_8px_-8px_rgba(0,0,0,0.08)]"
              : "border-b border-transparent"),
            className
          )} 
          {...props}
        >
          <div className={cn("flex flex-col", isStuck ? "gap-0" : "gap-0.5", containerClassName)}>
            <div className={cn(
              "flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-8 transition-all duration-300",
              bottom
                ? (isStuck ? "pb-1" : "pb-1.5 md:pb-2")
                : "pb-0"
            )}>
              <div 
                className={cn(
                  "flex items-center min-w-0 flex-1 transition-all duration-300 ease-out",
                  actionBack
                    ? (isStuck ? "gap-1" : "gap-1.5")
                    : "gap-0"
                )}
              >
                {actionBack && (
                  <ButtonIcon 
                    icon="arrowLeft"
                    variant="ghost"
                    size="sm"
                    onClick={onBack ? onBack : () => window.history.back()}
                    aria-label="Kembali"
                    className="peer shrink-0 transition-colors duration-200"
                  />
                )}
                <div 
                  className={cn(
                    "min-w-0 flex flex-col justify-center px-0.5 transition-transform duration-300 ease-out transform-gpu origin-left",
                    actionBack && (isStuck ? "peer-hover:translate-x-1" : "peer-hover:translate-x-1.5")
                  )}
                >
                  <div className={cn("flex items-center gap-3 min-w-0", isStuck && "pt-0.5")}>
                    {title && (
                      <h1 
                        title={typeof title === 'string' ? title : undefined}
                        className={cn(
                          "font-bold text-[color:var(--color-foreground)] transition-all duration-300 transform-gpu origin-left leading-tight",
                          typeof title === 'string' && "truncate",
                          isStuck ? "text-[15.5px] md:text-[18.5px]" : "text-[17px] md:text-[22px]"
                        )}
                      >
                        {title}
                      </h1>
                    )}
                    {badge && !isStuck && (
                      <div className="transition-all duration-300 shrink-0">
                        {badge}
                      </div>
                    )}
                  </div>
                  {subtitle !== undefined && (
                    <div className={cn(
                      "grid transition-all duration-300 overflow-hidden",
                      isStuck ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
                    )}>
                      <p className="min-h-0 text-[11.5px] md:text-[13px] text-[color:var(--color-muted-foreground)] truncate overflow-hidden mt-0 leading-normal">
                        {subtitle}
                      </p>
                    </div>
                  )}
                  {left && (
                    <div className={cn("transition-all duration-300 overflow-hidden", isStuck ? "h-0 opacity-0 mt-0" : "h-auto opacity-100 mt-3")}>
                      {left}
                    </div>
                  )}
                </div>
              </div>
              
              {(center || right || (infos && infos.length > 0)) && (
                <div className={cn(
                  "flex items-center justify-start md:justify-end gap-2.5 sm:gap-3 shrink-0 md:ml-auto w-full md:w-auto transition-all duration-300",
                  isStuck ? "hidden md:flex py-0" : "py-0.5 mt-1.5 md:mt-0"
                )}>
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full md:w-max">
                    {center}
                    {infos && infos.length > 0 && (
                      <DashboardHeadInfo items={infos} isStuck={isStuck} />
                    )}
                    {right && (
                      typeof right === 'function' ? right(isStuck) : (
                        React.isValidElement(right)
                          ? (typeof right.type === 'string' ? right : React.cloneElement(right as React.ReactElement<any>, { isStuck }))
                          : right
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
            
            {bottom && (
              <div className="w-full">
                {typeof bottom === 'function' ? bottom(isStuck) : bottom}
              </div>
            )}
          </div>
        </div>
      </>
    )
  }
)
DashboardHead.displayName = 'DashboardHead'
