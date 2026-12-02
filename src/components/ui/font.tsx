import * as React from 'react'
import {
  fontStyle,
  loadGoogleFontOnDemand,
  resolveFontFamily,
  resolveFontSize,
  resolveFontWeight,
} from '../../lib/font/engine'
import { colorClassName } from '../../lib/color'
import type { ColorKey, ColorTone } from '../../lib/color'
import type { FontElementKey, FontScaleKey, FontWeightKey } from '../../lib/font/types'
import { cn } from '../../lib/utils'

export interface FontProps extends React.HTMLAttributes<HTMLElement> {
  name?: FontElementKey
  as?: React.ElementType
  size?: FontScaleKey | (string & {})
  weight?: FontWeightKey | number | (string & {})
  family?: string
  color?: ColorKey | (string & {})
  tone?: ColorTone
  type?: 'latin' | 'arabic' | 'rtl' | 'ltr'
  script?: 'latin' | 'arabic' | 'rtl' | 'ltr'
}

/**
 * Komponen `<Font>`
 *
 * Satu pintu tipografi UI Kit untuk:
 * - Role/kamus skala (`name`, `size`, `weight`)
 * - Multi-sumber font (`family` dari brand slot, Google Fonts, atau asset lokal)
 * - Multi-script & RTL/LTR otomatis (`type="arabic"` / `script="arabic"`)
 * - Integrasi warna dari Color Engine (`color`, `tone`)
 */
export const Font = React.forwardRef<HTMLElement, FontProps>(
  (
    {
      name,
      as: Component = 'span',
      size,
      weight,
      family,
      color,
      tone = 'base',
      type,
      script,
      dir,
      lang,
      className,
      style,
      ...props
    },
    ref
  ) => {
    const mode = script || type
    const isArabic = mode === 'arabic'
    const resolvedDir = dir ?? (isArabic || mode === 'rtl' ? 'rtl' : mode === 'ltr' ? 'ltr' : undefined)
    const resolvedLang = lang ?? (isArabic ? 'ar' : undefined)

    React.useEffect(() => {
      if (isArabic && !family) {
        loadGoogleFontOnDemand('Amiri')
      } else if (family) {
        loadGoogleFontOnDemand(resolveFontFamily(family))
      }
    }, [isArabic, family])

    const baseStyle = name ? fontStyle(name) : {}
    const customStyle: React.CSSProperties = { ...baseStyle }

    if (size) {
      customStyle.fontSize = resolveFontSize(String(size))
    }
    if (weight !== undefined) {
      customStyle.fontWeight = resolveFontWeight(String(weight))
    }
    if (family) {
      customStyle.fontFamily = resolveFontFamily(family)
    } else if (isArabic) {
      customStyle.fontFamily = "'Amiri', 'Noto Naskh Arabic', serif"
      customStyle.lineHeight = 1.9
    }

    const colorCls = color ? colorClassName(color, tone, 'text') : undefined

    return (
      <Component
        ref={ref}
        dir={resolvedDir}
        lang={resolvedLang}
        className={cn('inline-block', colorCls, className)}
        style={{ ...customStyle, ...style }}
        {...props}
      />
    )
  }
)
Font.displayName = 'Font'
