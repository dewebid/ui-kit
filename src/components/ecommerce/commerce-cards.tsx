import React from 'react'
import { User, ChevronDown, ChevronUp } from 'lucide-react'
import { SelectCard } from "../../index"
import { cn } from "../../lib/utils"

// 2. QuantityPill
/**
 * 3 variant (2026-07-28): container 'default' pakai bg-[var(--color-secondary)] (#f4f4f5) SAMA PERSIS
 * dengan hover:bg-[var(--color-secondary)] tombolnya -- efek hover jadi tidak terlihat sama sekali
 * (dilaporkan: "BG nya terlalu menyatu"). Fix: tiap variant punya warna hover tombol yang
 * kontras terhadap container-nya sendiri, bukan pakai token yang kebetulan sama.
 */
const QUANTITY_PILL_VARIANT = {
  default: {
    container: 'bg-[var(--color-secondary)]',
    label: 'text-[color:var(--color-secondary-foreground)]',
    value: 'text-[color:var(--color-secondary-foreground)]',
    button: 'text-[color:var(--color-input-foreground)] opacity-70 hover:bg-[var(--color-input)] hover:text-[color:var(--color-input-foreground)]',
  },
  light: {
    container: 'border border-[color:var(--color-border)] bg-[var(--color-input)]',
    label: 'text-[color:var(--color-input-foreground)]',
    value: 'text-[color:var(--color-input-foreground)]',
    button: 'text-[color:var(--color-input-foreground)] opacity-70 hover:bg-[var(--color-secondary)] hover:text-[color:var(--color-secondary-foreground)]',
  },
  dark: {
    container: 'bg-[var(--color-foreground)]',
    label: 'text-[color:var(--color-background)]',
    value: 'text-[color:var(--color-background)]',
    button: 'text-[color:var(--color-background)] opacity-70 hover:opacity-100',
  },
} as const

