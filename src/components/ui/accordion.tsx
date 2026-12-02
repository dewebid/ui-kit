import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../lib/icon'

/**
 * Diadaptasi dari D:\Project\SBR\Cyclopedia-New\app\components\ui\Accordion.tsx
 * -- aksen 'brand-neon' (#96FF00) diganti brand sesuai BrandGuide.dc.html
 * (2026-07-26, konfirmasi user).
 *
 * HEADLESS UI DILEPAS (2026-07-28, konsisten dengan Modal/Tabs) -- Disclosure diganti
 * useState<Set<number>> murni.
 *
 * 2 fitur baru (2026-07-28, request eksplisit "mirip Tabs, bedanya animasi cara buka +
 * height, dan mode Collapsible single/multi"):
 * - `animation`: 'default' (snap show/hide langsung, behavior lama) | 'slide' (height
 *   animate smooth). Height TIDAK bisa di-animate ke 'auto' langsung di CSS -- satu-
 *   satunya cara adalah measure scrollHeight via JS (ResizeObserver, supaya ikut
 *   berubah kalau konten di dalamnya resize) lalu animate ke angka px itu, balik ke 0
 *   saat tutup. Height akhir SELALU auto/ikut konten -- tidak ada prop height fixed
 *   terpisah, cukup 1 mode animasi yang otomatis measure.
 * - `collapsible`: 'multi' (default, behavior lama -- tiap item independen, bisa
 *   banyak terbuka bersamaan) | 'single' (accordion klasik -- buka satu item otomatis
 *   nutup yang lain, cuma 1 yang bisa terbuka).
 */
export interface AccordionItem {
  title: React.ReactNode
  content: React.ReactNode
  defaultOpen?: boolean
}

export interface AccordionProps {
  items: AccordionItem[]
  className?: string
  itemClassName?: string
  /** 'default' -- snap langsung (behavior lama). 'slide' -- height animate smooth. */
  animation?: 'default' | 'slide'
  /** 'multi' (default) -- tiap item independen. 'single' -- buka 1 otomatis nutup yang lain. */
  collapsible?: 'single' | 'multi'
  size?: 'sm' | 'default' | 'lg'
}

