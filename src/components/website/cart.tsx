import React, { useState } from 'react'
import { Indicator } from '../ui/indicator'
import { 
  Dropdown, 
  DropdownTrigger, 
  DropdownContent, 
  DropdownItem, 
  DropdownHeader,
  DropdownFooter,
  DropdownScrollArea
} from '../ui/dropdown'
import { Modal } from '../ui/modal'
import type { IconLibraryKey } from '../../lib/icon/config'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { Icon } from '../../lib/icon'

export interface CartItem {
  id: string | number
  title: string
  price: string | number
  quantity: number
  image?: string
  href?: string
}

export interface CartProps {
  icon?: IconLibraryKey | (string & {})
  iconSize?: number
  badge?: number | string
  hideIfEmpty?: boolean
  href?: string
  items?: CartItem[]
  onViewCartClick?: () => void
  className?: string
  variant?: 'default' | 'primary' | 'secondary' | 'ghost' | 'outline' | 'muted'
  viewCartButtonVariant?: 'default' | 'primary' | 'secondary' | 'ghost' | 'outline' | 'muted'
  emptyText?: React.ReactNode
  viewCartText?: React.ReactNode
  cartTitleText?: React.ReactNode | ((count: number) => React.ReactNode)
  dropdownAnimation?: 'default' | 'fade' | 'slide' | 'bounce' | 'zoom' | 'none'
  displayMode?: 'dropdown' | 'sidepanel'
  sidePanelPosition?: 'left' | 'right'
  size?: 'xs' | 'sm' | 'default' | 'lg'
  rounded?: 'inherit' | 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
}

const CART_SIZES = {
  xs: { w: '24px', h: '24px', icon: 14 },
  sm: { w: '32px', h: '32px', icon: 16 },
  default: { w: '40px', h: '40px', icon: 20 },
  lg: { w: '48px', h: '48px', icon: 24 }
}

