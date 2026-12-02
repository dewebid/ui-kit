import * as React from "react"
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react"
import Autoplay from "embla-carousel-autoplay"
// Inline standard arrow SVG icons (eliminates 1,001 KiB @heroicons/react dependency)
const ArrowLeftIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
  </svg>
);
const ArrowRightIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
  </svg>
);
import { cn } from "../../lib/utils"
import { Button } from "../ui/button"

type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type ArrowPosition = 
  | 'split-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'top-right'
  | 'top-left'
  | 'top-center'

export type CarouselProps = {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  setApi?: (api: CarouselApi) => void
  /** Mengaktifkan putaran tanpa akhir */
  loop?: boolean
  /** Jenis indikator (dots, progress bar, atau angka) */
  indicator?: boolean | 'dot' | 'bar' | 'number'
  /** Array URL gambar untuk thumbnail. Jika ada, akan memunculkan deretan thumbnail klik-able di bawah slider. */
  thumbnails?: string[]
  /** Ukuran thumbnail */
  thumbnailSize?: "sm" | "md" | "lg"
  /** Aspek rasio thumbnail */
  thumbnailAspect?: "video" | "square" | "portrait"
  /** Memunculkan tombol panah */
  arrow?: boolean
  arrowIconLeft?: React.ReactNode
  arrowIconRight?: React.ReactNode
  arrowColor?: string
  arrowBackground?: string
  arrowX?: string | number
  arrowY?: string | number
  arrowPosition?: ArrowPosition
  /** Ukuran indikator */
  indicatorSize?: "sm" | "md" | "lg"
  /** Warna indikator (opsional) */
  indicatorColor?: string
  indicatorPosition?: "bottom-inside" | "bottom-outside" | "top-inside" | "top-outside"
  /** Memunculkan tooltip gambar saat indikator di-hover */
  indicatorPreview?: boolean
  /** Putar otomatis (Autoplay) */
  autoplay?: boolean
  autoplayInterval?: number
}

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: ReturnType<typeof useEmblaCarousel>[1]
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
  selectedIndex: number
  scrollSnaps: number[]
} & CarouselProps

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

export function useCarousel() {
  const context = React.useContext(CarouselContext)
  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }
  return context
}

