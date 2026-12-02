import * as React from 'react'
import { cn } from '../../lib/utils'

export type AnimationType = 'zoom' | 'bounce' | 'dip' | 'spin' | 'drop' | 'shake' | 'sparkle' | 'confetti' | 'split' | 'shrink'

export interface AnimatedProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** 
   * Tipe animasi yang akan dimainkan.
   */
  animation?: AnimationType
  
  /** 
   * Jika true, maka animasi akan dimainkan berdasarkan perubahan prop ini.
   * Sangat berguna untuk state toggle (misal: isFavorited).
   */
  isActive?: boolean
  
  /** 
   * (Deprecated) Animasi sekarang selalu berjalan saat diklik, prop ini tidak lagi diperlukan.
   */
  triggerOnClick?: boolean
  
  /** 
   * Durasi animasi dalam milidetik.
   */
  duration?: number

  /** 
   * Komponen atau teks yang dibungkus oleh elemen Animated.
   */
  children?: React.ReactNode

  /**
   * (Opsional) Ikon yang akan dirender langsung di dalam.
   * Jika digunakan, Animated akan otomatis mengatur pewarnaan state active/inactive dan ukuran default (w-10 h-10).
   */
  icon?: React.ElementType

  /**
   * Warna tema ikon saat aktif (mengikuti standar DewebColor).
   * Default: 'default' (menyesuaikan warna teks/foreground UI Kit).
   */
  color?: 'danger' | 'primary' | 'success' | 'warning' | 'info' | 'default'

  /**
   * Gaya tampilan (variant) tombol ikon (mengikuti standar DewebVariant).
   * Default: 'solid' (dengan background transparan berwarna saat aktif)
   */
  variant?: 'solid' | 'ghost' | 'outline'
}

export const Animated = React.forwardRef<HTMLSpanElement, AnimatedProps>(
  ({ className, animation = 'zoom', isActive, triggerOnClick: _triggerOnClick, duration = 400, children, icon: IconComponent, color = 'default', variant = 'solid', onClick, style, ...props }, ref) => {
    const [isAnimating, setIsAnimating] = React.useState(false)
    const [internalIsActive, setInternalIsActive] = React.useState(isActive || false)
    
    // Sync external isActive to internal state and trigger animation
    React.useEffect(() => {
      if (isActive !== undefined) {
        if (isActive !== internalIsActive) {
          setInternalIsActive(isActive)
          triggerAnimation()
        }
      }
    }, [isActive, internalIsActive])

    const triggerAnimation = () => {
      if (!isAnimating) {
        setIsAnimating(true)
        setTimeout(() => setIsAnimating(false), duration)
      }
    }

    const handleClick = (e: React.MouseEvent<HTMLSpanElement>) => {
      if (onClick) onClick(e)
      
      // Auto trigger animasi pada setiap klik
      triggerAnimation()
      
      if (isActive === undefined) {
        setInternalIsActive(!internalIsActive)
      }
    }

    // Mapping CSS animation class with deweb-anim prefix to avoid Tailwind conflicts
    const animationClass = isAnimating ? `deweb-anim-${animation}` : ''

    // Auto coloring logic if icon is provided
    let autoColorClass = ''
    if (IconComponent) {
      // Menambahkan w-10 h-10 sebagai ukuran standar jika tidak di-override via className
      autoColorClass = `deweb-animated-icon-btn variant-${variant} p-2 rounded-full w-10 h-10 `
      if (internalIsActive) {
        autoColorClass += `active-${color}`
      } else {
        autoColorClass += 'inactive'
      }
    }

    // Extra elements for complex particle animations (sparkle & confetti)
    const renderParticles = () => {
      if (!isAnimating) return null
      
      if (animation === 'sparkle') {
        return (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
             <span className="sparkle-particle p1"></span>
             <span className="sparkle-particle p2"></span>
             <span className="sparkle-particle p3"></span>
             <span className="sparkle-particle p4"></span>
             <span className="sparkle-particle p5"></span>
             <span className="sparkle-particle p6"></span>
             <span className="sparkle-particle p7"></span>
             <span className="sparkle-particle p8"></span>
          </span>
        )
      }
      
      if (animation === 'confetti') {
         return (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
             <span className="confetti-particle c1"></span>
             <span className="confetti-particle c2"></span>
             <span className="confetti-particle c3"></span>
             <span className="confetti-particle c4"></span>
             <span className="confetti-particle c5"></span>
             <span className="confetti-particle c6"></span>
          </span>
        )
      }

      return null
    }

    return (
      <span
        ref={ref}
        onClick={handleClick}
        className={cn(
          'inline-flex items-center justify-center relative select-none cursor-pointer',
          animationClass,
          autoColorClass,
          className
        )}
        style={{
          '--anim-duration': `${duration}ms`,
          ...style
        } as React.CSSProperties}
        {...props}
      >
        {IconComponent && <IconComponent className="w-full h-full" />}
        {children}
        {renderParticles()}
      </span>
    )
  }
)

Animated.displayName = 'Animated'
