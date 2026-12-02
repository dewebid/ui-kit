// @ts-nocheck
import * as React from 'react'
import { cn } from '../../lib/utils'

export type PageTransitionType = 'fade' | 'slide-up' | 'slide-down' | 'slide-left' | 'slide-right' | 'scale' | 'blur'
export type PageTransitionDuration = 'fast' | 'normal' | 'slow'

export interface PageTransitionProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Jenis animasi transisi yang akan dimainkan. Default: 'fade' */
  animation?: PageTransitionType
  /** Durasi animasi transisi. Default: 'normal' */
  duration?: PageTransitionDuration
}

const animationClasses: Record<PageTransitionType, string> = {
  'fade': 'deweb-page-fade',
  'slide-up': 'deweb-page-slide-up',
  'slide-down': 'deweb-page-slide-down',
  'slide-left': 'deweb-page-slide-left',
  'slide-right': 'deweb-page-slide-right',
  'scale': 'deweb-page-scale',
  'blur': 'deweb-page-blur',
}

const durationClasses: Record<PageTransitionDuration, string> = {
  'fast': 'duration-150',
  'normal': 'duration-300',
  'slow': 'duration-500',
}

export const PageTransition = React.forwardRef<HTMLDivElement, PageTransitionProps>(
  ({ className, animation = 'fade', duration = 'normal', ...props }, ref) => {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes deweb-fade-in { from { opacity: 0; } to { opacity: 1; } }
          @keyframes deweb-slide-up { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes deweb-slide-down { from { opacity: 0; transform: translateY(-24px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes deweb-slide-left { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: translateX(0); } }
          @keyframes deweb-slide-right { from { opacity: 0; transform: translateX(-24px); } to { opacity: 1; transform: translateX(0); } }
          @keyframes deweb-scale-in { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: scale(1); } }
          @keyframes deweb-blur-in { from { opacity: 0; filter: blur(8px); } to { opacity: 1; filter: blur(0); } }
          
          .deweb-page-fade { animation: deweb-fade-in var(--pt-dur) cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .deweb-page-slide-up { animation: deweb-slide-up var(--pt-dur) cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .deweb-page-slide-down { animation: deweb-slide-down var(--pt-dur) cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .deweb-page-slide-left { animation: deweb-slide-left var(--pt-dur) cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .deweb-page-slide-right { animation: deweb-slide-right var(--pt-dur) cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .deweb-page-scale { animation: deweb-scale-in var(--pt-dur) cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .deweb-page-blur { animation: deweb-blur-in var(--pt-dur) cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        `}} />
        <div
          ref={ref}
          className={cn(
            'w-full',
            animationClasses[animation],
            className
          )}
          style={{
            '--pt-dur': duration === 'fast' ? '250ms' : duration === 'slow' ? '700ms' : '450ms',
            ...props.style
          } as React.CSSProperties}
          {...props}
        />
      </>
    )
  }
)

PageTransition.displayName = 'PageTransition'
