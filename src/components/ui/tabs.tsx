import { Children, cloneElement, createContext, isValidElement, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ButtonIcon } from './button-icon'

/**
 * Diadaptasi dari D:\Project\SBR\Cyclopedia-New\app\components\ui\Tabs.tsx.
 *
 * HEADLESS UI DILEPAS TOTAL (2026-07-28) -- konsisten dengan Modal (lihat catatan di
 * modal.tsx), diganti Context + native React state. Alasan sama: fitur transition/effect
 * baru (border sliding-indicator "lava menu", fade/slide body) butuh kontrol penuh atas
 * timing DOM yang tidak selalu align dengan lifecycle internal Headless UI TabGroup.
 *
 * Index tab ditentukan TOP-DOWN via React.Children.map di TabList (cloneElement inject
 * prop __index__), BUKAN bottom-up dari dalam Tab sendiri via DOM query + useRef. Versi
 * pertama pakai useRef untuk simpan index hasil DOM query -- ref MUTATION TIDAK memicu
 * re-render, jadi `selected` di render pertama selalu terhitung dari index stale (null),
 * membuat border aktif tidak pernah muncul di tab pertama DAN klik di TabList tidak
 * kelihatan efeknya (dilaporkan 2026-07-28: "default ga ada efek active" + "effect juga
 * blm bisa diklik ga ada efek sama sekali"). Top-down index via cloneElement immune dari
 * masalah itu karena index sudah pasti benar sejak render pertama (bukan hasil efek
 * async).
 *
 * Dua preset showcase (request eksplisit): "Default" (transition="default" effect="none",
 * behavior lama persis) dan "Tabs Effect" (transition="fade"/"slide" + effect="underline-
 * sweep").
 */

