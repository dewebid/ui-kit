import * as React from 'react'
import { cn } from '../../lib/utils'
import { Icon } from '../../lib/icon'
import type { IconLibraryKey } from '../../lib/icon/config'
import { Avatar } from '../ui/avatar'
import type { AccountUser } from './account'

export interface AccountBannerProps {
  isLoggedIn: boolean
  user?: AccountUser
  fallbackIcon?: IconLibraryKey | (string & {})
  bannerActions?: React.ReactNode
  className?: string
}

export function AccountBanner({
  isLoggedIn,
  user,
  fallbackIcon,
  bannerActions,
  className
}: AccountBannerProps) {
  if (!isLoggedIn) return null

  return (
    <div className={cn("relative overflow-hidden bg-gradient-to-r from-[var(--color-card)] to-[var(--color-muted)] rounded-2xl border border-[color:var(--color-border)] p-4 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6", className)}>
      
      <div className="flex items-center gap-4 sm:gap-6 z-10">
        <div className="relative shrink-0 group cursor-pointer">
          <Avatar 
            src={user?.avatar} 
            initials={user?.initials} 
            fallbackIcon={fallbackIcon} 
            alt={user?.name || 'User'}
            size="xl"
            className="border-4 border-[color:var(--color-background)] shadow-sm transition-transform duration-200 group-hover:scale-105"
          />
          {/* The edit button on avatar */}
          <button className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)] flex items-center justify-center border-2 border-[color:var(--color-background)] opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-200 shadow-sm">
            <Icon name="pencil" size={12} />
          </button>
        </div>
        
        <div className="flex flex-col items-start">
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-[color:var(--color-foreground)]">{user?.name || 'User'}</h2>
            {user?.isVerified === true ? (
              <div className="bg-[var(--color-foreground)] text-[color:var(--color-background)] rounded-full w-4 h-4 flex items-center justify-center">
                <Icon name="check" size={10} strokeWidth={3} />
              </div>
            ) : user?.isVerified ? (
              <div className="flex items-center justify-center">
                {user.isVerified}
              </div>
            ) : null}
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-1 sm:gap-x-3 text-[11px] sm:text-xs font-medium text-[color:var(--color-foreground)] mt-1 mb-3">
            {user?.email && (
              <div className="flex items-center gap-1.5 opacity-80">
                <Icon name="mail" size={14} />
                <span className="truncate max-w-[200px] sm:max-w-none">{user.email}</span>
              </div>
            )}
            {user?.email && user?.phone && <span className="hidden sm:inline text-[color:var(--color-primary)] font-bold">•</span>}
            {user?.phone && (
              <div className="flex items-center gap-1.5 opacity-80">
                <Icon name="phone" size={14} />
                <span>{user.phone}</span>
              </div>
            )}
          </div>
          
          {user?.tier && (
            <div 
              className={cn(
                "flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full border",
                user?.tier.color === 'primary' ? 'bg-[var(--color-primary)]/10 border-[color:var(--color-primary)]/20 text-[color:var(--color-primary)]' :
                user?.tier.color === 'success' ? 'bg-[var(--color-success-dimmy)] border-[color:var(--color-success-border)] text-[color:var(--color-success-text)]' :
                user?.tier.color === 'warning' ? 'bg-[var(--color-warning-dimmy)] border-[color:var(--color-warning-border)] text-[color:var(--color-warning-text)]' :
                user?.tier.color === 'danger' ? 'bg-[var(--color-danger-dimmy)] border-[color:var(--color-danger-border)] text-[color:var(--color-danger-text)]' :
                user?.tier.color === 'info' ? 'bg-[var(--color-info-dimmy)] border-[color:var(--color-info-border)] text-[color:var(--color-info-text)]' :
                user?.tier.color === 'secondary' ? 'bg-[var(--color-secondary)] border-[color:var(--color-border)] text-[color:var(--color-secondary-foreground)]' :
                'bg-[var(--color-background)] border-[color:var(--color-border)] text-[color:var(--color-foreground)]'
              )}
            >
              {user.tier.icon}
              <span className="text-[10px] font-bold uppercase tracking-wider">{user.tier.name}</span>
            </div>
          )}
        </div>
      </div>
      
      {bannerActions && (
        <div className="flex flex-col sm:flex-col lg:flex-row items-stretch lg:items-center justify-center gap-2 z-10 mt-4 md:mt-0 w-full md:w-auto">
          {bannerActions}
        </div>
      )}

      {/* Decorative background elements */}
      <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-[var(--color-primary)] opacity-5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-0 right-1/4 w-32 h-32 bg-[var(--color-secondary)] opacity-10 rounded-full blur-2xl pointer-events-none"></div>
    </div>
  )
}