export function QuantityPill({
  label = 'Jumlah',
  value,
  onIncrease,
  onDecrease,
  min = 1,
  max,
  variant = 'default',
}: {
  label?: string
  value: number
  onIncrease: () => void
  onDecrease: () => void
  min?: number
  max?: number
  variant?: 'default' | 'light' | 'dark'
}) {
  const isMin = min !== undefined && value <= min
  const isMax = max !== undefined && value >= max
  const v = QUANTITY_PILL_VARIANT[variant]

  return (
    <div className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 ${v.container}`}>
      <div className={`text-sm font-semibold ${v.label}`}>{label}</div>
      <div className="flex items-center gap-4">
        {/* Styling dasar disamakan dengan ModalCloseButton (modal.tsx) / panah TabList
            (tabs.tsx) -- rounded-md (BUKAN rounded-full), tanpa border/shadow default,
            efek CUMA saat hover. Warna hover per-variant (lihat QUANTITY_PILL_VARIANT)
            supaya selalu kontras terhadap background container-nya sendiri. */}
        <button onClick={onDecrease} disabled={isMin} className={`flex h-8 w-8 items-center justify-center rounded-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent ${v.button}`}>
          <span className="mb-0.5 text-lg font-medium leading-none">-</span>
        </button>
        <span className={`w-6 text-center font-bold ${v.value}`}>{value}</span>
        <button onClick={onIncrease} disabled={isMax} className={`flex h-8 w-8 items-center justify-center rounded-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent ${v.button}`}>
          <span className="mb-0.5 text-lg font-medium leading-none">+</span>
        </button>
      </div>
    </div>
  )
}



// 3. SummaryCard
export function SummaryCard({
  title,
  price,
  totalVisitor,
  includes,
}: {
  title: string
  price: string
  totalVisitor: number | string
  includes?: React.ReactNode
}) {
  const [isExpanded, setIsExpanded] = React.useState(false)

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-[color:var(--color-border)] bg-[var(--color-input)]">
      <div className="p-4">
        <h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-[color:var(--color-input-foreground)]">{title}</h4>
        <div className="text-lg font-bold text-[color:var(--color-input-foreground)]">{price}</div>
      </div>
      <div className="flex items-center justify-between border-t border-[color:var(--color-secondary)] px-4 py-3">
        <div className="flex items-center gap-2 text-[color:var(--color-input-foreground)] opacity-70">
          <User size={16} />
          <span className="text-sm font-medium">Total Pengunjung</span>
        </div>
        <div className="text-sm font-bold text-[color:var(--color-input-foreground)]">
          {totalVisitor} {typeof totalVisitor === 'number' ? 'tiket' : ''}
        </div>
      </div>
      {includes && (
        <div>
          <button className="flex w-full items-center justify-between border-t border-[color:var(--color-secondary)] px-4 py-3 text-left transition-colors hover:bg-[var(--color-secondary)]" onClick={() => setIsExpanded(!isExpanded)}>
            <span className="text-sm font-bold text-[color:var(--color-background-foreground)]">Termasuk Tiket</span>
            {isExpanded ? <ChevronUp size={16} className="text-[color:var(--color-input-foreground)] opacity-70" /> : <ChevronDown size={16} className="text-[color:var(--color-input-foreground)] opacity-70" />}
          </button>
          {isExpanded && <div className="px-4 pb-4 pt-1 text-sm text-[color:var(--color-input-foreground)] opacity-70">{includes}</div>}
        </div>
      )}
    </div>
  )
}



export function VoucherCard({
  title,
  subtitle,
  validDate,
  icon,
  badge,
  selected,
  disabled,
  errorMessage,
  onClick,
  rightElement,
  name,
  value,
  variant = 'default',
}: {
  title: React.ReactNode
  subtitle?: React.ReactNode
  validDate?: React.ReactNode
  icon?: React.ReactNode
  badge?: React.ReactNode
  selected?: boolean
  disabled?: boolean
  errorMessage?: React.ReactNode
  onClick?: () => void
  rightElement?: React.ReactNode
  name?: string
  value?: string
  variant?: 'default' | 'minimal' | 'premium'
}) {
  return (
    <SelectCard selected={selected} disabled={disabled} onClick={onClick} className="relative overflow-hidden p-0">
      {name && <input type="checkbox" name={name} value={value} checked={Boolean(selected)} disabled={disabled} onChange={() => onClick?.()} className="sr-only" />}
      
      {variant === 'minimal' ? (
        <div className="flex flex-1 flex-col justify-center p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1">
              {icon && <div className="mt-0.5 flex-shrink-0 text-[color:var(--color-primary)]">{icon}</div>}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <h3 className={`text-[15px] font-bold leading-tight ${disabled ? 'text-[color:var(--color-input-foreground)] opacity-70' : 'text-[color:var(--color-input-foreground)]'}`}>{title}</h3>
                  {badge && <div className="truncate rounded-md bg-[var(--color-primary)]/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--color-primary)]">{badge}</div>}
                </div>
                {subtitle && <div className="space-y-0.5 text-xs leading-relaxed text-[color:var(--color-input-foreground)] opacity-70">{subtitle}</div>}
                {validDate && <div className="mt-2 text-[11px] font-medium text-[color:var(--color-input-foreground)] opacity-70/70">{validDate}</div>}
              </div>
            </div>
            {rightElement && (
              <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                {rightElement}
              </div>
            )}
          </div>
          {disabled && errorMessage && (
            <div className="mt-3 border-t border-[color:var(--color-border)] pt-3">
              <p className="text-xs font-medium text-[color:var(--color-danger)]">{errorMessage}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row h-full">
          <div 
            className={`relative flex flex-col items-center justify-center p-4 sm:w-28 border-b-2 sm:border-b-0 sm:border-r-2 border-dashed border-[color:var(--color-border)] ${
              variant === 'premium' && !disabled
                ? 'bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-darker)] text-[color:var(--color-primary-foreground)]' 
                : disabled ? 'bg-[var(--color-muted)]' : 'bg-[var(--color-secondary)]/30'
            }`}
          >
            {/* Cutout half circles */}
            <div className="hidden sm:block absolute -right-[7px] -top-[7px] h-[14px] w-[14px] rounded-full bg-[var(--color-input)]" />
            <div className="hidden sm:block absolute -right-[7px] -bottom-[7px] h-[14px] w-[14px] rounded-full bg-[var(--color-input)]" />
            
            {icon}
            {badge && (
              <div className={`${icon ? 'mt-2' : ''} w-full truncate rounded-full px-2 py-0.5 text-center text-[10px] font-bold uppercase tracking-wide ${
                variant === 'premium' && !disabled
                  ? 'bg-[var(--color-primary-foreground)]/20 text-[color:var(--color-primary-foreground)] backdrop-blur-sm shadow-sm'
                  : 'border border-[color:var(--color-border)] bg-[var(--color-input)] text-[color:var(--color-input-foreground)]'
              }`}>
                {badge}
              </div>
            )}
          </div>
          <div className="flex flex-1 flex-col justify-center p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <h3 className={`mb-1.5 text-[15px] font-bold leading-tight ${disabled ? 'text-[color:var(--color-input-foreground)] opacity-70' : 'text-[color:var(--color-input-foreground)]'}`}>{title}</h3>
                {subtitle && <div className="space-y-0.5 text-xs leading-relaxed text-[color:var(--color-input-foreground)] opacity-70">{subtitle}</div>}
                {validDate && <div className="mt-2 text-[11px] font-medium text-[color:var(--color-input-foreground)] opacity-70/70">{validDate}</div>}
              </div>
              {rightElement && (
                <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                  {rightElement}
                </div>
              )}
            </div>
            {disabled && errorMessage && (
              <div className="mt-3 border-t border-[color:var(--color-border)] pt-3">
                <p className="text-xs font-medium text-[color:var(--color-danger)]">{errorMessage}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </SelectCard>
  )
}

export interface VoucherBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  icon?: React.ReactNode;
  variant?: 'default' | 'outline' | 'secondary' | 'premium';
}

export function VoucherBadge({
  children,
  icon,
  variant = 'default',
  className,
  ...props
}: VoucherBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-sm",
        variant === 'default' && "border border-dashed border-[color:var(--color-primary)] bg-[var(--color-primary)]/10 text-[color:var(--color-primary)]",
        variant === 'outline' && "border border-dashed border-[color:var(--color-border)] bg-transparent text-[color:var(--color-foreground)]",
        variant === 'secondary' && "border border-dashed border-[color:var(--color-secondary)] bg-[var(--color-secondary)]/30 text-[color:var(--color-secondary-foreground)]",
        variant === 'premium' && "border border-dashed border-transparent bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-darker)] text-[color:var(--color-primary-foreground)] shadow-sm",
        className
      )}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </div>
  )
}



