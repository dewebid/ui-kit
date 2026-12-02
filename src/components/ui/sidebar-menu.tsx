import * as React from 'react'
import { Icon } from "../../index"
import { cn } from "../../index"
import { PortalTooltip } from "../../index"
import { Dropdown, DropdownTrigger, DropdownContent } from "../../index"

/**
 * Sidebar navigasi collapsible bertingkat (Caption > Group > Sub-group > Leaf, kedalaman
 * berapapun) -- diangkat (2026-08-05) dari implementasi inline AppLayout.tsx
 * (deweb-portal-admin) yang tadinya campur data + logic + styling di satu file, bikin
 * setiap penyesuaian visual (spacing indent, warna active) harus utak-atik JSX manual
 * berulang kali. Sekarang jadi 1 komponen reusable + data (NavGroup[]) terpisah dari
 * app, konsisten dengan pola MainPage/MainHead/MainBar/MainContent (page.tsx).
 *
 * `to` boleh mengandung query string (mis. '/service-catalog/container?tab=nodes') untuk
 * kasus sub-tab yang di-drive lewat query param -- matching aktif SELALU exact terhadap
 * pathname+search gabungan (fullPath), BUKAN cuma pathname, supaya 2 leaf beda tab (sama
 * pathname, beda search) tidak salah dianggap aktif bersamaan.
 *
 * Data menu (NavGroup[]) tetap didefinisikan di app consumer, BUKAN di sini -- supaya
 * app bebas ganti sumbernya (hardcode const sekarang, atau fetch dari API/DB nanti)
 * tanpa perlu ubah komponen ini sama sekali. Kontrak-nya cuma bentuk data (NavEntry).
 */

export interface SidebarNavLeaf {
  to: string
  label: string
  icon?: string
  children?: undefined
  badge?: React.ReactNode
}

export interface SidebarNavParent {
  to?: undefined
  label: string
  icon?: string
  children: SidebarNavEntry[]
}

export type SidebarNavEntry = SidebarNavLeaf | SidebarNavParent

export interface SidebarNavGroup {
  /** Key stabil untuk collapse-state persist -- WAJIB unik antar group (dipakai sebagai
   * localStorage key kalau storageKeyPrefix diisi), BUKAN label tampilan (label boleh
   * berubah tanpa reset state collapse user). */
  key: string
  caption: string
  items: SidebarNavEntry[]
  /** Default state saat pertama kali load: apakah group tertutup (collapsed)? */
  defaultCollapsed?: boolean
}

/** Komponen link yang dipakai render tiap leaf -- default native <a href>. Consumer
 * WAJIB pass komponen router-nya sendiri (mis. React Router NavLink) lewat prop
 * `linkComponent` supaya SPA navigation jalan -- ui-kit TIDAK boleh depend react-router
 * langsung (dipakai project lain yang mungkin beda router). */
export interface SidebarMenuLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string
  className: string
  title?: string
  children: React.ReactNode
}

export interface SidebarMenuProps {
  groups: SidebarNavGroup[]
  /** Path aktif saat ini (pathname + search digabung manual oleh consumer) -- dipakai
   * murni untuk highlight active state, BUKAN untuk navigasi. */
  currentPath: string
  /** Sidebar dalam mode expanded (label terlihat) atau collapsed (icon-only). */
  open: boolean
  /** Dipanggil saat user klik grup collapsed sidebar yang punya children -- consumer
   * biasanya expand sidebar dulu (open=true) sebelum toggle group jalan, supaya user
   * tidak "buta" toggle group tanpa lihat labelnya. */
  onRequestOpen?: () => void
  /** Komponen link kustom (mis. React Router NavLink) -- WAJIB diisi supaya SPA routing
   * jalan, fallback native <a> kalau tidak diisi (page reload tiap klik). */
  linkComponent?: React.ComponentType<SidebarMenuLinkProps>
  /** Prefix key localStorage untuk persist collapse state -- state TIDAK persist sama
   * sekali kalau kosong (collapse balik ke default tiap reload/remount). */
  storageKeyPrefix?: string
  className?: string
  /** Style tuning tanpa perlu fork komponen -- semua px yang dulu hardcode/berubah-ubah
   * manual di AppLayout.tsx sekarang di sini, satu tempat, dengan default yang sudah
   * final (2026-08-05: indent 13px, gap chevron dst). */
  itemIndentPx?: number
  itemIndentPaddingPx?: number
}

