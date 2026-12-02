import React from 'react'
import { cn } from '../../lib/utils'
import { SelectGroup } from '../ui/form'
import { Button } from '../ui/button'
import { Rating } from './rating'
import { SelectColor } from '../ui/form-advanced'
import { Animated } from '../effect/element-animation'
import { Heart, ShoppingBag } from 'lucide-react'
import { PortalTooltip } from '../ui/tooltip'

export type ProductTemplate = 'grid' | 'list'
export type ProductVariantStyle = 'detailed' | 'simple'
export type BadgeVariantType = 'glass' | 'primary' | 'secondary' | 'neutral' | 'accent' | 'danger' | 'warning' | 'success'

export const BADGE_VARIANT_STYLES: Record<BadgeVariantType, string> = {
  glass: "bg-black/45 dark:bg-black/65 backdrop-blur-md text-white/95 border border-white/20 shadow-xs",
  primary: "bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)]",
  secondary: "bg-[var(--color-secondary)] text-[color:var(--color-secondary-foreground)]",
  neutral: "bg-zinc-800 text-zinc-100 dark:bg-zinc-700 dark:text-zinc-100 border border-zinc-700/50",
  accent: "bg-[var(--color-accent)] text-[color:var(--color-accent-foreground)]",
  danger: "bg-[var(--color-destructive)] text-[color:var(--color-destructive-foreground)]",
  warning: "bg-amber-500 text-white",
  success: "bg-emerald-600 text-white",
}

export interface ProductVariant {
  id: string
  color: string // Hex code like '#FF0000', or valid CSS color
  image?: string // Specific image when this variant is selected
  name?: string // Name of the color, e.g. "Merah"
  stock?: number // Stock for this variant. If 0, considered Out of Stock
  imageUrl?: string // Texture/gradient image background for the swatch
}

export interface ProductData {
  id: string | number
  image: string
  title: string
  price: number
  originalPrice?: number
  badge?: string
  badgeVariant?: BadgeVariantType
  badgeColor?: string
  brand?: string
  category?: string
  rating?: number
  reviews?: number
  description?: string
  variants?: ProductVariant[]
}

export interface ProductCardProps {
  product: ProductData
  template?: ProductTemplate
  variant?: ProductVariantStyle
  actionVariant?: 'solid' | 'soft' | 'outline' | 'ghost'
  actionLayout?: 'auto' | 'button' | 'icon'
  badgeVariant?: BadgeVariantType
  badgeColor?: string
  className?: string
  onClick?: () => void
  onAddToCart?: (product: ProductData, e: React.MouseEvent) => void
  onFavoriteToggle?: (product: ProductData, isFavorite: boolean, e: React.MouseEvent) => void
  isFavorite?: boolean
  locale?: string
  labels?: {
    sold?: string
    addToFavorites?: string
    addToCart?: string
  }
  showBadge?: boolean
  showFavorite?: boolean
  showCategory?: boolean
  showTitle?: boolean
  showPrice?: boolean
  showOriginalPrice?: boolean
  showAction?: boolean
  showRating?: boolean
  showSwatches?: boolean
}

/* =================================================================================
 * FAVORITE / WISHLIST BUTTON (Reusable with Sparkle + Solid Red Fill)
 * ================================================================================= */

export interface FavoriteButtonProps {
  isFavorite?: boolean
  defaultFavorite?: boolean
  onChange?: (isFav: boolean, e: React.MouseEvent) => void
  size?: 'sm' | 'md' | 'lg'
  variant?: 'floating' | 'subtle' | 'ghost'
  title?: string
  className?: string
}

