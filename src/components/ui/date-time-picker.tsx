import * as React from 'react'
import { ChevronLeft, ChevronRight, Pencil, Calendar as CalendarIcon, Clock } from 'lucide-react'
import { Input } from './input'
import { Modal, ModalBody, ModalFooter } from './modal'
import { Button } from './button'

/**
 * Icon trigger DI DALAM `Input readOnly` (kanan, `right-3`) -- fix 2026-07-28, dilaporkan
 * "sesuaikan dengan Modal yang sudah kita bikin" (audit ditemukan: field trigger keempat
 * komponen di file ini sebelumnya `Input readOnly` POLOS tanpa indikator apapun, beda dari
 * `SelectTrigger` di form-advanced.tsx yang punya ChevronDown -- field jadi terlihat seperti
 * text input biasa, bukan "field yang membuka picker"). Posisi/ukuran (`right-3`, `size=18`,
 * `text-[color:var(--color-text-color)]`) disamakan PERSIS dengan ChevronDown SelectTrigger.
 */
function PickerTriggerIcon({ icon }: { icon: React.ReactNode }) {
  // -translate-y-[calc(50%+1px)] (bukan cuma -translate-y-1/2) -- dinaikkan sedikit,
  // disamakan posisi dengan icon di dalam InputDateTime (2026-07-28, "icon
  // dinaikan dikit"). Ukuran icon (16px, bukan 18px) juga disamakan ke pemanggil.
  return <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-[calc(50%+1px)] text-[color:var(--color-text-color)]">{icon}</div>
}

/**
 * Diadaptasi dari D:\Project\SBR\Cyclopedia-New\app\components\ui\DateTimePicker.tsx
 * -- aksen 'brand-neon' diganti brand (BrandGuide.dc.html, 2026-07-26).
 * File besar (825 baris asli) -- dipecah 4 bagian: ScrollWheel+InputTimeRange,
 * InputTime (analog clock dial), InputDate (kalender bulan/tahun),
 * InputDateTime (gabungan).
 */

// ============================================================
// 1. iOS-style Wheel Picker
// ============================================================

const ITEM_HEIGHT = 40

export function ScrollWheel({
  items,
  selectedValue,
  onChange,
  highlightClass = 'bg-[var(--color-muted)]',
  activeTextClass = 'text-[color:var(--color-background-foreground)]',
  visibleHalfCount = 2,
}: {
  items: string[]
  selectedValue: string
  onChange: (val: string) => void
  highlightClass?: string
  activeTextClass?: string
  visibleHalfCount?: number
}) {
  const containerHeight = (visibleHalfCount * 2 + 1) * ITEM_HEIGHT
  const containerRef = React.useRef<HTMLDivElement>(null)
  const isScrollingRef = React.useRef(false)
  const scrollTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const isInitialMount = React.useRef(true)

  React.useEffect(() => {
    if (containerRef.current && !isScrollingRef.current) {
      const idx = items.indexOf(selectedValue)
      if (idx !== -1) {
        if (isInitialMount.current) containerRef.current.scrollTop = idx * ITEM_HEIGHT
        else containerRef.current.scrollTo({ top: idx * ITEM_HEIGHT, behavior: 'smooth' })
      }
    }
    isInitialMount.current = false
  }, [items, selectedValue])

  function handleScroll(e: React.UIEvent<HTMLDivElement>) {
    isScrollingRef.current = true
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current)
    scrollTimeoutRef.current = setTimeout(() => {
      isScrollingRef.current = false
    }, 150)

    const idx = Math.round(e.currentTarget.scrollTop / ITEM_HEIGHT)
    if (idx >= 0 && idx < items.length && items[idx] !== selectedValue) onChange(items[idx])
  }

  const [isDragging, setIsDragging] = React.useState(false)
  const [startY, setStartY] = React.useState(0)
  const [startScroll, setStartScroll] = React.useState(0)

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return
    setIsDragging(true)
    setStartY(e.clientY)
    setStartScroll(e.currentTarget.scrollTop)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging || e.pointerType !== 'mouse' || !containerRef.current) return
    containerRef.current.scrollTop = startScroll - (e.clientY - startY)
  }
  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return
    setIsDragging(false)
    e.currentTarget.releasePointerCapture(e.pointerId)
    if (containerRef.current) {
      const idx = Math.round(containerRef.current.scrollTop / ITEM_HEIGHT)
      containerRef.current.scrollTo({ top: idx * ITEM_HEIGHT, behavior: 'smooth' })
      if (idx >= 0 && idx < items.length && items[idx] !== selectedValue) onChange(items[idx])
    }
  }

  return (
    <div
      className="relative z-0 flex w-full select-none justify-center overflow-hidden"
      style={{
        height: containerHeight,
        maskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
      }}
    >
      <div className={`absolute left-0 right-0 top-1/2 h-[40px] -translate-y-1/2 rounded-lg -z-10 ${highlightClass}`} />
      <div
        ref={containerRef}
        className={`hide-scrollbar h-full w-full overflow-y-auto ${isDragging ? 'cursor-grabbing' : 'cursor-grab snap-y snap-mandatory'}`}
        onScroll={handleScroll}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ scrollbarWidth: 'none' }}
      >
        <div style={{ height: visibleHalfCount * ITEM_HEIGHT }} className="w-full shrink-0 pointer-events-none" />
        {items.map((item, idx) => {
          const isSelected = item === selectedValue
          return (
            <div
              key={idx}
              onClick={() => !isSelected && onChange(items[idx])}
              className={`flex h-[40px] cursor-pointer items-center justify-center text-lg leading-[40px] transition-all duration-300 ease-out snap-center ${
                isSelected ? `${activeTextClass} scale-125 font-bold` : 'scale-100 font-medium text-[color:var(--color-text-color)] opacity-70'
              }`}
            >
              {item}
            </div>
          )
        })}
        <div style={{ height: visibleHalfCount * ITEM_HEIGHT }} className="w-full shrink-0 pointer-events-none" />
      </div>
    </div>
  )
}

export function InputTimeRange({
  value,
  onChange,
  className = '',
  placeholder = 'Pilih durasi',
  modalTitle = 'Pilih Jam dan Menit',
  cancelLabel = 'Batal',
  confirmLabel = 'OK',
  name,
  disabled = false,
}: {
  value?: { hours: string; minutes: string }
  onChange?: (value: { hours: string; minutes: string }) => void
  className?: string
  /** Placeholder trigger field sebelum ada value. */
  placeholder?: string
  /** Title Modal, custom-able per konteks pemakaian (mis. "Durasi Sewa"). */
  modalTitle?: string
  /** Label tombol Batal (kiri, footer). */
  cancelLabel?: string
  /** Label tombol OK/Submit (kanan, footer). */
  confirmLabel?: string
  /** Hidden native <input type="hidden"> (format "HH:MM") untuk FormData/native form
   *  submission -- seluruh keluarga date/time sebelumnya TIDAK ADA satupun yang expose
   *  `name` (gap 2026-07-28). Pola sama Select. */
  name?: string
  /** Nonaktifkan trigger (tidak bisa dibuka). */
  disabled?: boolean
}) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [hours, setHours] = React.useState(value?.hours || '00')
  const [minutes, setMinutes] = React.useState(value?.minutes || '00')

  React.useEffect(() => {
    if (value) {
      setHours(value.hours)
      setMinutes(value.minutes)
    }
  }, [value])

  const hourItems = Array.from({ length: 100 }).map((_, i) => i.toString().padStart(2, '0'))
  const minuteItems = Array.from({ length: 60 }).map((_, i) => i.toString().padStart(2, '0'))

  function handleConfirm() {
    onChange?.({ hours: hours.padStart(2, '0'), minutes: minutes.padStart(2, '0') })
    setIsOpen(false)
  }

  return (
    <div className={`relative ${className}`}>
      {name && <input type="hidden" name={name} value={`${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`} />}
      <Input readOnly value={`${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`} onClick={() => !disabled && setIsOpen(true)} placeholder={placeholder} disabled={disabled} className="cursor-pointer pr-9" />
      <PickerTriggerIcon icon={<Clock size={16} />} />
      {/* title -- header SERAGAM dengan InputDate/InputTime (2026-07-28, "header
          ketiga input date bisa diseragamkan"): pakai `title` bawaan Modal (pojok kiri,
          format standar Header+Body+Footer), bukan heading manual di dalam ModalBody.
          Custom-able lewat prop `modalTitle` (2026-07-28, "label Modal bisa di-custom
          juga kan, tunjuk tanggal dan hours/menit-nya?") -- default tetap sama seperti
          sebelumnya, consumer bebas ganti sesuai konteks pemakaian. */}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} maxWidth="sm" title={modalTitle}>
        <ModalBody>
          {/* Label "Jam"/"Menit" DIHAPUS (2026-07-28, "terasa duplikasi") -- Modal `title`
              sudah "Pilih Jam dan Menit", 2 ScrollWheel kolom jam/menit + tanda ':' di
              tengah sudah cukup jelas tanpa label kolom tambahan. */}
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <ScrollWheel items={hourItems} selectedValue={hours} onChange={setHours} highlightClass="bg-[var(--color-datetime)]" activeTextClass="text-[color:var(--color-datetime-foreground)]" />
            </div>
            <div className="select-none text-2xl font-bold text-[color:var(--color-background-foreground)]">:</div>
            <div className="flex-1">
              <ScrollWheel items={minuteItems} selectedValue={minutes} onChange={setMinutes} highlightClass="bg-[var(--color-muted)]" activeTextClass="text-[color:var(--color-background-foreground)]" />
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          {/* Button variant="ghost" size="sm" -- request eksplisit 2026-07-28 "Batal bisa
              dibuat button-small tapi tidak full-width". `w-fit self-center sm:self-auto`
              WAJIB tetap ada -- ModalFooter align-items:stretch default (mobile) bikin
              SEMUA children full-width kecuali di-override eksplisit; tanpa ini Batal
              ikut stretch selebar footer walau Button sendiri inline-flex. */}
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="w-fit self-center font-medium sm:self-auto">
            {cancelLabel}
          </Button>
          <Button onClick={handleConfirm} className="w-full sm:w-auto">{confirmLabel}</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}

