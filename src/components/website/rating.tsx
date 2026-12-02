import React from 'react'
import { cn } from '../../lib/utils'
import { Icon } from '../../lib/icon'

export interface RatingProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The current rating value (e.g. 4.8) */
  value?: number
  /** Maximum rating value for rendering stars (default: 5) */
  maxValue?: number
  /** Total number of reviews */
  reviews?: number
  /** Visual template: compact (1 star + text) or stars (multiple stars) */
  template?: 'compact' | 'stars'
  /** Custom icon name from icon library (default: 'star') */
  icon?: string
  /** ClassName for the icon, usually to set color (default: text-amber-500 fill-current) */
  iconClassName?: string
  /** Formatting style for review count: exact (1.250), compact (1.2k), or k */
  reviewsFormat?: 'exact' | 'compact' | 'k'
  /** Locale for number formatting (default: 'id-ID') */
  locale?: string
  /** Text label after the review count (default: 'ulasan') */
  reviewsLabel?: string
  /** Hide the review count entirely */
  hideReviews?: boolean
  /** Layout alignment: start (default, with separator dot) or between (space-between, rating on left and sold count on right) */
  justify?: 'start' | 'between'
}

export function Rating({
  value,
  maxValue = 5,
  reviews,
  template = 'compact',
  icon = 'star', 
  iconClassName = 'text-amber-500 fill-current',
  reviewsFormat = 'exact',
  locale = 'id-ID',
  reviewsLabel = 'ulasan',
  hideReviews = false,
  justify = 'start',
  className,
  ...props
}: RatingProps) {
  
  if (value === undefined && reviews === undefined) return null

  const renderIcon = (key: string, isOpaque?: boolean) => {
    const cnClass = cn(iconClassName, isOpaque && "opacity-30")
    if (icon === 'star') {
      return (
        <svg key={key} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none" className={cnClass}>
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      )
    }
    return <Icon key={key} name={icon as any} size={16} className={cnClass} />
  }

  const renderStars = () => {
    if (template === 'compact') {
      return renderIcon('single')
    }

    const ratingValue = Math.max(0, Math.min(maxValue, value || 0))
    
    return (
      <div className="flex items-center gap-0.5">
        {Array.from({ length: maxValue }).map((_, i) => {
          const filled = ratingValue - i

          // Bintang Penuh
          if (filled >= 1) return renderIcon(`star-${i}`)
          
          // Bintang Kosong
          if (filled <= 0) return renderIcon(`star-${i}`, true)

          // Bintang Sebagian (Partial)
          const percentage = filled * 100
          return (
            <div key={`star-${i}`} className="relative inline-flex">
              {/* Background (Kosong) */}
              {renderIcon(`bg-${i}`, true)}
              {/* Foreground (Terisi sebagian) */}
              <div 
                className="absolute left-0 top-0 bottom-0 overflow-hidden" 
                style={{ width: `${percentage}%` }}
              >
                {renderIcon(`fg-${i}`)}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  const formatReviewNumber = (num: number) => {
    if (reviewsFormat === 'compact' || reviewsFormat === 'k') {
      if (num >= 1000000) return `${(num / 1000000).toFixed(1).replace(/\.0$/, '')}M`
      if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`
      return String(num)
    }
    return new Intl.NumberFormat(locale).format(num)
  }

  return (
    <div className={cn("flex items-center text-sm text-[color:var(--color-muted-foreground)]", justify === 'between' ? "justify-between w-full" : "gap-3", className)} {...props}>
      {value !== undefined && (
        <div className="flex items-center gap-1.5 shrink-0">
          {renderStars()}
          {template === 'compact' && (
            <span className="font-semibold text-[color:var(--color-foreground)]">{value}</span>
          )}
        </div>
      )}
      
      {value !== undefined && reviews !== undefined && !hideReviews && justify !== 'between' && (
        <span className="opacity-40 text-lg leading-none">·</span>
      )}
      
      {reviews !== undefined && !hideReviews && (
        <span className={cn(justify === 'between' && "text-right shrink-0")}>
          {formatReviewNumber(reviews)} {reviewsLabel}
        </span>
      )}
    </div>
  )
}

export interface RatingInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  value: number
  onChange: (rating: number) => void
  maxRating?: number
  size?: number
  activeColor?: string
  inactiveColor?: string
  icon?: string
}

export function RatingInput({
  value,
  onChange,
  maxRating = 5,
  size = 24,
  activeColor = 'text-amber-500 fill-current',
  inactiveColor = 'text-slate-200 dark:text-slate-800 fill-current',
  icon = 'star',
  className,
  ...props
}: RatingInputProps) {
  const [hoverValue, setHoverValue] = React.useState<number | null>(null)

  const renderIcon = (index: number) => {
    const isFilled = hoverValue !== null ? index <= hoverValue : index <= value
    const cnClass = cn(isFilled ? activeColor : inactiveColor, "transition-colors duration-150")
    
    if (icon === 'star') {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" className={cnClass}>
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      )
    }
    return <Icon name={icon as any} size={size} className={cnClass} />
  }

  return (
    <div 
      className={cn("flex items-center gap-1", className)} 
      onMouseLeave={() => setHoverValue(null)}
      {...props}
    >
      {Array.from({ length: maxRating }).map((_, i) => {
        const rating = i + 1
        return (
          <button
            key={rating}
            type="button"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded-sm transition-transform active:scale-90"
            onClick={() => onChange(rating)}
            onMouseEnter={() => setHoverValue(rating)}
            onFocus={() => setHoverValue(rating)}
            onBlur={() => setHoverValue(null)}
          >
            {renderIcon(rating)}
          </button>
        )
      })}
    </div>
  )
}