const DEFAULT_ITEM_INDENT_PX = 18
const DEFAULT_ITEM_INDENT_PADDING_PX = 11

function collectLeafPaths(entries: SidebarNavEntry[]): { to: string; label: string }[] {
  return entries.flatMap((entry) => (entry.children ? collectLeafPaths(entry.children) : [{ to: entry.to, label: entry.label }]))
}

/** Cari label leaf yang currentPath-nya PALING PANJANG match (prefix terpanjang) --
 * dipakai consumer buat breadcrumb "Portal Admin / {activeLabel}" tanpa perlu hitung
 * sendiri. Diekspor terpisah dari komponen supaya bisa dipanggil sebelum render (SSR-safe,
 * walau app ini SPA client-only). */
export function findActiveLeafLabel(groups: SidebarNavGroup[], currentPath: string, fallback = ''): string {
  const leaves = groups.flatMap((g) => collectLeafPaths(g.items))
  const match = leaves
    .filter((leaf) => (leaf.to === '/' ? currentPath === '/' : currentPath.startsWith(leaf.to)))
    .sort((a, b) => b.to.length - a.to.length)[0]
  return match?.label ?? fallback
}

function isEntryActive(entry: SidebarNavEntry, currentPath: string): boolean {
  if (entry.children) return entry.children.some((c) => isEntryActive(c, currentPath))
  return currentPath === entry.to || (entry.to !== '/' && currentPath.startsWith(entry.to))
}

/** Collapse/expand height-animated -- scrollHeight measured via rAF supaya transisi CSS
 * max-height keliatan (commit langsung ke angka akhir tidak akan ke-animate browser),
 * pola sama Accordion animation='slide' (accordion.tsx) TAPI tanpa styling bawaannya
 * (padding/divider Accordion tidak cocok konteks sidebar nav). */