export function FavoriteButton({
  isFavorite,
  defaultFavorite = false,
  onChange,
  size = 'md',
  variant = 'ghost',
  title = 'Tambah ke Favorit',
  className
}: FavoriteButtonProps) {
  const [internalFav, setInternalFav] = React.useState<boolean>(defaultFavorite)
  const isControlled = isFavorite !== undefined
  const active = isControlled ? isFavorite : internalFav

  const sizeClasses = {
    sm: "w-7 h-7 p-1",
    md: "w-8 h-8 p-1.5",
    lg: "w-10 h-10 p-2"
  }

  const iconSizes = {
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-5 h-5"
  }

  const variantClasses = {
    floating: "rounded-full bg-white/95 dark:bg-zinc-850/95 shadow-sm border border-[color:var(--color-border)]/50 backdrop-blur-xs hover:scale-110 active:scale-90 transition-all",
    subtle: "rounded-full bg-[var(--color-secondary)]/50 hover:bg-[var(--color-secondary)] hover:scale-105 active:scale-95 transition-all",
    ghost: "rounded-full hover:bg-[var(--color-secondary)]/40 hover:scale-110 active:scale-90 transition-all"
  }

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    const nextState = !active
    if (!isControlled) {
      setInternalFav(nextState)
    }
    onChange?.(nextState, e)
  }

  return (
    <div 
      onClick={handleClick} 
      title={title}
      className={cn("inline-flex items-center justify-center cursor-pointer select-none", className)}
    >
      <Animated animation="sparkle" triggerOnClick duration={500}>
        <div className={cn(
          "flex items-center justify-center transition-colors",
          sizeClasses[size],
          variantClasses[variant]
        )}>
          <Heart 
            className={cn(
              iconSizes[size],
              "transition-all duration-200",
              active 
                ? "fill-red-500 text-red-500 scale-110" 
                : "text-[color:var(--color-muted-foreground)] hover:text-red-500 fill-transparent"
            )} 
          />
        </div>
      </Animated>
    </div>
  )
}

