import { Icon } from "../../index"

export interface SidebarMenuItem {
  label: string
  icon?: string
  href?: string
}

export interface SidebarMenuBlockProps {
  items?: SidebarMenuItem[]
}

const DEFAULT_ITEMS: SidebarMenuItem[] = [
  { label: 'Dashboard', icon: 'dashboard', href: '#' },
  { label: 'Pesanan', icon: 'document', href: '#' },
  { label: 'Pengaturan', icon: 'settings', href: '#' },
]

/** Block Sidebar Menu -- render aman tanpa props (pakai DEFAULT_ITEMS), consumer bisa
 * override `items` saat dipakai manual di luar Block Manager (yang instantiate `<Component />` polos). */
export function SidebarMenuBlock({ items = DEFAULT_ITEMS }: SidebarMenuBlockProps) {
  return (
    <nav className="flex flex-col gap-1 p-2 bg-[var(--color-background)] border border-[color:var(--color-border)] rounded-lg">
      {items.map((item) => (
        <a
          key={item.label}
          href={item.href ?? '#'}
          className="flex items-center gap-2 rounded-md px-3 py-2 text-[13px] font-medium text-[color:var(--color-foreground)] hover:bg-[var(--color-secondary)] transition-colors"
        >
          {item.icon && <Icon name={item.icon} size={16} />}
          {item.label}
        </a>
      ))}
    </nav>
  )
}

