import React, { useState } from 'react'
import { ChevronDown, Menu, X, ChevronRight } from 'lucide-react'
import { Dropdown, DropdownTrigger, DropdownContent } from '../ui/dropdown'
export * from './megamenu'

export interface NavbarLink {
  label: React.ReactNode
  href?: string
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  iconAlign?: 'start' | 'center'
  tagline?: string
  badge?: React.ReactNode
  animation?: 'default' | 'fade' | 'slide' | 'bounce' | 'zoom' | 'none'
  animationDuration?: number
  children?: NavbarLink[]
  megamenu?: React.ReactNode
}

export interface NavbarProps {
  /** Komponen logo kustom (jika kosong akan tampil teks default) */
  logo?: React.ReactNode
  /** Daftar tautan navigasi */
  links?: NavbarLink[]
  /** Elemen tambahan di sisi (misal: tombol Login/Get Started/Search/Cart) */
  sideElement?: React.ReactNode
  /** Arah layout untuk mendukung mode RTL (Right-to-Left) */
  dir?: 'ltr' | 'rtl'
  /** Tipe struktur template (default: Logo dan Links di sisi awal, sideElement di sisi akhir) */
  template?: 'default' | 'center-logo' | 'split'
  /** Apakah navbar harus menempel di atas layar saat discroll? */
  sticky?: boolean
  /** Class tambahan untuk modifikasi tampilan container luar */
  className?: string
  /** Mode trigger untuk dropdown menu (default: 'click') */
  dropdownTrigger?: 'click' | 'hover'
  /** Efek animasi dropdown (default: 'default') */
  animation?: 'default' | 'fade' | 'slide' | 'bounce' | 'zoom' | 'none'
  /** Durasi animasi dropdown top-level (fallback jika link.animationDuration tidak diset) --
   *  sudah dipakai sebagai fallback global di seluruh file, sebelumnya cuma tidak
   *  dideklarasikan di interface (gap 2026-08-13). */
  animationDuration?: number
  /** Pengaturan vertical alignment menu desktop (default: 'center') */
  itemsAlign?: 'start' | 'center' | 'end' | 'baseline' | 'stretch'
}

function NavContentRenderer({ link }: { link: NavbarLink }) {
  const iconAlignClass = link.iconAlign === 'center' ? 'self-center' : 'self-start mt-[2px]'

  return (
    <span className="flex items-center">
      {link.iconPosition === 'right' ? (
        <>
          <span className="flex flex-col">
            <span className="flex items-center">
              {link.label}
              {link.badge && <span className="ml-2 inline-block">{link.badge}</span>}
            </span>
            {link.tagline && <span className="text-xs opacity-70 mt-0.5">{link.tagline}</span>}
          </span>
          {link.icon && <span className={`ml-2 inline-block ${iconAlignClass}`}>{link.icon}</span>}
        </>
      ) : (
        <>
          {link.icon && <span className={`mr-2 inline-block ${iconAlignClass}`}>{link.icon}</span>}
          <span className="flex flex-col">
            <span className="flex items-center">
              {link.label}
              {link.badge && <span className="ml-2 inline-block">{link.badge}</span>}
            </span>
            {link.tagline && <span className="text-xs opacity-70 mt-0.5">{link.tagline}</span>}
          </span>
        </>
      )}
    </span>
  )
}

