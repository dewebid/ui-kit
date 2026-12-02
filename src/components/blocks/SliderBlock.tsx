import * as React from 'react'
import { Icon } from "../../index"

export interface SliderSlide {
  title: string
  description?: string
}

export interface SliderBlockProps {
  slides?: SliderSlide[]
  /** Interval auto-rotate dalam ms. */
  intervalMs?: number
}

const DEFAULT_SLIDES: SliderSlide[] = [
  { title: 'Promo Spesial', description: 'Diskon 20% untuk semua produk' },
  { title: 'Produk Terbaru', description: 'Cek koleksi terbaru kami' },
  { title: 'Gratis Ongkir', description: 'Untuk pembelian di atas Rp100rb' },
]

/** Block Slider -- widget siap-pakai (nyusun beberapa slide + auto-rotate), render aman
 * tanpa props lewat DEFAULT_SLIDES supaya bisa di-preview polos di Block Manager. */
export function SliderBlock({ slides = DEFAULT_SLIDES, intervalMs = 3000 }: SliderBlockProps) {
  const [index, setIndex] = React.useState(0)

  React.useEffect(() => {
    if (slides.length <= 1) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), intervalMs)
    return () => clearInterval(timer)
  }, [slides.length, intervalMs])

  const slide = slides[index]

  return (
    <div className="relative overflow-hidden rounded-lg border border-[color:var(--color-border)] bg-[var(--color-secondary)] p-6 text-center min-h-[120px] flex flex-col items-center justify-center">
      <h3 className="text-[16px] font-bold text-[color:var(--color-foreground)]">{slide.title}</h3>
      {slide.description && (
        <p className="mt-1 text-[13px] text-[color:var(--color-text-color)]">{slide.description}</p>
      )}

      {slides.length > 1 && (
        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
            className="text-[color:var(--color-text-color)] hover:text-[color:var(--color-foreground)]"
            aria-label="Slide sebelumnya"
          >
            <Icon name="back" size={16} />
          </button>
          <div className="flex gap-1.5">
            {slides.map((s, i) => (
              <span
                key={s.title}
                className={`h-1.5 w-1.5 rounded-full ${i === index ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'}`}
              />
            ))}
          </div>
          <button
            onClick={() => setIndex((i) => (i + 1) % slides.length)}
            className="text-[color:var(--color-text-color)] hover:text-[color:var(--color-foreground)]"
            aria-label="Slide berikutnya"
          >
            <Icon name="forward" size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