function CollapsibleSection({ open, children }: { open: boolean; children: React.ReactNode }) {
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [maxHeight, setMaxHeight] = React.useState<number>(open ? Infinity : 0)

  React.useEffect(() => {
    const el = contentRef.current
    if (!el) return
    if (open) {
      setMaxHeight(0)
      const raf = requestAnimationFrame(() => setMaxHeight(el.scrollHeight))
      return () => cancelAnimationFrame(raf)
    }
    setMaxHeight(el.scrollHeight)
    const raf = requestAnimationFrame(() => setMaxHeight(0))
    return () => cancelAnimationFrame(raf)
  }, [open])

  React.useEffect(() => {
    if (!open) return
    const el = contentRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setMaxHeight(el.scrollHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [open])

  return (
    <div className="overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]" style={{ maxHeight: maxHeight === Infinity ? 'none' : `${maxHeight}px` }}>
      <div ref={contentRef} className="flex flex-col gap-1">
        {children}
      </div>
    </div>
  )
}

const DefaultLink = React.forwardRef<HTMLAnchorElement, SidebarMenuLinkProps>(
  ({ to, className, title, children, ...props }, ref) => {
    return (
      <a ref={ref} href={to} className={className} title={title} {...props}>
        {children}
      </a>
    )
  }
)
DefaultLink.displayName = 'DefaultLink'

export function SidebarMenu({
  groups,
  currentPath,
  open,
  onRequestOpen,
  linkComponent: Link = DefaultLink,
  storageKeyPrefix,
  className = '',
  itemIndentPx = DEFAULT_ITEM_INDENT_PX,
  itemIndentPaddingPx = DEFAULT_ITEM_INDENT_PADDING_PX,
}: SidebarMenuProps) {
  const groupsKey = storageKeyPrefix ? `${storageKeyPrefix}_collapsed_groups` : null
  const captionsKey = storageKeyPrefix ? `${storageKeyPrefix}_collapsed_captions` : null

  const [collapsedGroups, setCollapsedGroups] = React.useState<Record<string, boolean>>(() => {
    if (!groupsKey) return {}
    const stored = localStorage.getItem(groupsKey)
    return stored ? JSON.parse(stored) : {}
  })
  const [collapsedCaptions, setCollapsedCaptions] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    groups.forEach((g) => {
      if (g.defaultCollapsed) {
        initial[g.key] = true
      }
    })
    if (!captionsKey) return initial
    const stored = localStorage.getItem(captionsKey)
    return stored ? { ...initial, ...JSON.parse(stored) } : initial
  })

  React.useEffect(() => {
    if (groupsKey) localStorage.setItem(groupsKey, JSON.stringify(collapsedGroups))
  }, [groupsKey, collapsedGroups])

  React.useEffect(() => {
    if (captionsKey) localStorage.setItem(captionsKey, JSON.stringify(collapsedCaptions))
  }, [captionsKey, collapsedCaptions])

  function toggleGroup(key: string, currentExpanded: boolean) {
    setCollapsedGroups((prev) => ({ ...prev, [key]: currentExpanded }))
  }
  function isGroupExpanded(key: string, isActive: boolean): boolean {
    if (collapsedGroups[key] !== undefined) {
      return !collapsedGroups[key]
    }
    return isActive
  }
  function toggleCaption(key: string) {
    setCollapsedCaptions((prev) => ({ ...prev, [key]: !prev[key] }))
  }
  function isCaptionExpanded(key: string): boolean {
    return !collapsedCaptions[key]
  }

  function renderEntry(entry: SidebarNavEntry, depth: number, groupKey: string): React.ReactNode {
    if (entry.children) {
      const entryKey = `${groupKey}::${entry.label}`
      const entryActive = isEntryActive(entry, currentPath)
      const expanded = isGroupExpanded(entryKey, entryActive)
      const btn = (
        <button
          type="button"
          onClick={open ? () => toggleGroup(entryKey, expanded) : onRequestOpen}
          
          className={cn(
            'group relative flex items-center rounded-md font-medium transition-colors h-[var(--sidebar-menu-height,36px)] text-[length:var(--sidebar-text-size,13px)] focus:outline-none focus-visible:outline-none', open ? 'w-full gap-3 px-2.5' : 'justify-center px-0 w-9 mx-auto',
            entryActive 
              ? 'text-[color:var(--color-sidebar-foreground)] bg-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_15%,transparent)]' 
              : 'text-[color:var(--color-sidebar-foreground)] hover:bg-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)] hover:text-[color:var(--color-sidebar-foreground)]',
          )}
        >
          {depth === 0 && (entry.icon ? (
            <Icon name={entry.icon} size="var(--sidebar-icon-size,18px)" className={cn("flex-none group-hover:opacity-100", entryActive ? "opacity-100" : "opacity-80")} />
          ) : (
            !open && <span className={cn("flex-none font-bold uppercase flex items-center justify-center w-[var(--sidebar-icon-size,18px)] h-[var(--sidebar-icon-size,18px)] text-[14px] leading-none select-none", entryActive ? "opacity-100" : "opacity-80")}>{entry.label.charAt(0)}</span>
          ))}
          {open && (
            <>
              <span className="flex-1 truncate text-start">{entry.label}</span>
              <Icon name="chevronDown" size={14} className={cn('flex-none opacity-60 transition-transform duration-150', !expanded && 'ltr:-rotate-90 rtl:rotate-90')} />
            </>
          )}
        </button>
      )
      
      return (
        <div key={entryKey} className="flex flex-col">
          <Dropdown side="right">
            <PortalTooltip content={entry.label} side="right" disabled={open}>
              <DropdownTrigger asChild disabled={open}>
                {btn}
              </DropdownTrigger>
            </PortalTooltip>
            {!open && (
              <DropdownContent className="min-w-0 w-[200px] p-1.5 ml-1">
                {entry.children.map((child) => (
                  <Link
                    key={child.to ?? child.label}
                    to={child.to ?? '#'}
                    onClick={() => {
                      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
                    }}
                    className="flex w-full items-center text-left transition-colors gap-2 px-2.5 py-1.5 text-[13px] rounded-sm text-[color:var(--color-foreground)] hover:bg-hover hover:text-[color:var(--color-foreground)]"
                  >
                    {child.icon && <Icon name={child.icon} className="h-4 w-4 flex-none" />}
                    <span className="truncate">{child.label}</span>
                  </Link>
                ))}
              </DropdownContent>
            )}
          </Dropdown>
          {open && (
            <CollapsibleSection open={expanded}>
              <div className="flex flex-col gap-0.5 border-s border-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)] py-0.5" style={{ marginInlineStart: itemIndentPx, paddingInlineStart: itemIndentPaddingPx }}>
                {entry.children.map((child) => renderEntry(child, depth + 1, groupKey))}
              </div>
            </CollapsibleSection>
          )}
        </div>
      )
    }

    const isNested = depth > 0
    const isActive = entry.to === '/' ? currentPath === '/' : currentPath === entry.to
    
    const lnk = (
      <Link
        key={entry.to}
        to={entry.to}
        aria-label={entry.label}
        title={entry.label}
        className={cn(
          'group relative flex items-center rounded-md font-medium transition-colors focus:outline-none focus-visible:outline-none', open ? 'gap-3 px-2.5' : 'justify-center px-0 w-9 mx-auto',
          isNested ? 'h-[var(--sidebar-sub-menu-height,32px)] text-[length:var(--sidebar-text-sub-size,12.5px)]' : 'h-[var(--sidebar-menu-height,36px)] text-[length:var(--sidebar-text-size,13px)]',
          isActive
                ? isNested 
                    ? 'bg-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)] text-[color:var(--color-sidebar-foreground)]' 
                    : 'bg-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_15%,transparent)] text-[color:var(--color-sidebar-foreground)]'
                : 'text-[color:var(--color-sidebar-foreground)] hover:bg-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)] hover:text-[color:var(--color-sidebar-foreground)]',
        )}
      >
        {depth === 0 && (entry.icon ? (
          <Icon name={entry.icon} size="var(--sidebar-icon-size,18px)" className={cn("flex-none group-hover:opacity-100", isActive ? "opacity-100" : "opacity-80")} />
        ) : (
          !open && <span className={cn("flex-none font-bold uppercase flex items-center justify-center w-[var(--sidebar-icon-size,18px)] h-[var(--sidebar-icon-size,18px)] text-[14px] leading-none select-none", isActive ? "opacity-100" : "opacity-80")}>{entry.label.charAt(0)}</span>
        ))}
        {open && (
          <>
            <span className="truncate flex-1 text-start">{entry.label}</span>
            {entry.badge && (
              <span className="ms-auto flex h-4.5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-semibold text-white leading-none">
                {entry.badge}
              </span>
            )}
          </>
        )}
      </Link>
    )
    
    return !open ? <PortalTooltip key={entry.to} content={entry.label} side="right">{lnk}</PortalTooltip> : lnk
  }

  return (
    <nav className={cn('flex-1 overflow-y-auto px-2.5 pt-2.5 pb-6', className)}>
      {groups.map((group, groupIdx) => {
        const captionExpanded = isCaptionExpanded(group.key)
        return (
          <div key={group.key} className={groupIdx > 0 ? 'mt-4' : undefined}>
            {groupIdx > 0 && <div className="mx-2.5 mb-2 border-t border-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)]" />}
            {open ? (
              <button
                type="button"
                onClick={() => toggleCaption(group.key)}
                className="group flex w-full items-center justify-between px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--color-sidebar-foreground)]/50 hover:text-[color:var(--color-sidebar-foreground)]/80 focus:outline-none focus-visible:outline-none"
              >
                <span>{group.caption}</span>
                <Icon name="chevronDown" size={12} className={cn('flex-none opacity-60 transition-transform duration-150', !captionExpanded && 'ltr:-rotate-90 rtl:rotate-90')} />
              </button>
            ) : null}
            <CollapsibleSection open={!open || captionExpanded}>
              {group.items.map((item) => renderEntry(item, 0, group.key))}
            </CollapsibleSection>
          </div>
        )
      })}
    </nav>
  )
}