// ============================================================
// 2. Material Analog Time Picker
// ============================================================

export function InputTime({
  value,
  onChange,
  className = '',
  placeholder = 'Pilih jam',
  trigger,
  modalTitle = 'Pilih Jam dan Menit',
  cancelLabel = 'Batal',
  confirmLabel = 'OK',
  keyboardHelperText = 'Gunakan input angka di atas untuk mengetik jam dan menit secara manual.',
  name,
  disabled = false,
}: {
  value?: string | null
  onChange?: (time: string | null) => void
  className?: string
  /** Placeholder trigger field sebelum ada value. */
  placeholder?: string
  /** Sama seperti `trigger` di InputDate -- ganti trigger visual bawaan, dipakai InputDateTime. */
  trigger?: (open: () => void) => React.ReactNode
  /** Title Modal, custom-able per konteks pemakaian. */
  modalTitle?: string
  /** Label tombol Batal (kiri, footer). */
  cancelLabel?: string
  /** Label tombol OK/Submit (kanan, footer). */
  confirmLabel?: string
  /** Teks bantuan yang tampil di mode keyboard (ketik manual, bukan dial analog). */
  keyboardHelperText?: string
  /** Hidden native <input type="hidden"> (format "HH:MM") untuk FormData/native form
   *  submission (2026-07-28, gap seluruh keluarga date/time). */
  name?: string
  /** Nonaktifkan trigger (tidak bisa dibuka) -- TIDAK berlaku kalau `trigger` custom
   *  di-set (InputDateTime pegang kontrolnya sendiri). */
  disabled?: boolean
}) {
  const [isOpen, setIsOpen] = React.useState(false)
  const initialHours = value ? parseInt(value.split(':')[0]) : 11
  const initialMinutes = value ? parseInt(value.split(':')[1]) : 5

  const [hour, setHour] = React.useState(initialHours % 12 || 12)
  const [minute, setMinute] = React.useState(initialMinutes)
  const [isPM, setIsPM] = React.useState(initialHours >= 12)
  const [mode, setMode] = React.useState<'hour' | 'minute'>('hour')
  const [inputMode, setInputMode] = React.useState<'dial' | 'keyboard'>('dial')
  const [hourStr, setHourStr] = React.useState(initialHours % 12 || 12)
  const [minuteStr, setMinuteStr] = React.useState(initialMinutes)

  function handleConfirm() {
    let finalHour = hour === 12 ? 0 : hour
    if (isPM) finalHour += 12
    onChange?.(`${finalHour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`)
    setIsOpen(false)
  }

  const numbers = mode === 'hour' ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : Array.from({ length: 12 }).map((_, i) => i * 5)

  const dialRef = React.useRef<HTMLDivElement>(null)
  const [isDraggingHand, setIsDraggingHand] = React.useState(false)

  const calculateValueFromEvent = React.useCallback(
    (e: MouseEvent | TouchEvent | React.MouseEvent | React.TouchEvent) => {
      if (!dialRef.current) return
      const rect = dialRef.current.getBoundingClientRect()
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      let angle = Math.atan2(clientY - cy, clientX - cx) * (180 / Math.PI)
      angle = angle + 90
      if (angle < 0) angle += 360

      if (mode === 'hour') {
        let h = Math.round(angle / 30)
        if (h === 0) h = 12
        setHour(h)
        setHourStr(h)
      } else {
        let m = Math.round(angle / 6)
        if (m === 60) m = 0
        setMinute(m)
        setMinuteStr(m)
      }
    },
    [mode],
  )

  React.useEffect(() => {
    if (!isDraggingHand) return
    function handleMove(e: MouseEvent | TouchEvent) {
      e.preventDefault()
      calculateValueFromEvent(e)
    }
    function handleEnd() {
      setIsDraggingHand(false)
      if (mode === 'hour') setTimeout(() => setMode('minute'), 300)
    }
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleEnd)
    window.addEventListener('touchmove', handleMove, { passive: false })
    window.addEventListener('touchend', handleEnd)
    return () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleEnd)
      window.removeEventListener('touchmove', handleMove)
      window.removeEventListener('touchend', handleEnd)
    }
  }, [isDraggingHand, calculateValueFromEvent, mode])

  function handleDialStart(e: React.MouseEvent | React.TouchEvent) {
    setIsDraggingHand(true)
    calculateValueFromEvent(e)
  }

  const displayHour = hour.toString().padStart(2, '0')
  const displayMinute = minute.toString().padStart(2, '0')

  return (
    <div className={trigger ? '' : `relative ${className}`}>
      {name && <input type="hidden" name={name} value={value || ''} />}
      {trigger ? (
        trigger(() => setIsOpen(true))
      ) : (
        <div className="relative">
          <Input readOnly value={value || ''} onClick={() => !disabled && setIsOpen(true)} placeholder={placeholder} disabled={disabled} className="cursor-pointer pr-9" />
          <PickerTriggerIcon icon={<Clock size={16} />} />
        </div>
      )}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} maxWidth="sm" title={modalTitle}>
        <ModalBody>
          {/* pt-2 -- fix 2026-07-28 ("jarak jam digital kurang dengan border atas"), jarak
              breathing room tambahan di atas block jam:menit besar.
              flex-none pada dial (lihat className dialRef di bawah) WAJIB -- fix 2026-07-28
              ("JAM besarnya jadi bantet"): tanpa flex-none, dial (h-64 w-64 FIXED) tetap
              flex-shrink:1 default di dalam parent flex-col h-[420px] -- total tinggi
              konten (jam:menit block + dial + icon toggle) SEDIKIT melebihi 420px, flex
              container meng-compress dial supaya muat, hasilnya lingkaran jadi oval/bantet
              (width tetap 256px tapi height ter-squeeze). flex-none mengunci dial supaya
              TIDAK PERNAH di-shrink apapun kondisinya. */}
          <div className="flex h-[420px] flex-col pt-2">
          <div className="mb-8 flex flex-none items-center justify-center gap-2">
            <div className="flex flex-col">
              {inputMode === 'dial' ? (
                <button onClick={() => setMode('hour')} className={`flex h-20 w-24 items-center justify-center rounded-xl text-4xl font-bold transition-colors ${mode === 'hour' ? 'bg-[var(--color-datetime)] text-[color:var(--color-datetime-foreground)]' : 'bg-[var(--color-muted)] text-[color:var(--color-text-color)] hover:bg-hover'}`}>
                  {displayHour}
                </button>
              ) : (
                <input
                  type="number"
                  min={0}
                  max={12}
                  className={`h-20 w-24 rounded-xl text-center text-4xl font-bold outline-none ring-2 ${mode === 'hour' ? 'bg-[var(--color-muted)] ring-[var(--color-datetime)]' : 'bg-[var(--color-muted)] ring-transparent'}`}
                  value={hourStr}
                  onClick={() => setMode('hour')}
                  onChange={(e) => {
                    let val = parseInt(e.target.value)
                    if (isNaN(val)) val = 0
                    if (val < 0) val = Math.abs(val)
                    if (val > 12) val = 12
                    setHourStr(val)
                    setHour(val)
                  }}
                />
              )}
            </div>
            <span className="text-4xl font-bold text-[color:var(--color-background-foreground)]">:</span>
            <div className="flex flex-col">
              {inputMode === 'dial' ? (
                <button onClick={() => setMode('minute')} className={`flex h-20 w-24 items-center justify-center rounded-xl text-4xl font-bold transition-colors ${mode === 'minute' ? 'bg-[var(--color-datetime)] text-[color:var(--color-datetime-foreground)]' : 'bg-[var(--color-muted)] text-[color:var(--color-text-color)] hover:bg-hover'}`}>
                  {displayMinute}
                </button>
              ) : (
                <input
                  type="number"
                  min={0}
                  max={59}
                  className={`h-20 w-24 rounded-xl text-center text-4xl font-bold outline-none ring-2 ${mode === 'minute' ? 'bg-[var(--color-muted)] ring-[var(--color-datetime)]' : 'bg-[var(--color-muted)] ring-transparent'}`}
                  value={minuteStr}
                  onClick={() => setMode('minute')}
                  onChange={(e) => {
                    let val = parseInt(e.target.value)
                    if (isNaN(val)) val = 0
                    if (val < 0) val = Math.abs(val)
                    if (val > 59) val = 59
                    setMinuteStr(val)
                    setMinute(val)
                  }}
                />
              )}
            </div>
            <div className="ml-2 flex flex-col overflow-hidden rounded-lg border border-[color:var(--color-border)]">
              <button onClick={() => setIsPM(false)} className={`px-3 py-2 text-sm font-bold transition-colors ${!isPM ? 'bg-[var(--color-datetime)] text-[color:var(--color-datetime-foreground)]' : 'bg-white text-[color:var(--color-text-color)] hover:bg-hover'}`}>AM</button>
              <div className="h-px bg-border" />
              <button onClick={() => setIsPM(true)} className={`px-3 py-2 text-sm font-bold transition-colors ${isPM ? 'bg-[var(--color-datetime)] text-[color:var(--color-datetime-foreground)]' : 'bg-white text-[color:var(--color-text-color)] hover:bg-hover'}`}>PM</button>
            </div>
          </div>

          {inputMode === 'dial' ? (
            // select-none -- fix 2026-07-28 ("cursor Type/I-beam masih sering muncul di
            // angka jam"): angka (dan seluruh dial) sebelumnya teks selectable biasa,
            // browser render cursor I-beam saat hover di atas teks walau parent sudah
            // cursor-pointer -- select-none menghilangkan itu, cursor-pointer parent
            // sekarang konsisten di seluruh area dial termasuk di atas teks angka.
            <div ref={dialRef} onMouseDown={handleDialStart} onTouchStart={handleDialStart} className="relative mx-auto mb-2 flex h-64 w-64 flex-none touch-none cursor-pointer select-none items-center justify-center rounded-full bg-[var(--color-muted)]">
              <div className="pointer-events-none absolute z-10 h-2 w-2 rounded-full bg-[var(--color-datetime)]" />
              <div
                className={`pointer-events-none absolute w-0.5 origin-bottom rounded-full bg-[var(--color-datetime)] ${isDraggingHand ? 'transition-none' : 'transition-transform duration-300'}`}
                style={{ height: 105, bottom: '50%', left: 'calc(50% - 1px)', transform: `rotate(${mode === 'hour' ? hour * 30 : minute * 6}deg)` }}
              >
                {/* z-20 -- fix 2026-07-28 ("titik-titik kecil harusnya tidak nampak ketika
                    angka besar tersorot"): bola highlight (h-10 w-10, radius 20px) SECARA
                    VISUAL menutupi tick-dot di sekitarnya (tick di kelipatan 5 memang
                    di-skip render, tapi tick di 1 menit sebelum/sesudah kelipatan 5 tetap
                    ada di radius yang sama dan bisa terlihat NUMPANG di tepi bola kalau
                    z-index bola tidak lebih tinggi dari tick). Bola dinaikkan z-index-nya
                    supaya SELALU menutupi tick manapun yang kebetulan tumpang tindih. */}
                <div className={`absolute z-20 left-1/2 -translate-x-1/2 rounded-full bg-[var(--color-datetime)] ${mode === 'minute' && minute % 5 !== 0 ? '-top-1 h-2 w-2' : '-top-5 h-10 w-10'}`} />
              </div>
              {mode === 'minute' &&
                Array.from({ length: 60 }).map((_, i) => {
                  // Skip tick yang BERDEKATAN dengan menit aktif (bukan cuma kelipatan 5
                  // biasa) -- fix 2026-07-28 ("titik putih masih ada di dalam bola 55,
                  // kemungkinan karena tick di 56/57 ikut aktif/tumpang tindih"). Tick di
                  // dekat angka besar yang sedang tersorot TIDAK PERNAH terlihat dari user
                  // manapun (selalu ketutup bola radius 20px), jadi lebih aman di-skip
                  // render sama sekali daripada mengandalkan z-index/overlap yang ternyata
                  // masih bisa bocor sedikit di tepi akibat perbedaan formula posisi
                  // (rotate() CSS pada jarum vs cos/sin manual pada tick -- sudut akhir
                  // sama tapi tidak 100% identik di sub-pixel).
                  if (i % 5 === 0 || Math.abs(i - minute) <= 1 || Math.abs(i - minute) >= 59) return null
                  const angle = (i * 6 - 90) * (Math.PI / 180)
                  const x = Math.cos(angle) * 105
                  const y = Math.sin(angle) * 105
                  return <div key={`tick-${i}`} className="pointer-events-none absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-border" style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }} />
                })}
              {numbers.map((num, i) => {
                const angle = (i * 30 - 90) * (Math.PI / 180)
                const x = Math.cos(angle) * 105
                const y = Math.sin(angle) * 105
                const isActive = mode === 'hour' ? num === hour || (num === 12 && hour === 0) : num === minute
                return (
                  // z-30 + text-[color:var(--color-datetime-foreground)] saat active -- fix 2026-07-28 ("highlight
                  // visibility/kontras kurang, harusnya ikut warna teks button primary +
                  // bg highlight"): sebelumnya angka aktif text-[color:var(--color-background-foreground)] (hitam) DI ATAS
                  // bola bg-[var(--color-datetime)] (biru) -- kontras rendah, tidak konsisten dengan pola
                  // "selected = bg-[var(--color-datetime)] + text-[color:var(--color-datetime-foreground)]" yang dipakai di seluruh komponen lain
                  // kit ini (CalendarDayGrid, SelectOptionRow, dst). z-30 (di atas bola z-20)
                  // supaya teks angka selalu terlihat DI DEPAN bola, bukan ketiban.
                  <div key={num} className={`pointer-events-none absolute left-1/2 top-1/2 flex h-10 w-10 items-center justify-center rounded-full text-sm transition-all ${isActive ? 'z-30 text-lg font-bold text-[color:var(--color-datetime-foreground)]' : 'font-medium text-[color:var(--color-text-color)]'}`} style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}>
                    {num}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="flex h-64 flex-none items-center justify-center">
              <p className="px-8 text-center text-sm font-medium text-[color:var(--color-text-color)]">{keyboardHelperText}</p>
            </div>
          )}
          {/* Icon toggle dial/keyboard DIPINDAH ke BAWAH (2026-07-28, "pindahkan icon
              pencil kebawah") -- sebelumnya kanan-atas, sekarang center di bawah konten
              dial/keyboard, di dalam wrapper h-[420px] yang sama supaya tinggi Modal
              tidak berubah saat toggle (lihat catatan wrapper di atas). */}
          <div className="mt-4 flex flex-none items-center justify-center">
            <button
              onClick={() => setInputMode(inputMode === 'dial' ? 'keyboard' : 'dial')}
              className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-md text-[color:var(--color-text-color)] transition-colors hover:bg-hover focus:outline-none focus:ring-2 focus:ring-[var(--color-datetime)] focus:ring-offset-2"
            >
              {inputMode === 'dial' ? <Pencil size={14} /> : <Clock size={14} />}
            </button>
          </div>
          </div>
        </ModalBody>
        {/* ModalFooter -- kontrak standar Batal (kiri, ghost) duluan lalu OK (kanan) --
            tombol toggle dial/keyboard SUDAH dipindah ke body (lihat di atas), footer
            sekarang murni Batal/OK saja, konsisten dengan InputDate/InputTimeRange. */}
        <ModalFooter>
          {/* Button variant="ghost" size="sm" -- request eksplisit 2026-07-28 "Batal bisa
              dibuat button-small tapi tidak full-width". `w-fit self-center sm:self-auto`
              WAJIB tetap ada -- ModalFooter align-items:stretch default (mobile) bikin
              SEMUA children full-width kecuali di-override eksplisit; tanpa ini Batal
              ikut stretch selebar footer walau Button sendiri inline-flex. */}
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="w-fit self-center font-medium sm:self-auto">
            {cancelLabel}
          </Button>
          <Button onClick={handleConfirm} className="w-full sm:w-auto">{confirmLabel}</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}

