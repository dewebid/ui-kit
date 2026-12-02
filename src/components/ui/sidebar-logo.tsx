import * as React from 'react'
import { cn } from '../../lib/utils'

export interface SidebarLogoProps {
  /** Ikon logo, bisa berupa komponen <Icon> yang dibungkus <div> atau <img> */
  icon: React.ReactNode
  /** Teks logo yang akan disembunyikan saat sidebar collapsed */
  text: string
  /** Status sidebar, dikendalikan oleh parent (misalnya AppShell) */
  open?: boolean
  className?: string
}

export function SidebarLogo({ icon, text, open = true, className }: SidebarLogoProps) {
  return (
    <div className={cn("flex items-center", open ? "px-2" : "justify-center", className)}>
      <div className="flex-none">{icon}</div>
      <span className={cn(
        "font-semibold transition-all duration-150 overflow-hidden whitespace-nowrap text-[13px]", 
        open ? "ml-2.5 opacity-100" : "w-0 opacity-0 ml-0"
      )}>
        {text}
      </span>
    </div>
  )
}