function renderSubmenuItems(
  items: NavbarLink[], 
  dropdownTrigger: 'click' | 'hover', 
  globalAnimation: 'default' | 'fade' | 'slide' | 'bounce' | 'zoom' | 'none',
  globalAnimationDuration?: number
): React.ReactNode {
  return items.map((child, cIdx) => {
    if (child.children || child.megamenu) {
      return (
        <Dropdown 
          key={cIdx} 
          triggerAction={dropdownTrigger} 
          animation={child.animation || globalAnimation} 
          animationDuration={child.animationDuration || globalAnimationDuration}
          side="right"
          align="start"
        >
          <DropdownTrigger className="w-full flex items-center justify-between px-4 py-2 text-sm text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-secondary-foreground)] hover:bg-[var(--color-secondary)] transition-colors cursor-pointer outline-none">
            <div className="flex items-center pointer-events-none">
              <NavContentRenderer link={child} />
            </div>
            <ChevronRight size={14} className="opacity-50 pointer-events-none" />
          </DropdownTrigger>
          <DropdownContent className="!p-0 !border-0 !bg-transparent !shadow-none !min-w-[200px]">
            {child.megamenu ? (
              child.megamenu
            ) : (
              <div className="bg-[var(--color-background)] border border-[color:var(--color-border)] rounded-xl shadow-lg py-2 flex flex-col overflow-hidden">
                {renderSubmenuItems(child.children || [], dropdownTrigger, child.animation || globalAnimation, child.animationDuration || globalAnimationDuration)}
              </div>
            )}
          </DropdownContent>
        </Dropdown>
      )
    }

    return (
      <a
        key={cIdx}
        href={child.href || '#'}
        className="px-4 py-2 text-sm text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-secondary-foreground)] hover:bg-[var(--color-secondary)] transition-colors"
      >
        <NavContentRenderer link={child} />
      </a>
    )
  })
}