interface TabsContextValue {
  selectedIndex: number
  setSelectedIndex: (index: number, updateHash?: boolean) => void
  hoveredIndex: number | null
  setHoveredIndex: (index: number | null) => void
  effect: 'none' | 'underline-sweep'
  transition: 'default' | 'fade' | 'slide'
  registerTab: (index: number, hash?: string, id?: string) => void
  hashSync?: boolean | string
  orientation: 'horizontal' | 'vertical'
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabsContext(component: string) {
  const ctx = useContext(TabsContext)
  if (!ctx) throw new Error(`<${component}> harus dipakai di dalam <Tabs>`)
  return ctx
}

export interface TabsProps {
  children: React.ReactNode
  defaultIndex?: number
  selectedIndex?: number
  /** Nilai default tab yang aktif pertama kali (alias untuk ID atau value tab). */
  defaultValue?: string | number
  /** Controlled value tab yang aktif. */
  value?: string | number
  onChange?: (index: number) => void
  className?: string
  /** Orientasi susunan tab: 'horizontal' (mendatar kesamping, default) atau 'vertical' (menurun kebawah dengan panel di sisi kanan). */
  orientation?: 'horizontal' | 'vertical'
  /** Animasi body TabPanel saat pindah tab. Default 'default' -- tanpa transisi (persis
   * behavior lama). */
  transition?: 'default' | 'fade' | 'slide'
  /** Efek visual TabList. 'underline-sweep' -- border hover tipis (opacity rendah, brand
   * color) muncul per-tab saat di-hover, DITAMBAH border aktif solid yang meluncur
   * horizontal/vertikal ("lava menu") menuju tab yang baru diklik, menutupi border hover tipis di
   * jalurnya. Default 'none' -- persis underline statis lama (langsung snap di tab aktif,
   * tanpa sliding/hover-border, TAPI tetap ada -- ini bukan "tanpa border sama sekali"). */
  effect?: 'none' | 'underline-sweep'
  /** Sinkronisasi tab dengan URL hash di browser (misal: #tab1, #tab2 atau #themes, #widgets).
   * Saat aktif, tab akan otomatis membaca hash dari URL saat mount/refresh browser,
   * dan memperbarui hash di address bar saat tab aktif berubah tanpa me-reload halaman.
   * Nilai:
   * - true: aktifkan sync dengan hash otomatis (#tab1, #tab2, atau nilai prop id/hash pada <Tab>)
   * - string: prefix untuk hash, misal 'sec' -> #sec-tab1 atau #sec-themes
   * Default: false
   */
  hashSync?: boolean | string
}

export function Tabs({
  children,
  defaultIndex = 0,
  selectedIndex: controlledIndex,
  defaultValue,
  value: controlledValue,
  onChange,
  className = '',
  orientation = 'horizontal',
  transition = 'default',
  effect = 'underline-sweep',
  hashSync = false,
}: TabsProps) {
  const initialIndex = typeof defaultValue === 'number' ? defaultValue : defaultIndex
  const [internalIndex, setInternalIndex] = useState(initialIndex)
  const isControlled = controlledIndex !== undefined
  const selectedIndex = isControlled ? controlledIndex : internalIndex
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const tabHashesRef = useRef<Map<number, { hash: string; aliases: string[] }>>(new Map())
  const isVertical = orientation === 'vertical'

  function setSelectedIndex(index: number, updateHash = true) {
    if (!isControlled) {
      setInternalIndex(index)
    }
    onChange?.(index)

    if (updateHash && hashSync && typeof window !== 'undefined') {
      const info = tabHashesRef.current.get(index)
      const targetHash = info?.hash || `tab${index + 1}`
      const newHash = `#${targetHash}`
      if (window.location.hash !== newHash) {
        const newUrl = window.location.pathname + window.location.search + newHash
        window.history.replaceState(window.history.state, '', newUrl)
      }
    }
  }

  function registerTab(index: number, hash?: string, id?: string) {
    const rawName = id || hash || `tab${index + 1}`
    const prefix = typeof hashSync === 'string' ? `${hashSync}-` : ''
    const primaryHash = `${prefix}${rawName}`
    const aliases = [
      primaryHash,
      rawName,
      `tab${index + 1}`,
      `tab-${index + 1}`,
    ]
    if (id) aliases.push(`${prefix}${id}`, id)
    if (hash) aliases.push(`${prefix}${hash}`, hash)

    tabHashesRef.current.set(index, { hash: primaryHash, aliases: Array.from(new Set(aliases)) })

    // Cek defaultValue / controlledValue string match
    const targetVal = controlledValue ?? defaultValue
    if (targetVal !== undefined) {
      if (typeof targetVal === 'string') {
        const valLower = targetVal.toLowerCase()
        if (aliases.some((a) => a.toLowerCase() === valLower)) {
          if (index !== selectedIndex) {
            setSelectedIndex(index, false)
          }
        }
      } else if (typeof targetVal === 'number' && targetVal === index) {
        if (index !== selectedIndex) {
          setSelectedIndex(index, false)
        }
      }
    }

    // Cek apakah URL hash saat mount cocok dengan tab ini
    if (hashSync && typeof window !== 'undefined' && window.location.hash) {
      const curHash = window.location.hash.replace(/^#/, '').trim().toLowerCase()
      if (aliases.some((a) => a.toLowerCase() === curHash)) {
        if (index !== selectedIndex) {
          setSelectedIndex(index, false)
        }
      }
    }
  }

  useEffect(() => {
    if (!hashSync || typeof window === 'undefined') return

    function onHashChange() {
      const curHash = window.location.hash.replace(/^#/, '').trim().toLowerCase()
      if (!curHash) return

      for (const [idx, info] of tabHashesRef.current.entries()) {
        if (info.aliases.some((a) => a.toLowerCase() === curHash)) {
          if (idx !== selectedIndex) {
            setSelectedIndex(idx, false)
          }
          break
        }
      }
    }

    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [hashSync, selectedIndex])

  return (
    <TabsContext.Provider value={{ selectedIndex, setSelectedIndex, hoveredIndex, setHoveredIndex, effect, transition, registerTab, hashSync, orientation }}>
      <div className={`${isVertical ? 'flex flex-col sm:flex-row gap-6 items-start' : ''} ${className}`}>
        {children}
      </div>
    </TabsContext.Provider>
  )
}

export interface TabListProps {
  children: React.ReactNode
  className?: string
  listClassName?: string
  /** Aktifkan horizontal scroll + drag-to-scroll mouse (2026-07-28) -- untuk banyak heading
   * tab yang melebihi lebar container/mobile viewport. Mobile dapat native touch-scroll
   * otomatis (overflow-x-auto standar). Desktop dapat TAMBAHAN klik-drag mouse manual
   * (cursor grab/grabbing) -- overflow-x-auto sendirian TIDAK mengaktifkan drag-scroll di
   * desktop (scroll cuma via scrollbar/trackpad/shift+wheel tanpa ini). Default true
   * untuk pengalaman navigasi yang fluid & responsif. */
  scrollable?: boolean
  /** Kustom background color untuk arrow gradient mask (default: auto-detect dari parent) */
  bg?: string
}

export function TabList({ children, className = '', listClassName = '', scrollable = true, bg }: TabListProps) {
  const { effect, orientation } = useTabsContext('TabList')
  const isVertical = orientation === 'vertical'
  const tablistRef = useRef<HTMLDivElement>(null)
  const [detectedBg, setDetectedBg] = useState<string>('var(--color-background, #fafafa)')

  useLayoutEffect(() => {
    const el = tablistRef.current
    if (!el || bg) return

    function resolveBg() {
      let curr: HTMLElement | null = el
      while (curr && curr !== document.documentElement) {
        const style = window.getComputedStyle(curr)
        const customTabBg = style.getPropertyValue('--color-tab-bg').trim()
        if (customTabBg) {
          setDetectedBg(customTabBg)
          return
        }
        const b = style.backgroundColor
        if (b && b !== 'rgba(0, 0, 0, 0)' && b !== 'transparent') {
          setDetectedBg(b)
          return
        }
        curr = curr.parentElement
      }
      const bodyBg = window.getComputedStyle(document.body).backgroundColor
      if (bodyBg && bodyBg !== 'rgba(0, 0, 0, 0)' && bodyBg !== 'transparent') {
        setDetectedBg(bodyBg)
      }
    }

    resolveBg()
    const observer = new MutationObserver(resolveBg)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] })
    return () => observer.disconnect()
  }, [bg])

  const activeBg = bg || detectedBg

  // cloneElement inject __index__ ke tiap <Tab> child berdasarkan posisi di children array
  // -- top-down, dijamin benar sejak render pertama (lihat catatan panjang di atas file).
  let idx = 0
  const indexedChildren = Children.map(children, (child) => {
    if (!isValidElement(child)) return child
    return cloneElement(child as React.ReactElement<{ __index__?: number }>, { __index__: idx++ })
  })

  const dragScroll = useDragScroll(tablistRef, !isVertical && scrollable)
  const arrows = useScrollArrows(tablistRef, !isVertical && scrollable)

  return (
    <div className={`${isVertical ? 'relative shrink-0 w-full sm:w-auto' : 'relative overflow-hidden'} ${className}`}>
      {!isVertical && arrows.showLeft && (
        <div
          className="absolute left-0 top-0 bottom-0 z-30 flex items-center pl-0.5 pr-6 pointer-events-none"
          style={{
            background: `linear-gradient(to right, ${activeBg} 0%, color-mix(in srgb, ${activeBg} 92%, transparent) 40%, transparent 100%)`
          }}
        >
          <ButtonIcon
            variant="ghost"
            size="sm"
            icon="chevronLeft"
            iconSize={15}
            onClick={arrows.scrollLeft}
            aria-label="Scroll tab ke kiri"
            className="!h-7 !w-7 pointer-events-auto backdrop-blur-sm transition-colors"
            style={{
              backgroundColor: `color-mix(in srgb, ${activeBg} 85%, transparent)`,
            }}
          />
        </div>
      )}
      {!isVertical && arrows.showRight && (
        <div
          className="absolute right-0 top-0 bottom-0 z-30 flex items-center pr-0.5 pl-6 pointer-events-none"
          style={{
            background: `linear-gradient(to left, ${activeBg} 0%, color-mix(in srgb, ${activeBg} 92%, transparent) 40%, transparent 100%)`
          }}
        >
          <ButtonIcon
            variant="ghost"
            size="sm"
            icon="chevronRight"
            iconSize={15}
            onClick={arrows.scrollRight}
            aria-label="Scroll tab ke kanan"
            className="!h-7 !w-7 pointer-events-auto backdrop-blur-sm transition-colors"
            style={{
              backgroundColor: `color-mix(in srgb, ${activeBg} 85%, transparent)`,
            }}
          />
        </div>
      )}
      <div
        ref={tablistRef}
        role="tablist"
        aria-orientation={orientation}
        className={isVertical
          ? `flex flex-col border-r border-[color:var(--color-border)] min-w-[160px] sm:min-w-[180px] w-full sm:w-auto ${listClassName}`
          : `flex border-b border-[color:var(--color-border)] ${scrollable ? 'overflow-x-auto hide-scrollbar px-2' : (listClassName ? '' : 'space-x-6')} ${listClassName} ${
              scrollable ? (dragScroll.isDragging ? 'cursor-grabbing select-none scroll-auto' : 'cursor-grab scroll-smooth') : ''
            }`
        }
        {...(!isVertical && scrollable ? dragScroll.handlers : {})}
      >
        {indexedChildren}
      </div>
      {/* Active & Hover Underline (z-index layering di atas border) */}
      <HoverUnderline tablistRef={tablistRef} />
      <ActiveUnderline tablistRef={tablistRef} animated={effect === 'underline-sweep'} />
    </div>
  )
}

/**
 * Deteksi overflow + kelola visibility panah kiri/kanan. ResizeObserver (bukan cuma effect
 * sekali di mount) supaya kalau container di-resize (viewport berubah, sidebar toggle, dst)
 * status overflow ikut re-evaluate otomatis -- tanpa ini panah bisa "nyangkut" muncul
 * padahal sudah tidak overflow lagi (atau sebaliknya).
 */
function useScrollArrows(ref: React.RefObject<HTMLDivElement | null>, enabled: boolean) {
  const [state, setState] = useState({ showLeft: false, showRight: false })

  useEffect(() => {
    if (!enabled) return
    const el = ref.current
    if (!el) return

    function check() {
      if (!el) return
      const hasOverflow = el.scrollWidth > el.clientWidth + 1
      if (!hasOverflow) {
        setState({ showLeft: false, showRight: false })
        return
      }
      const atStart = el.scrollLeft <= 1
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
      setState({ showLeft: !atStart, showRight: !atEnd })
    }

    check()
    el.addEventListener('scroll', check)
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', check)
      ro.disconnect()
    }
  }, [ref, enabled])

