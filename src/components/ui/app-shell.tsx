import * as React from 'react'
import { cn } from '../../lib/utils'

export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Layout varian yang menentukan bentuk dan penempatan Sidebar.
   * - standard: Sidebar di kiri, batas lurus (border-r)
   * - rounded: Konten utama membulat, Sidebar lurus
   * - floating: Sidebar mengambang (rounded) terpisah
   * - rtl: Sidebar di kanan
   */
  variant?: 'standard' | 'rounded' | 'floating' | 'rtl'
  /**
   * Tema sidebar. 
   * - light: Sidebar terang, warna teks gelap otomatis disesuaikan
   * - dark: Sidebar gelap
   * - auto: Mengikuti parent/sistem (default)
   */
  theme?: 'light' | 'dark' | 'auto'
  
  /** Apakah menu sidebar terbuka? (Teks label terlihat) */
  sidebarOpen?: boolean
  /** Prop untuk mengontrol sidebar dari luar */
  onSidebarToggle?: (open: boolean) => void

  /** Apakah layar sedang dalam mode mobile/sempit? */
  isMobile?: boolean
  /** Dipanggil ketika overlay mobile diklik */
  onMobileClose?: () => void

  /** Apakah sidebar harus disembunyikan sepenuhnya? */
  hideSidebar?: boolean
  /** Komponen/Elemen untuk dirender di area Logo Sidebar */
  sidebarLogo?: React.ReactNode
  /** Komponen/Elemen SidebarMenu (atau Nav list) */
  sidebarNav?: React.ReactNode
  /** Area tambahan di bawah Sidebar Nav (mis. User Profile menu) */
  sidebarFooter?: React.ReactNode

  /** Apakah ada garis border pemisah di bawah Logo Sidebar? Default: true */
  sidebarLogoBorder?: boolean
  /** Apakah ada garis border pemisah di atas Footer Sidebar? Default: true */
  sidebarFooterBorder?: boolean

  /** Konten tambahan di Top Header utama (mis. Breadcrumb, Toggle) */
  headerContent?: React.ReactNode
  /** Area Kanan Top Header utama (mis. Notification, User Profile jika di atas) */
  headerRightContent?: React.ReactNode
    /** Class kustom tambahan untuk elemen header utama */
  headerClassName?: string
  /** Footer tambahan yang dirender di bawah konten utama (bukan sidebar) */
  mainFooter?: React.ReactNode
  
  /** Apakah Header utama menempel di atas (sticky)? Default: true */
  headerSticky?: boolean
  /** Apakah Footer utama menempel di bawah (sticky) atau ikut tergulir? Default: false */
  footerSticky?: boolean

  /** Komponen untuk merender anak konten utama */
  children?: React.ReactNode
}

