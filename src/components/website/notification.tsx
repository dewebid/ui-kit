// @ts-nocheck
import * as React from 'react'
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from '../ui/dropdown'
import { Button } from '../ui/button'
import { Indicator } from '../ui/indicator'
import { Icon } from '../../lib/icon/engine'
import { cn } from '../../lib/utils'
import type { DropdownAnimationType } from '../ui/dropdown-animation'

export interface NotificationItem {
  id: string | number
  title: string
  time: string
  icon?: React.ReactNode | string
  isRead?: boolean
  onClick?: () => void
  onDismissItem?: (id: string | number) => void
  /** Label grup (mis. "Penting", "Hari ini") */
  group?: string
}

export interface NotificationDropdownProps {
  /** Daftar notifikasi */
  items: NotificationItem[]
  /** Jumlah notifikasi yang belum dibaca (untuk badge merah) */
  unreadCount?: number
  /** Label judul header */
  title?: React.ReactNode
  /** Batas jumlah notifikasi yang ditampilkan, sisanya disembunyikan */
  limit?: number
  /** Callback ketika tombol setting diklik */
  onSettingsClick?: () => void
  /** Callback ketika tombol "Clear all notifications" diklik */
  onClearAll?: () => void
  /** Callback ketika tombol "Lihat semua" diklik (jika item melebihi limit) */
  /** Callback ketika tombol "Lihat semua" diklik (jika item melebihi limit) */
  onViewAll?: () => void
  /** Aktifkan fitur swipe-to-dismiss (default: false) */
  interactive?: boolean
  /** Animasi buka/tutup dropdown */
  animation?: DropdownAnimationType
  /** Ukuran tombol */
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export interface NotificationButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'title'> {
  /** Jumlah notifikasi yang belum dibaca */
  unreadCount?: number
  /** Ukuran tombol */
  size?: 'sm' | 'md' | 'lg'
  /** Varian tombol (default: 'outline') */
  variant?: 'outline' | 'ghost' | 'soft' | 'solid'
  /** Tipe indikator: dot standar atau angka */
  badgeType?: 'dot' | 'number'
}

export const NotificationButton = React.forwardRef<HTMLButtonElement, NotificationButtonProps>(
  ({ unreadCount = 0, size = 'sm', variant = 'outline', badgeType = 'dot', className, ...props }, ref) => {
    const boxSizeClass = size === 'sm' ? 'h-[30px] w-[30px]' : size === 'lg' ? 'h-[42px] w-[42px]' : 'h-9 w-9'
    const iconSize = size === 'sm' ? 14 : size === 'lg' ? 20 : 16
    const indicatorSize = size === 'sm' ? 'xs' : size === 'lg' ? 'md' : 'sm'

    return (
      <Button
        ref={ref}
        variant={variant}
        size="icon"
        radius="md"
        className={cn("shrink-0 p-0", boxSizeClass, className)}
        {...props}
      >
        {unreadCount > 0 ? (
          badgeType === 'number' ? (
            <Indicator 
              content={unreadCount > 99 ? '99+' : unreadCount} 
              size={indicatorSize} 
              color="danger"
            >
              <Icon name="bell" size={iconSize} />
            </Indicator>
          ) : (
            <Indicator 
              dot 
              size={indicatorSize} 
              color="danger"
            >
              <Icon name="bell" size={iconSize} />
            </Indicator>
          )
        ) : (
          <Icon name="bell" size={iconSize} />
        )}
      </Button>
    )
  }
)
NotificationButton.displayName = 'NotificationButton'

export function NotificationDropdown({
  items = [],
  unreadCount = 0,
  title = "Notifications",
  limit = 5,
  onSettingsClick,
  onClearAll,
  onViewAll,
  interactive = false,
  animation = 'slide',
  size = 'sm',
  variant = 'outline',
  badgeType = 'dot',
  className
}: NotificationDropdownProps & { variant?: 'outline' | 'ghost' | 'soft' | 'solid'; badgeType?: 'dot' | 'number' }) {
  const [isClearingAll, setIsClearingAll] = React.useState(false)
  const displayItems = limit ? items.slice(0, limit) : items
  const hasMore = limit && items.length > limit

  return (
    <Dropdown align="end" animation={animation}>
      <DropdownTrigger asChild>
        <NotificationButton unreadCount={unreadCount} size={size} variant={variant} badgeType={badgeType} className={className} />
      </DropdownTrigger>

      <DropdownContent className="w-[320px] !p-0 !gap-0 z-[200] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between bg-[var(--color-card)] px-3.5 pb-2.5 pt-3 border-b border-[color:var(--color-border)]">
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-bold text-[color:var(--color-foreground)]">{title}</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--color-danger)]/10 text-[color:var(--color-danger)]">
                {unreadCount} baru
              </span>
            )}
          </div>
          {onSettingsClick && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onSettingsClick()
              }}
              className="text-[color:var(--color-foreground)] opacity-50 hover:opacity-100 transition-opacity"
            >
              <Icon name="settings" className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* List Items */}
        <div className="max-h-[350px] overflow-y-auto overflow-x-hidden flex flex-col relative [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {displayItems.length > 0 ? (
            displayItems.map((item, idx) => {
              const prevItem = idx > 0 ? displayItems[idx - 1] : null
              const showGroup = item.group && (!prevItem || prevItem.group !== item.group)
              const isUnread = item.unread === true || item.isRead === false

              const content = interactive ? (
                <SwipeableNotificationItem
                  key={item.id}
                  item={item}
                  isClearingAll={isClearingAll}
                  clearDelay={idx * 100}
                  onDismiss={(id) => {
                    item.onDismissItem?.(id)
                  }}
                />
              ) : (
                <DropdownItem
                  key={item.id}
                  onClick={item.onClick}
                  className={cn(
                    "shrink-0 rounded-none px-4 py-3 !min-h-[auto] border-b border-black/5 dark:border-white/5 last:border-b-0",
                    isUnread ? "bg-[var(--color-primary)]/5 hover:bg-[var(--color-primary)]/10" : ""
                  )}
                >
                  <div className="flex items-start gap-3 w-full">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[color:var(--color-primary)]">
                      {isUnread ? (
                        <Indicator dot size="xs" color="primary">
                          {typeof item.icon === 'string' ? <Icon name={item.icon as any} className="h-4 w-4" /> : (item.icon || <Icon name="bell" className="h-4 w-4" />)}
                        </Indicator>
                      ) : (
                        typeof item.icon === 'string' ? <Icon name={item.icon as any} className="h-4 w-4" /> : (item.icon || <Icon name="bell" className="h-4 w-4" />)
                      )}
                    </div>
                    <div className="flex flex-col gap-0.5 overflow-hidden">
                      <span className={cn("text-[13px] font-medium leading-tight", isUnread ? "text-[color:var(--color-foreground)] font-semibold" : "text-[color:var(--color-foreground)] opacity-80")}>
                        {item.title}
                      </span>
                      <span className="text-[11px] text-[color:var(--color-foreground)] opacity-50">
                        {item.time}
                      </span>
                    </div>
                  </div>
                </DropdownItem>
              )

              if (showGroup) {
                return (
                  <React.Fragment key={item.id + '-group-wrap'}>
                    <div 
                      className={cn(
                        "shrink-0 bg-[var(--color-muted)]/30 px-4 py-1 text-[10px] font-semibold text-[color:var(--color-foreground)] opacity-60 uppercase tracking-wider border-b border-black/5 dark:border-white/5 transition-opacity duration-300",
                        isClearingAll && "opacity-0"
                      )}
                    >
                      {item.group}
                    </div>
                    {content}
                  </React.Fragment>
                )
              }

              return content
            })
          ) : (
            <div className="px-4 py-8 text-center text-[13px] text-[color:var(--color-foreground)] opacity-50">
              Belum ada notifikasi baru
            </div>
          )}
        </div>

        {/* Footer */}
        {(onClearAll || onViewAll) && (
          <div className="flex flex-none items-center justify-between border-t border-[color:var(--color-border)] bg-[var(--color-card)] px-3.5 py-2.5 sm:pb-3">
            {onClearAll ? (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (interactive) {
                    setIsClearingAll(true)
                    setTimeout(() => {
                      onClearAll()
                      setIsClearingAll(false)
                    }, displayItems.length * 100 + 600) // wait for stagger + transition
                  } else {
                    onClearAll()
                  }
                }}
                disabled={isClearingAll}
                className="text-[13px] font-medium text-[color:var(--color-primary)] hover:underline disabled:opacity-50"
              >
                Clear all notifications
              </button>
            ) : <div />}

            {onViewAll && hasMore && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onViewAll()
                }}
                className="text-[13px] text-[color:var(--color-text-color)] hover:text-[color:var(--color-background-foreground)] transition-colors"
              >
                Lihat Semua
              </button>
            )}
          </div>
        )}
      </DropdownContent>
    </Dropdown>
  )
}