  function scrollLeft() {
    ref.current?.scrollBy({ left: -ref.current.clientWidth * 0.8, behavior: 'smooth' })
  }
  function scrollRight() {
    ref.current?.scrollBy({ left: ref.current.clientWidth * 0.8, behavior: 'smooth' })
  }

  if (!enabled) return { showLeft: false, showRight: false, scrollLeft, scrollRight }
  return { ...state, scrollLeft, scrollRight }
}

// Threshold sebelum mousedown+move dianggap "drag" beneran (bukan klik biasa) -- tanpa ini
// SETIAP mousedown langsung isDragging=true, cursor:grabbing dan select-none kepasang
// walau user cuma klik tab tanpa geser sama sekali, plus onClick tab jadi kepicu di TENGAH
// state "dragging" yang salah.
const DRAG_THRESHOLD_PX = 5

/**
 * Drag-to-scroll horizontal via mouse -- native overflow-x-auto TIDAK punya ini bawaan
 * (cuma scrollbar/trackpad/shift+wheel). Pattern: mousedown simpan startX+scrollLeft TANPA
 * langsung set isDragging (masih "armed", bukan "dragging"), mousemove pertama yang
 * melewati DRAG_THRESHOLD_PX baru betulan set isDragging=true. mouseup pada state "armed
 * tapi belum dragging" (delta kecil, dianggap klik) TIDAK memblokir onClick native tab --
 * hanya delta besar (dragging=true) yang capture click via elemen wrapper (lihat
 * suppressNextClick) supaya drag panjang tidak ke-interpretasi klik tab di ujungnya.
 */
