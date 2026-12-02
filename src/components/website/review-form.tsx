import React from 'react'
import { cn } from '../../lib/utils'
import { RatingInput } from './rating'
import { Modal, ModalButtonAlternate } from '../ui/modal'
import { Button } from '../ui/button'
import { Icon } from '../../lib/icon'
import { toast } from '../ui/toast'

export interface ReviewFormProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onChange'> {
  productName?: string
  productImage?: string
  onSubmitReview?: (data: { rating: number, content: string, media: File[] }) => Promise<void> | void
  isSubmitting?: boolean
  onCancel?: () => void
  initialRating?: number
  /** Controlled rating value */
  rating?: number
  /** Callback for when rating changes */
  onRatingChange?: (rating: number) => void
  maxMediaSizeMB?: number
  maxMediaFiles?: number
  hideFooter?: boolean
  labels?: {
    productSubtitle?: string
    ratingLabel?: string
    contentLabel?: string
    contentPlaceholder?: string
    mediaLabel?: string
    submit?: string
    submitting?: string
    cancel?: string
    errorMaxFiles?: string
    errorMaxSize?: string
    errorInvalidType?: string
  }
}

const DEFAULT_LABELS = {
  productSubtitle: 'Berikan ulasan untuk produk ini',
  ratingLabel: 'Berapa bintang untuk produk ini?',
  contentLabel: 'Ulasan Anda',
  contentPlaceholder: 'Ceritakan pengalaman Anda menggunakan produk ini...',
  mediaLabel: 'Tambahkan Foto (Opsional)',
  submit: 'Kirim Ulasan',
  submitting: 'Mengirim...',
  cancel: 'Batal',
  errorMaxFiles: 'Maksimal jumlah foto adalah',
  errorMaxSize: 'Ukuran file maksimal adalah',
  errorInvalidType: 'Hanya format gambar yang diperbolehkan.'
}

