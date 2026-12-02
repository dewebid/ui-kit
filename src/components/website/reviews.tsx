import React from 'react'
import { cn } from '../../lib/utils'
import { Rating } from './rating'

import { SelectPill } from '../ui/form-advanced'

export interface ReviewFilterChip {
  id: string
  label: string
  count?: number
}

export interface ReviewSummaryProps extends React.HTMLAttributes<HTMLDivElement> {
  rating: number
  maxRating?: number
  filters?: ReviewFilterChip[]
  activeFilter?: string
  onFilterChange?: (id: string) => void
  locale?: string
}

export function ReviewSummary({
  rating,
  maxRating = 5,
  filters = [],
  activeFilter,
  onFilterChange,
  locale = 'id-ID',
  className,
  ...props
}: ReviewSummaryProps) {
  const formattedRating = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(rating)
  
  return (
    <div className={cn("flex flex-col md:flex-row gap-6 md:gap-8 items-start", className)} {...props}>
      {/* Left side: Rating score */}
      <div className="flex flex-col items-center min-w-[140px] shrink-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-3xl md:text-4xl font-bold text-[color:var(--color-foreground)] tracking-tight">{formattedRating}</span>
          <span className="text-sm text-[color:var(--color-muted-foreground)]">dari {maxRating}</span>
        </div>
        <Rating value={rating} maxValue={maxRating} template="stars" iconClassName="text-amber-500 fill-current w-5 h-5" />
      </div>

      {/* Right side: Filters */}
      {filters.length > 0 && (
        <div className="flex-1 flex flex-wrap gap-2 pt-2">
          {filters.map(f => (
            <SelectPill
              key={f.id}
              size="md"
              selected={activeFilter === f.id}
              onClick={() => onFilterChange?.(f.id)}
            >
              <span className="flex items-center gap-1 shrink-0 whitespace-nowrap">
                {f.label}
                {f.count !== undefined && <span className="opacity-70">({f.count})</span>}
              </span>
            </SelectPill>
          ))}
        </div>
      )}
    </div>
  )
}

import { Lightbox } from '../ui/lightbox'

import { FormatDate } from '../ui/format-date'

export interface ReviewMedia {
  id: string
  url: string
  type?: 'image' | 'video'
}

export interface ReviewItemData {
  id: string
  authorName: string
  authorAvatar?: string
  date: string | Date
  rating: number
  content?: string
  media?: ReviewMedia[]
  sellerReply?: {
    content: string
    date?: string | Date
    authorName?: string
  }
  helpfulCount?: number
  notHelpfulCount?: number
}

export interface ReviewItemProps extends React.HTMLAttributes<HTMLDivElement> {
  review: ReviewItemData
  locale?: string
  /** Handler ketika media diklik (biasanya untuk membuka Lightbox global) */
  onMediaClick?: (url: string) => void
  /** Format tanggal */
  dateFormat?: 'relative' | 'exact'
  /** Tampilkan tombol Membantu / Tidak Membantu */
  showHelpfulButtons?: boolean
  /** Handler ketika tombol membantu diklik */
  onHelpfulClick?: (reviewId: string, type: 'helpful' | 'notHelpful') => void
  /** Label untuk i18n */
  labels?: {
    helpful?: string
    notHelpful?: string
    sellerReply?: string
  }
}

