import React from 'react'
import { cn } from '../../lib/utils'

export interface PriceProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The main selling price */
  price: number
  /** The original price before discount (will be crossed out) */
  originalPrice?: number
  /** ISO 4217 Currency Code (default: IDR) */
  currency?: string
  /** BCP 47 Language Tag (default: id-ID) */
  locale?: string
  /** Template style: horizontal (side-by-side) or vertical (original price on top) */
  template?: 'horizontal' | 'vertical'
  /** Text size variant */
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** Show currency code instead of symbol (e.g. IDR instead of Rp) */
  showCurrencyCode?: boolean
  /** Whether to show the discount badge next to original price */
  showDiscount?: boolean
  /** Label for the discount badge, e.g. "Hemat" or "Diskon" */
  discountLabel?: string
  /** Format of the discount: percentage (e.g. 30%) or amount (e.g. Rp 5.000) */
  discountFormat?: 'percent' | 'amount'
  /** Custom suffix for percent format, default is '%' */
  discountSymbol?: string
}

const sizeConfig = {
  sm: {
    price: "text-sm font-semibold",
    originalPrice: "text-xs"
  },
  md: {
    price: "text-base font-semibold",
    originalPrice: "text-xs"
  },
  lg: {
    price: "text-xl md:text-2xl font-bold",
    originalPrice: "text-sm md:text-base"
  },
  xl: {
    price: "text-3xl font-bold",
    originalPrice: "text-lg"
  }
}

export function Price({
  price,
  originalPrice,
  currency = 'IDR',
  locale = 'id-ID',
  template = 'horizontal',
  size = 'md',
  showCurrencyCode = false,
  showDiscount = false,
  discountLabel = '',
  discountFormat = 'percent',
  discountSymbol = '%',
  className,
  ...props
}: PriceProps) {
  
  const formatValue = (amount: number) => {
    // We use Intl.NumberFormat for robust, built-in internationalization
    let formatted = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      currencyDisplay: showCurrencyCode ? 'code' : 'symbol'
    }).format(amount)

    // Optional: fix common spacing issues with some locales (like 'Rp4.000' -> 'Rp 4.000')
    if (currency === 'IDR' && !showCurrencyCode) {
      formatted = formatted.replace(/^Rp(?=\d)/, 'Rp ')
    }

    return formatted
  }

  const { price: priceClass, originalPrice: originalClass } = sizeConfig[size] || sizeConfig.md

  const renderOriginalPrice = () => {
    if (!originalPrice) return null;
    
    let discountText = '';
    if (showDiscount && originalPrice > price) {
      if (discountFormat === 'percent') {
        const percentage = Math.round(((originalPrice - price) / originalPrice) * 100);
        discountText = `${percentage}${discountSymbol}`;
      } else {
        discountText = formatValue(originalPrice - price);
      }
    }

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={cn("text-[color:var(--color-muted-foreground)] line-through", originalClass)}>
          {formatValue(originalPrice)}
        </span>
        {discountText && (
          <span className="inline-flex items-center rounded-md bg-destructive/10 px-1.5 py-0.5 text-xs font-semibold text-destructive">
            {discountLabel ? `${discountLabel} ${discountText}` : discountText}
          </span>
        )}
      </div>
    )
  }

  return (
    <div 
      className={cn(
        "flex", 
        template === 'vertical' ? "flex-col items-start leading-tight" : "flex-row flex-wrap items-baseline gap-x-2 gap-y-1", 
        className
      )}
      {...props}
    >
      {template === 'vertical' && renderOriginalPrice()}
      
      <span className={cn("text-[color:var(--color-primary)]", priceClass)}>
        {formatValue(price)}
      </span>
      
      {template === 'horizontal' && renderOriginalPrice()}
    </div>
  )
}

