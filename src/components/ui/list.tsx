import * as React from 'react'
import { cn } from '../../lib/utils'

export type ListVariant = 'card' | 'bullet' | 'number' | 'plain'

const LIST_VARIANT_CLASS: Record<ListVariant, string> = {
  card: 'divide-y divide-border rounded-lg border border-[color:var(--color-border)] bg-[var(--color-card)] overflow-hidden',
  bullet: 'space-y-2.5 text-[13.5px] text-[color:var(--color-foreground)]',
  number: 'space-y-2.5 text-[13.5px] text-[color:var(--color-foreground)]',
  plain: 'space-y-1.5 text-[13.5px] text-[color:var(--color-foreground)]',
}

export interface ListProps extends React.HTMLAttributes<HTMLUListElement | HTMLOListElement> {
  /** 'card' (default) -- baris dengan border/divider, biasa dipakai ListItem leading/trailing.
   * 'bullet' -- marker bulatan brand-color custom (bukan list-style native, biar konsisten
   * dengan visual kit -- browser default marker terlalu polos/tidak align).
   * 'number' -- marker angka dalam badge bulat, auto-increment via ListItem.
   * 'plain' -- tanpa border/marker, murni spacing. */
  variant?: ListVariant
}

interface ListContextValue {
  variant: ListVariant
}

const ListContext = React.createContext<ListContextValue>({ variant: 'card' })

export const List = React.forwardRef<HTMLUListElement | HTMLOListElement, ListProps>(
  ({ className, variant = 'card', children, ...props }, ref) => {
    const Tag = variant === 'number' ? 'ol' : 'ul'

    // Nomor urut di-inject top-down via cloneElement (index posisi ListItem di children,
    // skip ListGroupLabel) -- bukan CSS counter (counter-increment di elemen non-li native
    // tidak reliable lintas browser), bukan juga React.Children.count manual di tiap
    // ListItem (tidak tahu posisinya sendiri tanpa index eksplisit).
    let numberIndex = 0
    const items =
      variant === 'number'
        ? React.Children.map(children, (child) => {
            if (!React.isValidElement(child)) return child
            const type = child.type as any
            if (type !== ListItem && type?.displayName !== 'ListItem' && type?.name !== 'ListItem') return child
            numberIndex += 1
            return React.cloneElement(child as React.ReactElement<{ __number__?: number }>, { __number__: numberIndex })
          })
        : children

    return (
      <ListContext.Provider value={{ variant }}>
        <Tag ref={ref as never} className={cn(LIST_VARIANT_CLASS[variant], className)} {...props}>
          {items}
        </Tag>
      </ListContext.Provider>
    )
  },
)
List.displayName = 'List'

export interface ListItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, 'title'> {
  /** Elemen di kiri (icon/avatar/checkbox). Tidak berlaku untuk variant 'bullet'/'number' (marker sudah menempati slot itu). */
  leading?: React.ReactNode
  /** Elemen di kanan (badge/chevron/action button). */
  trailing?: React.ReactNode
  /** Judul baris -- teks utama. */
  title?: React.ReactNode
  /** Sub-teks di bawah title. */
  description?: React.ReactNode
  /** Jadikan baris clickable (hover state + cursor-pointer). */
  onClick?: () => void
  active?: boolean
  disabled?: boolean
  /** Diinjeksi otomatis oleh List saat variant="number" -- JANGAN diisi manual. */
  __number__?: number
}

export const ListItem = React.forwardRef<HTMLLIElement, ListItemProps>(
  ({ className, leading, trailing, title, description, children, onClick, active, disabled, __number__, ...props }, ref) => {
    const { variant } = React.useContext(ListContext)
    const marker =
      variant === 'bullet' ? (
        <span className="mt-[9px] h-1.5 w-1.5 flex-none rounded-full bg-[var(--color-primary)]" />
      ) : variant === 'number' ? (
        <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[11px] font-semibold text-[color:var(--color-primary)]">
          {__number__}
        </span>
      ) : null

    return (
      <li
        ref={ref}
        onClick={disabled ? undefined : onClick}
        aria-disabled={disabled}
        className={cn(
          'flex items-start gap-3',
          (leading || trailing || title || description) && variant === 'card' && 'items-center px-4 py-3',
          onClick && !disabled && 'cursor-pointer transition-colors hover:bg-hover',
          active && 'bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_10%)]',
          disabled && 'cursor-not-allowed opacity-50',
          className,
        )}
        {...props}
      >
        {marker}
        {leading && !marker && (
          <div className="mt-0.5 flex flex-none items-center text-[color:var(--color-text-color)]">
            {leading}
          </div>
        )}
        <div className="min-w-0 flex-1">
          {title && <p className="truncate text-[13.5px] font-medium text-[color:var(--color-background-foreground)]">{title}</p>}
          {description && <p className="truncate text-[12px] text-[color:var(--color-text-color)]">{description}</p>}
          {children}
        </div>
        {trailing && (
          <div className="flex flex-none items-center gap-2 text-[color:var(--color-text-color)]">
            {trailing}
          </div>
        )}
      </li>
    )
  },
)
ListItem.displayName = 'ListItem'

/** Label section di dalam List panjang (mis. grouping alfabet/kategori). */
export function ListGroupLabel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <li className={cn('bg-[color-mix(in_srgb,var(--color-card),var(--color-card-foreground)_4%)] px-4 py-2 text-[11.5px] font-semibold uppercase tracking-wide text-[color:var(--color-card-foreground)]', className)}>
      {children}
    </li>
  )
}