// ============================================================
// 3. Material Date Picker
// ============================================================

/** Default -- Bahasa Indonesia. Override lewat prop `monthLabels`/`dayLabels` (2026-07-28,
 *  "bisa custom label sendiri {'Sun,Mon,...'}") kalau butuh bahasa/singkatan lain. */
const DEFAULT_MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const DEFAULT_DAYS = ['M', 'S', 'S', 'R', 'K', 'J', 'S']

/**
 * Sub-component visual SHARED antara InputDate dan InputDateRange (2026-07-28,
 * request eksplisit "InputDateRange mengikuti style InputDate, kalau saya ubah
 * style InputDate, InputDateRange otomatis mengikuti"). SEBELUMNYA
 * InputDateRange punya salinan className sendiri (h-8 w-8, text-sm label, dst) yang
 * gampang divergen dari InputDate -- sekarang KEDUA komponen memanggil fungsi yang
 * SAMA, jadi perubahan style di satu tempat otomatis berlaku ke keduanya.
 */

/** Tombol navigasi bulan (ChevronLeft/Right) -- style disamakan ModalCloseButton. */
function CalendarNavButton({ direction, disabled, onClick }: { direction: 'prev' | 'next'; disabled?: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} disabled={disabled} className={`flex h-[26px] w-[26px] flex-none items-center justify-center rounded-md text-[color:var(--color-text-color)] ${disabled ? 'opacity-30' : 'hover:bg-hover'}`}>
      {direction === 'prev' ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
    </button>
  )
}