export const Carousel = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & CarouselProps
>(
  (
    {
      opts,
      plugins,
      setApi,
      loop = false,
      indicator = false,
      thumbnails = [],
      thumbnailSize = "sm",
      thumbnailAspect = "video",
      arrow = false,
      arrowIconLeft,
      arrowIconRight,
      arrowColor,
      arrowBackground,
      arrowX,
      arrowY,
      arrowPosition = 'split-center',
      indicatorSize = 'sm',
      indicatorColor,
      indicatorPosition = 'bottom-inside',
      indicatorPreview = false,
      autoplay = false,
      autoplayInterval = 3000,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const finalPlugins = React.useMemo(() => {
      const arr = plugins ? (Array.isArray(plugins) ? plugins : [plugins]) : []
      if (autoplay) {
        arr.push(Autoplay({ delay: autoplayInterval, stopOnInteraction: true }))
      }
      return arr
    }, [plugins, autoplay, autoplayInterval])

    const [carouselRef, api] = useEmblaCarousel(
      {
        loop,
        ...opts,
      },
      finalPlugins
    )
    
    const [thumbRef, thumbApi] = useEmblaCarousel({
      containScroll: 'keepSnaps',
      dragFree: true,
    })

    const [canScrollPrev, setCanScrollPrev] = React.useState(false)
    const [canScrollNext, setCanScrollNext] = React.useState(false)
    const [selectedIndex, setSelectedIndex] = React.useState(0)
    const [scrollSnaps, setScrollSnaps] = React.useState<number[]>([])
    const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null)
    const [isDraggingIndicator, setIsDraggingIndicator] = React.useState(false)

    const onSelect = React.useCallback((api: CarouselApi) => {
      if (!api) return
      setCanScrollPrev(api.canScrollPrev())
      setCanScrollNext(api.canScrollNext())
      setSelectedIndex(api.selectedScrollSnap())
    }, [])

    const onThumbSelect = React.useCallback(() => {
      if (!api || !thumbApi) return
      thumbApi.scrollTo(api.selectedScrollSnap())
    }, [api, thumbApi])

    const scrollPrev = React.useCallback(() => {
      api?.scrollPrev()
    }, [api])

    const scrollNext = React.useCallback(() => {
      api?.scrollNext()
    }, [api])

    React.useEffect(() => {
      if (!api || !setApi) return
      setApi(api)
    }, [api, setApi])

    React.useEffect(() => {
      if (!api) return
      
      setScrollSnaps(api.scrollSnapList())
      onSelect(api)
      
      api.on("reInit", onSelect)
      api.on("select", onSelect)
      
      if (thumbnails.length > 0) {
        api.on("select", onThumbSelect)
      }

      return () => {
        api?.off("select", onSelect)
        api?.off("select", onThumbSelect)
      }
    }, [api, onSelect, onThumbSelect, thumbnails.length])

    const handleDragScrub = React.useCallback((e: React.PointerEvent<HTMLElement>) => {
      if (!api) return
      const rect = e.currentTarget.getBoundingClientRect()
      const x = e.clientX - rect.left
      const percentage = Math.max(0, Math.min(1, x / rect.width))
      const index = Math.round(percentage * (scrollSnaps.length - 1))
      api.scrollTo(index)
      setHoveredIndex(index)
    }, [api, scrollSnaps.length])

    const dragHandlers = React.useMemo(() => ({
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setIsDraggingIndicator(true)
        handleDragScrub(e)
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          handleDragScrub(e)
        }
      },
      onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
        e.currentTarget.releasePointerCapture(e.pointerId)
        setIsDraggingIndicator(false)
        setHoveredIndex(null)
      },
      onPointerCancel: (e: React.PointerEvent<HTMLElement>) => {
        e.currentTarget.releasePointerCapture(e.pointerId)
        setIsDraggingIndicator(false)
        setHoveredIndex(null)
      }
    }), [handleDragScrub])

    const renderIndicator = () => {
      if (!indicator) return null
      
      const isInside = indicatorPosition === "bottom-inside" || indicatorPosition === "top-inside"

      if (indicator === 'number') {
        return (
          <div className={cn(
            "flex pointer-events-none items-center",
            isInside ? "justify-end px-4" : "justify-center",
            indicatorPosition === "bottom-inside" && "absolute bottom-4 left-0 right-0 z-10",
            indicatorPosition === "top-inside" && "absolute top-4 left-0 right-0 z-10",
            (indicatorPosition === "bottom-outside" || indicatorPosition === "top-outside") && "w-full py-2"
          )}>
            <div 
              className="bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full pointer-events-auto cursor-pointer touch-pan-y active:scale-[0.95] transition-transform duration-200 select-none"
              {...dragHandlers}
            >
              {selectedIndex + 1} / {scrollSnaps.length}
            </div>
          </div>
        )
      }
      
      const dotSizes = {
        sm: { w: 0.375, h: 'h-1.5', wCls: 'w-1.5', barW: 1 }, // 6px and 16px in rem
        md: { w: 0.625, h: 'h-2.5', wCls: 'w-2.5', barW: 1.5 }, // 10px and 24px in rem
        lg: { w: 0.75, h: 'h-3', wCls: 'w-3', barW: 2 } // 12px and 32px in rem
      }
      
      const config = dotSizes[indicatorSize || 'sm']
      const gap = 0.5 // gap-2 = 0.5rem
      
      const activeWidth = indicator === 'bar' ? config.barW : config.w
      const offset = selectedIndex * (config.w + gap)

      const getDotCenterOffset = (index: number) => {
        let left = index * (config.w + gap)
        if (index > selectedIndex) {
          left += (activeWidth - config.w)
        }
        const width = index === selectedIndex ? activeWidth : config.w
        return left + (width / 2)
      }
      
      const tooltipOffset = hoveredIndex !== null ? getDotCenterOffset(hoveredIndex) : 0

      return (
        <div className={cn(
          "flex justify-center pointer-events-none items-center",
          indicatorPosition === "bottom-inside" && "absolute bottom-4 left-0 right-0 z-10",
          indicatorPosition === "top-inside" && "absolute top-4 left-0 right-0 z-10",
          (indicatorPosition === "bottom-outside" || indicatorPosition === "top-outside") && "w-full py-2"
        )}>
          <div 
            className="relative flex items-center gap-2 pointer-events-auto cursor-pointer touch-pan-y group/indicator select-none"
            {...dragHandlers}
          >
            {/* Background inactive dots */}
            {scrollSnaps.map((_, index) => {
              const isSelected = index === selectedIndex
              const dotW = isSelected ? activeWidth : config.w
              
              return (
                <button
                  key={index}
                  type="button"
                  onMouseEnter={() => !isDraggingIndicator && setHoveredIndex(index)}
                  onMouseLeave={() => !isDraggingIndicator && setHoveredIndex(null)}
                  className={cn(
                    "rounded-full transition-all duration-300 shrink-0 hover:scale-110 active:scale-90 relative",
                    config.h,
                    isSelected 
                      ? "opacity-0" 
                      : (indicatorColor ? "opacity-40 hover:opacity-70" : "bg-[var(--color-muted)] hover:bg-[var(--color-primary)]/50 opacity-60")
                  )}
                  style={{
                    width: `${dotW}rem`,
                    ...(indicatorColor && !isSelected ? { backgroundColor: indicatorColor } : {})
                  }}
                  onClick={() => api?.scrollTo(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              )
            })}
            
            {/* Active floating pill */}
            <div 
              className={cn(
                "absolute left-0 top-1/2 -translate-y-1/2 transform rounded-full transition-all duration-300 ease-out pointer-events-none group-active/indicator:scale-95",
                config.h,
                !indicatorColor && "bg-[var(--color-primary)]",
                indicator === 'dot' && "scale-110 group-active/indicator:scale-100"
              )}
              style={{
                width: `${activeWidth}rem`,
                '--tw-translate-x': `${offset}rem`,
                backgroundColor: indicatorColor,
              } as React.CSSProperties}
            />

            {/* Thumbnail Preview Tooltip (Single floating instance) */}
            {indicatorPreview && thumbnails && thumbnails.length > 0 && (
               <div 
                 className={cn(
                   "absolute left-0 w-24 aspect-video rounded-md overflow-hidden border border-[color:var(--color-border)] shadow-lg transition-all duration-200 pointer-events-none z-50 transform",
                   hoveredIndex !== null ? "opacity-100 scale-100" : "opacity-0 scale-95",
                   (indicatorPosition === 'top-inside' || indicatorPosition === 'top-outside') ? "top-full mt-2 origin-top" : "bottom-full mb-2 origin-bottom"
                 )}
                 style={{
                   '--tw-translate-x': `calc(${tooltipOffset}rem - 50%)`
                 } as React.CSSProperties}
               >
                  <img 
                    src={hoveredIndex !== null ? thumbnails[hoveredIndex] : thumbnails[0]} 
                    alt={`Preview ${hoveredIndex !== null ? hoveredIndex + 1 : 1}`} 
                    className="w-full h-full object-cover" 
                  />
               </div>
            )}
          </div>
        </div>
      )
    }

    return (
      <CarouselContext.Provider
        value={{
          carouselRef,
          api: api,
          opts,
          scrollPrev,
          scrollNext,
          canScrollPrev,
          canScrollNext,
          selectedIndex,
          scrollSnaps,
        }}
      >
        <div className={cn("flex flex-col gap-4", className)}>
          {indicatorPosition === "top-outside" && renderIndicator()}
          
          <div
            ref={ref}
            className="relative group/carousel w-full"
            role="region"
            aria-roledescription="carousel"
            {...props}
          >
            {children}
            
            {/* Auto Arrow Navigation */}
            {arrow && (
              <AutoCarouselNavigation 
                position={arrowPosition}
                iconLeft={arrowIconLeft}
                iconRight={arrowIconRight}
                color={arrowColor}
                background={arrowBackground}
                offsetX={arrowX}
                offsetY={arrowY}
              />
            )}
            
            {/* Overlay/Inside Indicator */}
            {(indicatorPosition === "bottom-inside" || indicatorPosition === "top-inside") && renderIndicator()}
          </div>
          
          {indicatorPosition === "bottom-outside" && renderIndicator()}

          {/* Thumbnails */}
          {thumbnails && thumbnails.length > 0 && (
            <div className="w-full overflow-hidden" ref={thumbRef}>
              <div className="flex -ml-2 touch-pan-y">
                {thumbnails.map((thumb, index) => {
                  let flexBasis = "flex-[0_0_20%] sm:flex-[0_0_15%] md:flex-[0_0_10%]"
                  if (thumbnailSize === "md") flexBasis = "flex-[0_0_25%] sm:flex-[0_0_20%] md:flex-[0_0_15%]"
                  if (thumbnailSize === "lg") flexBasis = "flex-[0_0_33.33%] sm:flex-[0_0_25%] md:flex-[0_0_20%]"
                  
                  let aspectCls = "aspect-video"
                  if (thumbnailAspect === "square") aspectCls = "aspect-square"
                  if (thumbnailAspect === "portrait") aspectCls = "aspect-[3/4]"
                  
                  return (
                    <div 
                      key={index} 
                      className={cn("min-w-0 pl-2", flexBasis)}
                    >
                      <button
                        type="button"
                        onClick={() => api?.scrollTo(index)}
                        className={cn(
                          "w-full rounded-md overflow-hidden border-2 transition-all",
                          aspectCls,
                          index === selectedIndex 
                            ? "border-[color:var(--color-primary)] opacity-100" 
                            : "border-transparent opacity-50 hover:opacity-100"
                        )}
                      >
                        <img src={thumb} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </CarouselContext.Provider>
    )
  }
)
Carousel.displayName = "Carousel"

// Komponen Pembantu untuk merender Navigasi Otomatis sesuai ArrowPosition
function AutoCarouselNavigation({ 
  position, 
  iconLeft, 
  iconRight, 
  color, 
  background, 
  offsetX, 
  offsetY 
}: { 
  position: ArrowPosition,
  iconLeft?: React.ReactNode,
  iconRight?: React.ReactNode,
  color?: string,
  background?: string,
  offsetX?: string | number,
  offsetY?: string | number,
}) {
  const { scrollPrev, scrollNext, canScrollPrev, canScrollNext } = useCarousel()
  
  // Custom Styles
  const customStyles: React.CSSProperties = {}
  if (color) customStyles.color = color
  if (background) customStyles.backgroundColor = background
  
  // Position Classes
  let containerClasses = "absolute z-10 flex gap-2"
  let leftBtnClasses = ""
  let rightBtnClasses = ""
  
  switch(position) {
    case 'split-center':
      containerClasses = "absolute inset-0 pointer-events-none"
      leftBtnClasses = "absolute top-1/2 -translate-y-1/2 left-4 pointer-events-auto"
      rightBtnClasses = "absolute top-1/2 -translate-y-1/2 right-4 pointer-events-auto"
      break;
    case 'bottom-right':
      containerClasses += " bottom-4 right-4"
      break;
    case 'bottom-left':
      containerClasses += " bottom-4 left-4"
      break;
    case 'bottom-center':
      containerClasses += " bottom-4 left-1/2 -translate-x-1/2"
      break;
    case 'top-right':
      containerClasses += " top-4 right-4"
      break;
    case 'top-left':
      containerClasses += " top-4 left-4"
      break;
    case 'top-center':
      containerClasses += " top-4 left-1/2 -translate-x-1/2"
      break;
  }

  // Adjust Custom Offsets (only applied to the container if not split-center)
  const offsetStyles: React.CSSProperties = {}
  if (position !== 'split-center') {
    if (offsetX !== undefined) {
      if (position.includes('right')) offsetStyles.right = offsetX
      if (position.includes('left')) offsetStyles.left = offsetX
    }
    if (offsetY !== undefined) {
      if (position.includes('bottom')) offsetStyles.bottom = offsetY
      if (position.includes('top')) offsetStyles.top = offsetY
    }
  }

  return (
    <div className={containerClasses} style={offsetStyles}>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        aria-label="Slide sebelumnya"
        className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center shadow-sm backdrop-blur-sm bg-background/80 hover:bg-background text-foreground [&>svg]:w-5 [&>svg]:h-5 transition-colors",
          leftBtnClasses
        )}
        style={customStyles}
        disabled={!canScrollPrev}
        onClick={scrollPrev}
      >
        {iconLeft || <ArrowLeftIcon className="stroke-2" />}
        <span className="sr-only">Slide sebelumnya</span>
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        aria-label="Slide berikutnya"
        className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center shadow-sm backdrop-blur-sm bg-background/80 hover:bg-background text-foreground [&>svg]:w-5 [&>svg]:h-5 transition-colors",
          rightBtnClasses
        )}
        style={customStyles}
        disabled={!canScrollNext}
        onClick={scrollNext}
      >
        {iconRight || <ArrowRightIcon className="stroke-2" />}
        <span className="sr-only">Slide berikutnya</span>
      </Button>
    </div>
  )
}

export const CarouselContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { carouselRef } = useCarousel()
  return (
    <div ref={carouselRef} className="overflow-hidden w-full h-full">
      <div
        ref={ref}
        className={cn("flex -ml-4 h-full", className)}
        {...props}
      />
    </div>
  )
})
CarouselContent.displayName = "CarouselContent"

