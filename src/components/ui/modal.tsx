import * as React from 'react'
import { useState, useRef, useEffect, useCallback, useId } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '../../lib/icon'
import { Button } from './button'

/**
 * Port lengkap dari D:\Project\SBR\Cyclopedia-New\app\components\ui\Modal.tsx
 * (2026-07-27, menggantikan versi ringkas sebelumnya yang cuma reimplementasi
 * parsial) -- termasuk position/animation/backdropOpacity/isSwipeable, plus
 * Tooltip dan ModalSlide (step wizard). Aksen 'brand-neon' -> brand
 * (BrandGuide.dc.html), sisanya persis logic asli.
 *
 * DEPENDENCY HEADLESS UI DILEPAS TOTAL (2026-07-27) -- animasi transisi sebelumnya sudah
 * diganti self-managed CSS (lihat catatan MODAL_DURATION_MS di bawah). Sekarang <Dialog>/
 * <DialogPanel>/<DialogTitle> Headless UI JUGA dilepas, digantikan primitif native React +
 * DOM API murni: focus-trap manual (useFocusTrap hook), ESC-to-close (keydown listener),
 * klik-di-luar-untuk-close (onClick di backdrop), body scroll-lock (document.body.style.
 * overflow), aria attributes manual (role="dialog" aria-modal aria-labelledby), portal
 * rendering (createPortal ke document.body). Zero UI library dependency untuk Modal.
 */
export interface ModalProps {
  isOpen?: boolean
  open?: boolean
  onClose: () => void
  onOpen?: () => void
  title?: React.ReactNode
  children?: React.ReactNode
  
  // Layout Props
  layout?: 'body_only' | 'header_body_footer' | 'header_body' | 'body_footer' | 'two_column' | 'custom'
  /**
   * Orientasi tata letak Modal:
   * - 'horizontal' (default): Modal standar satu kolom (konten mengalir vertikal dari atas ke bawah).
   * - 'vertical' | 'two-column': Modal dua kolom (Settings / Preferences style) dengan panel sidebar di kiri dan panel konten di kanan.
   */
  orientation?: 'horizontal' | 'vertical' | 'two-column'
  body?: React.ReactNode
  footer?: React.ReactNode
  cancelButton?: boolean
  cancelText?: React.ReactNode
  
  lockScroll?: boolean
  hideBackdrop?: boolean
  stickyButton?: React.ReactNode
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl' | '5xl' | '6xl' | 'full'
  position?: 'center' | 'bottom' | 'top' | 'left' | 'right'
  animation?: 'slide' | 'fade' | 'zoom' | 'bounce' | 'none'
  /** Durasi enter/leave dalam ms -- override default per-animation di MODAL_DURATION_MS. */
  duration?: number
  backdropOpacity?: 0 | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 75 | 80
  backdropBlur?: boolean
  showCloseButton?: boolean
  allowOverflow?: boolean
  isSwipeable?: boolean
  /** Klik area backdrop (di luar panel) untuk menutup modal. Default true. */
  closeOnOutsideClick?: boolean
  /** Class tambahan pada panel (mis. override sizing/rounded-corner untuk kasus khusus). */
  className?: string
  /** Khusus untuk mode preview statis di halaman dokumentasi. Render inline tanpa portal. */
  staticPreview?: boolean
}

const MAX_WIDTH_CLASS: Record<NonNullable<ModalProps['maxWidth']>, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-lg',
  xl: 'sm:max-w-xl',
  '2xl': 'sm:max-w-2xl',
  '4xl': 'sm:max-w-4xl',
  '5xl': 'sm:max-w-5xl',
  '6xl': 'sm:max-w-6xl',
  full: 'sm:max-w-full',
}

const BACKDROP_CLASS: Record<NonNullable<ModalProps['backdropOpacity']>, string> = {
  0: 'bg-transparent',
  10: 'bg-black/10',
  20: 'bg-black/20',
  30: 'bg-black/30',
  40: 'bg-black/40',
  50: 'bg-black/50',
  60: 'bg-black/60',
  70: 'bg-black/70',
  75: 'bg-black/75',
  80: 'bg-black/80',
}

const BLUR_CLASS: Record<NonNullable<ModalProps['backdropOpacity']>, string> = {
  0: '',
  10: '',
  20: '',
  30: '',
  40: '',
  50: '',
  60: '',
  70: '',
  75: '',
  80: '',
}

const WRAPPER_ALIGN: Record<NonNullable<ModalProps['position']>, string> = {
  center: 'items-center justify-center',
  bottom: 'items-end justify-center',
  top: 'items-start justify-center',
  left: 'items-center justify-start',
  right: 'items-center justify-end',
}

/**
 * Transform CSS per animation type + position -- dipakai LANGSUNG sebagai inline style
 * (bukan className toggle Headless UI Transition). Root cause bug lama (2026-07-27,
 * berkali-kali coba tambal): Headless UI Transition/TransitionChild meng-unmount
 * elemen berdasarkan durasi yang dia baca sendiri dari className, TIDAK SELALU sinkron
 * dengan durasi CSS transition yang benar-benar berjalan di elemen (apalagi kalau ada
 * beberapa TransitionChild bersarang -- backdrop & panel harus SAMA PERSIS durasinya,
 * gampang divergen). Dikonfirmasi via demo terisolasi murni CSS (tanpa Headless UI sama
 * sekali) -- smooth sempurna, membuktikan masalahnya di lifecycle Headless UI, bukan di
 * prinsip CSS transition. Fix: Modal SEKARANG self-managed sepenuhnya -- `mounted` state
 * dikontrol manual dengan setTimeout based on durasi yang SAMA PERSIS dipakai CSS
 * transition (satu sumber angka, tidak ada 2 tempat berbeda yang bisa divergen lagi).
 * Dialog dari Headless UI tetap dipakai (focus-trap, Escape-to-close, aria) tapi TANPA
 * Transition/TransitionChild wrapper -- render kondisional & animasi 100% kita kontrol.
 */
// Leave DISAMAKAN dengan enter untuk semua animation type (2026-07-27) -- sebelumnya
// leave selalu lebih pendek dari enter (mis. zoom 300ms masuk vs 200ms keluar), rasanya
// timpang "masuk mulus, keluar buru-buru" (dilaporkan setelah rewrite self-managed:
// "efek masuk sudah bagus banget, tapi efek keluar terlalu singkat"). Simetris sekarang.
const MODAL_DURATION_MS: Record<NonNullable<ModalProps['animation']>, { enter: number; leave: number }> = {
  fade: { enter: 200, leave: 200 },
  zoom: { enter: 250, leave: 250 },
  slide: { enter: 250, leave: 250 },
  bounce: { enter: 350, leave: 350 },
  none: { enter: 0, leave: 0 },
}