function useDragScroll(ref: React.RefObject<HTMLDivElement | null>, enabled: boolean) {
  const [isDragging, setIsDragging] = useState(false)
  const dragStateRef = useRef({ startX: 0, scrollLeft: 0, armed: false, moved: false })

  // Listener dipasang PERMANEN saat mount (bukan kondisional berdasar dragStateRef.current.
  // armed) -- versi sebelumnya cek `if (!armed) return` lalu keluar SEBELUM addEventListener
  // sempat jalan, karena useEffect deps [ref] cuma run SEKALI saat mount (ref object stabil,
  // tidak pernah berubah), sedangkan armed baru jadi true belakangan di onMouseDown handler
  // (ref mutation, tidak memicu re-run effect) -- listener mousemove/mouseup TIDAK PERNAH
  // terpasang sama sekali (dilaporkan 2026-07-28: "offset scroll tidak bisa digunakan").
  // Fix: listener selalu terpasang, armed dicek DI DALAM handler tiap event masuk.
  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      if (!dragStateRef.current.armed) return
      const el = ref.current
      if (!el) return
      const delta = e.clientX - dragStateRef.current.startX
      if (!dragStateRef.current.moved && Math.abs(delta) > DRAG_THRESHOLD_PX) {
        dragStateRef.current.moved = true
        setIsDragging(true)
      }
      if (dragStateRef.current.moved) {
        el.scrollLeft = dragStateRef.current.scrollLeft - delta
      }
    }
    function handleMouseUp() {
      if (!dragStateRef.current.armed) return
      dragStateRef.current.armed = false
      // Delay reset isDragging 1 tick -- onClick tab (native browser event order: mouseup
      // lalu click) perlu sempat baca isDragging=true untuk suppress klik-setelah-drag,
      // baru direset ke false untuk interaksi berikutnya.
      if (dragStateRef.current.moved) {
        setTimeout(() => setIsDragging(false), 0)
      }
      dragStateRef.current.moved = false
    }
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [ref])

  if (!enabled) {
    return { isDragging: false, handlers: {} }
  }

  return {
    isDragging,
    handlers: {
      onMouseDown: (e: React.MouseEvent<HTMLDivElement>) => {
        const el = ref.current
        if (!el) return
        dragStateRef.current = { startX: e.clientX, scrollLeft: el.scrollLeft, armed: true, moved: false }
      },
      // Capture phase -- suppress klik Tab kalau baru saja selesai drag beneran (moved),
      // supaya melepas mouse di ujung drag tidak ikut men-trigger setSelectedIndex tab yang
      // kebetulan ada di posisi kursor.
      onClickCapture: (e: React.MouseEvent<HTMLDivElement>) => {
        if (isDragging) {
          e.preventDefault()
          e.stopPropagation()
        }
      },
    },
  }
}