/** Label bulan+tahun besar, opsional clickable (untuk jump ke years-grid). */
function CalendarMonthLabel({ label, onClick }: { label: string; onClick?: () => void }) {
  if (!onClick) return <span className="px-2 py-1 text-base font-bold text-[color:var(--color-background-foreground)]">{label}</span>
  return (
    <button onClick={onClick} className="-ml-2 rounded-md px-2 py-1 text-base font-bold text-[color:var(--color-background-foreground)] hover:bg-hover">
      {label}
    </button>
  )
}

/** Grid tahun (dipakai jump-to-year InputDate maupun InputDateRange). */
function CalendarYearsGrid({ selectedYear, minDate, maxDate, onSelect }: { selectedYear: number; minDate?: Date; maxDate?: Date; onSelect: (year: number) => void }) {
  return (
    <div className="grid h-[316px] grid-cols-3 gap-2 overflow-y-auto px-2 py-1">
      {Array.from({ length: 100 }).map((_, i) => {
        const y = new Date().getFullYear() - 50 + i
        const isSelected = y === selectedYear
        const isDisabled = (minDate && y < minDate.getFullYear()) || (maxDate && y > maxDate.getFullYear())
        if (isDisabled) return null
        return (
          <button key={y} onClick={() => onSelect(y)} className={`rounded-full py-2 text-sm font-bold transition-colors ${isSelected ? 'bg-[var(--color-datetime)] text-[color:var(--color-datetime-foreground)]' : 'text-[color:var(--color-text-color)] hover:bg-hover'}`}>
            {y}
          </button>
        )
      })}
    </div>
  )
}

export interface CalendarDayState {
  disabled: boolean
  /** Selected TUNGGAL (InputDate) ATAU start/end range (InputDateRange). */
  selected: boolean
  /** Highlight background pill di antara start-end (InputDateRange saja). null di InputDate. */
  inRangeSide: 'start' | 'end' | 'middle' | null
}

/** Grid 7 kolom hari -- dipakai KEDUA komponen. `getDayState` menentukan visual tiap hari
 *  (selected/disabled/range-highlight), logic-nya beda per komponen tapi UKURAN/STRUKTUR
 *  grid-nya SAMA PERSIS (h-9 w-9, gap-1.5, dst) supaya keduanya selalu identik visual. */