const MODAL_EASING: Record<NonNullable<ModalProps['animation']>, { enter: string; leave: string }> = {
  fade: { enter: 'ease-out', leave: 'ease-in' },
  zoom: { enter: 'ease-out', leave: 'ease-in' },
  slide: { enter: 'ease-out', leave: 'ease-in' },
  bounce: { enter: 'cubic-bezier(0.34, 1.35, 0.64, 1)', leave: 'ease-in' },
  none: { enter: 'linear', leave: 'linear' },
}

/** Transform CSS untuk state "hidden" (start enter / end leave) per animation+position. */
function getHiddenTransform(animation: NonNullable<ModalProps['animation']>, position: NonNullable<ModalProps['position']>): string {
  if (animation === 'zoom') {
    // zoom sekarang ikut arah posisi juga (2026-07-27) -- sebelumnya SELALU scale(0.95)
    // murni terlepas dari posisi, beda dari bounce/slide yang punya arah keluar sesuai
    // posisi. Supaya seragam di Animation Matrix (dilaporkan: "efek keluarnya belum
    // seragam"), zoom+top/bottom/left/right dapat translate kecil (1rem) ke arah itu
    // DIGABUNG scale, zoom+center tetap scale murni tanpa translate (tidak ada arah).
    if (position === 'bottom') return 'scale(0.95) translateY(1rem)'
    if (position === 'top') return 'scale(0.95) translateY(-1rem)'
    if (position === 'left') return 'scale(0.95) translateX(-1rem)'
    if (position === 'right') return 'scale(0.95) translateX(1rem)'
    return 'scale(0.95)'
  }
  if (animation === 'bounce') {
    if (position === 'bottom') return 'translateY(100%)'
    if (position === 'top') return 'translateY(-100%)'
    if (position === 'left') return 'translateX(-100%)'
    if (position === 'right') return 'translateX(100%)'
    return 'scale(0.9)'
  }
  if (animation === 'slide') {
    // Jarak minimal absolut agar modal tepat berada di luar layar:
    // - Modal kiri/kanan punya margin horizontal mx-4 (1rem / 16px)
    // - Modal atas/bawah punya margin vertikal my-8 (2rem / 32px)
    if (position === 'bottom') return 'translateY(calc(100% + 2rem))'
    if (position === 'top') return 'translateY(calc(-100% - 2rem))'
    if (position === 'left') return 'translateX(calc(-100% - 1rem))'
    if (position === 'right') return 'translateX(calc(100% + 1rem))'
    return 'translateY(calc(100% + 2rem))'
  }
  return 'none'
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Focus-trap manual -- pengganti Headless UI Dialog punya bawaan. Saat modal terbuka:
 * simpan elemen yang punya fokus sebelumnya, pindahkan fokus ke dalam panel, dan cegah
 * Tab/Shift+Tab keluar dari panel (cycle di dalam elemen focusable). Saat modal tertutup,
 * kembalikan fokus ke elemen sebelumnya (biasanya tombol trigger) -- perilaku standar
 * dialog aksesibel, wajib untuk keyboard/screen-reader user.
 */
function useFocusTrap(panelRef: React.RefObject<HTMLElement | null>, active: boolean) {
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!active) return
    previousFocusRef.current = document.activeElement as HTMLElement | null

    const panel = panelRef.current
    const focusFirst = () => {
      const focusable = panel?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      // preventScroll: true -- WAJIB. Root cause bug animasi slide (2026-07-28): panel
      // slide "right" mulai dari posisi translateX positif (benar-benar di luar viewport
      // kanan). .focus() tanpa preventScroll bikin browser OTOMATIS scroll-into-view
      // elemen yang di-focus itu -- jadi begitu focusFirst() jalan (1 rAF setelah mount,
      // SEBELUM animasi enter selesai), browser instantly scroll viewport ke kanan
      // mengejar elemen, membuat modal seolah "diam di tempat" alih-alih meluncur (viewport
      // ikut bergeser bareng elemen, bukan animasi yang gagal). Slide "left" tidak kena
      // karena scrollLeft tidak bisa negatif -- browser tidak punya ruang untuk scroll ke
      // arah itu, jadi kebetulan tetap kelihatan benar.
      ; (focusable?.[0] ?? panel)?.focus({ preventScroll: true })
    }
    // rAF: tunggu 1 frame supaya panel sudah ter-render sebelum coba fokus ke dalamnya.
    const raf = requestAnimationFrame(focusFirst)

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Tab' || !panel) return
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('keydown', handleKeyDown)
      // Kembalikan fokus ke elemen semula (trigger button) saat modal ditutup.
      previousFocusRef.current?.focus()
    }
  }, [active, panelRef])
}

/** Body scroll-lock manual -- pengganti Headless UI Dialog punya bawaan (overflow:hidden
 * saat modal terbuka, supaya halaman di belakang tidak ikut scroll). Ref-counted lewat
 * data attribute supaya aman kalau ada Modal bersarang (nested) -- cuma restore overflow
 * asli saat SEMUA modal aktif sudah tertutup, bukan modal pertama yang tertutup. */
let scrollLockCount = 0
function useBodyScrollLock(active: boolean, shouldLock: boolean) {
  useEffect(() => {
    if (!active || !shouldLock) return
    if (scrollLockCount === 0) {
      // Fix 2026-08-02: Jangan pakai document.body.style.overflow = 'hidden' karena itu membuat
      // body menjadi scroll container baru dengan posisi 0, yang mematahkan semua elemen
      // ber-position: sticky (Header/Sidebar jadi hilang ke atas layar saat discroll ke bawah).
      // Sebaliknya, pasang di document.documentElement (html) dengan !important untuk meng-override
      // overflow-y: scroll !important di ui-kit.css. Karena ui-kit.css sudah pakai scrollbar-gutter,
      // hilangnya scrollbar tidak akan menggeser layout (no layout shift).
      document.documentElement.style.setProperty('overflow-y', 'hidden', 'important')
    }
    scrollLockCount++
    return () => {
      scrollLockCount--
      if (scrollLockCount === 0) {
        document.documentElement.style.removeProperty('overflow-y')
      }
    }
  }, [active, shouldLock])
}

/** ESC-to-close manual -- pengganti Headless UI Dialog punya bawaan. */
function useEscapeClose(onClose: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [active, onClose])
}