/**
 * Border aktif -- SATU elemen persisten yang posisi/lebarnya di-measure dari tab yang
 * sedang selectedIndex (getBoundingClientRect), lalu diterapkan lewat inline style
 * left/width. animated=true (effect='underline-sweep'): posisi berubah lewat CSS
 * transition (meluncur "lava menu"). animated=false (effect='none'): transition
 * dinonaktifkan, border "snap" langsung ke tab baru.
 */
function ActiveUnderline({ tablistRef, animated }: { tablistRef: React.RefObject<HTMLDivElement | null>; animated: boolean }) {
  const ctx = useTabsContext('TabList (internal)')
  const isVertical = ctx.orientation === 'vertical'
  const [rect, setRect] = useState<{ left: number; width: number; top: number; height: number } | null>(null)

  useLayoutEffect(() => {
    const tablist = tablistRef.current
    const wrapperEl = tablist?.parentElement
    if (!tablist || !wrapperEl) return

    function measure() {
      const activeEl = tablist?.children[ctx.selectedIndex] as HTMLElement | undefined
      if (!activeEl || !tablist || !wrapperEl) return
      const wrapperRect = wrapperEl.getBoundingClientRect()
      const activeRect = activeEl.getBoundingClientRect()
      setRect({
        left: activeRect.left - wrapperRect.left,
        width: activeRect.width,
        top: activeRect.top - wrapperRect.top,
        height: activeRect.height,
      })
    }

    measure()
    tablist.addEventListener('scroll', measure)
    window.addEventListener('resize', measure)
    return () => {
      tablist.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [ctx.selectedIndex, ctx.orientation, tablistRef.current])

  if (!rect) return null

  if (isVertical) {
    return (
      <div className="pointer-events-none absolute inset-y-0 right-0 w-0.5 z-20">
        <div
          className={`absolute right-0 w-0.5 ${animated ? 'transition-[top,height] duration-300 ease-out' : ''}`}
          style={{ top: rect.top, height: rect.height, backgroundColor: 'var(--color-tab-border, var(--color-primary))' }}
        />
      </div>
    )
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 z-20">
      <div
        className={`absolute bottom-0 h-0.5 ${animated ? 'transition-[left,width] duration-300 ease-out' : ''}`}
        style={{ left: rect.left, width: rect.width, backgroundColor: 'var(--color-tab-border, var(--color-primary))' }}
      />
    </div>
  )
}

/**
 * Border hover -- solid overlay yang berada di layer yang sama dengan ActiveUnderline
 * untuk menutupi garis border abu-abu secara bersih saat tab di-hover.
 */
function HoverUnderline({ tablistRef }: { tablistRef: React.RefObject<HTMLDivElement | null> }) {
  const ctx = useTabsContext('TabList (internal)')
  const isVertical = ctx.orientation === 'vertical'
  const [rect, setRect] = useState<{ left: number; width: number; top: number; height: number } | null>(null)

  useLayoutEffect(() => {
    const tablist = tablistRef.current
    const wrapperEl = tablist?.parentElement
    if (!tablist || !wrapperEl || ctx.hoveredIndex === null || ctx.hoveredIndex === ctx.selectedIndex) {
      setRect(null)
      return
    }

    function measure() {
      if (ctx.hoveredIndex === null || ctx.hoveredIndex === ctx.selectedIndex) {
        setRect(null)
        return
      }
      const hoverEl = tablist?.children[ctx.hoveredIndex] as HTMLElement | undefined
      if (!hoverEl || !tablist || !wrapperEl) {
        setRect(null)
        return
      }
      const wrapperRect = wrapperEl.getBoundingClientRect()
      const hoverRect = hoverEl.getBoundingClientRect()
      setRect({
        left: hoverRect.left - wrapperRect.left,
        width: hoverRect.width,
        top: hoverRect.top - wrapperRect.top,
        height: hoverRect.height,
      })
    }

    measure()
    tablist.addEventListener('scroll', measure)
    window.addEventListener('resize', measure)
    return () => {
      tablist.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [ctx.hoveredIndex, ctx.selectedIndex, ctx.orientation, tablistRef.current])

  if (!rect || ctx.hoveredIndex === null || ctx.hoveredIndex === ctx.selectedIndex || ctx.effect !== 'underline-sweep') return null

  if (isVertical) {
    return (
      <div className="pointer-events-none absolute inset-y-0 right-0 w-0.5 z-10">
        <div
          className="absolute right-0 w-0.5 bg-[color-mix(in_srgb,var(--color-tab-border,var(--color-primary))_45%,var(--color-background))] transition-[top,height] duration-150 ease-out"
          style={{ top: rect.top, height: rect.height }}
        />
      </div>
    )
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 z-10">
      <div
        className="absolute bottom-0 h-0.5 bg-[color-mix(in_srgb,var(--color-tab-border,var(--color-primary))_45%,var(--color-background))] transition-[left,width] duration-150 ease-out"
        style={{ left: rect.left, width: rect.width }}
      />
    </div>
  )
}

export interface TabProps {
  children: React.ReactNode
  className?: string
  /** ID atau identifier tab untuk sinkronisasi URL hash (misal: id="themes" -> #themes, atau #tab1). */
  id?: string
  /** Alias hash alternatif jika berbeda dari id. */
  hash?: string
  /** Nilai pembeda tab (alias untuk id/hash). */
  value?: string
  /** Diinjeksi otomatis oleh TabList via cloneElement -- JANGAN diisi manual. */
  __index__?: number
}

export function Tab({
  children,
  className = '',
  id,
  hash,
  value,
  __index__,
}: TabProps) {
  const ctx = useTabsContext('Tab')
  const isVertical = ctx.orientation === 'vertical'
  const index = __index__ ?? -1
  const selected = index === ctx.selectedIndex
  const effectiveId = id || value || hash

  useEffect(() => {
    if (index >= 0) {
      ctx.registerTab(index, hash || value, id || value)
    }
  }, [index, hash, id, value])

  const horizontalClasses = `min-w-[70px] text-center px-4 py-2 ${
    selected
      ? 'text-[color:var(--color-tab-text,var(--color-primary))] font-semibold'
      : 'text-[color:var(--color-text-color)] hover:text-[color:var(--color-foreground)]'
  }`

  const verticalClasses = `w-full text-left px-4 py-2.5 flex items-center gap-2.5 rounded-l-md ${
    selected
      ? 'text-[color:var(--color-tab-text,var(--color-primary))] font-semibold bg-[var(--color-foreground)]/[0.04]'
      : 'text-[color:var(--color-text-color)] hover:text-[color:var(--color-foreground)] hover:bg-[var(--color-foreground)]/[0.02]'
  }`

  return (
    <button
      type="button"
      role="tab"
      id={effectiveId ? `tab-${effectiveId}` : undefined}
      aria-selected={selected}
      onClick={() => ctx.setSelectedIndex(index)}
      onMouseEnter={() => ctx.setHoveredIndex(index)}
      onMouseLeave={() => ctx.setHoveredIndex(null)}
      className={`relative shrink-0 whitespace-nowrap text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:rounded-md transition-colors ${
        isVertical ? verticalClasses : horizontalClasses
      } ${className}`}
    >
      {children}
    </button>
  )
}

/**
 * Single-active-panel -- HANYA panel selectedIndex yang pernah mounted (bukan 2 panel
 * overlap via position:absolute). Lebih sederhana dari pola "crossfade dua panel": height
 * container mengikuti natural flow panel yang sedang tampil (tidak perlu measure/constrain
 * height manual), dan tidak ada isu z-index/overlap antar panel lama-baru. Trade-off:
 * transisi OUT panel lama tidak terlihat (langsung hilang), yang terlihat cuma transisi IN
 * panel baru (fade-in / slide-in-dari-kanan) -- cukup untuk "transisi buka ke tab lain"
 * yang diminta, tanpa kompleksitas dual-panel-overlap.
 */
export function TabPanels({ children, className }: { children: React.ReactNode; className?: string }) {
  const ctx = useTabsContext('TabPanels')
  const isVertical = ctx.orientation === 'vertical'
  const defaultClass = isVertical ? 'flex-1 min-w-0' : 'mt-5'
  const finalClass = className !== undefined ? className : defaultClass
  const items = Children.toArray(children)
  const activeChild = items[ctx.selectedIndex] ?? null

  return (
    <div className={finalClass}>
      {ctx.transition === 'default' ? (
        <div className="h-full min-h-0 flex flex-col outline-none">{activeChild}</div>
      ) : (
        <TabPanelEnter key={ctx.selectedIndex} transition={ctx.transition} className="h-full min-h-0 flex flex-col">
          {activeChild}
        </TabPanelEnter>
      )}
    </div>
  )
}

/**
 * key={selectedIndex} di caller (TabPanels) -- REMOUNT paksa tiap ganti tab, itu yang
 * memicu animasi enter tiap kali (mirip Modal mounted/visible 2-state + rAF supaya browser
 * commit style "hidden" dulu sebelum transisi ke "visible", tapi di sini via mount effect
 * karena komponen ini sendiri fresh-mounted tiap tab berganti -- tidak perlu isOpen prop
 * terpisah seperti Modal).
 */
function TabPanelEnter({
  transition,
  children,
  className = '',
}: {
  transition: 'fade' | 'slide'
  children: React.ReactNode
  className?: string
}) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  const hiddenTransform = transition === 'slide' ? 'translateX(8px)' : 'none'

  return (
    <div
      className={`outline-none transition-[opacity,transform] duration-200 ease-out ${className}`}
      style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : hiddenTransform }}
    >
      {children}
    </div>
  )
}

export interface TabPanelProps {
  children: React.ReactNode
  className?: string
  value?: string
}

export function TabPanel({ children, className = '', value }: TabPanelProps) {
  return <div role="tabpanel" tabIndex={0} className={`outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-primary)] ${className}`} data-value={value}>{children}</div>
}