export function Accordion({ items, className = '', itemClassName = '', animation = 'default', collapsible = 'multi', size = 'default' }: AccordionProps) {
  const [openIndexes, setOpenIndexes] = useState<Set<number>>(
    () => new Set(items.map((item, idx) => (item.defaultOpen ? idx : -1)).filter((idx) => idx !== -1)),
  )

  function toggle(idx: number) {
    setOpenIndexes((prev) => {
      const isOpen = prev.has(idx)
      // collapsible='single' -- hasil akhir SELALU Set berisi 0 atau 1 index (klik item
      // yang sudah terbuka = tutup semua, klik item lain = buka itu SAJA, tutup sisanya).
      if (collapsible === 'single') {
        return isOpen ? new Set() : new Set([idx])
      }
      const next = new Set(prev)
      if (isOpen) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  return (
    <div className={`w-full divide-y divide-border ${className}`}>
      {items.map((item, idx) => (
        <AccordionRow
          key={idx}
          item={item}
          open={openIndexes.has(idx)}
          onToggle={() => toggle(idx)}
          itemClassName={itemClassName}
          animation={animation}
          size={size}
        />
      ))}
    </div>
  )
}

function AccordionRow({
  item,
  open,
  onToggle,
  itemClassName,
  animation,
  size,
}: {
  item: AccordionItem
  open: boolean
  onToggle: () => void
  itemClassName: string
  animation: 'default' | 'slide'
  size: 'sm' | 'default' | 'lg'
}) {
  const contentRef = useRef<HTMLDivElement>(null)
  // State awal: defaultOpen langsung measure di initializer (bukan Infinity) -- kalau
  // ref belum ke-attach saat initializer jalan (selalu begitu di React, ref null di
  // render pertama), fallback ke Infinity SEMENTARA, effect pertama di bawah langsung
  // koreksi ke angka scrollHeight aktual pada commit yang sama sebelum user sempat lihat.
  const [maxHeight, setMaxHeight] = useState<number>(open ? Infinity : 0)

  // Toggle OPEN (false -> true): mulai dari 0 dulu, baru rAF ke scrollHeight -- tanpa
  // jeda ini height langsung snap ke ukuran akhir tanpa transisi kelihatan sama sekali
  // (sama akar masalah seperti Modal mounted/visible: browser butuh 1 frame paint state
  // "before" sebelum lanjut ke "after" supaya CSS transition-nya benar-benar terlihat,
  // bukan di-collapse jadi 1 commit).
  useEffect(() => {
    if (animation !== 'slide' || !open) return
    const el = contentRef.current
    if (!el) return
    setMaxHeight(0)
    const raf = requestAnimationFrame(() => setMaxHeight(el.scrollHeight))
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, animation])

  // Toggle CLOSE (true -> false): kebalikannya -- height di-set ke scrollHeight AKTUAL
  // dulu (state commit sebelumnya bisa saja 'Infinity'/auto dari initial mount), baru
  // rAF ke 0, supaya ada titik start numerik yang valid untuk transisi CSS.
  useEffect(() => {
    if (animation !== 'slide' || open) return
    const el = contentRef.current
    if (el) setMaxHeight(el.scrollHeight)
    const raf = requestAnimationFrame(() => setMaxHeight(0))
    return () => cancelAnimationFrame(raf)
  }, [open, animation])

  // ResizeObserver -- kalau konten DI DALAM panel resize sendiri SAAT SUDAH TERBUKA (mis.
  // gambar lazy-load, konten dinamis), maxHeight ikut ter-update otomatis supaya panel
  // tidak kepotong/ada ruang kosong berlebih. TIDAK menangani transisi buka/tutup (dua
  // effect di atas yang urus itu) -- murni jaga akurasi height selagi open=true.
  useEffect(() => {
    if (animation !== 'slide' || !open) return
    const el = contentRef.current
    if (!el) return
    const resizeObserver = new ResizeObserver(() => setMaxHeight(el.scrollHeight))
    resizeObserver.observe(el)
    return () => resizeObserver.disconnect()
  }, [open, animation])

  const sizeClasses = {
    sm: { title: 'text-xs', content: 'text-xs' },
    default: { title: 'text-sm', content: 'text-sm' },
    lg: { title: 'text-base', content: 'text-sm' },
  }[size] || { title: 'text-sm', content: 'text-sm' }

  if (animation === 'default') {
    return (
      <div className={`py-3 ${itemClassName}`}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex w-full items-center justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:rounded-md px-1 transition-shadow"
        >
          <span className={`${sizeClasses.title} font-medium text-[color:var(--color-foreground)]`}>{item.title}</span>
          <AccordionToggleIcon open={open} size={size} />
        </button>
        {open && <div className={`pb-2 pt-3 ${sizeClasses.content} text-[color:var(--color-muted-foreground)] leading-relaxed`}>{item.content}</div>}
      </div>
    )
  }

  return (
    <div className={`py-3 ${itemClassName}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:rounded-md px-1 transition-shadow"
      >
        <span className={`${sizeClasses.title} font-medium text-[color:var(--color-foreground)]`}>{item.title}</span>
        <AccordionToggleIcon open={open} size={size} />
      </button>
      <div
        className="overflow-hidden transition-[max-height] duration-300 ease-out"
        style={{ maxHeight: maxHeight === Infinity ? undefined : `${maxHeight}px` }}
      >
        <div ref={contentRef} className={`pb-2 pt-3 ${sizeClasses.content} text-[color:var(--color-muted-foreground)] leading-relaxed`}>
          {item.content}
        </div>
      </div>
    </div>
  )
}

/**
 * Plus/Minus (bukan ChevronUp rotate) -- request eksplisit 2026-07-28 "ganti icon Plus dan
 * minus aja". Tombol icon disamakan dengan panah kiri/kanan TabList (tabs.tsx) -- rounded-md,
 * text-[color:var(--color-text-color)] idle, hover:bg-[var(--color-secondary)] hover:text-[color:var(--color-secondary-foreground)], TANPA border/shadow
 * default -- request "efek plus minus sesuaikan dengan efek hover dan active di tombol Tabs
 * kanan kiri, biar seragam".
 */
function AccordionToggleIcon({ open, size }: { open: boolean; size: 'sm' | 'default' | 'lg' }) {
  const sizeMap = {
    sm: { icon: 16, span: 'h-6 w-6' },
    default: { icon: 16, span: 'h-7 w-7' },
    lg: { icon: 20, span: 'h-8 w-8' },
  }
  const s = sizeMap[size]

  return (
    <span className={`flex ${s.span} flex-none items-center justify-center rounded-md text-[color:var(--color-text-color)] transition-colors hover:bg-[var(--color-secondary)] hover:text-[color:var(--color-secondary-foreground)]`}>
      <Icon name={open ? 'minus' : 'plus'} size={s.icon} />
    </span>
  )
}