export function Modal({
  isOpen: isOpenProp,
  open: openProp,
  onClose,
  onOpen,
  title,
  children,
  layout,
  body,
  footer,
  cancelButton,
  cancelText,
  orientation = 'horizontal',
  maxWidth = 'md',
  position = 'center',
  animation = 'zoom',
  duration,
  backdropOpacity = 40,
  backdropBlur = true,
  showCloseButton = true,
  allowOverflow = false,
  isSwipeable = false,
  closeOnOutsideClick = true,
  lockScroll = true,
  hideBackdrop = false,
  className = '',
  stickyButton,
  staticPreview = false,
}: ModalProps) {
  const isOpen = Boolean(isOpenProp ?? openProp)
  // Arah drag mengikuti position -- bukan prop terpisah, karena drag-to-dismiss cuma masuk
  // akal ke arah "keluar" yang sama seperti animasi slide-nya (drawer kiri di-drag ke kiri,
  // drawer atas di-drag ke atas, dst). Sebelumnya HARDCODE ke sumbu Y + arah bawah, jadi
  // Swipable-top & Swipable-left di demo kelihatan "swipeable" tapi drag-nya salah arah
  // (selalu translateY ke bawah walau posisinya top/left) -- dilaporkan 2026-07-28.
  const dragAxis: 'x' | 'y' = position === 'left' || position === 'right' ? 'x' : 'y'
  const dragSign = position === 'left' || position === 'top' ? -1 : 1
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const dragStartRef = useRef(0)
  const wasDraggedRef = useRef(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()

  const [mounted, setMounted] = useState(isOpen || !!stickyButton)
  const [visible, setVisible] = useState(false)
  const unmountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  
  const mountRef = useRef<HTMLSpanElement>(null)
  const [isDarkScope, setIsDarkScope] = useState(false)
  
  // Deteksi dark mode lokal dari scope tempat komponen di-mount
  useEffect(() => {
    if (mountRef.current) {
      setIsDarkScope(mountRef.current.closest('.deweb-dark-scope') !== null)
    }
  }, [mounted])

  // Effect KHUSUS untuk mount/unmount -- TIDAK menjadwalkan setVisible di sini. Sebelumnya
  // 2x requestAnimationFrame nested dijadwalkan langsung di effect yang sama dengan
  // setMounted(true), berharap browser paint state "hidden" dulu di antara kedua rAF itu.
  // Tapi di React StrictMode (dev), effect ini di-invoke 2x (mount->cleanup->mount) SEBELUM
  // browser sempat paint apapun -- rantai rAF dari invoke pertama & kedua numpuk dan resolve
  // di frame yang sama (dikonfirmasi via instrumentasi: raf-fired #2 dan #3 pada timestamp
  // yang nyaris identik, bukan 1 frame terpisah). Akibatnya setVisible(true) terpanggil
  // sebelum browser sempat paint style "hidden" sama sekali -- modal langsung "loncat" ke
  // posisi akhir tanpa animasi kelihatan (dilaporkan 2026-07-28: "tiba-tiba muncul", untuk
  // SEMUA arah slide dengan translate positif/negatif -- right & bottom paling kena karena
  // kebetulan diuji, tapi bug ini arahnya generik ke semua posisi).
  useEffect(() => {
    if (isOpen) {
      if (unmountTimerRef.current) clearTimeout(unmountTimerRef.current)
      setMounted(true)
    } else {
      setVisible(false)
      const { leave } = MODAL_DURATION_MS[animation]
      if (leave === 0) {
        setMounted(!!stickyButton)
      } else {
        // Fallback setTimeout in case transitionend fails to fire (e.g. browser tab hidden)
        unmountTimerRef.current = setTimeout(() => setMounted(!!stickyButton), leave + 50)
      }
    }
    return () => {
      if (unmountTimerRef.current) clearTimeout(unmountTimerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, animation, stickyButton])

  const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    // Ensure the event came directly from the panel, not a child element
    if (e.target === e.currentTarget && !isOpen) {
      setMounted(!!stickyButton)
      if (unmountTimerRef.current) clearTimeout(unmountTimerRef.current)
    }
  }

  // Effect TERPISAH, bergantung pada `mounted` (bukan `isOpen` langsung) -- baru jalan
  // SETELAH React commit DOM baru. Ternyata effect terpisah + 1 rAF SAJA masih belum cukup
  // untuk cold-start (modal PERTAMA yang dibuka di sebuah sesi/reload) -- dilaporkan
  // 2026-07-28: "Right Slide" (tombol slide pertama yang diklik user) sama sekali tidak
  // kelihatan meluncur, sedangkan "Left Slide" yang diklik setelahnya (warm state, browser
  // sudah pernah commit style transition sebelumnya) meluncur mulus sempurna. Artinya
  // cold-start butuh lebih banyak "jaminan" dari warm-state -- kombinasikan reflow paksa
  // (kunci layout+style "hidden" ke commit SEKARANG) DENGAN double-rAF (kasih 2 frame penuh
  // sebelum lanjut ke visible=true), bukan cuma salah satu.
  useEffect(() => {
    if (!mounted || !isOpen) return
    void panelRef.current?.offsetHeight
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      void panelRef.current?.offsetHeight
      raf2 = requestAnimationFrame(() => setVisible(true))
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
    }
  }, [mounted, isOpen])

  // clientPos: clientY untuk axis 'y' (top/bottom/center), clientX untuk axis 'x' (left/right).
  const handleDragStart = (clientPos: number) => {
    if (!isSwipeable) return
    setIsDragging(true)
    dragStartRef.current = clientPos
    wasDraggedRef.current = false
  }

  const handleDragMove = useCallback(
    (clientPos: number) => {
      if (!isDragging || !isSwipeable) return
      const rawDelta = clientPos - dragStartRef.current
      if (Math.abs(rawDelta) > 5) {
        wasDraggedRef.current = true
      }
      const normalizedDelta = rawDelta * dragSign
      if (isOpen) {
        // Drag to close (outward)
        if (normalizedDelta > 0) setDragOffset(normalizedDelta)
      } else {
        // Drag to open (inward)
        if (normalizedDelta < 0) setDragOffset(normalizedDelta)
      }
    },
    [isDragging, isSwipeable, dragSign, isOpen],
  )

  const handleDragEnd = useCallback(() => {
    if (!isDragging || !isSwipeable) return
    setIsDragging(false)
    if (isOpen) {
      if (dragOffset > 100) onClose()
    } else {
      if (dragOffset < -100 && onOpen) onOpen()
    }
    // Set drag offset to 0 immediately; CSS transitions will interpolate from current position
    setDragOffset(0)
  }, [isDragging, isSwipeable, dragOffset, onClose, isOpen, onOpen])

  useEffect(() => {
    if (!isDragging) return
    const getPos = (e: MouseEvent | TouchEvent, touch?: Touch) =>
      dragAxis === 'x' ? (touch ?? (e as MouseEvent)).clientX : (touch ?? (e as MouseEvent)).clientY
    const onMouseMove = (e: MouseEvent) => handleDragMove(getPos(e))
    const onMouseUp = () => handleDragEnd()
    const onTouchMove = (e: TouchEvent) => handleDragMove(getPos(e, e.touches[0]))
    const onTouchEnd = () => handleDragEnd()

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    window.addEventListener('touchmove', onTouchMove)
    window.addEventListener('touchend', onTouchEnd)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [isDragging, dragAxis, handleDragMove, handleDragEnd])

  useFocusTrap(panelRef, isOpen && !staticPreview)
  useBodyScrollLock(isOpen && !staticPreview, lockScroll)
  useEscapeClose(onClose, isOpen && !staticPreview)

  // Render anchor tersembunyi untuk mendeteksi konteks CSS (seperti .deweb-dark-scope)
  // sebelum Modal di-portal ke document.body
  const mountAnchor = <span ref={mountRef} style={{ display: 'none' }} />

  if (!mounted) return mountAnchor

  const isVerticalLayout = orientation === 'vertical' || orientation === 'two-column' || layout === 'two_column'
  const resolvedMaxWidthKey = isVerticalLayout && maxWidth === 'md' ? '4xl' : maxWidth
  const maxWidthClass = MAX_WIDTH_CLASS[resolvedMaxWidthKey]
  const backdropClassKey = ([0, 10, 20, 30, 40, 50, 60, 70, 75, 80] as const).includes(backdropOpacity as any)
    ? backdropOpacity
    : 75
  const backdropClass = BACKDROP_CLASS[backdropClassKey]
  const blurClass = backdropBlur ? BLUR_CLASS[backdropClassKey] : ''
  const wrapperAlign = WRAPPER_ALIGN[position]

  const isLayoutChild = (child: any): boolean => {
    if (!React.isValidElement(child)) return false
    if ((child.type as { __isModalLayoutChild?: boolean })?.__isModalLayoutChild) return true
    if (child.props && (child.props as any).children) {
      return React.Children.toArray((child.props as any).children).some(isLayoutChild)
    }
    return false
  }

  const hasLayoutChildren = React.Children.toArray(children).some(isLayoutChild)

  const renderChildren = () => {
    if (layout === 'custom') {
      return hasLayoutChildren ? children : <div className="p-5">{children}</div>
    }

    const modalBodyNode = body ? (
      <ModalBody>{body}</ModalBody>
    ) : children ? (
      hasLayoutChildren ? children : <div className="p-5">{children}</div>
    ) : null

    const modalFooterNode = footer || cancelButton ? (
      <ModalFooter>
        {cancelButton && (
          <ModalCancelButton onClick={onClose}>
            {cancelText || 'Batal'}
          </ModalCancelButton>
        )}
        {footer}
      </ModalFooter>
    ) : null

    switch (layout) {
      case 'header_body_footer':
        return <>{modalBodyNode}{modalFooterNode}</>
      case 'header_body':
      case 'body_only':
        return modalBodyNode
      case 'body_footer':
        return <>{modalBodyNode}{modalFooterNode}</>
      default:
        if (body || footer || cancelButton) {
          return <>{modalBodyNode}{modalFooterNode}</>
        }
        return hasLayoutChildren ? children : <div className="p-5">{children}</div>
    }
  }

  if (staticPreview) {
    return (
      <div className={`relative flex flex-col w-full rounded-xl bg-[var(--color-card)] text-left shadow-xl border border-[color:var(--color-border)] my-4 overflow-hidden ${maxWidthClass} ${className}`}>
        {(title || showCloseButton) && (
          <div className={`flex flex-none items-center justify-between border-b border-[color:var(--color-border)] px-5 pb-3 pt-2.5`}>
            {title ? (
              <h3 className="w-full text-[15.5px] font-bold text-[color:var(--color-background-foreground)]">
                {title}
              </h3>
            ) : (
              <div />
            )}
            {showCloseButton && (
              <Button
                variant="ghost"
                size="sm"
                className="!px-0 w-[30px] h-[30px] flex-none opacity-50"
              >
                <Icon name="close" size={14} />
              </Button>
            )}
          </div>
        )}
        {renderChildren()}
      </div>
    )
  }

  // duration prop (kalau diisi) override MODAL_DURATION_MS default -- enter & leave pakai
  // angka yang sama saat di-override (tidak ada kontrol enter/leave terpisah lewat prop,
  // konsisten dengan MODAL_DURATION_MS yang juga selalu simetris per-animation).
  const resolvedDuration = duration ?? (visible ? MODAL_DURATION_MS[animation].enter : MODAL_DURATION_MS[animation].leave)
  const easing = visible ? MODAL_EASING[animation].enter : MODAL_EASING[animation].leave
  const hiddenTransform = getHiddenTransform(animation, position)
  const panelOpacity = animation === 'slide' ? 1 : visible ? 1 : 0
  const panelTransform = visible ? 'none' : hiddenTransform

  // Pisahkan transisi khusus untuk slide agar murni hanya mengurus transform,
  // tidak bercampur dengan kalkulasi opacity sama sekali.
  const isActuallyDragging = isDragging && Math.abs(dragOffset) > 2
  const panelTransitionCss = isActuallyDragging
    ? 'none'
    : animation === 'slide'
      ? `transform ${resolvedDuration}ms ${easing}`
      : `opacity ${resolvedDuration}ms ${easing}, transform ${resolvedDuration}ms ${easing}`

  const backdropTransitionCss = isActuallyDragging ? 'none' : `opacity ${resolvedDuration}ms ${easing}`

  const handleBackdropClick = closeOnOutsideClick ? onClose : undefined

  // translateX/Y drag mengikuti dragAxis+dragSign yang sudah dihitung dari position di atas
  // (bukan translateY hardcode seperti sebelumnya) -- dragOffset selalu positif saat user
  // menggeser ke arah "keluar" yang benar (kiri untuk drawer left, atas untuk drawer
  // top, dst) -- delta ke arah sebaliknya (balik ke tengah) diabaikan, sama seperti
  // perilaku asli yang cuma terima geser ke bawah untuk drawer bottom.
  const dragTransform =
    dragAxis === 'x' ? `translateX(${dragOffset * dragSign}px)` : `translateY(${dragOffset * dragSign}px)`

  // Saat drag-to-open (isOpen=false), modal aslinya punya hiddenTransform.
  // Kita gabungkan hiddenTransform dengan pergeseran drag (dragTransform)
  const currentTransform = isDragging
    ? (isOpen ? dragTransform : `${hiddenTransform} ${dragTransform}`)
    : panelTransform

  const currentOpacity = isDragging
    ? (isOpen ? Math.max(0, 1 - Math.abs(dragOffset) / 150) : Math.min(1, Math.abs(dragOffset) / 150))
    : (visible ? 1 : 0)

  return (
    <>
      {mountAnchor}
      {createPortal(
        <div className={`relative z-[100] ${hideBackdrop ? 'pointer-events-none' : ''} ${isDarkScope ? 'deweb-dark-scope-portal' : ''}`} role="presentation">
          {!hideBackdrop && (
        <div
          className={`fixed inset-0 ${backdropClass} ${blurClass} ${!isOpen && !isDragging ? 'pointer-events-none' : ''}`}
          onClick={handleBackdropClick}
          style={{
            willChange: 'opacity, transform',
            transform: 'translateZ(0)',
            backfaceVisibility: 'hidden',
            transition: backdropTransitionCss,
            opacity: currentOpacity,
          }}
        />
      )}

      <div
        className={`fixed inset-0 z-10 w-screen ${hideBackdrop ? 'pointer-events-none' : ''} ${isDragging || (position === 'bottom' && isSwipeable) ? 'overflow-y-hidden' : 'overflow-y-auto'} ${!isOpen ? 'pointer-events-none' : ''}`}
        style={{ overflowX: animation === 'slide' && (position === 'left' || position === 'right') ? 'clip' : 'hidden' }}
        onClick={handleBackdropClick}
      >
        <div className={`flex min-h-full ${wrapperAlign} p-4 sm:p-0`}>
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            tabIndex={-1}
            // stopPropagation -- klik DI DALAM panel tidak boleh bubble ke backdrop
            // (yang punya onClose di onClick), atau setiap klik di dalam modal (termasuk
            // input/button) ikut menutup modal.
            onClick={(e) => e.stopPropagation()}
            onTransitionEnd={handleTransitionEnd}
            // flex flex-col + max-h-[85vh] -- konstrain tinggi panel supaya ModalBody
            // (lihat di bawah file ini) bisa scroll SENDIRI di dalam batas viewport, sementara
            // ModalHeader/ModalFooter (flex-none) tetap terlihat di atas/bawah. Tidak
            // mengubah modal existing yang pakai children bebas (p-5 biasa) -- konten pendek
            // tetap auto-height seperti biasa, cuma dibatasi 85vh untuk kasus konten panjang.
            className={`pointer-events-auto relative flex ${isVerticalLayout ? 'flex-col md:flex-row h-[640px] max-h-[90vh]' : 'flex-col max-h-[85vh]'} ${allowOverflow || !!stickyButton ? 'overflow-visible' : 'overflow-hidden'} w-full rounded-xl bg-[color:var(--color-card)] text-[color:var(--color-background-foreground)] text-left shadow-xl sm:my-8 ${maxWidthClass} ${position === 'left' || position === 'right' ? 'mx-4' : ''} ${className}`}
            style={{
              willChange: 'transform, opacity',
              backfaceVisibility: 'hidden',
              transition: panelTransitionCss,
              opacity: panelOpacity,
              transform: currentTransform === 'none' ? 'translateZ(0)' : `${currentTransform} translateZ(0)`,
            }}
          >
            {stickyButton && (
              <div 
                className={`absolute pointer-events-auto top-1/2 -translate-y-1/2 ${position === 'left' ? 'left-full' : position === 'bottom' ? 'bottom-full left-1/2 -translate-x-1/2' : position === 'top' ? 'top-full left-1/2 -translate-x-1/2' : 'right-full'} ${isSwipeable ? 'cursor-grab active:cursor-grabbing touch-none' : ''}`}
                onMouseDown={isSwipeable ? (e) => handleDragStart(dragAxis === 'x' ? e.clientX : e.clientY) : undefined}
                onTouchStart={isSwipeable ? (e) => handleDragStart(dragAxis === 'x' ? e.touches[0].clientX : e.touches[0].clientY) : undefined}
                onClickCapture={(e) => {
                  if (wasDraggedRef.current) {
                    e.stopPropagation()
                    e.preventDefault()
                    wasDraggedRef.current = false
                  }
                }}
              >
                {stickyButton}
              </div>
            )}
            {isSwipeable && !stickyButton && (
              <div
                className={`absolute flex cursor-grab touch-none active:cursor-grabbing z-50 ${
                  dragAxis === 'x' 
                    ? `h-16 w-4 items-center justify-center top-1/2 -translate-y-1/2 ${position === 'right' ? 'left-0' : 'right-0'}`
                    : `w-16 h-4 items-center justify-center left-1/2 -translate-x-1/2 ${position === 'bottom' ? 'top-0' : 'bottom-0'}`
                }`}
                onMouseDown={(e) => handleDragStart(dragAxis === 'x' ? e.clientX : e.clientY)}
                onTouchStart={(e) => handleDragStart(dragAxis === 'x' ? e.touches[0].clientX : e.touches[0].clientY)}
              >
                <div
                  className={`rounded-full bg-[color:var(--color-border)] opacity-60 hover:opacity-100 transition-opacity ${
                    dragAxis === 'x' ? 'h-10 w-1' : 'h-1 w-10'
                  }`}
                />
              </div>
            )}
            {(title || showCloseButton) && !isVerticalLayout && (
              // pt-2.5 pb-3 (bukan py-3 simetris) -- title bold text-[15.5px] punya optical
              // weight yang bikin dia kerasa "lebih ke atas" dalam box simetris (dilaporkan
              // 2026-07-28: "label header terkesan lebih keatas" dibanding jarak ke
              // border-bottom). Kurangi padding-top sedikit supaya optically center.
              <div className={`flex items-center justify-between border-b border-[color:var(--color-border)] px-5 pb-3 pt-2.5 ${isSwipeable ? 'pt-2' : ''}`}>
                {title ? (
                  <h3 id={titleId} className="w-full text-[15.5px] font-bold text-[color:var(--color-background-foreground)]">
                    {title}
                  </h3>
                ) : (
                  <div />
                )}
                {showCloseButton && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClose}
                    className="!px-0 w-[30px] h-[30px] flex-none"
                  >
                    <span className="sr-only">Close</span>
                    <Icon name="close" size={14} />
                  </Button>
                )}
              </div>
            )}
            {renderChildren()}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )}
  </>
  )
}

