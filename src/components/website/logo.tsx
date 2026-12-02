import React from 'react'
import { cn } from '../../lib/utils'

export interface LogoProps {
  type?: 'media' | 'text' | 'svg'
  src?: string
  srcDark?: string
  iconSrc?: string
  iconSrcDark?: string
  showIconOnly?: boolean
  text?: string
  altText?: string
  title?: string
  headingLevel?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  forceTheme?: 'light' | 'dark'
  svgContent?: React.ReactNode
  maxWidth?: string
  iconMaxWidth?: string
  height?: string
  shrinkOnScroll?: boolean
  tagline?: string
  href?: string
  align?: 'start' | 'center'
  className?: string
}

export function Logo({
  type = 'text',
  src,
  srcDark,
  iconSrc,
  iconSrcDark,
  showIconOnly = false,
  text = 'Logo',
  altText,
  title,
  headingLevel,
  forceTheme,
  svgContent,
  maxWidth,
  iconMaxWidth,
  height = '32px',
  shrinkOnScroll = true,
  tagline,
  href = '/',
  align = 'start',
  className
}: LogoProps) {
  // Height transition logic
  const shrinkClass = shrinkOnScroll 
    ? 'transition-all duration-300 group-data-[scrolled=true]:scale-75 group-data-[scrolled=true]:origin-left' 
    : ''
    
  // Saat mode icon-only (biasanya di collapsed sidebar), paksa rata tengah agar rapi
  const alignClass = showIconOnly ? 'items-center text-center justify-center w-full' : (align === 'center' ? 'items-center text-center' : 'items-start text-left')
  const HeadingTag = headingLevel || 'div'
  const finalAlt = altText || text || 'Logo'
  const activeSrc = showIconOnly ? (iconSrc || src) : src
  const activeSrcDark = showIconOnly ? (iconSrcDark || srcDark) : srcDark
  const currentMaxWidth = showIconOnly ? (iconMaxWidth || maxWidth) : maxWidth

  const logoContent = (
    <HeadingTag title={title} className={cn('flex flex-col m-0 p-0', alignClass)}>
      <div 
        className={cn('flex', showIconOnly ? 'items-center justify-center' : 'items-center', shrinkClass)}
        style={{ height, maxWidth: currentMaxWidth }}
      >
        {type === 'text' && (
          <span className="font-bold text-2xl tracking-tight text-[color:var(--color-foreground)] leading-none">{text}</span>
        )}
        {type === 'media' && activeSrc && (
          <>
            {/* Logic render berdasarkan forceTheme atau default CSS dark mode */}
            {forceTheme === 'dark' && activeSrcDark ? (
              <img src={activeSrcDark} alt={finalAlt} className="h-full w-auto object-contain" />
            ) : forceTheme === 'light' ? (
              <img src={activeSrc} alt={finalAlt} className="h-full w-auto object-contain" />
            ) : (
              <>
                <img src={activeSrc} alt={finalAlt} className={cn("h-full w-auto object-contain", activeSrcDark ? "dark:hidden" : "")} />
                {activeSrcDark && <img src={activeSrcDark} alt={finalAlt} className="h-full w-auto object-contain hidden dark:block" />}
              </>
            )}
          </>
        )}
        {type === 'svg' && svgContent && (
          <div className="h-full w-auto flex items-center [&>svg]:h-full [&>svg]:w-auto">
            {svgContent}
          </div>
        )}
      </div>
      {tagline && !showIconOnly && (
        <span className="text-xs text-[color:var(--color-muted-foreground)] mt-1 font-medium">{tagline}</span>
      )}
    </HeadingTag>
  )

  if (href) {
    return (
      <a href={href} className={cn('inline-block hover:opacity-90 transition-opacity', className)}>
        {logoContent}
      </a>
    )
  }

  return (
    <div className={className}>
      {logoContent}
    </div>
  )
}

