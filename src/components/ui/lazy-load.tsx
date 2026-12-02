import * as React from 'react'
import { Skeleton } from './loading'

/**
 * Diadaptasi dari Cyclopedia-New/app/components/ui/LazyLoad.tsx -- delay
 * render children sampai masuk viewport (IntersectionObserver).
 */
export function LazyLoad({
  children,
  fallback = <Skeleton className="h-full min-h-[200px] w-full" />,
  height,
  className = '',
  threshold = 0,
  rootMargin = '100px',
}: {
  children: React.ReactNode
  fallback?: React.ReactNode
  height?: string | number
  className?: string
  threshold?: number
  rootMargin?: string
}) {
  const [isVisible, setIsVisible] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (isVisible) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          if (containerRef.current) observer.unobserve(containerRef.current)
        }
      },
      { threshold, rootMargin },
    )

    if (containerRef.current) observer.observe(containerRef.current)
    return () => {
      if (containerRef.current) observer.unobserve(containerRef.current)
    }
  }, [isVisible, threshold, rootMargin])

  return (
    <div ref={containerRef} className={className} style={!isVisible && height ? { height } : undefined}>
      {isVisible ? children : fallback}
    </div>
  )
}
