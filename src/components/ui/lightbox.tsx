import React from 'react'
import { createPortal } from 'react-dom'
import { ButtonIcon } from './button-icon'
import { cn } from '../../lib/utils'

export interface LightboxProps {
  isOpen: boolean
  onClose: () => void
  images: string[]
  captions?: React.ReactNode[]
  initialIndex?: number
  className?: string
  arrowClassName?: string
  /** Jika true, artinya masih ada data lagi yang bisa dimuat dari server */
  hasMore?: boolean
  /** Trigger untuk memuat gambar/ulasan tambahan saat mentok di akhir galeri */
  onLoadMore?: () => void
}

export function Lightbox({ 
  isOpen, 
  onClose, 
  images = [], 
  captions,
  initialIndex = 0, 
  className, 
  arrowClassName,
  hasMore,
  onLoadMore 
}: LightboxProps) {
  const [currentIndex, setCurrentIndex] = React.useState(initialIndex)
  const [mounted, setMounted] = React.useState(false)
  const totalImages = images?.length || 0

  React.useEffect(() => {
    setMounted(true)
  }, [])

  React.useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex)
    }
  }, [isOpen, initialIndex])

  const handleNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    if (totalImages === 0) return
    
    if (currentIndex === totalImages - 1 && hasMore) {
      onLoadMore?.()
      // Do not loop if we are loading more, wait for new images to be added
    } else {
      setCurrentIndex((prev) => (prev + 1) % totalImages)
    }
  }

  const handlePrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    if (totalImages === 0) return
    setCurrentIndex((prev) => (prev - 1 + totalImages) % totalImages)
  }

  React.useEffect(() => {
    if (!isOpen || totalImages === 0) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') handleNext()
      if (e.key === 'ArrowLeft') handlePrev()
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, totalImages, onClose, hasMore, currentIndex])

  if (!isOpen || !mounted || totalImages === 0) return null

  return createPortal(
    <div 
      className={cn("fixed inset-0 z-[100] flex flex-col bg-black/80 backdrop-blur-sm text-white animate-in fade-in duration-300", className)}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      {/* Close Button Top Right */}
      <div className="absolute top-4 right-4 z-50">
        <ButtonIcon 
          icon="close" 
          onClick={(e) => { e.stopPropagation(); onClose() }} 
          variant="ghost" 
          className="text-white hover:text-white hover:bg-white/20 rounded-full"
        />
      </div>
      
      {/* Main Image Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 pb-0 overflow-hidden relative">
        <div className="relative w-full h-full flex items-center justify-center">
          <img 
            src={images[currentIndex]} 
            alt={`Image ${currentIndex + 1}`} 
            className="max-w-full max-h-full object-contain rounded-lg animate-in zoom-in-90 duration-300 ease-out"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        
        {totalImages > 1 && (
          <>
            <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
              <ButtonIcon 
                icon="chevronLeft" 
                onClick={(e) => { e.stopPropagation(); handlePrev() }} 
                variant="secondary" 
                className={cn("rounded-full shadow-lg opacity-70 hover:opacity-100", arrowClassName)}
              />
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10">
              <ButtonIcon 
                icon="chevronRight" 
                onClick={(e) => { e.stopPropagation(); handleNext() }} 
                variant="secondary" 
                className={cn("rounded-full shadow-lg opacity-70 hover:opacity-100", arrowClassName)}
              />
            </div>
          </>
        )}

        {/* Caption */}
        {captions && captions[currentIndex] && (
          <div 
            className="w-full flex-shrink-0 mt-4 max-w-4xl px-4 py-2 text-white" 
            onClick={(e) => e.stopPropagation()}
          >
            {captions[currentIndex]}
          </div>
        )}
      </div>

      {/* Thumbnails Row */}
      {totalImages > 1 && (
        <div 
          className="flex-shrink-0 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto p-4 w-full bg-black/20"
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx) }}
              className={cn(
                "w-16 h-16 sm:w-20 sm:h-20 rounded-md overflow-hidden border-2 transition-all shrink-0 bg-black/50 snap-center",
                idx === currentIndex ? "border-white opacity-100 scale-105" : "border-transparent opacity-50 hover:opacity-100"
              )}
            >
              <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body
  )
}
