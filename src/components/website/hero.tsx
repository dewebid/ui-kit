import * as React from 'react'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Icon } from '../../lib/icon'
import { Carousel, CarouselContent, CarouselItem } from './carousel'

export type HeroVariant =
  | 'split-image'
  | 'split-carousel'
  | 'centered'
  | 'countdown'
  | 'search'
  | 'full-bleed'

export interface HeroAction {
  label: string
  href?: string
  onClick?: (e: React.MouseEvent<HTMLElement>) => void
  variant?: 'solid' | 'outline' | 'ghost' | 'soft'
  color?: 'primary' | 'secondary' | 'accent' | 'neutral'
  icon?: any
  iconPosition?: 'left' | 'right'
  className?: string
}

export interface HeroSlideItem {
  id: string | number
  image: string
  title?: string
  tag?: string
  price?: string
  badge?: string
}

export interface HeroProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Mode varian arsitektur Hero (default: 'split-image' atau 'centered' tergantung props) */
  variant?: HeroVariant

  /** Judul utama H1 -- mendukung string atau JSX (font styling khusus) */
  headline?: React.ReactNode
  /** Alias headline untuk kompatibilitas ke belakang */
  title?: React.ReactNode

  /** Paragraf sub-copy di bawah headline */
  description?: React.ReactNode

  /** Label / Capsule badge kecil di atas headline */
  eyebrow?: React.ReactNode | {
    text: string
    icon?: any
    color?: 'primary' | 'secondary' | 'accent' | 'neutral'
    variant?: 'solid' | 'soft' | 'outline'
  }
  /** Alias eyebrow untuk kompatibilitas ke belakang */
  badge?: React.ReactNode

  /** Tombol aksi utama (Primary CTA) */
  primaryAction?: HeroAction
  /** Tombol aksi kedua (Secondary CTA) */
  secondaryAction?: HeroAction
  /** Kompatibilitas slot tombol bebas */
  actions?: React.ReactNode

  /** Skema visual surface: 'light' | 'dark' | 'brand' | 'transparent' */
  tone?: 'light' | 'dark' | 'brand' | 'transparent'

  /** Lebar maksimum kontainer: 'normal' (1200px), 'wide' (1400px), 'full' (100%) */
  maxWidth?: 'normal' | 'wide' | 'full'

  /** Konfigurasi gambar/video untuk varian split-image & full-bleed */
  media?: {
    src: string
    alt?: string
    aspectRatio?: '16/9' | '16/10' | '4/3' | '1/1' | 'auto'
    overlayOpacity?: number
  }

  /** Konfigurasi slide untuk varian split-carousel */
  carousel?: {
    slides: HeroSlideItem[]
    autoplay?: boolean
    interval?: number
    indicator?: 'bar' | 'dot' | 'number'
  }

  /** Konfigurasi hitung mundur untuk varian countdown */
  countdown?: {
    targetDate: string | Date
    urgencyText?: string
    onExpire?: () => void
  }

  /** Tombol pil navigasi kategori cepat */
  categoryPills?: Array<{
    id: string | number
    label: string
    icon?: any
    href?: string
    badgeCount?: number
  }>

  /** Elemen pembuktian sosial (Rating bintang & tumpukan avatar) */
  socialProof?: {
    rating?: number
    reviewCount?: number
    avatars?: string[]
    caption?: string
  }

  /** Slot kustom bebas (misal search input, form lead gen B2B) */
  actionSlot?: React.ReactNode

  /** Slot kustom untuk visual sisi kanan pada varian split (misal Bento grid, floating badges, mockup) */
  mediaSlot?: React.ReactNode
}

