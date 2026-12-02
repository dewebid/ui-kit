import React, { useState } from 'react'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { Icon } from '../../lib/icon'
import { Carousel, CarouselContent, CarouselItem } from '../website/carousel'
import { ProductSwatches, FavoriteButton, type ProductData, type ProductVariant } from './catalogue'
import { SelectPill } from '../ui/form-advanced'
import { Lightbox } from '../ui/lightbox'
import { Tabs, TabList, Tab, TabPanels, TabPanel } from '../ui/tabs'
import { Accordion } from '../ui/accordion'
import { Input } from '../ui/input'
import { Price } from './price'
import { Rating } from './rating'

export interface ProductDetailData extends ProductData {
  images?: string[]
  sizes?: string[]
  tabs?: { id: string; title: React.ReactNode; content: React.ReactNode }[]
}

export interface ProductProps {
  product: ProductDetailData
  onAddToCart?: (qty: number, variant?: ProductVariant) => void
  onBuyNow?: (qty: number, variant?: ProductVariant) => void
  onFavoriteToggle?: (isFav: boolean) => void
  isFavorite?: boolean
  className?: string
  locale?: string
  imageFit?: 'cover' | 'contain' | 'auto'
  imageAspectRatio?: 'square' | 'video' | 'auto'
  template?: 'carousel' | 'masonry'
  columns?: 1 | 2
  imageColumnWidth?: number // percentage (1-100)
  tabsPosition?: 'bottom' | 'info'
  qtyRadius?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
  labels?: {
    readMore?: string
    showLess?: string
  }
}

