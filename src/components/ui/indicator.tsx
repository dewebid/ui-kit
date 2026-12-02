import * as React from 'react'
import { cn } from '../../lib/utils'
import { Icon } from '../../lib/icon'
import type { DewebColor } from '../../lib/theme/types'

export interface IndicatorProps {
  children?: React.ReactNode
  content?: string | number
  icon?: string
  dot?: boolean
  cutout?: boolean
  cutoutSize?: number
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  color?: DewebColor
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
  ring?: boolean | 'solid' | 'card' | 'border' | 'translucent' | 'none'
  className?: string
  badgeClassName?: string
}

// Map posisi sepusat di sudut elemen target (translate 50%)
const POSITION_MAP: Record<string, string> = {
  'top-right': 'top-0 right-0 -translate-y-1/2 translate-x-1/2',
  'top-left': 'top-0 left-0 -translate-y-1/2 -translate-x-1/2',
  'bottom-right': 'bottom-0 right-0 translate-y-1/2 translate-x-1/2',
  'bottom-left': 'bottom-0 left-0 translate-y-1/2 -translate-x-1/2',
}

// Map titik sudut koordinat gradient untuk cutout mask
const ORIGIN_MAP: Record<string, string> = {
  'top-right': '100% 0%',
  'top-left': '0% 0%',
  'bottom-right': '100% 100%',
  'bottom-left': '0% 100%',
}

// Konfigurasi ukuran titik indikator (Dot Mode)
const DOT_CONFIG: Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', { className: string; radius: number; marginGap: number }> = {
  xs: { className: 'h-[6px] w-[6px]', radius: 3, marginGap: 2 },
  sm: { className: 'h-[7px] w-[7px]', radius: 4, marginGap: 2 },
  md: { className: 'h-[8px] w-[8px]', radius: 4, marginGap: 3 },
  lg: { className: 'h-[10px] w-[10px]', radius: 5, marginGap: 4 },
  xl: { className: 'h-[12px] w-[12px]', radius: 6, marginGap: 4 },
}

// Konfigurasi ukuran badge angka & teks (Badge Mode: aktif mulai MD ke atas demi visibility)
const BADGE_CONFIG: Record<'md' | 'lg' | 'xl', {
  sizeClass: string
  singleCharWidthClass: string
  height: number
  marginGap: number
  multiTextClass: string
}> = {
  md: {
    sizeClass: 'h-[16px] min-w-[16px] text-[10px]',
    singleCharWidthClass: 'w-[16px] p-0',
    height: 16,
    marginGap: 3,
    multiTextClass: 'text-[9px]',
  },
  lg: {
    sizeClass: 'h-[18px] min-w-[18px] text-[11px]',
    singleCharWidthClass: 'w-[18px] p-0',
    height: 18,
    marginGap: 4,
    multiTextClass: 'text-[10px]',
  },
  xl: {
    sizeClass: 'h-[20px] min-w-[20px] text-[12px]',
    singleCharWidthClass: 'w-[20px] p-0',
    height: 20,
    marginGap: 4,
    multiTextClass: 'text-[11px]',
  },
}

// Map varian gaya ring border
const RING_MAP: Record<string, string> = {
  border: 'ring-1 ring-black/15 dark:ring-white/25 shadow-xs',
  solid: 'ring-2 ring-[color:var(--color-card)] shadow-xs',
  card: 'ring-2 ring-[color:var(--color-card)] shadow-xs',
  translucent: 'ring-[1.5px] ring-[color:color-mix(in_srgb,var(--color-card),transparent_35%)] shadow-xs',
}

