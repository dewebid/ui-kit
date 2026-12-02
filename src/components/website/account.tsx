import React, { useState } from 'react'
import { Indicator } from '../ui/indicator'
import { Button, buttonVariants } from '../ui/button'
import {
  Dropdown,
  DropdownTrigger,
  DropdownContent,
  DropdownItem,
  DropdownSeparator
} from '../ui/dropdown'
import { Modal } from '../ui/modal'
import { Icon } from '../../lib/icon'
import type { IconLibraryKey } from '../../lib/icon/config'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/avatar'

export interface AccountMenuItem {
  label: React.ReactNode
  href?: string
  icon?: React.ReactNode
  onClick?: () => void
  danger?: boolean
}

export interface AccountUser {
  name: string
  email?: string
  phone?: string
  avatar?: string
  initials?: string
  isVerified?: boolean | React.ReactNode
  tier?: {
    name: string
    icon?: React.ReactNode
    color?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info'
  }
}

export interface AccountProps {
  isLoggedIn?: boolean
  user?: AccountUser
  badge?: number | string
  greetingFormat?: string | ((name: string) => React.ReactNode)
  icon?: IconLibraryKey | (string & {})
  iconSize?: number
  loginAction?: 'redirect' | 'modal'
  loginHref?: string
  onLoginClick?: () => void
  accountHref?: string
  menuItems?: AccountMenuItem[]
  className?: string
  variant?: 'default' | 'secondary' | 'ghost' | 'outline' | 'muted'
  showWelcomeText?: boolean
  displayMode?: 'dropdown' | 'sidepanel'
  sidePanelPosition?: 'left' | 'right'
  sidePanelClassName?: string
  bannerActions?: React.ReactNode
  size?: 'xs' | 'sm' | 'default' | 'lg'
  rounded?: 'inherit' | 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
  customPanelContent?: React.ReactNode
}

const ACCOUNT_SIZES = {
  xs: { w: '24px', h: '24px', icon: 14 },
  sm: { w: '32px', h: '32px', icon: 16 },
  default: { w: '40px', h: '40px', icon: 20 },
  lg: { w: '48px', h: '48px', icon: 24 }
}