export function Product({
  product,
  onAddToCart,
  onBuyNow,
  onFavoriteToggle,
  isFavorite = false,
  className = '',
  locale = 'id-ID',
  imageFit = 'contain',
  imageAspectRatio = 'square',
  template = 'carousel',
  columns = 2,
  imageColumnWidth = 50,
  tabsPosition = 'bottom',
  qtyRadius,
  labels
}: ProductProps) {
  const [activeVariant, setActiveVariant] = useState<ProductVariant | undefined>(product.variants?.[0])
  const [activeSize, setActiveSize] = useState<string | undefined>(product.sizes?.[0])
  const [quantity, setQuantity] = useState(1)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [isDescExpanded, setIsDescExpanded] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [carouselApi, setCarouselApi] = useState<any>(null)
  const [fav, setFav] = useState<boolean>(isFavorite ?? false)

  React.useEffect(() => {
    if (isFavorite !== undefined) {
      setFav(isFavorite)
    }
  }, [isFavorite])



  // Construct images array
  const allImages = product.images || [product.image]

  React.useEffect(() => {
    if (!carouselApi) return
    const onSelect = () => {
      setActiveImageIndex(carouselApi.selectedScrollSnap())
    }
    carouselApi.on("select", onSelect)
    return () => {
      carouselApi.off("select", onSelect)
    }
  }, [carouselApi])

  const gridId = React.useId().replace(/:/g, '')

  return (
    <>
      <style>{`
        @media (min-width: 768px) {
          .pd-grid-${gridId} {
            grid-template-columns: ${columns === 2 ? `${imageColumnWidth}% minmax(0, 1fr)` : 'minmax(0, 1fr)'};
          }
        }
      `}</style>
      <div className={cn(`grid grid-cols-1 gap-8 lg:gap-12 pd-grid-${gridId}`, className)}>
        {/* Left Column: Images */}
        <div className={cn("flex flex-col gap-4", template === 'masonry' && "block")}>
          {template === 'masonry' ? (
            <div className="columns-1 md:columns-2 gap-4">
              {allImages.map((img, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "relative w-full rounded-2xl overflow-hidden cursor-zoom-in group break-inside-avoid mb-4",
                    imageFit === 'contain' ? "bg-[var(--color-secondary)]/10" : "bg-transparent"
                  )}
                  onClick={() => {
                    setActiveImageIndex(idx)
                    setLightboxOpen(true)
                  }}
                >
                  <img
                    src={img}
                    alt={`${product.title} ${idx + 1}`}
                    className={cn(
                      "w-full h-auto mix-blend-multiply dark:mix-blend-normal hover:scale-105 transition-transform duration-300",
                      imageFit === 'cover' && "object-cover",
                      imageFit === 'contain' && "object-contain"
                    )}
                  />
                </div>
              ))}
            </div>
          ) : (
            <Carousel
              setApi={setCarouselApi}
              opts={{ loop: true }}
              thumbnails={allImages}
              thumbnailSize="md"
              thumbnailAspect="square"
              indicator="dot"
              indicatorPosition="bottom-inside"
              indicatorPreview={true}
              arrow={true}
              className="w-full"
            >
              <CarouselContent>
                {allImages.map((img, idx) => (
                  <CarouselItem key={idx} className="basis-full">
                    <div
                      className={cn(
                        "relative w-full rounded-2xl overflow-hidden cursor-zoom-in group flex items-center justify-center",
                        imageAspectRatio === 'square' && "aspect-square",
                        imageAspectRatio === 'video' && "aspect-video",
                        imageFit === 'contain' ? "bg-[var(--color-secondary)]/10" : "bg-transparent"
                      )}
                      onClick={() => setLightboxOpen(true)}
                    >
                      <img
                        src={img}
                        alt={`${product.title} ${idx + 1}`}
                        className={cn(
                          "w-full mix-blend-multiply dark:mix-blend-normal",
                          imageFit === 'cover' && "h-full object-cover",
                          imageFit === 'contain' && "h-full object-contain",
                          imageFit === 'auto' && "h-auto object-contain",
                          imageAspectRatio === 'auto' && "max-h-[70vh]"
                        )}
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          )}
        </div>

        {/* Right Column: Info */}
        <div data-slot="product-right-column" className={cn("flex flex-col", (template === 'masonry' && columns === 2) && "md:sticky md:top-6 h-fit")}>
          <div data-slot="product-title-area">
            {product.brand && (
              <span className="block text-sm uppercase font-bold text-[color:var(--color-muted-foreground)] tracking-wider mb-1 leading-none">
                {product.brand}
              </span>
            )}

            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-[color:var(--color-foreground)] mb-3 leading-tight">
              {product.title}
            </h1>

            {product.badge && (
              <div className="mb-4">
                <span className="inline-block bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)] text-xs font-bold px-3 py-1.5 rounded-sm uppercase tracking-wider shadow-sm">
                  {product.badge}
                </span>
              </div>
            )}
          </div>

          <div data-slot="product-rating-area" className="flex items-center justify-between mb-4">
            <Rating 
              value={product.rating}
              reviews={product.reviews}
              template="compact"
              reviewsFormat="compact"
              locale={locale}
            />

            <div className="flex gap-4">
              <FavoriteButton 
                variant="subtle" 
                size="md" 
                isFavorite={fav} 
                onChange={(nextFav) => {
                  setFav(nextFav)
                  onFavoriteToggle?.(nextFav)
                }} 
              />
            </div>
          </div>

          <div data-slot="product-price-area" className="mb-4">
            <Price 
              price={product.price}
              originalPrice={product.originalPrice}
              locale={locale}
              template="vertical"
              size="xl"
              showDiscount={true}
              discountLabel="Hemat"
            />
          </div>

          <div data-slot="product-description-area">
            {product.description && (
              <div className="mb-5">
                <p 
                  className={cn(
                    "text-sm text-[color:var(--color-muted-foreground)] leading-relaxed transition-all",
                    !isDescExpanded && "line-clamp-3 md:line-clamp-none"
                  )}
                >
                  {product.description}
                </p>
                <button 
                  className="md:hidden mt-1 text-sm font-semibold text-[color:var(--color-primary)] hover:underline"
                  onClick={() => setIsDescExpanded(!isDescExpanded)}
                >
                  {isDescExpanded ? (labels?.showLess || 'Sembunyikan') : (labels?.readMore || 'Selengkapnya')}
                </button>
              </div>
            )}

            <div className="w-full h-px bg-[var(--color-border)] mb-5" />
          </div>

          {product.variants && (
            <div data-slot="product-variants-area" className="mb-5">
              <h3 className="text-sm font-semibold text-[color:var(--color-foreground)] mb-3">
                Warna: <span className="text-[color:var(--color-muted-foreground)] font-normal ml-1">{activeVariant?.name || 'Pilih Warna'}</span>
              </h3>
              <ProductSwatches
                variants={product.variants}
                activeId={activeVariant?.id}
                onChange={(variant) => {
                  setActiveVariant(variant)
                  // Also update image
                  if (variant.image) {
                    const idx = allImages.findIndex(img => img === variant.image)
                    if (idx !== -1) {
                      setActiveImageIndex(idx)
                    }
                  }
                }}
                size="md"
                gap="gap-2"
                maxVisible={10}
              />
            </div>
          )}

          {product.sizes && product.sizes.length > 0 && (
            <div data-slot="product-sizes-area" className="mb-5">
              <h3 className="text-sm font-semibold text-[color:var(--color-foreground)] mb-3">
                Ukuran: <span className="text-[color:var(--color-muted-foreground)] font-normal ml-1">{activeSize || 'Pilih Ukuran'}</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <SelectPill
                    key={size}
                    selected={activeSize === size}
                    disabled={size === 'XL'}
                    onClick={() => setActiveSize(size)}
                    className="h-8"
                  >
                    {size}
                  </SelectPill>
                ))}
              </div>
            </div>
          )}

          <div data-slot="product-qty-area" className="mb-6">
            <h3 className="text-sm font-semibold text-[color:var(--color-foreground)] mb-3">
              Qty
            </h3>
            <div className="w-32">
              <Input
                type="text"
                inputMode="numeric"
                inputClassName="text-center font-medium"
                radius={qtyRadius as any}
                value={quantity === 0 ? '' : new Intl.NumberFormat(locale).format(quantity)}
                onChange={(e) => {
                  const rawValue = e.target.value.replace(/\D/g, '');
                  let val = parseInt(rawValue, 10);
                  if (isNaN(val)) val = 0;
                  setQuantity(activeVariant?.stock ? Math.min(val, activeVariant.stock) : val);
                }}
                onBlur={() => {
                  if (quantity < 1) setQuantity(1);
                }}
                buttonInsideLeft={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="text-[color:var(--color-text-color)] w-9"
                  >
                    <Icon name="minus" size={16} />
                  </Button>
                }
                buttonInsideRight={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setQuantity(quantity + 1)}
                    disabled={activeVariant?.stock ? quantity >= activeVariant.stock : false}
                    className="text-[color:var(--color-text-color)] w-9"
                  >
                    <Icon name="plus" size={16} />
                  </Button>
                }
              />
            </div>
          </div>

          <div data-slot="product-actions-area" className="hidden md:flex flex-row gap-2 mt-auto mb-6">
            <Button
              className="flex-1 shadow-sm px-4"
              onClick={() => onAddToCart?.(quantity, activeVariant)}
            >
              <Icon name="shoppingCart" size={18} className="mr-2 shrink-0" />
              <span className="truncate text-sm font-medium">Keranjang</span>
            </Button>
            <Button
              variant="outline"
              className="flex-1 px-4"
              onClick={() => onBuyNow?.(quantity, activeVariant)}
            >
              <span className="truncate text-sm font-medium">Beli Sekarang</span>
            </Button>
          </div>

          {product.tabs && product.tabs.length > 0 && tabsPosition === 'info' && (
            <div className="mb-5 mt-2">
              <Accordion
                items={product.tabs.map(tab => ({ ...tab, title: <span className="text-sm font-semibold text-[color:var(--color-foreground)]">{tab.title}</span> }))}
                animation="slide"
                collapsible="single"
              />
            </div>
          )}
        </div>

        <Lightbox
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          images={allImages}
          initialIndex={activeImageIndex}
        />
      </div>

      {/* Row 2: Bottom Tabs */}
      {product.tabs && product.tabs.length > 0 && tabsPosition === 'bottom' && (
        <div className={cn("mt-2 md:mt-6 w-full", className)}>
          <h2 className="sr-only">Informasi Tambahan Produk</h2>
          {/* Desktop Tabs */}
          <div className="hidden md:block">
            <Tabs effect="underline-sweep" transition="fade">
              <TabList className="justify-center">
                {product.tabs.map((tab) => (
                  <Tab key={tab.id}><span className="text-sm font-semibold">{tab.title}</span></Tab>
                ))}
              </TabList>
              <TabPanels>
                {product.tabs.map((tab) => (
                  <TabPanel key={tab.id} className="pt-6">
                    {tab.content}
                  </TabPanel>
                ))}
              </TabPanels>
            </Tabs>
          </div>
          {/* Mobile Accordion */}
          <div className="md:hidden">
            <Accordion
              items={product.tabs.map(tab => ({ ...tab, title: <span className="text-sm font-semibold text-[color:var(--color-foreground)]">{tab.title}</span> }))}
              animation="slide"
              collapsible="single"
            />
          </div>
        </div>
      )}

      {/* Spacer for fixed mobile action bar */}
      <div className="h-20 md:hidden" />

      {/* Mobile Fixed Action Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 w-full bg-[var(--color-background)] p-4 border-t border-[color:var(--color-border)] shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.05)] flex flex-row gap-2">
        <Button
          className="flex-1 shadow-sm px-2 sm:px-4"
          onClick={() => onAddToCart?.(quantity, activeVariant)}
        >
          <Icon name="shoppingCart" size={18} className="mr-1 sm:mr-2 shrink-0" />
          <span className="truncate text-xs sm:text-sm font-medium">Keranjang</span>
        </Button>
        <Button
          variant="outline"
          className="flex-1 px-2 sm:px-4"
          onClick={() => onBuyNow?.(quantity, activeVariant)}
        >
          <span className="truncate text-xs sm:text-sm font-medium">Beli Sekarang</span>
        </Button>
      </div>
    </>
  )
}