export function ReviewForm({
  productName,
  productImage,
  onSubmitReview,
  isSubmitting,
  onCancel,
  initialRating = 0,
  rating: controlledRating,
  onRatingChange,
  maxMediaSizeMB = 2,
  maxMediaFiles = 5,
  hideFooter = false,
  labels: customLabels,
  className,
  ...props
}: ReviewFormProps) {
  const [internalRating, setInternalRating] = React.useState(initialRating)
  const isControlled = controlledRating !== undefined
  const rating = isControlled ? controlledRating : internalRating

  const setRating = (val: number) => {
    if (!isControlled) setInternalRating(val)
    onRatingChange?.(val)
  }

  const [content, setContent] = React.useState('')
  const [media, setMedia] = React.useState<File[]>([])

  const labels = { ...DEFAULT_LABELS, ...customLabels }
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      const validFiles: File[] = []

      for (const file of newFiles) {
        if (!file.type.startsWith('image/')) {
          toast.error(`${labels.errorInvalidType} (${file.name})`)
          continue
        }

        if (maxMediaSizeMB && file.size > maxMediaSizeMB * 1024 * 1024) {
          toast.error(`${labels.errorMaxSize} ${maxMediaSizeMB}MB: ${file.name}`)
          continue
        }

        validFiles.push(file)
      }

      setMedia(prev => {
        const total = prev.length + validFiles.length
        if (total > maxMediaFiles) {
          toast.error(`${labels.errorMaxFiles} ${maxMediaFiles}.`)
          return [...prev, ...validFiles].slice(0, maxMediaFiles)
        }
        return [...prev, ...validFiles]
      })
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeMedia = (index: number) => {
    setMedia(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (rating === 0) {
      toast.error(labels.ratingLabel || 'Harap beri rating bintang')
      return
    }
    if (onSubmitReview) {
      await onSubmitReview({ rating, content, media })
    }
  }

  return (
    <form className={cn("flex flex-col gap-6", className)} onSubmit={handleSubmit} {...props}>
      {(productName || productImage) && (
        <div className="flex items-center gap-4 pb-4 border-b border-[color:var(--color-border)]">
          {productImage && <img src={productImage} alt={productName} className="w-16 h-16 object-cover rounded-md border border-[color:var(--color-border)]" />}
          <div>
            <h4 className="font-semibold">{productName}</h4>
            <p className="text-sm text-[color:var(--color-muted-foreground)]">{labels.productSubtitle}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2 items-center text-center">
        <label className="text-sm font-medium">{labels.ratingLabel}</label>
        <RatingInput value={rating} onChange={setRating} size={40} />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="review-content" className="text-sm font-medium">{labels.contentLabel}</label>
        <textarea
          id="review-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={labels.contentPlaceholder}
          className="min-h-[120px] w-full rounded-md border border-[color:var(--color-input)] bg-[var(--color-input)] px-3 py-2 text-sm placeholder:text-[color:var(--color-muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-dimmy)] focus:border-[color:var(--color-primary)] transition-all resize-y"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">{labels.mediaLabel}</label>
        <div className="flex flex-wrap gap-2">
          {media.map((file, idx) => (
            <div key={idx} className="relative w-20 h-20 rounded-md overflow-hidden border border-[color:var(--color-border)] group checkerboard-bg">
              <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeMedia(idx)}
                className="absolute top-1 right-1 bg-black/60 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Icon name="close" size={14} />
              </button>
            </div>
          ))}
          {media.length < maxMediaFiles && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-20 h-20 rounded-md border-2 border-dashed border-[color:var(--color-border)] flex flex-col items-center justify-center text-[color:var(--color-muted-foreground)] hover:bg-[var(--color-muted)] hover:border-[color:var(--color-border-hover)] transition-all"
            >
              <Icon name="add" size={24} />
            </button>
          )}
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          multiple
          className="hidden"
        />
      </div>

      {!hideFooter && (
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-[color:var(--color-border)]">
          {onCancel && (
            <ModalButtonAlternate
              onClick={onCancel}
              disabled={isSubmitting}
            >
              {labels.cancel}
            </ModalButtonAlternate>
          )}
          <Button type="submit" size="default" className="w-full sm:w-auto" disabled={rating === 0 || isSubmitting}>
            {isSubmitting ? labels.submitting : labels.submit}
          </Button>
        </div>
      )}
    </form>
  )
}

export interface ReviewFormModalProps extends Omit<ReviewFormProps, 'onSubmitReview'> {
  isOpen: boolean
  onClose: () => void
  onSubmitReview?: (data: { rating: number, content: string, media: File[] }) => Promise<void> | void
  modalTitle?: string
}

export function ReviewFormModal({ isOpen, onClose, onSubmitReview, initialRating, modalTitle = 'Tulis Ulasan', ...props }: ReviewFormModalProps) {
  const [internalRating, setInternalRating] = React.useState(initialRating || 0)
  const formId = React.useId()
  const labels = { ...DEFAULT_LABELS, ...props.labels }

  React.useEffect(() => {
    if (isOpen) {
      setInternalRating(initialRating || 0)
    }
  }, [isOpen, initialRating])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={modalTitle}
      maxWidth="md"
      layout="header_body_footer"
      cancelButton
      cancelText={labels.cancel}
      body={
        <ReviewForm
          {...props}
          id={formId}
          hideFooter
          rating={internalRating}
          onRatingChange={setInternalRating}
          onCancel={onClose}
          onSubmitReview={async (data) => {
            if (onSubmitReview) await onSubmitReview(data)
            onClose()
          }}
        />
      }
      footer={
        <Button
          type="submit"
          form={formId}
          className="w-full sm:w-auto"
          disabled={internalRating === 0 || props.isSubmitting}
        >
          {props.isSubmitting ? labels.submitting : labels.submit}
        </Button>
      }
    />
  )
}

export interface QuickReviewProps extends React.HTMLAttributes<HTMLDivElement> {
  productName?: string
  productImage?: string
  onStarClick?: (rating: number) => void
  labels?: {
    title?: string
  }
}

export function QuickReview({
  productName,
  productImage,
  onStarClick,
  labels,
  className,
  ...props
}: QuickReviewProps) {
  return (
    <div className={cn("p-4 border border-[color:var(--color-border)] rounded-lg bg-[var(--color-background)] flex items-center justify-between gap-6 overflow-hidden", className)} {...props}>
      <div className="flex items-center gap-3 min-w-0">
        {productImage && (
          <img src={productImage} alt={productName} className="w-12 h-12 md:w-14 md:h-14 object-cover rounded-md shrink-0 border border-[color:var(--color-border)]" />
        )}
        <div className="min-w-0">
          <h4 className="font-semibold text-sm md:text-base text-[color:var(--color-foreground)]">{labels?.title || 'Bagaimana penilaian Anda?'}</h4>
          {productName && <p className="text-xs md:text-sm text-[color:var(--color-muted-foreground)] truncate">{productName}</p>}
        </div>
      </div>
      <div className="shrink-0">
        <RatingInput value={0} onChange={(val) => onStarClick?.(val)} size={28} />
      </div>
    </div>
  )
}