export function AppShell({
  variant = 'standard',
  theme = 'auto',
  sidebarOpen = true,
  onSidebarToggle,
  isMobile = false,
  onMobileClose,
  hideSidebar = false,
  sidebarLogo,
  sidebarNav,
  sidebarFooter,
  sidebarLogoBorder = true,
  sidebarFooterBorder = true,
  headerClassName,
  headerContent,
  headerRightContent,
  mainFooter,
  headerSticky = true,
  footerSticky = false,
  children,
  className,
  ...props
}: AppShellProps) {
  // Hitung lebar sidebar
  const sidebarWidth = sidebarOpen ? 'w-[240px]' : 'w-[68px]'

  // Basis Kelas Sidebar
  let sidebarBaseClasses = ''
  let layoutBaseClasses = 'flex h-screen w-full bg-background text-foreground transition-colors overflow-hidden'
  if (theme === 'dark') layoutBaseClasses += ' dark'
  if (theme === 'light') layoutBaseClasses += ' light'
  let contentWrapperClasses = 'flex flex-1 flex-col overflow-hidden'

  const sidebarBgClass = 'bg-[color:var(--color-sidebar)]'

  if (variant === 'standard') {
    sidebarBaseClasses = `border-r border-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)] transition-[width] duration-150 ${sidebarBgClass}`
  } else if (variant === 'rtl') {
    sidebarBaseClasses = `border-l border-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)] transition-[width] duration-150 ${sidebarBgClass}`
  } else if (variant === 'rounded') {
    sidebarBaseClasses = `transition-[width] duration-150 border-r border-transparent ${sidebarBgClass}`
    layoutBaseClasses = layoutBaseClasses.replace('bg-background', sidebarBgClass)
    contentWrapperClasses = 'flex flex-1 flex-col overflow-hidden bg-[color:var(--color-background)] text-[color:var(--color-foreground)] rounded-2xl border border-[color:var(--color-border)] shadow-sm m-2'
  } else if (variant === 'floating') {
    sidebarBaseClasses = `rounded-xl shadow-sm transition-all duration-150 m-3 ${sidebarBgClass} border border-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)]`
    contentWrapperClasses = 'flex flex-1 flex-col overflow-hidden bg-[color:var(--color-background)] text-[color:var(--color-foreground)] rounded-2xl border border-[color:var(--color-border)] shadow-sm m-3'
  }

  // Mobile Overrides
  if (isMobile) {
    sidebarBaseClasses += ` absolute inset-y-0 ${variant === 'rtl' ? 'right-0' : 'left-0'} z-50 shadow-xl`
    // Override width handling for mobile
    sidebarBaseClasses += sidebarOpen ? ' w-[240px]' : (variant === 'rtl' ? ' w-0 translate-x-full' : ' w-0 -translate-x-full')
  } else {
    // Desktop width
    sidebarBaseClasses += ` flex flex-none flex-col overflow-hidden text-sidebar-foreground ${sidebarWidth}`
  }

  return (
    <div className={cn(layoutBaseClasses, theme === 'dark' ? 'deweb-dark-scope' : '', className)} dir={variant === 'rtl' ? 'rtl' : undefined} {...props}>
      {/* Mobile Overlay */}
      {isMobile && sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-zinc-950/20 backdrop-blur-sm transition-opacity"
          onClick={onMobileClose}
        />
      )}

      {/* ASIDE - Sidebar */}
      {!hideSidebar && (
        <aside 
          className={cn(sidebarBaseClasses, "relative flex flex-none flex-col overflow-hidden text-sidebar-foreground")}
          style={theme === 'dark' ? { '--color-sidebar-foreground': '#ffffff' } as React.CSSProperties : undefined}
        >
          
          {/* Header/Logo */}
          {sidebarLogo && (
            <div className={cn("relative z-10 flex flex-none items-center overflow-hidden whitespace-nowrap",
                variant === 'rounded' ? "h-[72px] pt-2" : "h-16",
                sidebarOpen ? "gap-2.5 px-2.5" : "justify-center px-2.5", 
                sidebarLogoBorder && "border-b border-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)]"
            )}>
              {sidebarLogo}
            </div>
          )}
          
          {/* Main Nav */}
          <div className="relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col hide-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {sidebarNav}
          </div>

          {/* Footer (e.g. User Profile) */}
          {sidebarFooter && (
            <div className={cn("relative z-10 flex-none overflow-hidden whitespace-nowrap",
                sidebarFooterBorder && "border-t border-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)]",
                variant === 'rounded' ? "pb-2" : ""
            )}>
              {sidebarFooter}
            </div>
          )}
        </aside>
      )}

            {/* MAIN CONTENT WRAPPER */}
      <div className={contentWrapperClasses}>
        {headerSticky && (
          <header className={cn("flex h-16 flex-none items-center justify-between border-b border-[color:var(--color-border)] bg-[var(--color-background)] px-6", headerClassName)}>
            <div className="flex items-center gap-3.5">
              {headerContent}
            </div>
            <div className="flex items-center gap-2.5">
              {headerRightContent}
            </div>
          </header>
        )}

          <div id="deweb-app-shell-scroll" className="flex-1 overflow-x-hidden overflow-y-auto flex flex-col [scrollbar-gutter:stable]">
            {!headerSticky && (
            <header className={cn("flex h-16 flex-none items-center justify-between border-b border-[color:var(--color-border)] bg-[var(--color-background)] px-6", headerClassName)}>
              <div className="flex items-center gap-3.5">
                {headerContent}
              </div>
              <div className="flex items-center gap-2.5">
                {headerRightContent}
              </div>
            </header>
          )}

          <main className="flex-1 flex flex-col">
            {children}
          </main>
          
          {!footerSticky && mainFooter && (
            <footer className="flex-none border-t border-[color:var(--color-border)] bg-[var(--color-background)]">
              {mainFooter}
            </footer>
          )}
        </div>
        
        {footerSticky && mainFooter && (
          <footer className="flex-none border-t border-[color:var(--color-border)] bg-[var(--color-background)]">
            {mainFooter}
          </footer>
        )}
      </div>
    </div>
  )
}






