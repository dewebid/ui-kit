// @ts-nocheck
import * as React from 'react'
import { ThemeToggle as UIThemeToggle, type ThemeToggleProps } from '../ui/theme-toggle'
import { cn } from '../../lib/utils'

export interface EclipseProps extends Omit<ThemeToggleProps, 'value' | 'onChange'> {
  /** Nilai mode tema jika ingin dikontrol dari luar */
  value?: 'light' | 'dark'
  /** Callback jika ingin dikontrol dari luar */
  onChange?: (value: 'light' | 'dark') => void
}

/**
 * Komponen Eclipse untuk website.
 * Dibangun di atas komponen ThemeToggle dari UI kit dasar.
 * Secara bawaan sudah mengurus localStorage dan perubahan class DOM secara otomatis, 
 * sehingga bisa langsung dipakai dengan `<Eclipse />`.
 */
export function Eclipse({ className, value, onChange, ...props }: EclipseProps) {
  const [internalTheme, setInternalTheme] = React.useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('theme') as 'light' | 'dark') || 'light'
    }
    return 'light'
  })

  // Sinkronisasi class html dan dispatch custom event tiap kali theme berubah
  const applyTheme = React.useCallback((themeVal: 'light' | 'dark') => {
    if (typeof window === 'undefined') return
    const root = window.document.documentElement
    if (themeVal === 'dark') {
      root.classList.add('deweb-dark-scope')
      root.classList.add('dark')
    } else {
      root.classList.remove('deweb-dark-scope')
      root.classList.remove('dark')
    }
    localStorage.setItem('theme', themeVal)
    window.dispatchEvent(new CustomEvent('theme-changed', { detail: themeVal }))
  }, [])

  // Jalankan efek saat load
  React.useEffect(() => {
    applyTheme(value || internalTheme)
  }, [value, internalTheme, applyTheme])

  const currentTheme = value || internalTheme
  const handleChange = (newTheme: 'light' | 'dark') => {
    if (!value) {
      setInternalTheme(newTheme) // Gunakan internal state jika tidak dikontrol
    }
    applyTheme(newTheme)
    if (onChange) onChange(newTheme)
  }

  return (
    <div className={cn("inline-block", className)}>
      <UIThemeToggle value={currentTheme} onChange={handleChange} {...props} />
    </div>
  )
}
