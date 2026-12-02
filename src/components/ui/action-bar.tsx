// @ts-nocheck
import * as React from 'react'
import { cn } from '../../lib/utils'
import { ButtonIcon } from './button-icon'
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from './dropdown'
import { Menu } from './menu'
import { Input } from './input'
import { Button } from './button'
import { Drawer } from './drawer'

import { createPortal } from 'react-dom'

export interface ActionBarItem {
    id: string
    node: React.ReactNode
    /** Jika true, item ini tidak akan dipindahkan ke dropdown pada versi mobile (selalu tampil) */
    priority?: boolean
    /** Node khusus untuk tampilan dalam dropdown */
    dropdownNode?: React.ReactNode
    /** Label untuk tampilan Dropdown yang rapi (seperti klik kanan) */
    dropdownLabel?: string
    /** Icon opsional untuk item Dropdown */
    dropdownIcon?: string
    /** Action onClick saat diklik dari dalam Dropdown */
    onClick?: () => void
}

export type ActionBarItemInput = ActionBarItem | React.ReactNode

export interface ActionBarProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Aksi utama dan tambahan (ditampilkan di kiri). Bisa berupa array ActionBarItem, array ReactNode, atau ReactNode tunggal */
    actions?: ActionBarItemInput[] | ActionBarItemInput

    /** Komponen pencarian (ditampilkan di kiri setelah actions). Otomatis prioritas di mobile. */
    search?: ActionBarItem | ActionBarSearchProps | React.ReactNode

    /** Filter, Sort, Group (ditampilkan di kanan) */
    filters?: ActionBarItemInput[] | ActionBarItemInput

    /** Opsi tampilan (List/Grid) (ditampilkan paling kanan) */
    views?: ActionBarItemInput[] | ActionBarItemInput

    gap?: number

    /** Ukuran global untuk komponen di dalam ActionBar (default: 'md') */
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'

    /** Posisi perataan aksi: 'left' | 'center' | 'right' | 'between' (default: 'between') */
    align?: 'left' | 'center' | 'right' | 'between'

    /** Mode sticky/stuck aktif (opsional, otomatis terdeteksi jika berada di dalam header stuck) */
    isStuck?: boolean

    /** Jika diisi, ActionBar akan dirender ke dalam elemen dengan ID ini menggunakan React Portal */
    portalTargetId?: string

    /** Konten alternatif jika dipanggil seperti <ActionBar><Button ... /></ActionBar> */
    children?: React.ReactNode
}

function normalizeItems(items?: any): ActionBarItem[] {
    if (!items) return []
    const arr = Array.isArray(items) ? items : [items]
    const result: ActionBarItem[] = []

    arr.forEach((item, index) => {
        if (item === null || item === undefined || item === false) return

        if (typeof item === 'object' && 'node' in item && ('id' in item || 'priority' in item)) {
            result.push(item as ActionBarItem)
            return
        }

        if (React.isValidElement(item)) {
            result.push({
                id: (item.key != null && item.key !== '') ? String(item.key) : `action-item-${index}`,
                node: item,
            })
            return
        }

        if (typeof item === 'object') {
            result.push({
                id: (item as any).id || `action-item-${index}`,
                node: (item as any).node ?? (item as any).label ?? null,
                priority: (item as any).priority,
                dropdownLabel: (item as any).dropdownLabel,
                dropdownIcon: (item as any).dropdownIcon,
                onClick: (item as any).onClick,
            })
            return
        }

        result.push({
            id: `action-item-${index}`,
            node: item,
        })
    })

    return result
}

function normalizeSearch(search?: any): ActionBarItem | undefined {
    if (!search) return undefined
    if (typeof search === 'object' && 'node' in search) {
        return search as ActionBarItem
    }
    if (React.isValidElement(search)) {
        return {
            id: 'action-bar-search',
            priority: true,
            node: search,
        }
    }
    if (typeof search === 'object' && (search.value !== undefined || search.onChange !== undefined || search.placeholder !== undefined)) {
        return {
            id: 'action-bar-search',
            priority: true,
            node: <ActionBarSearch {...search} />,
        }
    }
    return undefined
}