/**
 * Modal Layout -- ModalBody/ModalFooter (2026-07-28). Fitur TAMBAHAN di atas Modal yang
 * sudah ada -- Modal dengan title/children/showCloseButton biasa TETAP jalan persis seperti
 * sebelumnya, tanpa perubahan. TIDAK ADA ModalHeader terpisah -- heading tetap pakai
 * title/showCloseButton BAWAAN Modal (satu-satunya sumber heading, tidak diduplikasi jadi
 * komponen lain). ModalBody/ModalFooter dipakai SEBAGAI CHILDREN Modal ketika butuh body
 * yang scroll sendiri dengan footer tetap terlihat (misal form panjang di drawer mobile):
 *
 *   <Modal isOpen={open} onClose={close} title="Judul">
 *     <ModalBody>{...konten panjang, scroll di sini...}</ModalBody>
 *     <ModalFooter>
 *       <Button className="w-full">Submit</Button>
 *       <button className="text-center text-[13px] font-medium text-[color:var(--color-text-color)] hover:text-[color:var(--color-background-foreground)]">Batal</button>
 *     </ModalFooter>
 *   </Modal>
 *
 * Body-only (tanpa title, tapi tetap ada close button pojok atas) -- showCloseButton={true}
 * (default) tanpa title akan render bar close-only di atas (persis behavior title kosong
 * yang sudah ada), TIDAK perlu komponen tambahan apapun:
 *
 *   <Modal isOpen={open} onClose={close}>
 *     <ModalBody>{...konten...}</ModalBody>
 *   </Modal>
 *
 * Panel Modal sudah dikonstrain flex flex-col max-h-[85vh] (lihat className panel di atas)
 * supaya ModalBody (flex-1 overflow-y-auto) bisa scroll sendiri sementara heading built-in
 * dan ModalFooter (flex-none) tetap diam di atas/bawah -- persis kebutuhan drawer mobile:
 * header & footer selalu terlihat, cuma body yang discroll.
 *
 * Modal juga otomatis SKIP wrapper <div className="p-5"> bawaannya sendiri ketika children
 * mengandung ModalBody/ModalFooter (dideteksi lewat __isModalLayoutChild, lihat
 * hasLayoutChildren di atas) -- komponen itu sudah bawa padding sendiri, wrapper p-5 bakal
 * DOUBLE-padded kalau tetap dipasang (dikonfirmasi lewat DevTools 2026-07-28).
 */