export function Cart({
  icon = 'shoppingCart',
  iconSize,
  badge = 0,
  hideIfEmpty = false,
  href,
  items,
  onViewCartClick,
  className,
  variant = 'secondary',
  viewCartButtonVariant = 'secondary',
  emptyText = 'Keranjang masih kosong',
  viewCartText = 'Lihat Keranjang',
  cartTitleText = (count: number) => `Keranjang Saya (${count})`,
  dropdownAnimation = 'default',
  displayMode = 'dropdown',
  sidePanelPosition = 'right',
  size = 'default',
  rounded = 'md'
}: CartProps) {
  const [isPanelOpen, setIsPanelOpen] = useState(false)

  // If we have items array, use its length for the badge (if badge is not overridden by a string or number > 0)
  const actualBadge = items ? items.length : badge
  const badgeCount = typeof actualBadge === 'string' ? parseInt(actualBadge, 10) || 0 : actualBadge
  
  const isEmpty = badgeCount === 0 || actualBadge === '0' || actualBadge === ''
  
  if (isEmpty && hideIfEmpty) return null

  const currentSize = CART_SIZES[size] || CART_SIZES.default
  const computedIconSize = iconSize || currentSize.icon

  const iconElement = typeof icon === 'string' ? <Icon name={icon} size={computedIconSize} /> : icon
  const InnerContent = !isEmpty ? (
    <Indicator content={actualBadge} color="warning" position="top-right">
      {iconElement}
    </Indicator>
  ) : (
    iconElement
  )

  const buttonStyle = { width: currentSize.w, height: currentSize.h }
  const roundedClass = rounded !== 'inherit' ? `!rounded-${rounded}` : ''

  const renderItemsList = (isDropdown = false) => {
    if (!items || items.length === 0) {
      return (
        <div className="py-8 text-center text-[color:var(--color-muted-foreground)] text-sm">
          {emptyText}
        </div>
      )
    }

    return (
      <div className={cn("py-2", !isDropdown && "px-4")}>
        {items.map((item, idx) => {
          const itemContent = (
            <>
              {item.image && (
                <div className="w-12 h-12 rounded bg-[var(--color-muted)] border border-[color:var(--color-border)] overflow-hidden flex-shrink-0 mt-0.5">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex-grow min-w-0 flex flex-col justify-center text-left">
                <p className="text-[13px] font-medium truncate">{item.title}</p>
                <div className="flex items-center justify-between mt-1 opacity-80">
                  <span className="text-xs">{item.quantity} x</span>
                  <span className="text-[13px] font-bold">{item.price}</span>
                </div>
              </div>
            </>
          )

          const containerClass = "flex gap-3 py-2 cursor-pointer items-start hover:bg-[var(--color-muted)] transition-colors rounded-sm"
          const finalClass = cn(containerClass, isDropdown ? "px-4" : "px-2")

          if (isDropdown) {
            return (
              <DropdownItem 
                key={item.id || idx} 
                className={finalClass}
                onClick={() => {
                  if (item.href) window.location.href = item.href
                }}
              >
                {itemContent}
              </DropdownItem>
            )
          }

          return (
            <div 
              key={item.id || idx}
              className={finalClass}
              onClick={() => {
                if (item.href) window.location.href = item.href
                setIsPanelOpen(false)
              }}
            >
              {itemContent}
            </div>
          )
        })}
      </div>
    )
  }

  // 1. Dropdown Mode (Interactive Mini Cart)
  if (items && displayMode === 'dropdown') {
    return (
      <Dropdown align="end" animation={dropdownAnimation}>
        <DropdownTrigger asChild>
          <Button variant={variant} size="icon" style={buttonStyle} className={cn(`outline-none cursor-pointer flex-shrink-0 ${roundedClass}`, className)}>
            {InnerContent}
          </Button>
        </DropdownTrigger>
        <DropdownContent className="w-80 p-0 overflow-hidden">
          <DropdownHeader className="py-3 px-4 border-b border-[color:var(--color-border)]">
            <h3 className="font-semibold text-sm">{typeof cartTitleText === 'function' ? cartTitleText(badgeCount) : cartTitleText}</h3>
          </DropdownHeader>
          
          <DropdownScrollArea className="max-h-[300px]">
            {renderItemsList(true)}
          </DropdownScrollArea>

          {items.length > 0 && (
            <DropdownFooter className="p-4 border-t border-[color:var(--color-border)] flex flex-col gap-2">
              <Button 
                variant={viewCartButtonVariant} 
                className="w-full" 
                onClick={onViewCartClick || (() => { if(href) window.location.href = href })}
              >
                {viewCartText}
              </Button>
            </DropdownFooter>
          )}
        </DropdownContent>
      </Dropdown>
    )
  }

  // 1b. Side Panel Mode (Drawer Cart)
  if (items && displayMode === 'sidepanel') {
    return (
      <>
        <Button 
          variant={variant} 
          size="icon" 
          style={buttonStyle} 
          className={cn(`outline-none cursor-pointer flex-shrink-0 ${roundedClass}`, className)}
          onClick={() => setIsPanelOpen(true)}
        >
          {InnerContent}
        </Button>
        <Modal
          isOpen={isPanelOpen}
          onClose={() => setIsPanelOpen(false)}
          position={sidePanelPosition}
          maxWidth="sm"
          animation="slide"
          isSwipeable={true}
          title={typeof cartTitleText === 'function' ? cartTitleText(badgeCount) : cartTitleText}
          className="h-full rounded-none m-0 p-0"
        >
          <div className="flex flex-col h-[calc(100vh-60px)]">
            <div className="flex-grow overflow-y-auto">
              {renderItemsList(false)}
            </div>
            
            {items.length > 0 && (
              <div className="p-4 border-t border-[color:var(--color-border)] flex flex-col gap-2 bg-[var(--color-card)] sticky bottom-0 z-10">
                <Button 
                  variant={viewCartButtonVariant} 
                  className="w-full" 
                  onClick={() => {
                    setIsPanelOpen(false)
                    if (onViewCartClick) onViewCartClick()
                    else if (href) window.location.href = href
                  }}
                >
                  {viewCartText}
                </Button>
              </div>
            )}
          </div>
        </Modal>
      </>
    )
  }

  // 2. Link Mode (Static navigation)
  if (href) {
    return (
      <Button asChild variant={variant} size="icon" style={buttonStyle} className={cn(`outline-none cursor-pointer flex-shrink-0 ${roundedClass}`, className)}>
        <a href={href}>
          {InnerContent}
        </a>
      </Button>
    )
  }

  // 3. Button Mode (Just UI)
  return (
    <Button variant={variant} size="icon" style={buttonStyle} className={cn(`outline-none cursor-pointer flex-shrink-0 ${roundedClass}`, className)}>
      {InnerContent}
    </Button>
  )
}