export const CarouselItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      role="group"
      aria-roledescription="slide"
      className={cn("min-w-0 shrink-0 grow-0 basis-full pl-4", className)}
      {...props}
    />
  )
})
CarouselItem.displayName = "CarouselItem"

// Manual Arrows (tetap dipertahankan untuk kompatibilitas ke belakang atau posisi diluar carousel)
export const CarouselPrevious = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button>
>(({ className, variant = "secondary", size = "icon", ...props }, ref) => {
  const { scrollPrev, canScrollPrev } = useCarousel()
  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      className={cn(
        "absolute h-10 w-10 rounded-full -left-12 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm hover:bg-background shadow-sm transition-colors",
        className
      )}
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      {...props}
    >
      <ArrowLeftIcon className="h-5 w-5 stroke-2" />
      <span className="sr-only">Previous slide</span>
    </Button>
  )
})
CarouselPrevious.displayName = "CarouselPrevious"

export const CarouselNext = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button>
>(({ className, variant = "secondary", size = "icon", ...props }, ref) => {
  const { scrollNext, canScrollNext } = useCarousel()
  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      className={cn(
        "absolute h-10 w-10 rounded-full -right-12 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm hover:bg-background shadow-sm transition-colors",
        className
      )}
      disabled={!canScrollNext}
      onClick={scrollNext}
      {...props}
    >
      <ArrowRightIcon className="h-5 w-5 stroke-2" />
      <span className="sr-only">Next slide</span>
    </Button>
  )
})
CarouselNext.displayName = "CarouselNext"

