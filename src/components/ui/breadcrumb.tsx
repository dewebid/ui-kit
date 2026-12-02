import * as React from 'react'
import { Icon } from '../../lib/icon'
import { cn } from '../../lib/utils'

export interface BreadcrumbItemData {
  label: React.ReactNode
  href?: string
  onClick?: () => void
}

export interface BreadcrumbProps {
  items: BreadcrumbItemData[]
  className?: string
  /** Batasi jumlah item terlihat -- item tengah diringkas jadi "...". Item pertama & 2 terakhir selalu tampil. */
  maxItems?: number
  /** 'chevron' (default) -- ikon panah kanan. 'slash' -- karakter "/" polos, gaya breadcrumb minimal (mis. "Pages Kit / Overview"). */
  separator?: 'chevron' | 'slash'
}

/**
 * Item tengah diringkas via ellipsis statis (bukan dropdown) -- cukup untuk kebutuhan
 * saat ini (path panjang di file manager/nav dalam). Kalau nanti perlu klik ellipsis
 * untuk lihat item tersembunyi, tinggal tambah popover di sini.
 */
export function Breadcrumb({ items, className = '', maxItems, separator = 'chevron' }: BreadcrumbProps) {
  const collapsed = maxItems && items.length > maxItems
  const visibleItems = collapsed ? [items[0], ...items.slice(-(maxItems! - 1))] : items

  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center text-[13px]', className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {collapsed && (
          <>
            <BreadcrumbItem item={visibleItems[0]} />
            <BreadcrumbSeparator separator={separator} />
            <li className="flex h-6 w-6 items-center justify-center text-[color:var(--color-text-color)]">
              <Icon name="moreHorizontal" size={14} />
            </li>
            <BreadcrumbSeparator separator={separator} />
            {visibleItems.slice(1).map((item, idx) => (
              <React.Fragment key={idx}>
                <BreadcrumbItem item={item} isLast={idx === visibleItems.length - 2} />
                {idx < visibleItems.length - 2 && <BreadcrumbSeparator separator={separator} />}
              </React.Fragment>
            ))}
          </>
        )}
        {!collapsed &&
          visibleItems.map((item, idx) => (
            <React.Fragment key={idx}>
              <BreadcrumbItem item={item} isLast={idx === visibleItems.length - 1} />
              {idx < visibleItems.length - 1 && <BreadcrumbSeparator separator={separator} />}
            </React.Fragment>
          ))}
      </ol>
    </nav>
  )
}

function BreadcrumbItem({ item, isLast }: { item: BreadcrumbItemData; isLast?: boolean }) {
  if (isLast || (!item.href && !item.onClick)) {
    return (
      <li className={cn('font-medium', isLast ? 'text-[color:var(--color-background-foreground)]' : 'text-[color:var(--color-text-color)]')} aria-current={isLast ? 'page' : undefined}>
        {item.label}
      </li>
    )
  }
  return (
    <li>
      <a
        href={item.href ?? '#'}
        onClick={(e) => {
          if (item.onClick) {
            e.preventDefault()
            item.onClick()
          }
        }}
        className="text-[color:var(--color-text-color)] transition-colors hover:text-[color:var(--color-background-foreground)]"
      >
        {item.label}
      </a>
    </li>
  )
}

function BreadcrumbSeparator({ separator }: { separator: 'chevron' | 'slash' }) {
  if (separator === 'slash') {
    return (
      <li className="text-[color:var(--color-text-color)]/60" aria-hidden="true">
        /
      </li>
    )
  }
  return (
    <li className="flex items-center text-[color:var(--color-text-color)]/60" aria-hidden="true">
      <Icon name="chevronRight" size={13} />
    </li>
  )
}