function CalendarDayGrid({
  year,
  month,
  dayLabels,
  getDayState,
  onDayClick,
  onDayHover,
}: {
  year: number
  month: number
  dayLabels: string[]
  getDayState: (date: Date) => CalendarDayState
  onDayClick: (date: Date) => void
  onDayHover?: (date: Date) => void
}) {
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()
  return (
    // gap-y-1 SAJA (bukan gap-1 di kedua axis) -- fix 2026-07-28 & 2026-08-14
    // Diperkecil menjadi gap-y-1 (sebelumnya 1.5) supaya kalender bulan dengan 6 minggu 
    // tidak memunculkan scrollbar di modal dengan height fixed 316px.
    <div className="grid flex-1 grid-cols-7 content-start gap-y-1 text-center">
      {dayLabels.map((d, i) => <div key={i} className="py-1 text-xs font-semibold text-[color:var(--color-text-color)]">{d}</div>)}
      {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
      {Array.from({ length: daysInMonth }).map((_, i) => {
        const day = i + 1
        const dateObj = new Date(year, month, day)
        const { disabled, selected, inRangeSide } = getDayState(dateObj)
        // Posisi kolom grid (0=Minggu kiri, 6=Sabtu kanan) -- fix 2026-07-28
        const col = (firstDay + i) % 7
        const isRowStart = col === 0
        const isRowEnd = col === 6
        return (
          <div key={day} className="relative flex justify-center">
            {inRangeSide && (
              <div
                className={`absolute inset-y-0 bg-[var(--color-muted)] ${
                  inRangeSide === 'start' ? `left-1/2 right-0 ${isRowEnd ? 'rounded-r-full' : ''}` : inRangeSide === 'end' ? `left-0 right-1/2 ${isRowStart ? 'rounded-l-full' : ''}` : `inset-x-0 ${isRowStart ? 'rounded-l-full' : ''} ${isRowEnd ? 'rounded-r-full' : ''}`
                }`}
              />
            )}
            <button
              onClick={() => !disabled && onDayClick(dateObj)}
              onMouseEnter={() => onDayHover?.(dateObj)}
              disabled={disabled}
              className={`relative z-10 mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm transition-colors ${
                disabled ? 'pointer-events-none text-[color:var(--color-border-field-normal)]' : selected ? 'bg-[var(--color-datetime)] font-bold text-[color:var(--color-datetime-foreground)]' : 'font-medium text-[color:var(--color-background-foreground)] hover:bg-hover'
              }`}
            >
              {day}
            </button>
          </div>
        )
      })}
    </div>
  )
}

export function InputDate({
  value,
  onChange,
  placeholder = 'Pilih tanggal',
  className = '',
  minDate,
  maxDate,
  trigger,
  modalTitle = 'Pilih Tanggal',
  cancelLabel = 'Batal',
  confirmLabel = 'OK',
  locale = 'id-ID',
  monthLabels = DEFAULT_MONTHS,
  dayLabels = DEFAULT_DAYS,
  name,
  disabled = false,
  size,
}: {
  value?: Date | null
  onChange?: (date: Date | null) => void
  placeholder?: string
  className?: string
  minDate?: Date
  maxDate?: Date
  /** Ganti trigger visual bawaan (Input+icon) dengan elemen custom -- dipakai
   *  InputDateTime (2026-07-28, "biar jadi 1 field gabungan") supaya bisa render
   *  zona klik custom TANPA merombak logic modal kalender yang sudah kompleks di sini.
   *  Kalau di-set, trigger HARUS punya onClick sendiri yang memanggil setIsOpen -- karena
   *  itu prop ini juga expose lewat children function (lihat pemakaian di bawah). */
  trigger?: (open: () => void) => React.ReactNode
  /** Title Modal, custom-able per konteks pemakaian (mis. "Tanggal Lahir"). */
  modalTitle?: string
  /** Label tombol Batal (kiri, footer). */
  cancelLabel?: string
  /** Label tombol OK/Submit (kanan, footer). */
  confirmLabel?: string
  /** BCP-47 locale untuk format heading tanggal besar & display value (2026-07-28, "bisa
   *  format global pake Sunday Monday dst"). Default 'id-ID', pakai 'en-US' untuk format
   *  Inggris (Sun/Mon otomatis via Intl). Tidak mempengaruhi `monthLabels`/`dayLabels`
   *  grid kalender -- itu array terpisah, harus di-override manual sendiri kalau mau ganti
   *  bahasa (Intl.DateTimeFormat tidak expose array nama bulan/hari siap pakai). */
  locale?: string
  /** Override manual nama bulan penuh (index 0 = Januari/January), dipakai header "Mei
   *  2007" & grid pemilihan bulan. Default Bahasa Indonesia. */
  monthLabels?: string[]
  /** Override manual singkatan hari (index 0 = Senin/Monday sesuai konvensi lama, urutan
   *  BEBAS ditentukan sendiri -- array ini murni label kolom grid, tidak terikat urutan
   *  hari standar). Default `['M','S','S','R','K','J','S']` (Bahasa Indonesia). */
  dayLabels?: string[]
  /** Hidden native <input type="hidden"> (format ISO date "YYYY-MM-DD") untuk
   *  FormData/native form submission (2026-07-28, gap seluruh keluarga date/time). */
  name?: string
  /** Nonaktifkan trigger default (tidak berlaku kalau `trigger` custom di-set). */
  disabled?: boolean
  size?: 'default' | 'sm' | 'lg'
}) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [currentDate, setCurrentDate] = React.useState(value || new Date())
  const [inputMode, setInputMode] = React.useState<'calendar' | 'keyboard'>('calendar')
  const [viewMode, setViewMode] = React.useState<'days' | 'months' | 'years'>('days')
  const [dateStr, setDateStr] = React.useState(value ? value.toISOString().split('T')[0] : '')

  React.useEffect(() => {
    if (value) {
      setCurrentDate(value)
      setDateStr(value.toISOString().split('T')[0])
    }
  }, [value])

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate()

  function prevMonth() {
    setCurrentDate(new Date(year, month - 1, 1))
  }
  function nextMonth() {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const isPrevMonthDisabled = minDate ? new Date(year, month - 1, getDaysInMonth(year, month - 1)) < minDate : false
  const isNextMonthDisabled = maxDate ? new Date(year, month + 1, 1) > maxDate : false

  function handleConfirm() {
    onChange?.(currentDate)
    setIsOpen(false)
  }

  const formattedHeader = currentDate.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' })
  const displayValue = value ? value.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' }) : ''

  return (
    <div className={trigger ? '' : `relative ${className}`}>
      {name && <input type="hidden" name={name} value={value ? value.toISOString().split('T')[0] : ''} />}
      {trigger ? (
        trigger(() => setIsOpen(true))
      ) : (
        <>
          <div className="relative">
            <Input size={size} readOnly value={displayValue} onClick={() => !disabled && setIsOpen(true)} placeholder={placeholder} disabled={disabled} className="cursor-pointer pr-9" />
            <PickerTriggerIcon icon={<CalendarIcon size={16} />} />
          </div>
        </>
      )}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} maxWidth="sm" title={modalTitle}>
        <ModalBody>
          {/* "Pilih tanggal" heading manual DIHAPUS (2026-07-28, "header ketiga input date
              diseragamkan") -- sekarang lewat `title` prop Modal (lihat di bawah). Tanggal
              besar (formattedHeader) + toggle icon TETAP di body, bukan pengganti header.
              Fix 2026-07-28 ("elemen kalendernya terlalu besar, kecilkan padding/jarak" +
              revisi lanjutan "Sel, 28 Jul terlalu jauh dari border, mepetkan lagi"):
              text-4xl -> text-2xl, pb-4 -> pb-3 -> pb-1 (revisi kedua, teks + border
              sekarang mepet), icon pencil size 18 -> 16, border-[color:var(--color-datetime)] -> border-[color:var(--color-border)]
              (disamakan warna dengan border-t ModalFooter, sebelumnya beda warna -- brand
              vs border). */}
          <div className="mb-3 flex items-center justify-between border-b border-[color:var(--color-border)] pb-1">
            <h2 className="text-2xl font-bold text-[color:var(--color-background-foreground)]">{formattedHeader}</h2>
            {/* text-[color:var(--color-text-color)] -- fix 2026-07-28 ("warna icon calendar dan pencil
                samakan dengan warna icon di input field regular"): sebelumnya tidak ada
                class warna eksplisit, icon mewarisi text-[color:var(--color-background-foreground)] (hitam pekat) dari
                cascade, tidak konsisten dengan abu-abu icon di PickerTriggerIcon (Input
                biasa). */}
            {/* Style disamakan PERSIS ModalCloseButton (2026-07-28, "icon2 harus sama
                dengan style tombol close modal") -- rounded-md, bukan rounded-full. */}
            <button
              onClick={() => setInputMode(inputMode === 'calendar' ? 'keyboard' : 'calendar')}
              className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-md text-[color:var(--color-text-color)] hover:bg-hover focus:outline-none focus:ring-2 focus:ring-[var(--color-datetime)] focus:ring-offset-2"
            >
              {inputMode === 'calendar' ? <Pencil size={14} /> : <CalendarIcon size={14} />}
            </button>
          </div>

          {/* Tinggi konten FIXED h-[316px] di KEDUA mode (2026-07-28, "ukuran Modal tidak
              boleh berubah, sekarang kalau masuk ke slide keyboard malah tambah tinggi") --
              sebelumnya mode 'days' TIDAK dibungkus tinggi fixed (tinggi mengikuti konten
              natural: header bulan + grid 7x6), beda dari mode keyboard yang sudah
              h-[316px]. Sekarang KEDUA mode dibungkus wrapper tinggi sama supaya Modal tidak
              resize saat toggle kalender<->keyboard. */}
          <div className="flex h-[316px] flex-col">
            {inputMode === 'keyboard' ? (
              <div className="flex flex-1 flex-col justify-center px-4">
                {/* Icon native <input type="date"> TIDAK bisa diandalkan posisinya rata
                    kanan lintas browser (2026-07-28, "kok masih ga geser, mending buat
                    rata kanan") -- ::-webkit-calendar-picker-indicator ada di dalam
                    ::-webkit-datetime-edit yang lebar internalnya ikut konten, bukan
                    stretch full width, jadi margin-left:auto tidak selalu efektif
                    tergantung versi Chrome. Fix: icon native disembunyikan total
                    (opacity 0, TETAP di posisinya & clickable -- klik di situ tetap
                    membuka native date-picker), diganti icon CalendarIcon custom kita
                    sendiri yang di-absolute-position pojok kanan, pola sama persis
                    PickerTriggerIcon di Input biasa. */}
                <div className="relative">
                  <Input
                    type="date"
                    inputSize="lg"
                    value={dateStr}
                    onChange={(e) => {
                      setDateStr(e.target.value)
                      const parsed = new Date(e.target.value)
                      if (!isNaN(parsed.getTime())) setCurrentDate(parsed)
                    }}
                    className="w-full pr-9 font-medium [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:opacity-0"
                  />
                  <PickerTriggerIcon icon={<CalendarIcon size={16} />} />
                </div>
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <CalendarMonthLabel label={`${monthLabels[month]} ${year}`} onClick={() => setViewMode(viewMode === 'days' ? 'years' : 'days')} />
                  {viewMode === 'days' && (
                    <div className="flex gap-1">
                      <CalendarNavButton direction="prev" disabled={isPrevMonthDisabled} onClick={prevMonth} />
                      <CalendarNavButton direction="next" disabled={isNextMonthDisabled} onClick={nextMonth} />
                    </div>
                  )}
                </div>

                {viewMode === 'years' ? (
                  <CalendarYearsGrid
                    selectedYear={year}
                    minDate={minDate}
                    maxDate={maxDate}
                    onSelect={(y) => {
                      setCurrentDate(new Date(y, month, Math.min(currentDate.getDate(), getDaysInMonth(y, month))))
                      setViewMode('months')
                    }}
                  />
                ) : viewMode === 'months' ? (
                  <div className="grid flex-1 grid-cols-3 content-center gap-2 px-2 py-1">
                    {monthLabels.map((m, i) => {
                      const isSelected = i === month
                      const isDisabled = (minDate && new Date(year, i, getDaysInMonth(year, i)) < minDate) || (maxDate && new Date(year, i, 1) > maxDate)
                      if (isDisabled) return null
                      return (
                        <button key={m} onClick={() => { setCurrentDate(new Date(year, i, Math.min(currentDate.getDate(), getDaysInMonth(year, i)))); setViewMode('days') }} className={`rounded-full py-2 text-sm font-bold transition-colors ${isSelected ? 'bg-[var(--color-datetime)] text-[color:var(--color-datetime-foreground)]' : 'text-[color:var(--color-text-color)] hover:bg-hover'}`}>
                          {m.slice(0, 3)}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <CalendarDayGrid
                    year={year}
                    month={month}
                    dayLabels={dayLabels}
                    getDayState={(dateObj) => {
                      const day = dateObj.getDate()
                      const isSelected = Boolean(value && value.getDate() === day && value.getMonth() === month && value.getFullYear() === year)
                      const isCurrentViewSelected = currentDate.getDate() === day
                      const isDisabled = Boolean((minDate && dateObj < new Date(new Date(minDate).setHours(0, 0, 0, 0))) || (maxDate && dateObj > new Date(new Date(maxDate).setHours(23, 59, 59, 999))))
                      return { disabled: isDisabled, selected: isSelected || isCurrentViewSelected, inRangeSide: null }
                    }}
                    onDayClick={(dateObj) => setCurrentDate(new Date(year, month, dateObj.getDate()))}
                  />
                )}
              </>
            )}
          </div>
        </ModalBody>
        <ModalFooter>
          {/* Button variant="ghost" size="sm" -- request eksplisit 2026-07-28 "Batal bisa
              dibuat button-small tapi tidak full-width". `w-fit self-center sm:self-auto`
              WAJIB tetap ada -- ModalFooter align-items:stretch default (mobile) bikin
              SEMUA children full-width kecuali di-override eksplisit; tanpa ini Batal
              ikut stretch selebar footer walau Button sendiri inline-flex. */}
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="w-fit self-center font-medium sm:self-auto">
            {cancelLabel}
          </Button>
          <Button onClick={handleConfirm} className="w-full sm:w-auto">{confirmLabel}</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}

/**
 * InputDateRange -- varian InputDate untuk pilih RANGE tanggal (2026-07-28,
 * request eksplisit "biasanya buat nentuin trip... kalau range itu 2 bulan sekaligus
 * tampil, bisa pilih range waktu dari tanggal ke tanggal"). Komponen TERPISAH dari
 * InputDate (bukan mode/prop tambahan) -- interaksi & tampilannya beda fundamental
 * (2 kalender berdampingan vs 1, klik start/end vs klik tunggal), disatukan jadi 1
 * komponen dengan banyak percabangan kondisional akan lebih membingungkan daripada 2
 * komponen jelas terpisah.
 *
 * SENGAJA TIDAK replikasi fitur InputDate biasa (toggle mode keyboard ketik manual,
 * grid picker bulan/tahun) -- dikonfirmasi user: range biasanya dioperasikan via klik
 * langsung di grid, kompleksitas keyboard-mode + years-picker dikali 2 kalender akan
 * berlebihan untuk use-case ini.
 *
 * Interaksi (dikonfirmasi user): klik pertama = set `start` (end ikut sama dengan start
 * sementara, highlight cuma 1 hari). Hover setelah itu menampilkan PREVIEW range (dari
 * start ke tanggal yang di-hover) tanpa commit apapun. Klik kedua = set `end` -- kalau
 * tanggal yang diklik lebih awal dari `start` yang sudah ada, otomatis SWAP (start/end
 * ditukar) bukan reset, supaya user tidak perlu klik ulang dari awal kalau salah urutan
 * klik. Klik SETELAH range sudah lengkap (start+end berbeda) mereset ke start baru.
 */
export interface InputDateRangeValue {
  start: Date | null
  end: Date | null
}

export function InputDateRange({
  value,
  onChange,
  placeholder = 'Pilih rentang tanggal',
  className = '',
  minDate,
  maxDate,
  modalTitle = 'Pilih Rentang Tanggal',
  cancelLabel = 'Batal',
  confirmLabel = 'OK',
  locale = 'id-ID',
  monthLabels = DEFAULT_MONTHS,
  dayLabels = DEFAULT_DAYS,
  name,
  disabled = false,
  size,
}: {
  value?: InputDateRangeValue | null
  onChange?: (range: InputDateRangeValue) => void
  placeholder?: string
  className?: string
  /** Tanggal paling awal yang boleh dipilih. TIDAK ADA default -- bebas pilih tanggal
   *  kapan saja (2026-07-28, "minDate maxDate itu parameter, defaultnya itu bebas" --
   *  revisi dari percobaan pertama yang default-nya hari ini). Set eksplisit
   *  `minDate={new Date()}` kalau butuh behavior "tidak bisa pilih tanggal lampau". */
  minDate?: Date
  /** Tanggal paling akhir yang boleh dipilih. Tidak ada default (unbounded). */
  maxDate?: Date
  modalTitle?: string
  cancelLabel?: string
  confirmLabel?: string
  locale?: string
  monthLabels?: string[]
  dayLabels?: string[]
  /** Diteruskan sebagai `${name}Start`/`${name}End` (format ISO date) ke 2 hidden input
   *  untuk FormData/native form submission (2026-07-28, gap seluruh keluarga date/time). */
  name?: string
  /** Nonaktifkan trigger (tidak bisa dibuka). */
  disabled?: boolean
}) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [baseMonth, setBaseMonth] = React.useState(() => value?.start || minDate || new Date())
  const [start, setStart] = React.useState<Date | null>(value?.start ?? null)
  const [end, setEnd] = React.useState<Date | null>(value?.end ?? null)
  const [hoverDate, setHoverDate] = React.useState<Date | null>(null)
  // viewMode 'years' -- fix 2026-07-28 ("kalau mau jump ke tahun tertentu bisa ga?"): klik
  // label "Juli 2026" di kalender KIRI (kontrol utama, kalender kanan cuma mengikuti +1
  // bulan) mengganti SELURUH grid jadi pilihan tahun, konsisten dengan pola InputDate
  // biasa (klik label -> years-grid -> pilih -> balik ke grid hari).
  const [viewMode, setViewMode] = React.useState<'days' | 'years'>('days')

  React.useEffect(() => {
    if (value) {
      setStart(value.start)
      setEnd(value.end)
      if (value.start) setBaseMonth(value.start)
    }
  }, [value])

  const leftYear = baseMonth.getFullYear()
  const leftMonth = baseMonth.getMonth()
  const rightDate = new Date(leftYear, leftMonth + 1, 1)
  const rightYear = rightDate.getFullYear()
  const rightMonth = rightDate.getMonth()

  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate()

  const isPrevDisabled = minDate ? new Date(leftYear, leftMonth - 1, getDaysInMonth(leftYear, leftMonth - 1)) < minDate : false
  const isNextDisabled = maxDate ? new Date(rightYear, rightMonth + 1, 1) > maxDate : false

  function prevMonth() {
    setBaseMonth(new Date(leftYear, leftMonth - 1, 1))
  }
  function nextMonth() {
    setBaseMonth(new Date(leftYear, leftMonth + 1, 1))
  }
  function selectYear(y: number) {
    setBaseMonth(new Date(y, leftMonth, 1))
    setViewMode('days')
  }

  function handleDayClick(day: Date) {
    // Klik tanggal yang SAMA PERSIS dengan start yang sudah terpilih (range belum
    // "lengkap", cuma 1 hari aktif) -- UNSELECT, bukan dianggap klik kedua untuk `end`
    // (2026-07-28, dikonfirmasi: "kalau milih di tanggal yang sama, calendar akan kosong
    // semua -- sekarang tanggalnya ga bisa di-unselect"). Toggle 1x klik = pilih, 2x klik
    // di tanggal SAMA = lepas, konsisten dengan pola pilih-tunggal di komponen lain kit ini.
    if (start && end && start.getTime() === end.getTime() && day.getTime() === start.getTime()) {
      setStart(null)
      setEnd(null)
      return
    }
    if (!start || (start && end && start.getTime() !== end.getTime())) {
      // Belum ada range, ATAU range sudah lengkap -- klik ini mulai range BARU.
      setStart(day)
      setEnd(day)
      return
    }
    // start sudah ada, end masih sama dengan start (range belum "lengkap") -- klik ini
    // jadi end. Swap otomatis kalau user klik tanggal SEBELUM start (2026-07-28,
    // dikonfirmasi: bukan reset, supaya tidak perlu klik ulang dari awal).
    if (day < start) {
      setEnd(start)
      setStart(day)
    } else {
      setEnd(day)
    }
  }

  function isDayDisabled(day: Date) {
    const maxDateEnd = maxDate ? new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate(), 23, 59, 59, 999) : undefined
    return (minDate && day < minDate) || (maxDateEnd && day > maxDateEnd)
  }

  function isInRange(day: Date) {
    if (!start) return false
    const rangeEnd = end && end.getTime() !== start.getTime() ? end : hoverDate
    if (!rangeEnd) return false
    const [from, to] = start <= rangeEnd ? [start, rangeEnd] : [rangeEnd, start]
    return day > from && day < to
  }

  function isRangeEdge(day: Date) {
    if (start && day.getTime() === start.getTime()) return 'start'
    if (end && end.getTime() !== start?.getTime() && day.getTime() === end.getTime()) return 'end'
    return null
  }

  function handleConfirm() {
    if (start && end) onChange?.({ start, end })
    setIsOpen(false)
  }

  // Tahun start DITAMPILKAN kalau beda dari tahun end (2026-07-28, "kalau range di atas
  // 2 tahun itu akan ambigu" -- "1 Okt - 17 Jan 2045" tidak jelas start-nya tahun berapa).
  // Same-year range (kasus paling umum) tetap ringkas TANPA tahun di start, konsisten
  // dengan perilaku sebelumnya.
  const displayValue =
    value?.start && value?.end
      ? `${value.start.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: value.start.getFullYear() !== value.end.getFullYear() ? 'numeric' : undefined })} - ${value.end.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' })}`
      : ''
  const isRangeComplete = Boolean(start && end && start.getTime() !== end.getTime())

  function renderMonth(year: number, month: number, isLeft: boolean) {
    return (
      <div className="flex-1">
        <div className="mb-4 flex items-center justify-between">
          {isLeft ? (
            <CalendarNavButton direction="prev" disabled={isPrevDisabled} onClick={prevMonth} />
          ) : (
            <div className="h-[26px] w-[26px] flex-none" />
          )}
          {/* Label bulan+tahun KEDUA kalender bisa diklik -- jump ke years-grid (2026-07-28,
              "bulan ke-2 harusnya bisa diklik juga seperti bulan ke-1"). Klik dari SISI
              MANAPUN sama-sama cuma memicu 1 sistem years-grid yang mengontrol `baseMonth`
              (basis kalender KIRI) -- kalender kanan tetap murni turunan +1 bulan dari
              baseMonth, TIDAK ada basis kedua yang independen (dikonfirmasi user: "klik
              kanan tetap kontrol basis yang sama", supaya tidak 2 sumber kontrol yang
              membingungkan). */}
          <CalendarMonthLabel label={`${monthLabels[month]} ${year}`} onClick={() => setViewMode('years')} />
          {!isLeft ? (
            <CalendarNavButton direction="next" disabled={isNextDisabled} onClick={nextMonth} />
          ) : (
            <div className="h-[26px] w-[26px] flex-none" />
          )}
        </div>
        <CalendarDayGrid
          year={year}
          month={month}
          dayLabels={dayLabels}
          getDayState={(dateObj) => {
            const disabled = Boolean(isDayDisabled(dateObj))
            const edge = isRangeEdge(dateObj)
            const inRange = isInRange(dateObj)
            return { disabled, selected: Boolean(edge), inRangeSide: edge ?? (inRange ? 'middle' : null) }
          }}
          onDayClick={handleDayClick}
          onDayHover={setHoverDate}
        />
      </div>
    )
  }

  return (
    <div className={`relative ${className}`}>
      {name && (
        <>
          <input type="hidden" name={`${name}Start`} value={value?.start ? value.start.toISOString().split('T')[0] : ''} />
          <input type="hidden" name={`${name}End`} value={value?.end ? value.end.toISOString().split('T')[0] : ''} />
        </>
      )}
      <Input size={size} readOnly value={displayValue} onClick={() => !disabled && setIsOpen(true)} placeholder={placeholder} disabled={disabled} className="cursor-pointer pr-9" />
      <PickerTriggerIcon icon={<CalendarIcon size={16} />} />
      {/* maxWidth="xl" (dari "lg"/512px) -- fix 2026-07-28 ("apakah ada limit width-nya?
          kalau mode kecil bisa lebih lebar bagus"): 2 kalender berdampingan (7 kolom per
          kalender) butuh ruang lebih lega daripada InputDate 1-kalender biasa (maxWidth
          "sm"). Tetap responsive -- Modal full-width di bawah breakpoint sm: (mobile),
          xl (576px) cuma berlaku di layar >= sm. */}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} maxWidth="xl" title={modalTitle}>
        <ModalBody>
          {viewMode === 'years' ? (
            <CalendarYearsGrid selectedYear={leftYear} minDate={minDate} maxDate={maxDate} onSelect={selectYear} />
          ) : (
            // Tinggi AUTO (bukan h-[316px] fixed) -- fix 2026-07-28 ("bulan Agustus terlalu
            // mepet, lebarin tingginya"). h-[316px] itu warisan dari InputDate (1
            // kalender, tingginya SELALU pas 316px apapun bulannya karena grid tahun/bulan-
            // picker juga butuh tinggi seragam). Di sini 2 kalender berdampingan bisa
            // punya JUMLAH BARIS BEDA per bulan (5 vs 6 minggu) -- tinggi fixed memotong
            // konten bulan 6-baris jadi mepet ke footer. pb-2 tambahan -- breathing room
            // bawah, konsisten dengan pola padding komponen lain di file ini.
            <div onMouseLeave={() => setHoverDate(null)} className="flex flex-col gap-6 pb-2 sm:flex-row sm:gap-4">
              {renderMonth(leftYear, leftMonth, true)}
              {renderMonth(rightYear, rightMonth, false)}
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="w-fit self-center font-medium sm:self-auto">
            {cancelLabel}
          </Button>
          <Button onClick={handleConfirm} disabled={!isRangeComplete} className="w-full sm:w-auto">{confirmLabel}</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}

// ============================================================
// 4. Date & Time Picker (gabungan)
// ============================================================

export function InputDateTime({
  value,
  onChange,
  className = '',
  locale = 'id-ID',
  monthLabels,
  dayLabels,
  cancelLabel = 'Batal',
  confirmLabel = 'OK',
  datePlaceholder = 'Pilih tanggal',
  timePlaceholder = 'Pilih jam',
  name,
  disabled = false,
}: {
  value?: string
  onChange?: (val: string) => void
  className?: string
  /** Diteruskan ke InputDate internal -- lihat dokumentasi prop `locale` di sana. */
  locale?: string
  /** Diteruskan ke InputDate internal -- lihat dokumentasi prop `monthLabels` di sana. */
  monthLabels?: string[]
  /** Diteruskan ke InputDate internal -- lihat dokumentasi prop `dayLabels` di sana. */
  dayLabels?: string[]
  /** Diteruskan ke InputDate & InputTime internal (Batal, footer modal masing-masing). */
  cancelLabel?: string
  /** Diteruskan ke InputDate & InputTime internal (OK, footer modal masing-masing). */
  confirmLabel?: string
  /** Placeholder zona kiri (tanggal) sebelum ada value. */
  datePlaceholder?: string
  /** Placeholder zona kanan (jam) sebelum ada value. */
  timePlaceholder?: string
  /** Hidden native <input type="hidden"> (format ISO datetime, sama seperti `value`) untuk
   *  FormData/native form submission (2026-07-28, gap seluruh keluarga date/time). */
  name?: string
  /** Nonaktifkan kedua zona klik (tanggal & jam). */
  disabled?: boolean
}) {
  const [dateVal, setDateVal] = React.useState<Date | null>(null)
  const [timeVal, setTimeVal] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (value) {
      const d = new Date(value)
      if (!isNaN(d.getTime())) {
        setDateVal(d)
        let hours = d.getHours()
        const ampm = hours >= 12 ? 'PM' : 'AM'
        hours = hours % 12 || 12
        const minutes = d.getMinutes().toString().padStart(2, '0')
        setTimeVal(`${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`)
      }
    }
  }, [value])

  function emitChange(d: Date | null, t: string | null) {
    if (!onChange) return
    if (!d) return onChange('')
    const timeStr = t || '12:00 AM'
    const [time, period] = timeStr.split(' ')
    let [hours, minutes] = time.split(':').map(Number)
    if (period === 'PM' && hours < 12) hours += 12
    if (period === 'AM' && hours === 12) hours = 0
    const newDate = new Date(d)
    newDate.setHours(hours, minutes, 0, 0)
    onChange(newDate.toISOString())
  }

  function handleDateChange(d: Date | null) {
    setDateVal(d)
    emitChange(d, timeVal)
  }
  function handleTimeChange(t: string | null) {
    setTimeVal(t)
    emitChange(dateVal, t)
  }

  const displayDate = dateVal ? dateVal.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' }) : ''
  const displayTime = timeVal || ''

  return (
    // 1 border/radius/height gabungan (bukan 2 box terpisah bersebelahan seperti
    // sebelumnya) -- fix 2026-07-28, dilaporkan "bisa digabungin, jadi inputnya jadi 1,
    // Date sebelah kiri, time sebelah kanan, display input field 1 aja". Data yang
    // dikirim ke `onChange` TIDAK berubah -- tetap 1 string ISO datetime
    // (`newDate.toISOString()`, kompatibel kolom SQL DATETIME/TIMESTAMP), cuma tampilan
    // visualnya yang digabung. Dua zona klik dipisah garis vertikal tipis: kiri buka
    // modal kalender (InputDate punya sendiri), kanan buka modal jam (InputTime
    // punya sendiri) -- logic modal masing-masing TIDAK disentuh sama sekali, cuma
    // trigger visual bawaannya diganti lewat prop `trigger` (lihat InputDate/
    // InputTime) supaya terlihat sebagai 1 kesatuan.
    <div className={`flex h-9 w-full items-stretch overflow-hidden rounded-md border border-[color:var(--color-border-field-normal)] bg-[var(--color-input)] text-[color:var(--color-input-foreground)] transition-colors hover:border-[color:var(--color-border-hover)] ${disabled ? 'opacity-50' : ''} ${className}`}>
      {name && <input type="hidden" name={name} value={value || ''} />}
      <div className="flex-[3]">
        <InputDate
          value={dateVal}
          onChange={handleDateChange}
          locale={locale}
          monthLabels={monthLabels}
          dayLabels={dayLabels}
          cancelLabel={cancelLabel}
          confirmLabel={confirmLabel}
          trigger={(open) => (
            <button type="button" onClick={() => !disabled && open()} disabled={disabled} className="flex h-9 w-full items-center justify-between gap-2 px-3 text-[13px] outline-none disabled:cursor-not-allowed">
              <span className={`truncate ${displayDate ? 'text-[color:var(--color-background-foreground)]' : 'text-[color:var(--color-text-color)]'}`}>{displayDate || datePlaceholder}</span>
              <CalendarIcon size={16} className="-mt-px flex-none text-[color:var(--color-text-color)]" />
            </button>
          )}
        />
      </div>
      <div className="w-px flex-none bg-[color:var(--color-border-field-normal)]" />
      <div className="flex-[2]">
        <InputTime
          value={timeVal}
          onChange={handleTimeChange}
          cancelLabel={cancelLabel}
          confirmLabel={confirmLabel}
          trigger={(open) => (
            <button type="button" onClick={() => !disabled && open()} disabled={disabled} className="flex h-9 w-full items-center justify-between gap-2 px-3 text-[13px] outline-none disabled:cursor-not-allowed">
              <span className={`truncate ${displayTime ? 'text-[color:var(--color-background-foreground)]' : 'text-[color:var(--color-text-color)]'}`}>{displayTime || timePlaceholder}</span>
              <Clock size={16} className="-mt-px flex-none text-[color:var(--color-text-color)]" />
            </button>
          )}
        />
      </div>
    </div>
  )
}

export function InputYear({
  value,
  onChange,
  placeholder = 'Pilih tahun',
  className = '',
  minDate,
  maxDate,
  trigger,
  modalTitle = 'Pilih Tahun',
  cancelLabel = 'Batal',
  confirmLabel = 'OK',
  name,
  disabled = false,
}: {
  value?: Date | null
  onChange?: (date: Date | null) => void
  placeholder?: string
  className?: string
  minDate?: Date
  maxDate?: Date
  trigger?: (open: () => void) => React.ReactNode
  modalTitle?: string
  cancelLabel?: string
  confirmLabel?: string
  name?: string
  disabled?: boolean
}) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [currentDate, setCurrentDate] = React.useState(value || new Date())
  const [yearInput, setYearInput] = React.useState(() => (value || new Date()).getFullYear().toString())

  React.useEffect(() => {
    if (value) {
      setCurrentDate(value)
      setYearInput(value.getFullYear().toString())
    }
  }, [value])

  const year = currentDate.getFullYear()

  function handleYearInputChange(raw: string) {
    const digits = raw.replace(/\D/g, '').slice(0, 4)
    setYearInput(digits)
    if (digits.length === 4) {
      const parsed = Number(digits)
      const minY = minDate ? minDate.getFullYear() : 1900
      const maxY = maxDate ? maxDate.getFullYear() : 2100
      if (parsed >= minY && parsed <= maxY) {
        setCurrentDate(new Date(parsed, 0, 1))
      }
    }
  }

  function handleConfirm() {
    const parsed = Number(yearInput)
    if (yearInput.length === 4 && !isNaN(parsed)) {
      const minY = minDate ? minDate.getFullYear() : 1900
      const maxY = maxDate ? maxDate.getFullYear() : 2100
      if (parsed >= minY && parsed <= maxY) {
        const next = new Date(parsed, 0, 1)
        setCurrentDate(next)
        onChange?.(next)
        setIsOpen(false)
        return
      }
    }
    onChange?.(currentDate)
    setIsOpen(false)
  }

  const displayValue = value ? value.getFullYear().toString() : ''

  return (
    <div className={trigger ? '' : `relative ${className}`}>
      {name && <input type="hidden" name={name} value={value ? value.toISOString().split('T')[0] : ''} />}
      {trigger ? (
        trigger(() => setIsOpen(true))
      ) : (
        <div className="relative">
          <Input readOnly value={displayValue} onClick={() => !disabled && setIsOpen(true)} placeholder={placeholder} disabled={disabled} className="cursor-pointer pr-9" />
          <PickerTriggerIcon icon={<CalendarIcon size={16} />} />
        </div>
      )}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} maxWidth="sm" title={modalTitle}>
        <ModalBody>
          <div className="flex flex-col pt-2">
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={yearInput}
                onChange={(e) => handleYearInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleConfirm()
                  }
                }}
                aria-label="Input tahun manual"
                placeholder="YYYY"
                className="w-24 border-b-2 border-dashed border-[color:var(--color-border)] bg-transparent text-3xl font-bold text-[color:var(--color-background-foreground)] outline-none transition-colors focus:border-[color:var(--color-primary)]"
              />
              <span className="text-[11px] text-[color:var(--color-muted-foreground)]">
                Ketik tahun atau pilih di bawah
              </span>
            </div>
            <div className="h-[316px] ">
              <CalendarYearsGrid
                selectedYear={year}
                minDate={minDate}
                maxDate={maxDate}
                onSelect={(y) => {
                  setCurrentDate(new Date(y, 0, 1))
                  setYearInput(y.toString())
                }}
              />
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="w-fit self-center font-medium sm:self-auto">
            {cancelLabel}
          </Button>
          <Button onClick={handleConfirm} className="w-full sm:w-auto">{confirmLabel}</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}