export function ProductCard({
  product,
  template = 'grid',
  variant = 'detailed',
  actionVariant = 'solid',
  actionLayout = 'auto',
  badgeVariant,
  badgeColor,
  className,
  onClick,
  onAddToCart,
  onFavoriteToggle,
  isFavorite = false,
  locale = 'id-ID',
  labels = { sold: 'terjual', addToFavorites: 'Tambah ke Favorit', addToCart: 'Beli' },
  showBadge = true,
  showFavorite = true,
  showCategory = true,
  showTitle = true,
  showPrice = true,
  showOriginalPrice = true,
  showAction = true,
  showRating = true,
  showSwatches = true,
}: ProductCardProps) {
  const [activeVariant, setActiveVariant] = React.useState<ProductVariant | undefined>(product.variants?.[0])
  const [fav, setFav] = React.useState<boolean>(isFavorite)

  // Reset active variant if product changes
  React.useEffect(() => {
    setActiveVariant(product.variants?.[0])
  }, [product])

  React.useEffect(() => {
    setFav(isFavorite)
  }, [isFavorite])

  const isList = template === 'list'
  const isSimple = variant === 'simple' && !isList
  const displayImage = activeVariant?.image || product.image

  if (isSimple) {
    const effectiveBadgeVariant = badgeVariant || product.badgeVariant || 'glass'
    const badgeClass = BADGE_VARIANT_STYLES[effectiveBadgeVariant] || BADGE_VARIANT_STYLES.glass
    const customBadgeStyle = (badgeColor || product.badgeColor) ? { backgroundColor: badgeColor || product.badgeColor } : undefined

    return (
      <div
        onClick={onClick}
        className={cn(
          "group cursor-pointer bg-[var(--color-card)] rounded-2xl overflow-hidden border border-[color:var(--color-border)] hover:border-[color:var(--color-primary)] transition-all hover:shadow-lg flex flex-col",
          className
        )}
      >
        {/* Image Section */}
        <div className="relative overflow-hidden bg-[var(--color-secondary)]/15 w-full aspect-square">
          {showBadge && product.badge && (
            <div 
              style={customBadgeStyle}
              title={product.badge}
              className={cn(
                "absolute top-2 left-2 sm:top-2.5 sm:left-2.5 z-10 text-2xs font-medium px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs max-w-[60%] sm:max-w-[65%] truncate",
                customBadgeStyle ? "text-white" : badgeClass
              )}
            >
              {product.badge}
            </div>
          )}

          {showFavorite && (
            <FavoriteButton
              variant="floating"
              size="sm"
              className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10"
              isFavorite={fav}
              title={labels.addToFavorites}
              onChange={(nextFav, e) => {
                setFav(nextFav)
                onFavoriteToggle?.(product, nextFav, e)
              }}
            />
          )}

          <img
            src={displayImage}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>

        {/* Content Section */}
        <div className="flex flex-col flex-1 p-2 sm:p-2.5 md:p-3">
          {showCategory && (product.category || product.brand) && (
            <span className="text-2xs uppercase font-medium text-[color:var(--color-muted-foreground)] tracking-wider mb-0.5 truncate leading-none">
              {product.category || product.brand}
            </span>
          )}

          {showTitle && (
            <h3 className="font-semibold text-xs sm:text-sm text-[color:var(--color-foreground)] line-clamp-2 leading-snug mb-1 min-h-[2.4em]">
              {product.title}
            </h3>
          )}

          {(showPrice || showAction) && (
            <div className="mt-auto pt-1 flex items-end justify-between gap-1 sm:gap-2">
              {showPrice && (
                <div className="min-w-0 flex-1 flex flex-col justify-end">
                  {/* Baris Atas: Harga Coret jika ada diskon, spacer tak terlihat jika tidak ada */}
                  <div className="min-h-4 flex items-center leading-none mb-0.5">
                    {showOriginalPrice && product.originalPrice && product.originalPrice > product.price ? (
                      <span className="text-2xs text-[color:var(--color-muted-foreground)] line-through whitespace-nowrap">
                        {new Intl.NumberFormat(locale, { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.originalPrice)}
                      </span>
                    ) : (
                      <span className="invisible select-none text-2xs leading-none" aria-hidden="true">&nbsp;</span>
                    )}
                  </div>

                  {/* Baris Bawah: Harga Final Aktif */}
                  <div className="font-bold text-sm sm:text-base text-[color:var(--color-primary)] tracking-tight leading-tight">
                    {new Intl.NumberFormat(locale, { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)}
                  </div>
                </div>
              )}

              {showAction && (
                <Button
                  variant={actionVariant}
                  color="primary"
                  size="sm"
                  radius="full"
                  onClick={(e) => {
                    e.stopPropagation()
                    onAddToCart?.(product, e)
                  }}
                  className={cn(
                    "font-medium shadow-xs hover:shadow-md transition-all active:scale-95 shrink-0",
                    actionLayout === 'icon' 
                      ? "w-7 h-7 p-0 rounded-full flex items-center justify-center" 
                      : actionLayout === 'button'
                        ? "text-xs px-2.5 py-1 flex items-center justify-center"
                        : "w-7 h-7 sm:w-auto sm:px-2.5 sm:py-1 p-0 sm:p-auto flex items-center justify-center rounded-full"
                  )}
                  title={labels.addToCart || 'Beli'}
                >
                  <ShoppingBag className="w-3.5 h-3.5 shrink-0 sm:mr-1" />
                  <span className={actionLayout === 'icon' ? "hidden" : actionLayout === 'button' ? "inline text-xs" : "hidden sm:inline text-xs"}>
                    {labels.addToCart || 'Beli'}
                  </span>
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  const effectiveBadgeVariant = badgeVariant || product.badgeVariant || 'glass'
  const badgeClass = BADGE_VARIANT_STYLES[effectiveBadgeVariant] || BADGE_VARIANT_STYLES.glass
  const customBadgeStyle = (badgeColor || product.badgeColor) ? { backgroundColor: badgeColor || product.badgeColor } : undefined

  return (
    <div
      onClick={onClick}
      className={cn(
        "group cursor-pointer bg-[var(--color-card)] rounded-xl overflow-hidden border border-[color:var(--color-border)] hover:border-[color:var(--color-primary)] transition-all hover:shadow-md flex",
        isList ? "flex-row gap-4 p-4" : "flex-col",
        className
      )}
    >
      {/* Image Section */}
      <div className={cn(
        "relative overflow-hidden bg-[var(--color-secondary)]/30 shrink-0",
        isList ? "w-32 h-32 md:w-48 md:h-48 rounded-lg" : "w-full aspect-square"
      )}>
        {showBadge && product.badge && (
          <div 
            style={customBadgeStyle}
            title={product.badge}
            className={cn(
              "absolute top-2 left-2 z-10 text-2xs font-medium px-2 py-0.5 rounded-full uppercase tracking-wider max-w-[60%] sm:max-w-[65%] truncate shadow-xs",
              customBadgeStyle ? "text-white" : badgeClass
            )}
          >
            {product.badge}
          </div>
        )}

        {showFavorite && (
          <FavoriteButton
            variant="floating"
            size="sm"
            className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10"
            isFavorite={fav}
            title={labels.addToFavorites}
            onChange={(nextFav, e) => {
              setFav(nextFav)
              onFavoriteToggle?.(product, nextFav, e)
            }}
          />
        )}

        <img
          src={displayImage}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      {/* Content Section */}
      <div className={cn(
        "flex flex-col flex-1",
        isList ? "justify-center" : "p-2 sm:p-2.5 md:p-3"
      )}>
        {showCategory && (product.category || product.brand) && (
          <span className="text-2xs uppercase font-medium text-[color:var(--color-muted-foreground)] tracking-wider mb-0.5 truncate leading-none">
            {product.category || product.brand}
          </span>
        )}
        
        {showTitle && (
          <h3 className={cn(
            "font-semibold text-[color:var(--color-foreground)] line-clamp-2 leading-snug mb-1",
            isList ? "text-base md:text-lg mb-2" : "text-xs sm:text-sm min-h-[2.4em]"
          )}>
            {product.title}
          </h3>
        )}

        {showRating && (product.rating || product.reviews) ? (
          <div className="mb-1.5 flex items-center">
            <Rating 
              value={product.rating}
              reviews={product.reviews}
              template="compact"
              reviewsFormat="k"
              locale={locale}
              reviewsLabel={labels.sold}
              className="text-xs"
            />
          </div>
        ) : null}

        {showSwatches && product.variants && product.variants.length > 0 && (
          <div className={cn("h-7 sm:h-8 flex items-center shrink-0 mb-1.5 py-0.5", isList ? "mt-0.5" : "")}>
            <ProductSwatches 
              variants={product.variants} 
              activeId={activeVariant?.id} 
              maxVisible={3}
              size="xs"
              className="flex-nowrap shrink-0"
              onChange={(v) => {
                setActiveVariant(v)
              }} 
            />
          </div>
        )}

        {isList && product.description && (
          <p className="text-xs text-[color:var(--color-muted-foreground)] line-clamp-2 mb-2 hidden md:block">
            {product.description}
          </p>
        )}

        <div className="mt-auto pt-1 flex items-end justify-between gap-1 sm:gap-2">
          {showPrice && (
            <div className="min-w-0 flex-1 flex flex-col justify-end">
              {/* Baris Atas: Harga Coret + Diskon */}
              <div className="min-h-4 flex items-center flex-wrap gap-x-1.5 gap-y-0.5 leading-none mb-0.5">
                {showOriginalPrice && product.originalPrice && product.originalPrice > product.price ? (
                  <>
                    <span className="text-2xs text-[color:var(--color-muted-foreground)] line-through whitespace-nowrap">
                      {new Intl.NumberFormat(locale, { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.originalPrice)}
                    </span>
                    <span className="inline-flex items-center rounded bg-destructive/10 px-1.5 py-0.5 text-2xs font-bold text-destructive leading-none tracking-tight shadow-2xs whitespace-nowrap shrink-0">
                      <span className="hidden sm:inline">Hemat </span>{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                    </span>
                  </>
                ) : (
                  <span className="invisible select-none text-2xs leading-none" aria-hidden="true">&nbsp;</span>
                )}
              </div>

              {/* Baris Bawah: Harga Final */}
              <div className="font-bold text-sm sm:text-base text-[color:var(--color-primary)] tracking-tight leading-tight">
                {new Intl.NumberFormat(locale, { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)}
              </div>
            </div>
          )}

          {showAction && (
            <Button
              variant={actionVariant}
              color="primary"
              size="sm"
              radius="full"
              onClick={(e) => {
                e.stopPropagation()
                onAddToCart?.(product, e)
              }}
              className={cn(
                "font-medium shadow-xs hover:shadow-md transition-all active:scale-95 shrink-0",
                actionLayout === 'icon' 
                  ? "w-7 h-7 p-0 rounded-full flex items-center justify-center" 
                  : actionLayout === 'button'
                    ? "text-xs px-2.5 py-1 flex items-center justify-center"
                    : "w-7 h-7 sm:w-auto sm:px-2.5 sm:py-1 p-0 sm:p-auto flex items-center justify-center rounded-full"
              )}
              title={labels.addToCart || 'Beli'}
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0 sm:mr-1" />
              <span className={actionLayout === 'icon' ? "hidden" : actionLayout === 'button' ? "inline text-xs" : "hidden sm:inline text-xs"}>
                {labels.addToCart || 'Beli'}
              </span>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

/* =================================================================================
 * PRODUCT SWATCHES
 * ================================================================================= */

export interface ProductSwatchesProps {
  variants: ProductVariant[]
  activeId?: string
  onChange?: (variant: ProductVariant) => void
  maxVisible?: number
  size?: 'xs' | 'sm' | 'md' | 'lg'
  gap?: string
  className?: string
}

export function ProductSwatches({ 
  variants, 
  activeId, 
  onChange, 
  maxVisible = 5, 
  size = 'sm',
  gap = 'gap-1.5',
  className 
}: ProductSwatchesProps) {
  const visibleVariants = variants.slice(0, maxVisible)
  const remainingCount = variants.length - maxVisible

  return (
    <div 
      className={cn("flex items-center flex-nowrap shrink-0 py-0.5", gap, className)}
      // Stop propagation so clicking a swatch doesn't trigger card onClick
      onClick={(e) => e.stopPropagation()} 
    >
      {visibleVariants.map((variant) => (
        <PortalTooltip key={variant.id} content={variant.name} side="top">
          <SelectColor
            colorHex={variant.color}
            imageUrl={variant.imageUrl}
            selected={activeId === variant.id}
            disabled={variant.stock === 0}
            size={size}
            onClick={() => onChange?.(variant)}
          />
        </PortalTooltip>
      ))}
      {remainingCount > 0 && (
        <span className="text-2xs font-medium text-[color:var(--color-muted-foreground)] ml-0.5 select-none">
          +{remainingCount}
        </span>
      )}
    </div>
  )
}

/* =================================================================================
 * PRODUCT GRID & LIST WRAPPERS
 * ================================================================================= */

export interface ProductGridProps {
  children: React.ReactNode
  columns?: 2 | 3 | 4
  className?: string
}

export function ProductGrid({ children, columns = 4, className }: ProductGridProps) {
  const colClass = columns === 2 
    ? "grid grid-cols-2 gap-3 sm:gap-4 md:gap-5" 
    : columns === 3 
    ? "grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 md:gap-5" 
    : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 md:gap-5"

  return (
    <div className={cn(colClass, className)}>
      {children}
    </div>
  )
}

export function ProductList({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {children}
    </div>
  )
}

/* =================================================================================
 * PRODUCT VIEW TOGGLE (Grid vs List Segmented Control)
 * ================================================================================= */

export interface ProductViewToggleProps {
  view: ProductTemplate
  onChange: (view: ProductTemplate) => void
  className?: string
}

export function ProductViewToggle({ view, onChange, className }: ProductViewToggleProps) {
  return (
    <SelectGroup
      className={className}
      value={view}
      onChange={(val) => onChange(val as ProductTemplate)}
      options={[
        {
          value: 'grid',
          label: (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
          )
        },
        {
          value: 'list',
          label: (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>
          )
        }
      ]}
    />
  )
}

export * from './catalogue-view'