export interface ModalCloseButtonProps {
  onClose: () => void
  className?: string
}

export function ModalCloseButton({ onClose, className = '' }: ModalCloseButtonProps) {
  return (
    <button
      type="button"
      onClick={onClose}
      className={`flex h-[26px] w-[26px] flex-none items-center justify-center rounded-md text-[color:var(--color-text-color)] hover:bg-[var(--color-secondary)] hover:text-[color:var(--color-secondary-foreground)] focus:outline-none focus:ring-2 focus:ring-[color:var(--color-primary)] focus:ring-offset-2 ${className}`}
    >
      <span className="sr-only">Close</span>
      <Icon name="close" size={14} />
    </button>
  )
}

  export interface ModalCancelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children?: React.ReactNode
  }

  export function ModalCancelButton({ children = 'Batal', className = '', ...props }: ModalCancelButtonProps) {
    return (
      <button 
        type="button" 
        className={`text-center text-[13px] font-medium text-[color:var(--color-text-color)] hover:text-[color:var(--color-background-foreground)] disabled:opacity-50 ${className}`}
        {...props}
      >
        {children}
      </button>
    )
  }
  
  export interface ModalBodyProps {
  children: React.ReactNode
  className?: string
}

/**
 * flex-1 overflow-y-auto -- satu-satunya bagian yang scroll saat ModalFooter dipakai.
 * pt-4 (bukan pt-5 simetris) -- saat ModalBody mengikuti header (title/showCloseButton
 * bawaan Modal, ada border-bottom), jarak border ke text-body terasa lebih jauh dibanding
 * jarak text-body ke ujung bawah modal walau angka CSS-nya sama (dilaporkan 2026-07-28:
 * "Jarak text Body dengan border header terlalu jauh di banding text bawah ke batas bawah
 * modal"). px/pb tetap p-5 penuh.
 */