export const ActionBar = React.forwardRef<HTMLDivElement, ActionBarProps>(
    ({ actions, search, filters, views, gap = 8, size = 'md', align = 'between', isStuck, className, portalTargetId, children, ...props }, ref) => {
        const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false)
        const [portalTarget, setPortalTarget] = React.useState<HTMLElement | null>(null)

        const effectiveSize = (isStuck && (size === 'md' || size === 'default' || size === undefined)) ? 'sm' : size

        React.useEffect(() => {
            if (portalTargetId) {
                const target = document.getElementById(portalTargetId)
                if (target) setPortalTarget(target)
            }
        }, [portalTargetId])

        const injectSizeToItem = (item: ActionBarItem): ActionBarItem => {
            const inject = (node: React.ReactNode): React.ReactNode => {
                if (!React.isValidElement(node)) return node

                if (node.type === React.Fragment) {
                    return React.cloneElement(node as React.ReactElement, {
                        children: React.Children.map((node.props as any)?.children, (child) => inject(child))
                    })
                }

                const nodeProps = node.props as any

                // Jika elemen membungkus elemen interaktif tunggal (misal <Link to="..."><Button ... /></Link>)
                if (nodeProps?.children && React.isValidElement(nodeProps.children)) {
                    const injectedChild = inject(nodeProps.children)
                    const isStandardSize = nodeProps.size === undefined || nodeProps.size === 'md' || nodeProps.size === 'default'
                    const shouldInjectSelf = (isStandardSize || isStuck) && effectiveSize
                    return React.cloneElement(node as React.ReactElement, {
                        ...(shouldInjectSelf ? { size: effectiveSize } : {}),
                        children: injectedChild
                    })
                }

                const isStandardSize = nodeProps.size === undefined || nodeProps.size === 'md' || nodeProps.size === 'default'
                if ((isStandardSize || isStuck) && effectiveSize) {
                    return React.cloneElement(node as React.ReactElement, { size: effectiveSize })
                }

                return node
            }

            return {
                ...item,
                node: inject(item.node),
                dropdownNode: item.dropdownNode ? inject(item.dropdownNode) : undefined
            }
        }

        const rawActions = (actions !== undefined && actions !== null)
            ? (Array.isArray(actions) && actions.length === 0 && children ? children : actions)
            : children

        const normalizedActions = normalizeItems(rawActions)
        const normalizedSearch = normalizeSearch(search)
        const normalizedFilters = normalizeItems(filters)
        const normalizedViews = normalizeItems(views)

        const sizedActions = normalizedActions.map(injectSizeToItem)
        const sizedSearch = normalizedSearch ? injectSizeToItem(normalizedSearch) : undefined
        const sizedFilters = normalizedFilters.map(injectSizeToItem)
        const sizedViews = normalizedViews.map(injectSizeToItem)

        const leftDesktop: ActionBarItem[] = [
            ...sizedActions
        ]

        const rightDesktop = [
            ...(sizedSearch ? [sizedSearch] : []),
            ...sizedFilters,
            ...sizedViews
        ]

        // Pisahkan item prioritas (yang akan selalu tampil di mobile) dan sisa (yang masuk dropdown)
        // Jika tidak ada priority, default ambil item pertama
        const getMobileSplit = (items: ActionBarItem[]) => {
            if (items.length <= 1) return { visible: items, hidden: [] }

            const hasPriority = items.some(i => i.priority)
            let visible: ActionBarItem[] = []
            let hidden: ActionBarItem[] = []

            if (hasPriority) {
                visible = items.filter(i => i.priority)
                hidden = items.filter(i => !i.priority)
            } else {
                visible = [items[0]]
                hidden = items.slice(1)
            }

            return { visible, hidden }
        }

        const leftSplit = getMobileSplit(sizedActions)
        // Untuk kanan (Mobile Drawer): Gabungkan search, filters, views
        const rightSplit = { visible: [], hidden: [...(sizedSearch ? [sizedSearch] : []), ...sizedFilters, ...sizedViews] }

        const [isMobileMode, setIsMobileMode] = React.useState(false)
        const containerRef = React.useRef<HTMLDivElement>(null)
        const desktopMeasureRef = React.useRef<HTMLDivElement>(null)

        const setRefs = React.useCallback(
            (node: HTMLDivElement) => {
                containerRef.current = node
                if (typeof ref === 'function') ref(node)
                else if (ref) ref.current = node
            },
            [ref]
        )

        React.useEffect(() => {
            if (!containerRef.current || !desktopMeasureRef.current) return

            const observer = new ResizeObserver(() => {
                if (!containerRef.current || !desktopMeasureRef.current) return
                const containerWidth = containerRef.current.clientWidth
                const neededWidth = desktopMeasureRef.current.scrollWidth

                if (containerWidth > 0 && neededWidth > 0) {
                    setIsMobileMode(containerWidth < neededWidth + 20)
                }
            })

            observer.observe(containerRef.current)
            observer.observe(desktopMeasureRef.current)

            return () => observer.disconnect()
        }, [])

        const alignClass =
            align === 'left' ? 'justify-start' :
                align === 'center' ? 'justify-center' :
                    align === 'right' ? 'justify-end' :
                        'justify-between'

        const content = (
            <div
                ref={setRefs}
                className={cn(
                    "flex w-full items-center min-h-[36px] relative mt-0 py-2 mb-1",
                    isStuck && "!mt-0 !py-1.5 !mb-1 !min-h-[32px]",
                    alignClass,
                    className
                )}
                style={{ gap: `${gap}px` }}
                {...props}
            >
                {/* Dummy invisible container to measure required width */}
                <div
                    ref={desktopMeasureRef}
                    className={cn("absolute top-0 left-0 h-0 overflow-hidden flex w-max items-center pointer-events-none opacity-0 z-[-1]", alignClass)}
                    style={{ gap: `${gap}px` }}
                    aria-hidden="true"
                >
                    <div className="flex items-center" style={{ gap: `${gap}px` }}>
                        {leftDesktop.map(item => <React.Fragment key={item.id}>{item.node}</React.Fragment>)}
                    </div>
                    {rightDesktop.length > 0 && (
                        <div className={cn("flex items-center", align === 'between' && "ml-auto")} style={{ gap: `${gap}px` }}>
                            {rightDesktop.map(item => <React.Fragment key={item.id}>{item.node}</React.Fragment>)}
                        </div>
                    )}
                </div>

                {/* ======================= */}
                {/* DESKTOP VIEW  */}
                {/* ======================= */}

                {/* Left Desktop */}
                {leftDesktop.length > 0 && (
                    <div className={cn("hidden sm:flex items-center min-w-0 flex-shrink-0", isMobileMode && "sm:hidden")} style={{ gap: `${gap}px` }}>
                        {leftDesktop.map(item => (
                            <React.Fragment key={item.id}>{item.node}</React.Fragment>
                        ))}
                    </div>
                )}

                {/* Right Desktop */}
                {rightDesktop.length > 0 && (
                    <div className={cn("hidden sm:flex items-center justify-end min-w-0 flex-shrink-0", align === 'between' && "ml-auto", isMobileMode && "sm:hidden")} style={{ gap: `${gap}px` }}>
                        {rightDesktop.map(item => (
                            <React.Fragment key={item.id}>{item.node}</React.Fragment>
                        ))}
                    </div>
                )}

                {/* ======================= */}
                {/* MOBILE VIEW */}
                {/* ======================= */}

                {/* Left Mobile */}
                <div className={cn("flex items-center min-w-0 flex-shrink-0", !isMobileMode && "sm:hidden")} style={{ gap: `${gap}px` }}>
                    {leftSplit.visible.map(item => (
                        <React.Fragment key={item.id}>{item.node}</React.Fragment>
                    ))}

                    {leftSplit.hidden.length > 0 && (
                        <Dropdown align="start">
                            <DropdownTrigger asChild>
                                <ButtonIcon
                                    type="button"
                                    icon="moreVertical"
                                    variant="ghost"
                                    size={size === 'md' ? 'sm' : size}
                                    aria-label="Aksi Lainnya"
                                />
                            </DropdownTrigger>
                            <DropdownContent>
                                <Menu className="min-w-[12rem] p-1 flex flex-col gap-0.5" noGradient>
                                    {leftSplit.hidden.map(item => {
                                        if (item.dropdownNode) {
                                            return <div key={item.id} className="w-full flex items-center px-1 py-1">{item.dropdownNode}</div>
                                        }
                                        if (item.dropdownLabel) {
                                            return (
                                                <DropdownItem key={item.id} icon={item.dropdownIcon} onClick={item.onClick}>
                                                    {item.dropdownLabel}
                                                </DropdownItem>
                                            )
                                        }
                                        return <div key={item.id} className="w-full flex items-center px-1 py-1">{item.node}</div>
                                    })}
                                </Menu>
                            </DropdownContent>
                        </Dropdown>
                    )}
                </div>

                {/* Right Mobile */}
                <div className={cn("flex items-center min-w-0 flex-shrink-0 ml-auto", !isMobileMode && "sm:hidden")} style={{ gap: `${gap}px` }}>
                    {rightSplit.hidden.length > 0 && (
                        <>
                            <ButtonIcon
                                type="button"
                                icon="listFilter"
                                variant="ghost"
                                size={size === 'md' ? 'sm' : size}
                                aria-label="Filter"
                                onClick={() => setMobileDrawerOpen(true)}
                            />
                            <Drawer
                                isOpen={mobileDrawerOpen}
                                onClose={() => setMobileDrawerOpen(false)}
                                position="bottom"
                                size="auto"
                                radius="lg"
                                className="p-4 pt-2"
                                closeOnBackdropClick
                                draggable
                            >
                                <div className="flex flex-col gap-4">
                                    <div className="flex flex-col border-b border-[color:var(--color-border)] pb-3">
                                        {/* Drag Handle Indicator */}
                                        <div className="w-12 h-1 bg-[color:var(--color-muted)] rounded-full mx-auto flex-shrink-0 cursor-grab active:cursor-grabbing mb-3" />
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-base text-[color:var(--color-foreground)]">Filter & Tampilan</span>
                                            <ButtonIcon type="button" icon="close" variant="ghost" size="sm" onClick={() => setMobileDrawerOpen(false)} aria-label="Tutup" />
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-4">
                                        {rightSplit.hidden.map(item => (
                                            <div key={item.id} className="w-full">
                                                {item.dropdownNode ? item.dropdownNode : item.node}
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-2 pt-4 border-t border-[color:var(--color-border)]">
                                        <Button type="button" variant="primary" className="w-full" onClick={() => setMobileDrawerOpen(false)}>
                                            Terapkan
                                        </Button>
                                    </div>
                                </div>
                            </Drawer>
                        </>
                    )}
                </div>
            </div>
        )

        if (portalTarget) {
            return createPortal(content, portalTarget)
        }

        return content
    }
)
ActionBar.displayName = 'ActionBar'

export interface ActionBarSearchProps {
    placeholder?: string
    value?: string
    onChange?: (value: string) => void
    className?: string
    size?: 'xs' | 'sm' | 'default' | 'md' | 'lg'
}

export function ActionBarSearch({ placeholder = "Search...", value, onChange, className, size = 'md' }: ActionBarSearchProps) {
    return (
        <div className={cn("transition-all duration-300 flex items-center justify-end w-[240px]", className)}>
            <Input
                type="text"
                size={size}
                icon="search"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
                className="w-full"
            />
        </div>
    )
}