export function ReviewItem({
  review,
  locale = 'id-ID',
  onMediaClick,
  dateFormat = 'relative',
  showHelpfulButtons = true,
  onHelpfulClick,
  labels = {
    helpful: 'Membantu',
    notHelpful: 'Tidak Membantu',
    sellerReply: 'Balasan Penjual'
  },
  className,
  ...props
}: ReviewItemProps) {
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
  }

  const formattedRating = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(review.rating)

  return (
    <div className={cn("py-6 border-b border-[color:var(--color-border)] last:border-0", className)} {...props}>
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 overflow-hidden">
          {review.authorAvatar ? (
            <img src={review.authorAvatar} alt={review.authorName} className="w-full h-full object-cover" />
          ) : (
            <span className="text-sm font-bold text-slate-500 dark:text-slate-400">{getInitials(review.authorName)}</span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h4 className="font-semibold text-[color:var(--color-foreground)]">{review.authorName}</h4>
              <FormatDate 
                value={review.date} 
                format={dateFormat === 'relative' ? 'relative' : 'date'} 
                locale={locale}
                className="text-xs text-[color:var(--color-muted-foreground)] mt-0.5 block" 
              />
            </div>
            <div className="flex items-center gap-1 text-amber-500 shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
              <span className="text-sm font-bold text-[color:var(--color-foreground)]">{formattedRating}</span>
            </div>
          </div>

          {review.content && (
            <p className="text-sm text-[color:var(--color-foreground)] leading-relaxed mb-3">
              {review.content}
            </p>
          )}

          {review.media && review.media.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2 mb-3">
              {review.media.map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => {
                    if (item.type !== 'video') {
                      onMediaClick?.(item.url)
                    }
                  }}
                  className="w-16 h-16 md:w-20 md:h-20 rounded-md overflow-hidden bg-[var(--color-secondary)] border border-[color:var(--color-border)] cursor-pointer hover:opacity-90 transition-opacity shrink-0"
                >
                  <img src={item.url} alt="Review media" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}

          {review.sellerReply && (
            <div className="mt-4 p-4 rounded-lg bg-[var(--color-muted)] border border-[color:var(--color-border)] text-sm">
              <div className="font-semibold text-[color:var(--color-foreground)] mb-1">
                {review.sellerReply.authorName || labels.sellerReply}
              </div>
              <p className="text-[color:var(--color-muted-foreground)] mb-2 leading-relaxed">
                {review.sellerReply.content}
              </p>
              {review.sellerReply.date && (
                <FormatDate 
                  value={review.sellerReply.date} 
                  format={dateFormat === 'relative' ? 'relative' : 'date'} 
                  locale={locale}
                  className="text-[11px] text-[color:var(--color-muted-foreground)] block" 
                />
              )}
            </div>
          )}

          {showHelpfulButtons && (review.helpfulCount !== undefined || review.notHelpfulCount !== undefined || onHelpfulClick) && (
            <div className="flex items-center gap-4 mt-4">
              <button 
                type="button"
                onClick={() => onHelpfulClick?.(review.id, 'helpful')}
                className="flex items-center gap-1.5 text-xs text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-foreground)] transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"/></svg>
                {review.helpfulCount !== undefined && review.helpfulCount > 0 ? review.helpfulCount : ''} {labels.helpful}
              </button>
              <button 
                type="button"
                onClick={() => onHelpfulClick?.(review.id, 'notHelpful')}
                className="flex items-center gap-1.5 text-xs text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-foreground)] transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22h0a3.13 3.13 0 0 1-3-3.88Z"/></svg>
                {review.notHelpfulCount !== undefined && review.notHelpfulCount > 0 ? review.notHelpfulCount : ''}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

import { Button } from '../ui/button'

export interface ReviewListProps extends React.HTMLAttributes<HTMLDivElement> {
  summary?: React.ReactNode
  reviews: ReviewItemData[]
  emptyMessage?: string
  locale?: string
  /** Mode memuat data selanjutnya */
  paginationMode?: 'pagination' | 'loadMore' | 'none'
  /** Halaman saat ini (aktif) */
  currentPage?: number
  /** Total seluruh halaman (untuk mode pagination) */
  totalPages?: number
  /** Indikator loading saat mengambil data ulasan baru */
  isLoadingNext?: boolean
  /** Aksi saat halaman berpindah atau Load More diklik */
  onPageChange?: (page: number) => void
  /** Teks kustom untuk tombol Load More (default: "Muat Lebih Banyak") */
  loadMoreLabel?: string
  /** Format tanggal: 'relative' (2 hari lalu) atau 'exact' (12 Agt 2026) */
  dateFormat?: 'relative' | 'exact'
  /** Tampilkan tombol Membantu / Tidak Membantu di tiap ulasan */
  showHelpfulButtons?: boolean
  /** Handler ketika tombol membantu diklik */
  onHelpfulClick?: (reviewId: string, type: 'helpful' | 'notHelpful') => void
  /** Label teks kustom untuk i18n */
  labels?: {
    emptyMessage?: string
    loadMore?: string
    loading?: string
    prev?: string
    next?: string
    pageInfo?: (current: number, total: number) => React.ReactNode
    helpful?: string
    notHelpful?: string
    sellerReply?: string
  }
}

export function ReviewList({
  summary,
  reviews,
  emptyMessage = 'Belum ada ulasan.',
  locale = 'id-ID',
  paginationMode = 'none',
  currentPage = 1,
  totalPages = 1,
  isLoadingNext = false,
  onPageChange,
  loadMoreLabel = 'Muat Lebih Banyak',
  dateFormat = 'relative',
  labels,
  className,
  ...props
}: ReviewListProps) {
  const [isLightboxOpen, setIsLightboxOpen] = React.useState(false)
  const [lightboxIndex, setLightboxIndex] = React.useState(0)

  const lbl = {
    emptyMessage: emptyMessage,
    loadMore: loadMoreLabel,
    loading: 'Memuat...',
    prev: 'Sebelumnya',
    next: 'Selanjutnya',
    pageInfo: (c: number, t: number) => `Hal ${c} dari ${t}`,
    ...labels
  }

  // Kumpulkan semua media gambar dari seluruh ulasan untuk global lightbox
  const allImages = React.useMemo(() => {
    return reviews.flatMap(r => r.media?.filter(m => m.type !== 'video').map(m => m.url) || [])
  }, [reviews])

  const allCaptions = React.useMemo(() => {
    return reviews.flatMap(r => {
      const mediaCount = r.media?.filter(m => m.type !== 'video').length || 0
      if (mediaCount === 0) return []
      
      const caption = (
        <div className="text-sm text-left">
          <p className="font-semibold text-white">
            {r.authorName} <span className="opacity-50 font-normal mx-1">&bull;</span> <FormatDate value={r.date} format={dateFormat === 'relative' ? 'relative' : 'date'} locale={locale} />
          </p>
          {r.content && (
            <p className="mt-2 line-clamp-3 md:line-clamp-none text-white/90">
              {r.content}
            </p>
          )}
        </div>
      )
      
      return Array(mediaCount).fill(caption)
    })
  }, [reviews, locale, dateFormat])

  let imageCounter = 0

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {summary && (
        <div className="mb-2">
          {summary}
        </div>
      )}

      <div className="flex flex-col gap-4">
        {reviews.length > 0 ? (
          reviews.map((review) => {
            imageCounter += review.media?.filter(m => m.type !== 'video').length || 0

            return (
              <ReviewItem 
                key={review.id} 
                review={review} 
                locale={locale} 
                dateFormat={dateFormat}
                showHelpfulButtons={props.showHelpfulButtons}
                onHelpfulClick={props.onHelpfulClick}
                labels={{
                  helpful: labels?.helpful,
                  notHelpful: labels?.notHelpful,
                  sellerReply: labels?.sellerReply
                }}
                onMediaClick={(url) => {
                  const idx = allImages.indexOf(url)
                  if (idx !== -1) {
                    setLightboxIndex(idx)
                    setIsLightboxOpen(true)
                  }
                }}
              />
            )
          })
        ) : (
          <div className="py-12 text-center text-[color:var(--color-muted-foreground)]">
            {lbl.emptyMessage}
          </div>
        )}
      </div>

      {reviews.length > 0 && paginationMode !== 'none' && (
        <div className="mt-8 flex justify-center">
          {paginationMode === 'loadMore' && currentPage < totalPages && (
            <Button 
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(currentPage + 1)}
              disabled={isLoadingNext}
            >
              {isLoadingNext ? lbl.loading : lbl.loadMore}
            </Button>
          )}

          {paginationMode === 'pagination' && totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => onPageChange?.(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1 || isLoadingNext}
              >
                {lbl.prev}
              </Button>
              <span className="text-sm font-medium mx-2">
                {lbl.pageInfo(currentPage, totalPages)}
              </span>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => onPageChange?.(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages || isLoadingNext}
              >
                {lbl.next}
              </Button>
            </div>
          )}
        </div>
      )}

      <Lightbox 
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        images={allImages}
        captions={allCaptions}
        initialIndex={lightboxIndex}
        hasMore={paginationMode === 'loadMore' && currentPage < totalPages}
        onLoadMore={() => {
          if (!isLoadingNext) {
            onPageChange?.(currentPage + 1)
          }
        }}
      />
    </div>
  )
}

export interface ReviewCardData {
  id: string
  authorName: string
  authorRole?: string
  authorAvatar?: string
  rating: number
  content: string
  badge?: string
}

export interface ReviewCardProps extends React.HTMLAttributes<HTMLDivElement> {
  review: ReviewCardData
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
}

/**
 * Kartu testimoni/ulasan ringkas untuk Home Page & Landing Page Showcase.
 * Generik, memakai semantic design tokens penuh (@deweb/ui-kit).
 */
export function ReviewCard({
  review,
  radius = 'md',
  className,
  ...props
}: ReviewCardProps) {
  const radiusClass = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
  }[radius]

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase()

  return (
    <div
      className={cn(
        'bg-[var(--color-card)] border border-[color:var(--color-border)] p-6 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow h-full',
        radiusClass,
        className
      )}
      {...props}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Rating
            value={review.rating}
            maxValue={5}
            template="stars"
            iconClassName="text-amber-500 fill-current w-4 h-4"
          />
          {review.badge && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-sm bg-[var(--color-primary)]/10 text-[color:var(--color-primary)]">
              {review.badge}
            </span>
          )}
        </div>

        <p className="text-sm text-[color:var(--color-muted-foreground)] italic leading-relaxed">
          &ldquo;{review.content}&rdquo;
        </p>
      </div>

      <div className="flex items-center gap-3 pt-3 border-t border-[color:var(--color-border)]/60">
        <div className="w-9 h-9 rounded-full bg-[var(--color-primary)]/10 text-[color:var(--color-primary)] flex items-center justify-center shrink-0 overflow-hidden text-xs font-bold">
          {review.authorAvatar ? (
            <img src={review.authorAvatar} alt={review.authorName} className="w-full h-full object-cover" />
          ) : (
            getInitials(review.authorName)
          )}
        </div>
        <div className="min-w-0">
          <div className="font-semibold text-sm text-[color:var(--color-foreground)] truncate">
            {review.authorName}
          </div>
          {review.authorRole && (
            <div className="text-xs text-[color:var(--color-muted-foreground)] truncate">
              {review.authorRole}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export interface ReviewGridProps extends React.HTMLAttributes<HTMLDivElement> {
  reviews: ReviewCardData[]
  columns?: 2 | 3 | 4
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
}

/**
 * Grid kartu testimoni siap pakai untuk Home Page / Landing Page.
 */
export function ReviewGrid({
  reviews,
  columns = 3,
  radius = 'md',
  className,
  ...props
}: ReviewGridProps) {
  const colsClass = {
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  }[columns]

  return (
    <div className={cn('grid gap-6', colsClass, className)} {...props}>
      {reviews.map((item) => (
        <ReviewCard key={item.id} review={item} radius={radius} />
      ))}
    </div>
  )
}