export function ModalBody({ children, className = '' }: ModalBodyProps) {
  return <div className={`flex-1 min-h-0 overflow-y-auto px-5 pb-6 pt-4 ${className}`}>{children}</div>
}
ModalBody.__isModalLayoutChild = true

export interface ModalFooterProps {
  children: React.ReactNode
  className?: string
}

/**
 * flex-none. Kontrak urutan JSX: taruh tombol Cancel/ghost DULUAN, tombol Submit/utama
 * KEDUA. flex-col-reverse di mobile membalik urutan visual (Submit tampil di ATAS, Cancel
 * di PALING BAWAH -- submit lebih mudah dijangkau ibu jari, pola drawer mobile umum).
 * sm:flex-row sm:justify-between di desktop TIDAK reverse (urutan DOM asli dipakai apa
 * adanya) -- Cancel jadi kiri, Submit jadi kanan. Diverifikasi 2026-07-28: "tombol Batal di
 * sebelah kiri untuk desktop dan di mode Mobile itu Batal ada di paling bawah".
 */
export function ModalFooter({ children, className = '' }: ModalFooterProps) {
  return (
    <div
      // gap-1.5 (bukan gap-2) + py-2.5 (bukan py-3) -- mobile footer stack 2 tombol
      // vertikal SECARA STRUKTURAL selalu lebih tinggi dari header 1 baris, tapi
      // dilaporkan 2026-07-28 terasa terlalu lega dibanding header -- dirapatkan di sini.
      className={`flex flex-none flex-col-reverse gap-1.5 border-t border-[color:var(--color-border)] bg-[color:var(--color-card)] px-5 py-2.5 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      {children}
    </div>
  )
}
ModalFooter.__isModalLayoutChild = true

/**
 * =============================================================================
 * TWO-COLUMN / SETTINGS MODAL LAYOUT (Preferences Dialog Pattern)
 * =============================================================================
 * Pola layout dua kolom ala macOS System Settings, VS Code Preferences, Slack, Discord.
 * - ModalSidebar: Kolom kiri navigasi / vertical tabs list dengan user profile footer.
 * - ModalContent: Kolom kanan dinamis dengan header anti-tabrakan & body scrollable.
 * - ModalHeader: Header baris konten kanan dengan slot title, description, actions,
 *   dan closeButton yang berdampingan rapi secara horizontal (100% Anti Tabrakan).
 * - SettingsModal: Komponen tingkat tinggi siap pakai untuk semua dialog pengaturan.
 */

export interface ModalSidebarProps {
  children?: React.ReactNode
  title?: React.ReactNode
  icon?: string
  footer?: React.ReactNode
  className?: string
  width?: string
}

export function ModalSidebar({
  children,
  title,
  icon,
  footer,
  className = '',
  width = 'w-full md:w-60 lg:w-64',
}: ModalSidebarProps) {
  return (
    <div
      className={`flex flex-col justify-between border-b md:border-b-0 md:border-r border-[color:var(--color-border)] bg-[color:var(--color-muted)]/20 p-4 shrink-0 ${width} ${className}`}
    >
      <div className="space-y-4 min-w-0">
        {title && (
          <div className="flex items-center gap-2 px-2 py-1 select-none">
            {icon && (
              <div className="w-7 h-7 rounded-lg bg-[color:var(--color-primary)]/10 text-[color:var(--color-primary)] flex items-center justify-center font-bold shrink-0">
                <Icon name={icon as any} size={15} />
              </div>
            )}
            {typeof title === 'string' ? (
              <span className="font-bold text-sm tracking-tight text-[color:var(--color-background-foreground)] truncate">
                {title}
              </span>
            ) : (
              title
            )}
          </div>
        )}
        <div className="space-y-1 overflow-y-auto">
          {children}
        </div>
      </div>

      {footer && (
        <div className="pt-3 border-t border-[color:var(--color-border)]/60 shrink-0 mt-4">
          {footer}
        </div>
      )}
    </div>
  )
}
ModalSidebar.__isModalLayoutChild = true

export interface ModalContentProps {
  children?: React.ReactNode
  className?: string
}

export function ModalContent({ children, className = '' }: ModalContentProps) {
  return (
    <div className={`flex-1 flex flex-col min-w-0 overflow-hidden bg-[color:var(--color-card)] ${className}`}>
      {children}
    </div>
  )
}
ModalContent.__isModalLayoutChild = true

export interface ModalHeaderProps {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  onClose?: () => void
  showCloseButton?: boolean
  className?: string
}

export function ModalHeader({
  title,
  description,
  actions,
  onClose,
  showCloseButton = true,
  className = '',
}: ModalHeaderProps) {
  return (
    <div className={`flex items-center justify-between border-b border-[color:var(--color-border)] px-6 py-4 shrink-0 bg-[color:var(--color-card)] ${className}`}>
      <div className="min-w-0 flex-1 pr-4">
        {title && (
          typeof title === 'string' ? (
            <h3 className="text-base font-bold text-[color:var(--color-background-foreground)] truncate">
              {title}
            </h3>
          ) : (
            title
          )
        )}
        {description && (
          <p className="text-xs text-[color:var(--color-text-muted)] truncate mt-0.5">
            {description}
          </p>
        )}
      </div>

      {/* Action buttons & Close button disandingkan berdampingan — 100% Anti Tabrakan */}
      <div className="flex items-center gap-2.5 shrink-0">
        {actions}
        {showCloseButton && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[color:var(--color-text-muted)] hover:bg-[color:var(--color-muted)] hover:text-[color:var(--color-background-foreground)] transition-colors cursor-pointer"
            title="Tutup"
            aria-label="Tutup"
          >
            <Icon name="close" size={16} />
          </button>
        )}
      </div>
    </div>
  )
}
ModalHeader.__isModalLayoutChild = true

export interface SettingsModalTabItem {
  id: string
  label: string
  icon?: string
  badge?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  content: React.ReactNode
}

export interface SettingsModalProps {
  isOpen?: boolean
  open?: boolean
  onClose: () => void
  title?: React.ReactNode
  icon?: string
  tabs: SettingsModalTabItem[]
  activeTab?: string
  defaultTab?: string
  onTabChange?: (tabId: string) => void
  userProfile?: React.ReactNode
  footerActions?: React.ReactNode
  className?: string
  sidebarWidth?: string
  maxWidth?: ModalProps['maxWidth']
}

export function SettingsModal({
  isOpen,
  open,
  onClose,
  title = 'Pengaturan',
  icon = 'settings',
  tabs,
  activeTab: controlledTab,
  defaultTab,
  onTabChange,
  userProfile,
  footerActions,
  className = '',
  sidebarWidth,
  maxWidth = '4xl',
}: SettingsModalProps) {
  const effectiveOpen = Boolean(isOpen ?? open)
  const [internalTab, setInternalTab] = useState(defaultTab || tabs[0]?.id || '')
  const currentTabId = controlledTab !== undefined ? controlledTab : internalTab

  const handleSelectTab = (id: string) => {
    if (controlledTab === undefined) {
      setInternalTab(id)
    }
    onTabChange?.(id)
  }

  const activeTabItem = tabs.find((t) => t.id === currentTabId) || tabs[0]

  return (
    <Modal
      open={effectiveOpen}
      onClose={onClose}
      orientation="vertical"
      maxWidth={maxWidth}
      className={className}
      showCloseButton={false}
    >
      <ModalSidebar title={title} icon={icon} width={sidebarWidth} footer={userProfile}>
        <nav className="space-y-1">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabItem?.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer ${
                  isActive
                    ? 'bg-[color:var(--color-primary)] text-[color:var(--color-primary-foreground)] font-semibold shadow-xs'
                    : 'text-[color:var(--color-text-muted)] hover:text-[color:var(--color-background-foreground)] hover:bg-[color:var(--color-muted)]/60'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {tab.icon && <Icon name={tab.icon as any} size={15} className="shrink-0" />}
                  <span className="truncate">{tab.label}</span>
                </div>
                {tab.badge && <span className="shrink-0 ml-1.5">{tab.badge}</span>}
              </button>
            )
          })}
        </nav>
      </ModalSidebar>

      <ModalContent>
        {activeTabItem && (
          <>
            <ModalHeader
              title={activeTabItem.title || activeTabItem.label}
              description={activeTabItem.description}
              actions={activeTabItem.actions}
              onClose={onClose}
            />
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {activeTabItem.content}
            </div>
          </>
        )}
        {footerActions && (
          <div className="border-t border-[color:var(--color-border)] px-6 py-3.5 bg-[color:var(--color-card)] flex items-center justify-end gap-2 shrink-0">
            {footerActions}
          </div>
        )}
      </ModalContent>
    </Modal>
  )
}
SettingsModal.__isModalLayoutChild = true

export interface TooltipProps {
  content: React.ReactNode
  children: React.ReactNode
  position?: 'top' | 'bottom' | 'left' | 'right'
  className?: string
}

export function Tooltip({ content, children, position = 'top', className = '' }: TooltipProps) {
  const positionClasses: Record<NonNullable<TooltipProps['position']>, string> = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  }
  const arrowClasses: Record<NonNullable<TooltipProps['position']>, string> = {
    top: 'top-full left-1/2 -translate-x-1/2 border-t-tooltip border-l-transparent border-r-transparent border-b-transparent',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-tooltip border-l-transparent border-r-transparent border-t-transparent',
    left: 'left-full top-1/2 -translate-y-1/2 border-l-tooltip border-t-transparent border-b-transparent border-r-transparent',
    right: 'right-full top-1/2 -translate-y-1/2 border-r-tooltip border-t-transparent border-b-transparent border-l-transparent',
  }

  return (
    <div className={`group relative inline-flex ${className}`} tabIndex={0} role="tooltip">
      {children}
      <div
        className={`pointer-events-none absolute z-[110] whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus:opacity-100 group-active:opacity-100 focus-within:opacity-100 ${positionClasses[position]}`}
      >
        <div className="rounded bg-tooltip px-2.5 py-1.5 text-xs font-medium text-tooltip-foreground shadow-lg">{content}</div>
        <div className={`absolute h-0 w-0 border-4 ${arrowClasses[position]}`} />
      </div>
    </div>
  )
}
export interface SlideStep {
  id: string | number
  label?: string
  content: React.ReactNode
  footer?: React.ReactNode
  disabled?: boolean
}

export interface ModalSlideProps {
  isOpen: boolean
  onClose: () => void
  title?: React.ReactNode
  steps: SlideStep[]
  currentStep: number
  onStepChange?: (stepIndex: number) => void
  animation?: 'fade' | 'slide' | 'none'
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl' | 'full'
  position?: 'center' | 'bottom'
  disableStepClick?: boolean
  hideStepTracker?: boolean
  showCloseButton?: boolean
}

export function ModalSlide({
  isOpen,
  onClose,
  title,
  steps,
  currentStep,
  onStepChange,
  animation = 'slide',
  maxWidth = 'md',
  position = 'center',
  disableStepClick = false,
  hideStepTracker = false,
  showCloseButton = true,
}: ModalSlideProps) {
  const [activeStepDisplay, setActiveStepDisplay] = React.useState(currentStep)
  const [isAnimating, setIsAnimating] = React.useState(false)
  const [slideDirection, setSlideDirection] = React.useState<'left' | 'right' | 'none'>('none')

  React.useEffect(() => {
    if (currentStep !== activeStepDisplay) {
      setSlideDirection(currentStep > activeStepDisplay ? 'left' : 'right')
      setIsAnimating(true)

      const timer = setTimeout(() => {
        setActiveStepDisplay(currentStep)
        setSlideDirection('none')
        setIsAnimating(false)
      }, 200)
      return () => clearTimeout(timer)
    }
  }, [currentStep, activeStepDisplay])

  const handleStepClick = (idx: number) => {
    if (disableStepClick || idx === currentStep || steps[idx].disabled) return
    onStepChange?.(idx)
  }

  const getAnimationClasses = () => {
    if (animation === 'none') return ''
    if (animation === 'fade') {
      return `transition-opacity duration-200 ${isAnimating ? 'opacity-0' : 'opacity-100'}`
    }
    if (isAnimating) {
      return `absolute w-full opacity-0 transition-all duration-200 ${
        slideDirection === 'left' ? '-translate-x-4' : 'translate-x-4'
      }`
    }
    return 'translate-x-0 opacity-100 transition-all duration-200'
  }

  const modalAnimation = animation === 'slide' ? 'slide' : animation === 'fade' ? 'fade' : 'fade'

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth={maxWidth} position={position} showCloseButton={showCloseButton} animation={modalAnimation}>
      {!hideStepTracker && (
        <div className="mb-6 flex-none flex w-full items-center justify-center px-4 pt-5">
          {steps.map((step, idx) => {
            const isPast = idx < currentStep
            const isCurrent = idx === currentStep
            const isDisabled = step.disabled

            let circleClass = 'bg-[var(--color-border)] text-[color:var(--color-muted-foreground)]'
            if (isCurrent) circleClass = 'bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)]'
            else if (isPast) circleClass = 'bg-[var(--color-secondary)] text-[color:var(--color-secondary-foreground)]'

            if (isDisabled) circleClass += ' opacity-50 cursor-not-allowed'
            else if (disableStepClick) circleClass += ' cursor-default'
            else circleClass += ' cursor-pointer hover:opacity-80 transition-opacity'

            return (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    disabled={isDisabled || isAnimating || disableStepClick}
                    onClick={() => handleStepClick(idx)}
                    className={`flex h-8 w-8 select-none items-center justify-center rounded-full text-sm font-bold ${circleClass}`}
                  >
                    {idx + 1}
                  </button>
                  {step.label && (
                    <span
                      className={`absolute mt-1.5 translate-y-9 whitespace-nowrap text-xs font-medium ${isCurrent ? 'text-[color:var(--color-background-foreground)]' : 'text-[color:var(--color-text-color)]'}`}
                    >
                      {step.label}
                    </span>
                  )}
                </div>
                {idx < steps.length - 1 && (
                  <div className={`mx-3 h-1 max-w-[120px] flex-1 rounded transition-colors duration-300 ${idx < currentStep ? 'bg-[var(--color-secondary)]' : 'bg-[var(--color-border)]'}`} />
                )}
              </React.Fragment>
            )
          })}
        </div>
      )}

      <ModalBody className={`relative ${!hideStepTracker && steps.some(s => s.label) ? 'pt-6' : 'pt-4'}`}>
        <div className={getAnimationClasses()}>{steps[activeStepDisplay]?.content}</div>
      </ModalBody>
      
      {steps[activeStepDisplay]?.footer}
    </Modal>
  )
}

export function ModalButtonAlternate({ children, className = '', onClick, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <Button variant="outline" color="muted" className={className} onClick={onClick} {...props}>
      {children || 'Batal'}
    </Button>
  )
}