export function Indicator({ 
  children, 
  content, 
  icon, 
  dot, 
  cutout = true,
  cutoutSize,
  size = 'md',
  color = 'danger', 
  position = 'top-right', 
  ring,
  className,
  badgeClassName,
}: IndicatorProps) {
  // Warna semantik terpusat (tidak ada hardcode warna)
  const colorName = color === 'default' ? 'primary' : color
  const bgClass = `bg-[var(--color-${colorName})] text-[color:var(--color-${colorName}-foreground)]`
  
  // Aturan Deweb UI:
  // 1. XS dan SM dipaksa tidak boleh memakai indikator teks karena tidak relevan (terlalu kecil).
  // 2. Indikator teks/angka baru diizinkan mulai ukuran MD ke atas demi mengejar visibility teks yang jelas.
  // 3. Jika tidak ada teks (atau pada XS/SM), otomatis dipaksa menjadi titik indikator warna biasa (dot).
  const isSmall = size === 'xs' || size === 'sm'
  const hasValidText = Boolean(content !== undefined && content !== null && content !== '') && !isSmall
  const isDot = dot || (!hasValidText && !icon)

  // Resolusi posisi & konfigurasi ukuran
  const posClass = POSITION_MAP[position] || POSITION_MAP['top-right']
  const dotCfg = DOT_CONFIG[size] || DOT_CONFIG.md
  const badgeKey = (size === 'lg' || size === 'xl' ? size : 'md') as 'md' | 'lg' | 'xl'
  const badgeCfg = BADGE_CONFIG[badgeKey]

  // Resolusi ring
  let ringClass = ''
  if (typeof ring === 'string' && RING_MAP[ring]) {
    ringClass = RING_MAP[ring]
  } else if (ring === true) {
    ringClass = isDot ? 'ring-[1.5px] ring-[color:var(--color-card)] shadow-xs' : 'ring-2 ring-[color:var(--color-card)] shadow-xs'
  } else if (ring === undefined && !isDot && !cutout) {
    ringClass = 'ring-2 ring-[color:var(--color-card)] shadow-xs'
  }

  // Cutout mask: kalkulasi radius presisi sepusat di sudut elemen target
  let maskStyle: React.CSSProperties | undefined = undefined
  if (cutout) {
    const origin = ORIGIN_MAP[position] || '100% 0%'
    let grad = ''

    if (isDot) {
      const cSize = cutoutSize ?? (dotCfg.radius + dotCfg.marginGap)
      grad = `radial-gradient(circle at ${origin}, transparent ${cSize - 1}px, black ${cSize}px)`
    } else {
      // ry terkunci horizontal di semua panjang teks: Math.round(badgeHeight / 2) + marginGap - 1
      const ry = cutoutSize ?? (Math.round(badgeCfg.height / 2) + badgeCfg.marginGap - 1)
      const charCount = typeof content === 'string' || typeof content === 'number' ? String(content).length : 1
      
      // rx diperlebar presisi sesuai jumlah karakter agar celah kanan-kiri pas dan tidak kurang
      let rx = ry + 1
      if (charCount === 2) {
        rx = ry + 5
      } else if (charCount >= 3) {
        rx = ry + 9 + Math.max(0, charCount - 3) * 3
      }

      grad = `radial-gradient(ellipse ${rx}px ${ry}px at ${origin}, transparent calc(100% - 1.5px), black 100%)`
    }

    maskStyle = {
      maskImage: grad,
      WebkitMaskImage: grad,
    }
  }

  const isSingleChar = (typeof content === 'string' || typeof content === 'number') && String(content).length === 1
  const badgeShapeClass = icon 
    ? (isSmall ? 'w-[10px]' : 'w-[12px]') 
    : (isSingleChar ? badgeCfg.singleCharWidthClass : (badgeCfg.height >= 18 ? 'px-2' : 'px-1.5'))
  const badgeTextClass = typeof content === 'string' && content.length > 2 ? badgeCfg.multiTextClass : ''

  return (
    <div className={cn("relative inline-flex", className)}>
      {cutout ? (
        <span className="inline-flex leading-none" style={maskStyle}>
          {children}
        </span>
      ) : (
        children
      )}
      {isDot ? (
        <span 
          className={cn(
            `absolute ${posClass} flex ${dotCfg.className} rounded-full shadow-sm z-10`, 
            ringClass,
            bgClass, 
            badgeClassName
          )} 
        />
      ) : (
        <span 
          className={cn(
            `absolute ${posClass} flex ${badgeCfg.sizeClass} items-center justify-center rounded-full font-semibold leading-none shadow-sm z-10`, 
            ringClass,
            badgeShapeClass,
            badgeTextClass,
            bgClass, 
            badgeClassName
          )}
        >
          {icon ? <Icon name={icon} size={isSmall ? 7 : 8} strokeWidth={2.5} /> : content}
        </span>
      )}
    </div>
  )
}
