import * as React from 'react'
import { InitialIcon } from './initial-icon'
import { Icon } from '../../lib/icon'
import type { IconLibraryKey } from '../../lib/icon/config'
import type { DewebSize } from '../../lib/theme/types'
import { cn } from '../../lib/utils'

type LegacySize = 'default' | 'sm' | 'lg' | 'xl' | '2xl'

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null
  alt?: string
  initials?: string
  size?: DewebSize | LegacySize
  fallbackIcon?: IconLibraryKey | (string & {})
}

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ src, alt, initials, size = 'md', fallbackIcon = 'user', className = '', ...props }, ref) => {
    const [error, setError] = React.useState(false)
    
    // Legacy support
    const finalSize = size === 'default' ? 'md' : size
    
    const sizeMap: Record<string, string> = {
      xs: 'h-5 w-5',
      sm: 'h-6 w-6',
      md: 'h-8 w-8',
      lg: 'h-10 w-10',
      xl: 'h-16 w-16',
      '2xl': 'h-20 w-20',
    }
    const iconSizeMap: Record<string, number> = {
      xs: 12,
      sm: 16,
      md: 16,
      lg: 20,
      xl: 24,
      '2xl': 32,
    }
    const s = sizeMap[finalSize] || sizeMap['md']
    const iconSize = iconSizeMap[finalSize] || iconSizeMap['md']
    
    if (src && !error) {
      return (
        <div ref={ref} className={cn(`inline-flex flex-shrink-0 items-center justify-center rounded-full overflow-hidden ${s}`, className)} {...props}>
          <img src={src} alt={alt} onError={() => setError(true)} className="h-full w-full object-cover" />
        </div>
      )
    }

    if (initials) {
      return <InitialIcon ref={ref} initials={initials} size={finalSize as any} className={className} {...props} />
    }

    return (
      <div ref={ref} className={cn(`inline-flex flex-shrink-0 items-center justify-center rounded-full bg-[var(--color-secondary)] text-[color:var(--color-secondary-foreground)] ${s}`, className)} {...props}>
        <Icon name={fallbackIcon} size={iconSize} />
      </div>
    )
  }
)
Avatar.displayName = 'Avatar'

export interface AvatarStackProps extends React.HTMLAttributes<HTMLDivElement> {
  limit?: number
  size?: DewebSize | LegacySize
}

export const AvatarStack = React.forwardRef<HTMLDivElement, AvatarStackProps>(
  ({ limit = 3, size = 'md', className, children, ...props }, ref) => {
    const validChildren = React.Children.toArray(children).filter(React.isValidElement)
    const visibleAvatars = validChildren.slice(0, limit)
    const extraCount = validChildren.length - limit

    const sizeMap: Record<string, string> = {
      xs: 'h-5 w-5 text-[9px]',
      sm: 'h-6 w-6 text-[10px]',
      md: 'h-8 w-8 text-xs',
      lg: 'h-10 w-10 text-sm',
      xl: 'h-16 w-16 text-base',
      '2xl': 'h-20 w-20 text-lg',
    }
    const finalSize = size === 'default' ? 'md' : size
    const s = sizeMap[finalSize] || sizeMap['md']

    const overlapMap: Record<string, string> = {
      xs: '-space-x-1',
      sm: '-space-x-1.5',
      md: '-space-x-2',
      lg: '-space-x-2.5',
      xl: '-space-x-3.5',
      '2xl': '-space-x-4',
    }
    const overlap = overlapMap[finalSize] || '-space-x-2'

    return (
      <div ref={ref} className={cn("flex items-center", overlap, className)} {...props}>
        {visibleAvatars.map((child, index) => {
          const element = child as React.ReactElement<any>;
          return React.cloneElement(element, { 
            size: element.props.size || size,
            className: cn(
              "ring-2 ring-background border-none relative", 
              element.props.className
            ),
            style: { ...element.props.style, zIndex: validChildren.length - index }
          })
        })}
        {extraCount > 0 && (
          <div 
            className={cn(
              "flex items-center justify-center rounded-full ring-2 ring-background bg-[var(--color-secondary)] text-[color:var(--color-secondary-foreground)] font-medium z-0",
              s
            )}
          >
            +{extraCount}
          </div>
        )}
      </div>
    )
  }
)
AvatarStack.displayName = 'AvatarStack'