export function Account({
  isLoggedIn = false,
  user,
  badge,
  greetingFormat = 'Hi, {name}',
  icon = 'user',
  iconSize,
  loginAction = 'modal',
  loginHref = '#',
  onLoginClick,
  accountHref = '#',
  menuItems,
  className,
  variant = 'secondary',
  showWelcomeText = false,
  displayMode = 'dropdown',
  sidePanelPosition = 'right',
  sidePanelClassName,
  bannerActions,
  size = 'default',
  rounded = 'md',
  customPanelContent
}: AccountProps) {
  const [isPanelOpen, setIsPanelOpen] = useState(false)

  const handleLoginClick = (e: React.MouseEvent) => {
    if (loginAction === 'modal' && onLoginClick) {
      e.preventDefault()
      onLoginClick()
    }
  }

  const currentSize = ACCOUNT_SIZES[size] || ACCOUNT_SIZES.default

  const renderIconContent = () => {
    const defaultIconSize = iconSize || (showWelcomeText ? currentSize.icon - 4 : currentSize.icon)
    const iconElement = typeof icon === 'string' ? <Icon name={icon} size={defaultIconSize} /> : icon

    if (user?.avatar) {
      return (
        <div className={cn("overflow-hidden flex-shrink-0 border border-[color:var(--color-border)]", 
          rounded !== 'inherit' ? `rounded-${rounded}` : 'rounded-md'
        )} style={{ width: showWelcomeText ? currentSize.icon : '100%', height: showWelcomeText ? currentSize.icon : '100%' }}>
          <img 
            src={user.avatar} 
            alt={user?.name || 'User'} 
            className="w-full h-full object-cover"
          />
        </div>
      )
    }

    if (user?.initials) {
      return (
        <div className={cn("overflow-hidden flex-shrink-0 flex items-center justify-center bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)] font-bold", 
          rounded !== 'inherit' ? `rounded-${rounded}` : 'rounded-md'
        )} style={{ width: showWelcomeText ? currentSize.icon : '100%', height: showWelcomeText ? currentSize.icon : '100%', fontSize: showWelcomeText ? currentSize.icon * 0.5 : currentSize.icon * 0.5 }}>
          {user.initials}
        </div>
      )
    }

    return iconElement
  }

  const renderGreeting = () => {
    if (!showWelcomeText) return null
    const nameToUse = user?.name || 'User'
    if (typeof greetingFormat === 'function') {
      return greetingFormat(nameToUse)
    }
    return <span className="text-sm font-medium hidden sm:block">{greetingFormat.replace('{name}', nameToUse)}</span>
  }

  const iconWrapper = badge !== undefined ? (
    <Indicator content={badge} color="danger" position="top-right">
      {renderIconContent()}
    </Indicator>
  ) : (
    renderIconContent()
  )

  const InnerContent = (
    <div className={cn("flex items-center justify-center gap-2", showWelcomeText ? "px-1" : "")}>
      {iconWrapper}
      {renderGreeting()}
    </div>
  )

  const roundedClass = rounded !== 'inherit' ? `!rounded-${rounded}` : ''
  const buttonStyle = showWelcomeText ? { height: currentSize.h } : { width: currentSize.w, height: currentSize.h }

  const triggerClasses = cn(
    buttonVariants({ variant }), 
    "outline-none cursor-pointer flex-shrink-0 p-0 flex items-center justify-center", 
    showWelcomeText && "px-3 w-auto",
    roundedClass,
    className
  )

  // Not Logged In State
  if (!isLoggedIn) {
    return (
      <a 
        href={loginHref} 
        onClick={handleLoginClick}
        className={triggerClasses}
      >
        {InnerContent}
      </a>
    )
  }

  // Direct Link if no menu
  if (!menuItems || menuItems.length === 0) {
    return (
      <a href={accountHref} style={buttonStyle} className={triggerClasses}>
        {InnerContent}
      </a>
    )
  }

  // Menu List
  const renderMenuItems = (isDropdown = false) => {
    return (
      <div className={cn("flex flex-col gap-1 mt-2", !isDropdown && "px-4 h-full pb-4")}>
        {menuItems.map((item, idx) => {
          const prevItem = idx > 0 ? menuItems[idx - 1] : null
          const needsSeparator = item.danger && prevItem && !prevItem.danger

          const separator = needsSeparator ? (
            isDropdown 
              ? <DropdownSeparator key={`sep-${idx}`} /> 
              : <hr key={`sep-${idx}`} className={cn("my-2 -mx-4 border-[color:var(--color-border)]", item.danger && "mt-auto")} />
          ) : null

          let element = null

          if (isDropdown) {
            if (item.href) {
              element = (
                <DropdownItem key={idx} asChild icon={item.icon} danger={item.danger}>
                  <a href={item.href} onClick={item.onClick} className="outline-none block w-full">
                    {item.label}
                  </a>
                </DropdownItem>
              )
            } else {
              element = (
                <DropdownItem key={idx} icon={item.icon} danger={item.danger} onClick={item.onClick}>
                  {item.label}
                </DropdownItem>
              )
            }
          } else {
            // Sidepanel rendering (no DropdownContext)
            const baseClasses = 'flex w-full items-center text-left transition-colors gap-3 px-3 py-2.5 text-[14px] font-medium rounded-md'
            const stateClasses = item.danger 
              ? 'text-[color:var(--color-danger)] hover:bg-[var(--color-danger)]/10 hover:text-[color:var(--color-danger)]'
              : 'text-[color:var(--color-foreground)] hover:bg-[var(--color-muted)] hover:text-[color:var(--color-foreground)]'
            
            const renderIcon = () => {
              if (!item.icon) return null
              if (typeof item.icon === 'string') return <Icon name={item.icon} className="h-4 w-4" />
              return item.icon
            }
  
            const combinedClass = cn(baseClasses, stateClasses)
            
            const content = (
              <>
                {renderIcon()}
                <span className="truncate flex-1">{item.label}</span>
              </>
            )
  
            if (item.href) {
              element = (
                <a key={idx} href={item.href} onClick={item.onClick} className={combinedClass}>
                  {content}
                </a>
              )
            } else {
              element = (
                <button key={idx} type="button" onClick={item.onClick} className={combinedClass}>
                  {content}
                </button>
              )
            }
          }

          return (
            <React.Fragment key={`frag-${idx}`}>
              {separator}
              {element}
            </React.Fragment>
          )
        })}
      </div>
    )
  }

  const renderHeader = (isDropdown = false) => (
    <div className={cn("mb-1 border-b border-[color:var(--color-border)] flex gap-2 relative", isDropdown ? "px-3 py-2 flex-row items-center justify-start text-left" : "px-6 pb-6 pt-10 flex-col items-center justify-center text-center")}>
      {!isDropdown && (
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setIsPanelOpen(false)} 
          className="absolute top-4 right-4 w-[30px] h-[30px] !px-0 text-[color:var(--color-text-color)]"
        >
          <Icon name="close" size={18} />
        </Button>
      )}
      {user?.avatar && (
        <div className={cn("shrink-0", !isDropdown && "mb-1")}>
          <Avatar src={user.avatar} alt={user?.name || 'User'} size={isDropdown ? "sm" : "2xl"} />
        </div>
      )}
      <div className={cn("flex-1 min-w-0 flex flex-col", isDropdown ? "items-start" : "items-center")}>
        <div className={cn("flex items-center gap-1.5", isDropdown ? "justify-start" : "justify-center")}>
          <p className={cn("font-medium text-[color:var(--color-foreground)] truncate", isDropdown ? "text-sm" : "text-lg")}>{user?.name || 'User'}</p>
          {user?.isVerified === true ? (
            <div className="bg-[var(--color-foreground)] text-[color:var(--color-background)] rounded-full w-3 h-3 flex items-center justify-center shrink-0">
              <Icon name="check" size={8} strokeWidth={3} />
            </div>
          ) : user?.isVerified ? (
            <div className="flex items-center justify-center shrink-0">
              {user.isVerified}
            </div>
          ) : null}
        </div>
        {user?.email && (
          <p className="text-[13px] text-[color:var(--color-muted-foreground)] truncate mt-0.5">{user.email}</p>
        )}
        {!isDropdown && user?.tier && (
          <div 
            className={cn(
              "flex items-center justify-center gap-1.5 w-fit px-2.5 py-1 mt-2 rounded-full border",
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
        {!isDropdown && bannerActions && (
          <div className="mt-4 flex justify-center w-full">
            {bannerActions}
          </div>
        )}
      </div>
    </div>
  )


const ModalRaw = ({ children }: { children: React.ReactNode }) => <>{children}</>;
(ModalRaw as any).__isModalLayoutChild = true;

  if (displayMode === 'sidepanel') {
    return (
      <>
        <button type="button" onClick={() => setIsPanelOpen(true)} className={triggerClasses} style={buttonStyle}>
          {InnerContent}
        </button>
        <Modal 
          isOpen={isPanelOpen} 
          onClose={() => setIsPanelOpen(false)}
          position={sidePanelPosition}
          maxWidth="sm"
          animation="slide"
          isSwipeable={true}
          showCloseButton={false}
          className={cn("!h-[100dvh] !max-h-[100dvh] !m-0 !rounded-none !w-[300px] sm:!w-[340px]", sidePanelClassName)}
        >
          <ModalRaw>
            <div className="flex flex-col h-full w-full">
              {renderHeader(false)}
              <div className="flex-1 overflow-y-auto">
                {renderMenuItems(false)}
              </div>
              {customPanelContent && (
                <div className="px-6 py-4 mt-auto border-t border-[color:var(--color-border)] sticky bottom-0 bg-[color:var(--color-card)] z-10 w-full">
                  {customPanelContent}
                </div>
              )}
            </div>
          </ModalRaw>
        </Modal>
      </>
    )
  }

  // Dropdown Mode
  return (
    <Dropdown triggerAction="click" align="end">
      <DropdownTrigger asChild>
        <button style={buttonStyle} className={triggerClasses}>
          {InnerContent}
        </button>
      </DropdownTrigger>
      <DropdownContent className="w-56 !p-1">
        {renderHeader(true)}
        {renderMenuItems(true)}
        {customPanelContent && (
          <div className="px-3 py-2">
            {customPanelContent}
          </div>
        )}
      </DropdownContent>
    </Dropdown>
  )
}

