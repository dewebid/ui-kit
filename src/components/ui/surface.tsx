import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '../../lib/utils'
import { colorClassName } from '../../lib/color'
import type { ColorKey, ColorTone } from '../../lib/color'

export interface SurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
  bg?: ColorKey | string
  text?: ColorKey
  borderColor?: ColorKey
  bgTone?: ColorTone
  textTone?: ColorTone
  borderTone?: ColorTone
  autoColor?: boolean
}

function useImageBrightness(src?: string, enabled?: boolean) {
  const [isDark, setIsDark] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    if (!enabled || !src) return
    const img = new Image()
    img.crossOrigin = 'Anonymous'
    img.src = src
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.drawImage(img, 0, 0)
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
        let r = 0, g = 0, b = 0, count = 0
        for (let i = 0; i < data.length; i += 16) { // sample pixels
          r += data[i]
          g += data[i + 1]
          b += data[i + 2]
          count++
        }
        const brightness = ((r / count) * 299 + (g / count) * 587 + (b / count) * 114) / 1000
        setIsDark(brightness < 128)
      } catch (e) {
        setIsDark(true) // CORS fallback
      }
    }
  }, [src, enabled])

  return isDark
}

export const Surface = React.forwardRef<HTMLDivElement, SurfaceProps>(
  ({ className, asChild = false, bg, text, borderColor, bgTone = 'base', textTone = 'text', borderTone = 'base', autoColor = true, children, style, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div'
    
    // Check if bg is an image url
    const isImageBg = bg && (bg.startsWith('http') || bg.startsWith('/') || bg.startsWith('blob:') || bg.startsWith('data:image'))
    const imageIsDark = useImageBrightness(isImageBg ? bg : undefined, autoColor)

    let autoText = text
    let autoTextTone = text ? textTone : (bgTone === 'base' ? 'base' : 'text')

    // Automatically use 'base' tone if text color refers to a foreground color.
    if (autoText && autoText.endsWith('-foreground')) {
      autoTextTone = 'base'
    }

    if (!text && bg && !isImageBg) {
      autoText = bgTone === 'base' ? `${bg}-foreground` : bg
    }

    // Determine final classes and styles
    let finalBgClass = ''
    let finalBgStyle = style || {}
    let finalTextClass = ''

    if (isImageBg) {
      finalBgStyle = { ...finalBgStyle, backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: 'center' }
      if (autoColor && imageIsDark !== null) {
        finalTextClass = imageIsDark ? 'text-white' : 'text-slate-900'
      }
    } else if (bg) {
      finalBgClass = colorClassName(bg, bgTone as any, 'bg')
    }

    if (!isImageBg && autoText) {
      let finalTone = autoTextTone
      // Ensure text is safe (readable) if autoColor is explicitly requested and no solid bg dictates otherwise
      if (autoColor && !autoText.endsWith('-foreground')) {
        finalTone = 'safe'
      }
      finalTextClass = colorClassName(autoText, finalTone as any, 'text')
    } else if (isImageBg && text) {
      finalTextClass = colorClassName(text, textTone as any, 'text')
    }

    return (
      <Comp
        ref={ref}
        className={cn(
          finalBgClass,
          finalTextClass,
          borderColor && colorClassName(borderColor, borderTone as any, 'border'),
          className
        )}
        style={finalBgStyle}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)
Surface.displayName = 'Surface'