export function InputMonth({
  value,
  onChange,
  placeholder = 'Pilih bulan',
  className = '',
  minDate,
  maxDate,
  trigger,
  modalTitle = 'Pilih Bulan',
  cancelLabel = 'Batal',
  confirmLabel = 'OK',
  monthLabels = DEFAULT_MONTHS,
  name,
  disabled = false,
}: {
  value?: Date | null
  onChange?: (date: Date | null) => void
  placeholder?: string
  className?: string
  minDate?: Date
  maxDate?: Date
  trigger?: (open: () => void) => React.ReactNode
  modalTitle?: string
  cancelLabel?: string
  confirmLabel?: string
  monthLabels?: string[]
  name?: string
  disabled?: boolean
}) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [currentDate, setCurrentDate] = React.useState(value || new Date())
  const [viewYear, setViewYear] = React.useState((value || new Date()).getFullYear())
  const [isYearView, setIsYearView] = React.useState(false)

  React.useEffect(() => {
    if (value) {
      setCurrentDate(value)
      setViewYear(value.getFullYear())
    }
  }, [value])

  function handleConfirm() {
    onChange?.(currentDate)
    setIsOpen(false)
  }

  const displayValue = value ? `${monthLabels[value.getMonth()]} ${value.getFullYear()}` : ''

  return (
    <div className={trigger ? '' : `relative ${className}`}>
      {name && <input type="hidden" name={name} value={value ? value.toISOString().split('T')[0] : ''} />}
      {trigger ? (
        trigger(() => setIsOpen(true))
      ) : (
        <div className="relative">
          <Input readOnly value={displayValue} onClick={() => !disabled && setIsOpen(true)} placeholder={placeholder} disabled={disabled} className="cursor-pointer pr-9" />
          <PickerTriggerIcon icon={<CalendarIcon size={16} />} />
        </div>
      )}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} maxWidth="sm" title={modalTitle}>
        <ModalBody>
          <div className="flex flex-col pt-2">
            <div className="mb-4 flex items-center justify-between border-b border-[color:var(--color-border)] pb-2">
              <span className="text-2xl font-bold text-[color:var(--color-background-foreground)]">
                {monthLabels[currentDate.getMonth()]} {currentDate.getFullYear()}
              </span>
            </div>
            
            <div className="flex h-[316px] flex-col">
              <div className="mb-4 flex items-center justify-between">
                <CalendarMonthLabel
                  label={viewYear.toString()}
                  onClick={() => setIsYearView(!isYearView)}
                />
                {!isYearView && (
                  <div className="flex gap-1">
                    <CalendarNavButton
                      direction="prev"
                      disabled={minDate ? viewYear - 1 < minDate.getFullYear() : false}
                      onClick={() => setViewYear(y => y - 1)}
                    />
                    <CalendarNavButton
                      direction="next"
                      disabled={maxDate ? viewYear + 1 > maxDate.getFullYear() : false}
                      onClick={() => setViewYear(y => y + 1)}
                    />
                  </div>
                )}
              </div>

              {isYearView ? (
                <div className="flex-1 ">
                  <CalendarYearsGrid
                    selectedYear={viewYear}
                    minDate={minDate}
                    maxDate={maxDate}
                    onSelect={(y) => {
                      setViewYear(y)
                      setCurrentDate(new Date(y, currentDate.getMonth(), 1))
                      setIsYearView(false)
                    }}
                  />
                </div>
              ) : (
                <div className="flex-1 grid grid-cols-3 content-center gap-2 px-2 py-1 ">
                  {monthLabels.map((m, i) => {
                    const isSelected = viewYear === currentDate.getFullYear() && i === currentDate.getMonth()
                    const isDisabled = (minDate && new Date(viewYear, i, 31) < minDate) || (maxDate && new Date(viewYear, i, 1) > maxDate)
                    if (isDisabled) return null
                    return (
                      <button
                        key={i}
                        disabled={isDisabled}
                        onClick={() => setCurrentDate(new Date(viewYear, i, 1))}
                        className={`rounded-full py-2 text-sm font-bold transition-colors ${
                          isSelected ? 'bg-[var(--color-datetime)] text-[color:var(--color-datetime-foreground)]' : 
                          'text-[color:var(--color-text-color)] hover:bg-hover'
                        }`}
                      >
                        {m.slice(0, 3)}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="w-fit self-center font-medium sm:self-auto">
            {cancelLabel}
          </Button>
          <Button onClick={handleConfirm} className="w-full sm:w-auto">{confirmLabel}</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