export const Hero = React.forwardRef<HTMLElement, HeroProps>(
  (
    {
      className,
      variant,
      headline,
      title,
      description,
      eyebrow,
      badge,
      primaryAction,
      secondaryAction,
      actions,
      tone = 'light',
      maxWidth = 'wide',
      media,
      carousel,
      countdown,
      categoryPills,
      socialProof,
      actionSlot,
      mediaSlot,
      ...props
    },
    ref
  ) => {
    // Normalisasi props backward-compatible
    const effectiveHeadline = headline ?? title
    const effectiveEyebrow = eyebrow ?? badge
    const effectiveVariant = variant ?? (carousel ? 'split-carousel' : (media || mediaSlot) ? 'split-image' : 'centered')

    // Hitung mundur waktu nyata untuk varian 'countdown'
    const [timeLeft, setTimeLeft] = React.useState({ days: 2, hours: 14, minutes: 35, seconds: 48 })

    React.useEffect(() => {
      if (effectiveVariant !== 'countdown' || !countdown?.targetDate) return

      const updateTimer = () => {
        const target = new Date(countdown.targetDate).getTime()
        const now = new Date().getTime()
        const diff = Math.max(0, target - now)

        const days = Math.floor(diff / (1000 * 60 * 60 * 24))
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((diff % (1000 * 60)) / 1000)

        setTimeLeft({ days, hours, minutes, seconds })
      }

      updateTimer()
      const interval = setInterval(updateTimer, 1000)
      return () => clearInterval(interval)
    }, [effectiveVariant, countdown?.targetDate])

    // Container width classes
    const maxWidthClass =
      maxWidth === 'full'
        ? 'w-full px-4 sm:px-6'
        : maxWidth === 'normal'
        ? 'max-w-[1200px] mx-auto px-4 sm:px-6'
        : 'max-w-[1400px] mx-auto px-4 sm:px-8'

    // Auto-Color & Tone Adaptability (Deweb UI Kit Token Standards)
    const isDark = tone === 'dark' || effectiveVariant === 'full-bleed'
    const isBrand = tone === 'brand'

    const headingTextClass = isDark ? 'text-white' : 'text-[var(--color-foreground)]'
    const descTextClass = isDark ? 'text-white/80' : 'text-[var(--color-muted-foreground)]'
    const socialTextClass = isDark ? 'text-white/70' : 'text-[var(--color-muted-foreground)]'

    const toneClasses = cn(
      tone === 'light' && 'bg-[var(--color-background)] text-[color:var(--color-foreground)]',
      isDark && 'bg-[#0a0a0a] text-white',
      isBrand && 'bg-gradient-to-b from-[var(--color-primary)]/10 via-[var(--color-background)] to-[var(--color-background)] text-[color:var(--color-foreground)]',
      tone === 'transparent' && 'bg-transparent text-[color:var(--color-foreground)]'
    )

    // Render Eyebrow Badge Helper
    const renderEyebrow = () => {
      if (!effectiveEyebrow) return null

      if (React.isValidElement(effectiveEyebrow)) {
        return <div className="mb-4 inline-flex">{effectiveEyebrow}</div>
      }

      if (typeof effectiveEyebrow === 'object' && 'text' in (effectiveEyebrow as any)) {
        const eb = effectiveEyebrow as { text: string; icon?: any; color?: any; variant?: any }
        return (
          <div className="mb-4 inline-flex items-center gap-2">
            <Badge
              variant={isDark ? 'solid' : (eb.variant ?? 'soft')}
              color={eb.color ?? 'primary'}
              size="sm"
              className={cn("gap-1.5 font-medium", isDark && "bg-white/15 text-white border-white/20")}
            >
              {eb.icon && <Icon name={eb.icon} size={13} />}
              {eb.text}
            </Badge>
          </div>
        )
      }

      return (
        <div
          className={cn(
            'mb-4 inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold tracking-wide',
            isDark
              ? 'border-white/20 text-white/90 bg-white/10'
              : 'border-[var(--color-border)] text-[var(--color-muted-foreground)] bg-[var(--color-card)]'
          )}
        >
          {effectiveEyebrow}
        </div>
      )
    }

    // Render Action Buttons Helper
    const renderActions = () => {
      if (actions) {
        return <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div>
      }

      if (!primaryAction && !secondaryAction) return null

      return (
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {primaryAction && (
            <Button
              size="lg"
              variant={primaryAction.variant ?? 'solid'}
              color={primaryAction.color ?? 'primary'}
              icon={primaryAction.iconPosition !== 'right' ? primaryAction.icon : undefined}
              iconRight={primaryAction.iconPosition === 'right' ? primaryAction.icon : undefined}
              onClick={primaryAction.onClick}
              className={cn('font-semibold shadow-sm', primaryAction.className)}
            >
              {primaryAction.label}
            </Button>
          )}
          {secondaryAction && (
            <Button
              size="lg"
              variant={secondaryAction.variant ?? 'outline'}
              color={secondaryAction.color ?? 'neutral'}
              icon={secondaryAction.iconPosition !== 'right' ? secondaryAction.icon : undefined}
              iconRight={secondaryAction.iconPosition === 'right' ? secondaryAction.icon : undefined}
              onClick={secondaryAction.onClick}
              className={cn(
                'font-medium',
                isDark && 'border-white/30 text-white hover:bg-white/15 hover:border-white/50',
                secondaryAction.className
              )}
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )
    }

    // Render Social Proof Helper
    const renderSocialProof = () => {
      if (!socialProof) return null
      return (
        <div className={cn("mt-6 flex flex-wrap items-center gap-3 pt-2 text-xs", socialTextClass)}>
          <div className="flex items-center text-amber-400 gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Icon key={i} name="star" size={14} className="fill-amber-400 text-amber-400" />
            ))}
          </div>
          {socialProof.rating && (
            <span className={cn("font-bold", isDark ? 'text-white' : 'text-[var(--color-foreground)]')}>
              {socialProof.rating.toFixed(1)}
            </span>
          )}
          {socialProof.reviewCount && (
            <span>({socialProof.reviewCount}+ ulasan)</span>
          )}
          {socialProof.caption && (
            <span className={cn("hidden sm:inline border-l pl-3", isDark ? 'border-white/20 text-white/80' : 'border-[var(--color-border)] text-[var(--color-muted-foreground)]')}>
              {socialProof.caption}
            </span>
          )}
        </div>
      )
    }

    return (
      <section
        ref={ref}
        className={cn(
          'relative overflow-hidden border-b border-[var(--color-border)]',
          effectiveVariant === 'full-bleed' ? 'py-16 sm:py-20 lg:py-24 min-h-[460px] flex items-center bg-stone-950 text-white' : 'py-12 sm:py-16 lg:py-20',
          toneClasses,
          className
        )}
        {...props}
      >
        {/* Full-Bleed Background Layer (True Edge-to-Edge Without Inner Card Box) */}
        {effectiveVariant === 'full-bleed' && media?.src && (
          <>
            <img
              src={media.src}
              alt={media.alt || 'Hero background'}
              className="absolute inset-0 w-full h-full object-cover z-0"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-black/35 z-10"
              style={{ opacity: (media.overlayOpacity ?? 85) / 100 }}
            />
          </>
        )}

        <div className={cn('relative z-20 w-full', maxWidthClass)}>
          {/* =========================================================================
              VARIAN 1 & 2: SPLIT SCREEN (IMAGE ATAU CAROUSEL)
             ========================================================================= */}
          {(effectiveVariant === 'split-carousel' || effectiveVariant === 'split-image') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Kolom Kiri: Copy & CTA */}
              <div className="lg:col-span-6 min-w-0">
                {renderEyebrow()}
                <h1 className={cn("text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight leading-[1.18]", headingTextClass)}>
                  {effectiveHeadline}
                </h1>
                {description && (
                  <p className={cn("mt-4 text-sm sm:text-base leading-relaxed max-w-xl", descTextClass)}>
                    {description}
                  </p>
                )}
                {renderActions()}
                {renderSocialProof()}
              </div>

              {/* Kolom Kanan: Media Visual atau Carousel atau Custom MediaSlot */}
              <div className="lg:col-span-6 w-full min-w-0">
                {mediaSlot ? (
                  mediaSlot
                ) : effectiveVariant === 'split-carousel' && carousel?.slides?.length ? (
                  <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl ring-1 ring-[var(--color-border)] bg-[var(--color-card)] w-full">
                    <Carousel
                      loop
                      autoplay={carousel.autoplay !== false}
                      indicator={carousel.indicator ?? 'bar'}
                      className="w-full"
                    >
                      <CarouselContent>
                        {carousel.slides.map((slide) => (
                          <CarouselItem key={slide.id} className="basis-full">
                            <div className="relative overflow-hidden aspect-[16/10] w-full group">
                              <img
                                src={slide.image}
                                alt={slide.title || 'Product Slide'}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                              {(slide.title || slide.price) && (
                                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white flex items-end justify-between">
                                  <div>
                                    {slide.tag && <div className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider">{slide.tag}</div>}
                                    <h4 className="text-sm font-bold">{slide.title}</h4>
                                  </div>
                                  {slide.price && <div className="font-bold text-amber-300 text-sm">{slide.price}</div>}
                                </div>
                              )}
                            </div>
                          </CarouselItem>
                        ))}
                      </CarouselContent>
                    </Carousel>
                  </div>
                ) : media?.src ? (
                  <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl ring-1 ring-[var(--color-border)] bg-[var(--color-card)] w-full aspect-[16/10]">
                    <img
                      src={media.src}
                      alt={media.alt || 'Hero media'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {/* =========================================================================
              VARIAN 3: CENTERED (SAAS / KURSUS / DIGITAL)
             ========================================================================= */}
          {effectiveVariant === 'centered' && (
            <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
              {renderEyebrow()}
              <h1 className={cn("text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight", headingTextClass)}>
                {effectiveHeadline}
              </h1>
              {description && (
                <p className={cn("mt-5 text-sm sm:text-base leading-relaxed max-w-2xl", descTextClass)}>
                  {description}
                </p>
              )}
              {renderActions()}
              {renderSocialProof()}
              {actionSlot && <div className="mt-8 w-full">{actionSlot}</div>}
            </div>
          )}

          {/* =========================================================================
              VARIAN 4: COUNTDOWN (FLASH SALE / PRE-ORDER DEADLINE)
             ========================================================================= */}
          {effectiveVariant === 'countdown' && (
            <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
              {renderEyebrow()}
              <h1 className={cn("text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight", headingTextClass)}>
                {effectiveHeadline}
              </h1>
              {description && (
                <p className={cn("mt-4 text-sm sm:text-base leading-relaxed max-w-xl", descTextClass)}>
                  {description}
                </p>
              )}

              {/* Countdown Cards */}
              <div className="mt-8 flex flex-col items-center">
                {countdown?.urgencyText && (
                  <span className={cn("text-xs font-semibold uppercase tracking-wider mb-3", isDark ? "text-amber-400" : "text-[var(--color-primary)]")}>
                    {countdown.urgencyText}
                  </span>
                )}
                <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md w-full">
                  {[
                    { label: 'Hari', val: timeLeft.days },
                    { label: 'Jam', val: timeLeft.hours },
                    { label: 'Menit', val: timeLeft.minutes },
                    { label: 'Detik', val: timeLeft.seconds },
                  ].map((unit, i) => (
                    <div
                      key={i}
                      className={cn(
                        "p-3 sm:p-4 rounded-xl sm:rounded-2xl border shadow-xs flex flex-col items-center justify-center",
                        isDark ? "bg-white/10 border-white/20 text-white" : "bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-foreground)]"
                      )}
                    >
                      <span className="text-2xl sm:text-3xl font-extrabold font-mono">
                        {String(unit.val).padStart(2, '0')}
                      </span>
                      <span className={cn("text-[10px] sm:text-xs font-medium mt-0.5", isDark ? "text-white/70" : "text-[var(--color-muted-foreground)]")}>
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {renderActions()}
            </div>
          )}

          {/* =========================================================================
              VARIAN 5: SEARCH & CATEGORY PILLS (MARKETPLACE / KATALOG)
             ========================================================================= */}
          {effectiveVariant === 'search' && (
            <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
              {renderEyebrow()}
              <h1 className={cn("text-3xl sm:text-4xl font-extrabold tracking-tight", headingTextClass)}>
                {effectiveHeadline}
              </h1>
              {description && (
                <p className={cn("mt-3 text-sm max-w-lg", descTextClass)}>
                  {description}
                </p>
              )}

              {/* Action Slot (e.g. Search Bar) */}
              {actionSlot && <div className="mt-6 w-full max-w-xl">{actionSlot}</div>}

              {/* Quick Jump Category Pills */}
              {categoryPills && categoryPills.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  {categoryPills.map((pill) => (
                    <a
                      key={pill.id}
                      href={pill.href || '#'}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all shadow-xs",
                        isDark
                          ? "bg-white/10 border-white/20 text-white hover:bg-white/20"
                          : "bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                      )}
                    >
                      {pill.icon && <Icon name={pill.icon} size={12} />}
                      {pill.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =========================================================================
              VARIAN 6: FULL-BLEED (CONTENT INSIDE FULL VIEWPORT BANNER)
             ========================================================================= */}
          {effectiveVariant === 'full-bleed' && (
            <div className="max-w-xl text-white">
              {renderEyebrow()}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white">
                {effectiveHeadline}
              </h1>
              {description && (
                <p className="mt-4 text-sm sm:text-base text-white/90 leading-relaxed">
                  {description}
                </p>
              )}
              {renderActions()}
            </div>
          )}
        </div>
      </section>
    )
  }
)

Hero.displayName = 'Hero'
