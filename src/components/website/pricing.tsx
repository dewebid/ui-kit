import * as React from 'react'
import { cn } from '../../lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Icon } from '../../lib/icon/engine'
import { Button } from '../ui/button'

export interface PricingProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Pricing = React.forwardRef<HTMLDivElement, PricingProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("grid gap-6 sm:gap-4 md:grid-cols-3 items-center", className)} {...props} />
))
Pricing.displayName = "Pricing"

export interface PricingCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description?: string
  price: string | number
  period?: string
  highlighted?: boolean
  badge?: string
  buttonText?: string
  buttonProps?: React.ComponentProps<typeof Button>
  onButtonClick?: () => void
}

export const PricingCard = React.forwardRef<HTMLDivElement, PricingCardProps>(({ 
  className, title, description, price, period = "/bln", highlighted, badge, 
  buttonText = "Pilih Paket", buttonProps, onButtonClick, children, ...props 
}, ref) => {
  return (
    <Card 
      ref={ref} 
      className={cn(
        "relative flex flex-col overflow-hidden bg-[var(--color-card)] transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-lg", 
        highlighted ? "border-[color:var(--color-primary)] shadow-md sm:scale-[1.03] z-10" : "hover:border-[color:var(--color-primary)]/50",
        className
      )}
      {...props}
    >
      {badge && (
        <div className="absolute right-0 top-0 rounded-bl-lg bg-[var(--color-primary)] px-3 py-1 text-[11px] font-semibold text-white">
          {badge}
        </div>
      )}
      <CardHeader className="px-6 pt-6 pb-4">
        <CardTitle className="mb-2 text-[16px]">{title}</CardTitle>
        <div className="flex items-baseline mb-1">
          <span className="text-[28px] font-extrabold text-[color:var(--color-primary-text,var(--color-primary))]">
            {typeof price === 'number' ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price) : price}
          </span>
          {period && <span className="text-[13px] font-medium text-[color:var(--color-text-color)] ml-1">{period}</span>}
        </div>
        {description && <p className="text-[12px] text-[color:var(--color-text-color)]">{description}</p>}
      </CardHeader>
      <CardContent className="flex flex-col flex-1 px-6 pb-6">
        <ul className="space-y-3 mb-6 text-[13px] text-[color:var(--color-foreground)] flex-1">
          {children}
        </ul>
        <Button 
          variant={highlighted ? "default" : "outline"}
          className="w-full mt-auto" 
          onClick={onButtonClick}
          {...buttonProps}
        >
          {buttonText}
        </Button>
      </CardContent>
    </Card>
  )
})
PricingCard.displayName = "PricingCard"

export interface PricingFeatureProps extends React.LiHTMLAttributes<HTMLLIElement> {
  included?: boolean
}

export const PricingFeature = React.forwardRef<HTMLLIElement, PricingFeatureProps>(({ className, included = true, children, ...props }, ref) => (
  <li ref={ref} className={cn("flex items-start gap-2", !included && "text-[color:var(--color-text-color)]/50", className)} {...props}>
    <Icon 
      name={included ? "check" : "close"} 
      className={cn("mt-0.5 flex-none", included ? "text-[color:var(--color-primary-text,var(--color-primary))]" : "")} 
      size={16} 
    />
    <span>{children}</span>
  </li>
))
PricingFeature.displayName = "PricingFeature"