export function SwipeableNotificationItem({
  item,
  onDismiss,
  isClearingAll,
  clearDelay = 0
}: {
  item: NotificationItem
  onDismiss?: (id: string | number) => void
  isClearingAll?: boolean
  clearDelay?: number
}) {
  const [isDragging, setIsDragging] = React.useState(false)
  const [dragOffset, setDragOffset] = React.useState(0)
  const [isDismissing, setIsDismissing] = React.useState(false)
  const startXRef = React.useRef(0)
  const isDraggingRef = React.useRef(false)
  const didMoveRef = React.useRef(false)

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isDismissing || isClearingAll) return
    isDraggingRef.current = true
    didMoveRef.current = false
    startXRef.current = e.clientX - dragOffset
    setIsDragging(true)
    // Gunakan setPointerCapture agar event move tetap tertangkap walau keluar dari batas elemen
    try {
      ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    } catch (e) {}
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return
    const currentX = e.clientX
    if (Math.abs(currentX - (startXRef.current + dragOffset)) > 5) {
      didMoveRef.current = true
    }
    let offset = currentX - startXRef.current
    if (offset < -60) offset = -60 - (Math.abs(offset) - 60) * 0.2
    setDragOffset(offset)
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return
    isDraggingRef.current = false
    setIsDragging(false)
    try {
      ;(e.target as HTMLElement).releasePointerCapture(e.pointerId)
    } catch (e) {}

    if (dragOffset > 80) {
      triggerDismiss('right')
    } else if (dragOffset < -40) {
      setDragOffset(-70)
    } else {
      setDragOffset(0)
    }
  }

  const triggerDismiss = (direction: 'right' | 'left' = 'right') => {
    setDragOffset(direction === 'right' ? 350 : -350)
    setIsDismissing(true)
    setTimeout(() => {
      onDismiss?.(item.id)
    }, 300)
  }

  const clearStyle = isClearingAll ? {
    transform: 'translateX(100%)',
    transition: `transform 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${clearDelay}ms, opacity 0.6s ease ${clearDelay}ms, max-height 0.4s ease ${clearDelay + 300}ms, padding 0.4s ease ${clearDelay + 300}ms`,
    opacity: 0,
    maxHeight: 0,
    borderBottomWidth: 0,
    paddingTop: 0,
    paddingBottom: 0,
  } : {}

  const dynamicStyle = isDismissing ? {
    maxHeight: 0,
    opacity: 0,
    paddingTop: 0,
    paddingBottom: 0,
    borderBottomWidth: 0,
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
  } : {
    maxHeight: 150
  }

  return (
    <div
      className={cn(
        "shrink-0 relative overflow-hidden transition-all duration-300 border-b border-black/5 dark:border-white/5 last:border-b-0",
        isDismissing && "opacity-0 !border-transparent"
      )}
      style={{
        ...dynamicStyle,
        ...clearStyle
      }}
    >
      {/* Tombol aksi kiri (muncul saat swipe kiri) */}
      {dragOffset < 0 && (
        <div className="absolute inset-0 flex items-center justify-end bg-[var(--color-danger)]/10 px-4 transition-opacity duration-200">
          <button 
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              triggerDismiss('left')
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[color:var(--color-danger)] text-white hover:opacity-80 transition-opacity"
          >
            <Icon name="trash" className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Konten Utama */}
      <DropdownItem
        onClick={(e) => {
          if (didMoveRef.current) {
            e.preventDefault()
            e.stopPropagation()
            return
          }
          item.onClick?.()
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={cn(
          "relative z-10 rounded-none px-4 py-3 !min-h-[auto] border-none touch-none",
          (!item.isRead || item.unread) ? "bg-[var(--color-primary)]/5 hover:bg-[var(--color-primary)]/10" : "bg-[var(--color-card)]",
          !isDragging && !isClearingAll && "transition-transform duration-200"
        )}
        style={{
          transform: isClearingAll ? undefined : `translateX(${isDismissing ? dragOffset : dragOffset}px)`,
        }}
      >
        <div className="flex items-start gap-3 w-full pointer-events-none">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[color:var(--color-primary)]">
            {(!item.isRead || item.unread) ? (
              <Indicator dot size="xs" color="primary">
                {typeof item.icon === 'string' ? <Icon name={item.icon as any} className="h-4 w-4" /> : (item.icon || <Icon name="bell" className="h-4 w-4" />)}
              </Indicator>
            ) : (
              typeof item.icon === 'string' ? <Icon name={item.icon as any} className="h-4 w-4" /> : (item.icon || <Icon name="bell" className="h-4 w-4" />)
            )}
          </div>
          <div className="flex flex-col gap-0.5 overflow-hidden">
            <span className={cn("text-[13px] font-medium leading-tight", (!item.isRead || item.unread) ? "text-[color:var(--color-foreground)] font-semibold" : "text-[color:var(--color-foreground)] opacity-80")}>
              {item.title}
            </span>
            <span className="text-[11px] text-[color:var(--color-foreground)] opacity-50">
              {item.time}
            </span>
          </div>
        </div>
      </DropdownItem>
    </div>
  )
}