function renderMobileSubmenu(items: NavbarLink[], level = 1): React.ReactNode {
  return (
    <ul className={`mt-1 space-y-1 ${level > 1 ? 'pl-4 border-l border-[color:var(--color-border)] ml-2' : 'pl-4'}`}>
      {items.map((child, cIdx) => (
        <li key={cIdx}>
          <a
            href={child.href || '#'}
            className="flex items-center justify-between text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-secondary-foreground)] hover:bg-[var(--color-secondary)] px-3 py-2 rounded-md text-sm font-medium transition-colors"
          >
            <NavContentRenderer link={child} />
            {(child.children || child.megamenu) && <ChevronDown size={14} className="opacity-50" />}
          </a>
          {child.children && renderMobileSubmenu(child.children, level + 1)}
          {child.megamenu && (
            <div className="pl-4 pb-2 mt-1 border-l-2 border-[color:var(--color-border)] ml-3">
              {child.megamenu}
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

function renderDesktopLinks(
  links: NavbarLink[],
  itemsAlign: string,
  dropdownTrigger: 'click' | 'hover',
  animation: 'default' | 'fade' | 'slide' | 'bounce' | 'zoom' | 'none',
  animationDuration?: number
) {
  return (
    <ul className={`flex items-${itemsAlign} gap-4`}>
      {links.map((link, idx) => (
        <li key={idx} className="relative group">
          {(link.children || link.megamenu) ? (
            <Dropdown triggerAction={dropdownTrigger} animation={link.animation || animation} animationDuration={link.animationDuration || animationDuration}>
              <DropdownTrigger className={`flex items-center gap-1 text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-secondary-foreground)] hover:bg-[var(--color-secondary)] px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer outline-none [&[aria-expanded=true]>svg]:-rotate-180 ${itemsAlign === 'stretch' ? 'h-full' : ''}`}>
                <NavContentRenderer link={link} />
                <ChevronDown size={14} className="opacity-50 transition-transform duration-500 ml-1" />
              </DropdownTrigger>
              <DropdownContent className="!p-0 !border-0 !bg-transparent !shadow-none !min-w-[200px]">
                {link.megamenu ? (
                  link.megamenu
                ) : (
                  <div className="bg-[var(--color-background)] border border-[color:var(--color-border)] rounded-xl shadow-lg py-2 flex flex-col overflow-hidden">
                    {renderSubmenuItems(link.children || [], dropdownTrigger, link.animation || animation, link.animationDuration || animationDuration)}
                  </div>
                )}
              </DropdownContent>
            </Dropdown>
          ) : (
            <a
              href={link.href || '#'}
              className={`flex items-center gap-1 text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-secondary-foreground)] hover:bg-[var(--color-secondary)] px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${itemsAlign === 'stretch' ? 'h-full' : ''}`}
            >
              <NavContentRenderer link={link} />
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}

export function Navbar({
  logo,
  links = [],
  sideElement,
  dir = 'ltr',
  template = 'default',
  sticky = true,
  className = '',
  dropdownTrigger = 'click',
  animation = 'default',
  animationDuration,
  itemsAlign = 'center'
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  React.useEffect(() => {
    if (!sticky) return
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    // Set initial state
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [sticky])

  return (
    <nav 
      className={`group w-full bg-[var(--color-background)] border-b border-[color:var(--color-border)] z-50 transition-all duration-300 ${sticky ? 'sticky top-0' : ''} ${className}`}
      data-scrolled={isScrolled}
      dir={dir}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between h-16">
          
          {/* Desktop Layout Logic */}
          <div className="hidden md:flex items-center w-full justify-between">
            {template === 'default' && (
              <>
                <div className="flex items-center gap-10">
                  <div className="flex-shrink-0 flex items-center">
                    {logo || <span className="font-bold text-xl text-[color:var(--color-foreground)] tracking-tight">Logo</span>}
                  </div>
                  {renderDesktopLinks(links, itemsAlign, dropdownTrigger, animation, animationDuration)}
                </div>
                <div className="flex items-center gap-2">
                  {sideElement}
                </div>
              </>
            )}

            {template === 'split' && (
              <>
                <div className="flex-shrink-0 flex items-center">
                  {logo || <span className="font-bold text-xl text-[color:var(--color-foreground)] tracking-tight">Logo</span>}
                </div>
                {renderDesktopLinks(links, itemsAlign, dropdownTrigger, animation, animationDuration)}
                <div className="flex items-center gap-2">
                  {sideElement}
                </div>
              </>
            )}

            {template === 'center-logo' && (
              <>
                <div className="flex-1 flex justify-start">
                  {renderDesktopLinks(links, itemsAlign, dropdownTrigger, animation, animationDuration)}
                </div>
                <div className="flex-shrink-0 flex justify-center items-center absolute left-1/2 -translate-x-1/2">
                  {logo || <span className="font-bold text-xl text-[color:var(--color-foreground)] tracking-tight">Logo</span>}
                </div>
                <div className="flex-1 flex items-center justify-end gap-2">
                  {sideElement}
                </div>
              </>
            )}
          </div>

          {/* Mobile Display - Always logo left (or start if rtl), toggle right */}
          <div className="md:hidden flex items-center w-full justify-between">
            <div className="flex-shrink-0 flex items-center">
              {logo || <span className="font-bold text-xl text-[color:var(--color-foreground)] tracking-tight">Logo</span>}
            </div>
          
          {/* Mobile menu button */}
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-secondary-foreground)] hover:bg-[var(--color-secondary)] focus:outline-none transition-colors"
            >
              <span className="sr-only">Open main menu</span>
              {mobileMenuOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[color:var(--color-border)] bg-[var(--color-background)]">
          <ul className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {links.map((link, idx) => (
              <li key={idx}>
                <a
                  href={link.href || '#'}
                  className="flex items-center justify-between text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-secondary-foreground)] hover:bg-[var(--color-secondary)] px-3 py-2 rounded-md text-base font-medium transition-colors"
                >
                  <NavContentRenderer link={link} />
                  {(link.children || link.megamenu) && <ChevronDown size={16} className="opacity-50" />}
                </a>
                
                {/* Mobile Dropdown (Recursive) */}
                {link.children && renderMobileSubmenu(link.children)}
                
                {/* Mobile Megamenu Placeholder */}
                {link.megamenu && (
                  <div className="pl-4 pb-2 mt-1 border-l-2 border-[color:var(--color-border)] ml-3">
                    {link.megamenu}
                  </div>
                )}
              </li>
            ))}
          </ul>
          {sideElement && (
            <div className="pt-4 pb-3 border-t border-[color:var(--color-border)] px-5 flex flex-col gap-2">
              {sideElement}
            </div>
          )}
        </div>
      )}
    </nav>
  )
}

