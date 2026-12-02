import * as React from 'react'
import { cn } from '../../lib/utils'
import { AccountBanner } from './account-banner'
import type { AccountUser } from './account'

export interface AccountLayoutMenuItem {
  id: string
  label: React.ReactNode
  icon?: React.ReactNode
  href?: string
  onClick?: () => void
}

export interface AccountLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  template?: 'sidebar' | 'tabs'
  isLoggedIn: boolean
  user?: AccountUser
  bannerActions?: React.ReactNode
  menuItems: AccountLayoutMenuItem[]
  activeTabId?: string
  onTabChange?: (id: string) => void
  children: React.ReactNode
}

export function AccountLayout({
  template = 'sidebar',
  isLoggedIn,
  user,
  bannerActions,
  menuItems,
  activeTabId,
  onTabChange,
  children,
  className,
  ...props
}: AccountLayoutProps) {
  
  const handleTabClick = (e: React.MouseEvent, item: AccountLayoutMenuItem) => {
    if (item.onClick) {
      item.onClick()
    } else if (!item.href && onTabChange) {
      e.preventDefault()
      onTabChange(item.id)
    }
  }

  // Sidebar Layout
  if (template === 'sidebar') {
    return (
      <div className={cn("w-full max-w-7xl mx-auto space-y-6", className)} {...props}>
        <AccountBanner isLoggedIn={isLoggedIn} user={user} bannerActions={bannerActions} />
        
        <div className="flex flex-col md:flex-row gap-6">
          <aside className="w-full md:w-64 shrink-0">
            <nav className="flex flex-col gap-1 p-2 bg-[var(--color-card)] rounded-xl border border-[color:var(--color-border)] shadow-sm sticky top-24">
              {menuItems.map(item => {
                const isActive = activeTabId === item.id
                const Tag = item.href ? 'a' : 'button'
                return (
                  <Tag
                    key={item.id}
                    href={item.href}
                    onClick={(e: React.MouseEvent) => handleTabClick(e, item)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left w-full",
                      isActive 
                        ? "bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)]" 
                        : "text-[color:var(--color-muted-foreground)] hover:bg-[var(--color-muted)] hover:text-[color:var(--color-foreground)]"
                    )}
                  >
                    {item.icon && <span className="shrink-0">{item.icon}</span>}
                    <span className="truncate">{item.label}</span>
                  </Tag>
                )
              })}
            </nav>
          </aside>
          
          <main className="flex-1 min-w-0">
            <div className="bg-[var(--color-card)] rounded-xl border border-[color:var(--color-border)] p-6 shadow-sm">
              {children}
            </div>
          </main>
        </div>
      </div>
    )
  }

  // Tabs Layout
  return (
    <div className={cn("w-full max-w-5xl mx-auto space-y-6", className)} {...props}>
      <AccountBanner isLoggedIn={isLoggedIn} user={user} bannerActions={bannerActions} />
      
      <div className="w-full bg-[var(--color-card)] rounded-xl border border-[color:var(--color-border)] shadow-sm overflow-hidden">
        <div className="overflow-x-auto border-b border-[color:var(--color-border)]">
          <nav className="flex items-center p-2 min-w-max">
            {menuItems.map(item => {
              const isActive = activeTabId === item.id
              const Tag = item.href ? 'a' : 'button'
              return (
                <Tag
                  key={item.id}
                  href={item.href}
                  onClick={(e: React.MouseEvent) => handleTabClick(e, item)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
                    isActive 
                      ? "bg-[var(--color-primary)]/10 text-[color:var(--color-primary)]" 
                      : "text-[color:var(--color-muted-foreground)] hover:bg-[var(--color-muted)] hover:text-[color:var(--color-foreground)]"
                  )}
                >
                  {item.icon && <span className="shrink-0">{item.icon}</span>}
                  <span>{item.label}</span>
                </Tag>
              )
            })}
          </nav>
        </div>
        
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

