import * as React from 'react'
import { cn } from '../../lib/utils'
import { Icon } from '../../lib/icon'
import { Badge } from './badge'
import { Button } from './button'
import { Label } from './label'
import type { DewebColor, DewebRadius } from '../../lib/theme/types'

export interface SelectCardBadgeConfig {
  label: React.ReactNode
  color?: DewebColor | 'default'
  variant?: 'solid' | 'soft' | 'outline'
  size?: 'xs' | 'sm' | 'md'
}

export interface SelectCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Konten bebas jika dipakai sebagai wrapper kartu seleksi bare */
  children?: React.ReactNode

  /** Label di atas kartu (konsisten dengan input & select) */
  label?: React.ReactNode
  /** Judul entitas yang dipilih */
  title?: React.ReactNode
  /** Subtitle / URL / Path / ID ringkas di bawah judul */
  subtitle?: React.ReactNode
  /** Deskripsi opsional */
  description?: React.ReactNode

  /** Ikon sisi kiri (nama ikon string untuk Icon engine atau ReactNode kustom) */
  icon?: string | React.ReactNode
  /** Warna aksen ikon & wadahnya */
  iconColor?: DewebColor
  /** Thumbnail avatar gambar di sisi kiri (alternatif jika bukan ikon) */
  avatarUrl?: string

  /** Badge kategori atau status di samping judul */
  badge?: React.ReactNode | SelectCardBadgeConfig

  /** Tombol aksi kanan */
  actionText?: React.ReactNode
  actionIcon?: string | React.ReactNode
  actionVariant?: 'solid' | 'soft' | 'outline' | 'ghost'
  /** Warna tombol aksi (misalnya 'primary', 'warning', dsb.) */
  actionColor?: DewebColor
  /** Warna tombol aksi saat di-hover (misalnya hoverColor='danger' untuk transisi drastis) */
  actionHoverColor?: DewebColor
  onAction?: () => void
  /** Kustom slot untuk tombol aksi sisi kanan (menimpa tombol aksi default) */
  actionButton?: React.ReactNode

  /** Tombol Hapus (Clear / Unlink) */
  clearable?: boolean
  onClear?: () => void

  /** State seleksi jika dipakai sebagai radio / grid card */
  selected?: boolean
  /** State kosong saat belum ada item terpilih (border dashed & placeholder) */
  empty?: boolean
  emptyPlaceholder?: React.ReactNode
  /** Menonaktifkan kartu */
  disabled?: boolean
  /** Menghilangkan border kartu (flat borderless) */
  borderless?: boolean

  /** Ukuran kartu */
  size?: 'sm' | 'md' | 'lg'
  /** Radius sudut kartu */
  radius?: DewebRadius
}

export const SelectCard = React.forwardRef<HTMLDivElement, SelectCardProps>(
  (
    {
      children,
      label,
      title,
      subtitle,
      description,
      icon,
      iconColor = 'primary',
      avatarUrl,
      badge,
      actionText,
      actionIcon = 'link',
      actionVariant = 'ghost',
      actionColor,
      actionHoverColor,
      onAction,
      actionButton,
      clearable = false,
      onClear,
      selected = false,
      empty = false,
      emptyPlaceholder = 'Pilih entitas / tautan...',
      disabled = false,
      borderless = false,
      size = 'md',
      radius = 'lg',
      className = '',
      onClick,
      ...props
    },
    ref
  ) => {
    // Radius class seragam dengan Card (default rounded-lg)
    const radiusMap: Record<DewebRadius, string> = {
      none: 'rounded-none',
      sm: 'rounded-sm',
      md: 'rounded-md',
      lg: 'rounded-lg',
      full: 'rounded-full',
    }
    const radiusClass = radiusMap[radius] || 'rounded-lg'

    // Mode Bare Container (kompatibel penuh dengan implementasi RadioCard/CheckboxCard warisan di form-advanced)
    const isResourcePickerMode = Boolean(
      label || title || subtitle || icon || avatarUrl || badge || actionText || actionButton || empty
    )

    if (!isResourcePickerMode) {
      return (
        <div
          ref={ref}
          tabIndex={disabled ? undefined : 0}
          className={cn(
            'transition-all duration-200 outline-none',
            borderless
              ? 'border-0 border-transparent'
              : '[border-width:var(--ui-border-width,1px)] border-solid',
            radiusClass,
            disabled
              ? 'cursor-default border-[color:var(--ui-border-input)] bg-[var(--color-secondary)]/50 opacity-80'
              : cn(
                  'cursor-pointer focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] focus:border-[color:var(--color-primary)] focus-within:ring-[length:var(--ui-focus-ring-width,3px)] focus-within:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] focus-within:border-[color:var(--color-primary)] active:ring-[length:var(--ui-focus-ring-width,3px)] active:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] active:border-[color:var(--color-primary)]',
                  selected
                    ? 'border-[color:var(--color-primary)] bg-[color:var(--color-primary)]/5'
                    : borderless
                      ? 'border-0 border-transparent bg-transparent'
                      : 'bg-[var(--color-input)] border-[color:var(--ui-border-input)] hover:border-[color:var(--color-border-hover)]'
                ),
            className
          )}
          onClick={(e) => {
            if (!disabled && onClick) onClick(e)
          }}
          {...props}
        >
          {children}
        </div>
      )
    }

    // Size variants
    const sizeConfig = {
      sm: {
        cardPadding: 'p-2.5',
        iconBox: 'h-8 w-8 rounded-md',
        iconSize: 15,
        titleClass: 'text-xs font-bold',
        subClass: 'text-[11px]',
        btnSize: 'xs' as const,
      },
      md: {
        cardPadding: 'p-3',
        iconBox: 'h-9 w-9 rounded-md',
        iconSize: 18,
        titleClass: 'text-xs font-bold',
        subClass: 'text-[11px]',
        btnSize: 'sm' as const,
      },
      lg: {
        cardPadding: 'p-4',
        iconBox: 'h-11 w-11 rounded-lg',
        iconSize: 20,
        titleClass: 'text-sm font-bold',
        subClass: 'text-xs',
        btnSize: 'sm' as const,
      },
    }[size]

    // Render Badge
    const renderBadge = () => {
      if (!badge) return null
      if (React.isValidElement(badge)) return badge
      if (typeof badge === 'object' && 'label' in badge) {
        const b = badge as SelectCardBadgeConfig
        return (
          <Badge
            variant={b.variant || 'soft'}
            color={b.color && b.color !== 'default' ? b.color : 'primary'}
            size={b.size || 'xs'}
          >
            {b.label}
          </Badge>
        )
      }
      return <Badge variant="soft" size="xs">{badge}</Badge>
    }

    // Render Left Visual (Avatar / Icon)
    const renderVisual = () => {
      if (avatarUrl) {
        return (
          <img
            src={avatarUrl}
            alt={typeof title === 'string' ? title : 'thumbnail'}
            className={cn('flex-none object-cover border border-[color:var(--color-border)]', sizeConfig.iconBox)}
          />
        )
      }

      if (icon) {
        const cName = iconColor === 'default' ? 'primary' : iconColor
        return (
          <div
            className={cn(
              'flex-none flex items-center justify-center transition-colors',
              sizeConfig.iconBox,
              `bg-[var(--color-${cName})]/10 text-[color:var(--color-${cName})]`
            )}
          >
            {typeof icon === 'string' ? <Icon name={icon} size={sizeConfig.iconSize} /> : icon}
          </div>
        )
      }

      if (empty) {
        return (
          <div
            className={cn(
              'flex-none flex items-center justify-center border border-dashed border-[color:var(--color-border)] text-[color:var(--color-muted-foreground)]',
              sizeConfig.iconBox
            )}
          >
            <Icon name="plus" size={sizeConfig.iconSize} />
          </div>
        )
      }

      return null
    }

    const isInteractive = Boolean(onClick || empty)

    const cardContent = (
      <div
        ref={ref}
        tabIndex={disabled ? undefined : 0}
        onClick={disabled ? undefined : onClick}
        className={cn(
          'relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all duration-200 text-[color:var(--color-foreground)] outline-none',
          borderless
            ? 'border-0 border-transparent'
            : '[border-width:var(--ui-border-width,1px)] border-solid',
          radiusClass,
          sizeConfig.cardPadding,
          empty
            ? cn(
                'bg-transparent hover:bg-[color:var(--color-muted)]/25 focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] focus:border-[color:var(--color-primary)] focus-within:ring-[length:var(--ui-focus-ring-width,3px)] focus-within:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] focus-within:border-[color:var(--color-primary)] active:ring-[length:var(--ui-focus-ring-width,3px)] active:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] active:border-[color:var(--color-primary)]',
                borderless
                  ? 'border-0 border-transparent'
                  : 'border-dashed border-[color:var(--color-border)] hover:border-[color:var(--color-primary)]'
              )
            : cn(
                'focus:ring-[length:var(--ui-focus-ring-width,3px)] focus:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] focus:border-[color:var(--color-primary)] focus-within:ring-[length:var(--ui-focus-ring-width,3px)] focus-within:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] focus-within:border-[color:var(--color-primary)] active:ring-[length:var(--ui-focus-ring-width,3px)] active:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] active:border-[color:var(--color-primary)]',
                borderless
                  ? 'border-0 border-transparent bg-transparent'
                  : 'bg-[var(--color-input)] border-[color:var(--ui-border-input)] hover:border-[color:var(--color-border-hover)]'
              ),
          selected &&
            '!border-[color:var(--color-primary)] bg-[color:var(--color-primary)]/5',
          disabled && 'opacity-50 cursor-not-allowed pointer-events-none bg-[color:var(--color-muted)]',
          isInteractive && !disabled && 'cursor-pointer',
          className
        )}
        {...props}
      >
        {/* Sisi Kiri: Visual + Teks Konten */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {renderVisual()}

          <div className="flex flex-col min-w-0 flex-1">
            {empty ? (
              <span className="text-xs text-[color:var(--color-muted-foreground)] font-medium">
                {emptyPlaceholder}
              </span>
            ) : (
              <>
                <div className="flex items-center gap-2 flex-wrap">
                  {title && (
                    <span className={cn(sizeConfig.titleClass, 'text-[color:var(--color-foreground)] truncate')}>
                      {title}
                    </span>
                  )}
                  {renderBadge()}
                </div>

                {subtitle && (
                  <span className={cn(sizeConfig.subClass, 'font-mono text-[color:var(--color-muted-foreground)] truncate mt-0.5')}>
                    {subtitle}
                  </span>
                )}

                {description && (
                  <span className="text-[11px] text-[color:var(--color-muted-foreground)] mt-0.5 line-clamp-1">
                    {description}
                  </span>
                )}

                {children}
              </>
            )}
          </div>
        </div>

        {/* Sisi Kanan: Aksi & Hapus */}
        {!empty && (
          <div className="flex items-center gap-1.5 flex-none justify-end">
            {clearable && onClear && (
              <Button
                variant="ghost"
                size={sizeConfig.btnSize}
                icon="x"
                onClick={(e) => {
                  e.stopPropagation()
                  onClear()
                }}
                disabled={disabled}
                className="text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-danger)]"
                title="Hapus / Lepas Tautan"
              />
            )}

            {actionButton !== undefined ? (
              actionButton
            ) : onAction ? (
              <Button
                variant={actionVariant}
                color={actionColor}
                hoverColor={actionHoverColor}
                size={sizeConfig.btnSize}
                icon={actionIcon}
                onClick={(e) => {
                  e.stopPropagation()
                  onAction()
                }}
                disabled={disabled}
              >
                {actionText || 'Ubah...'}
              </Button>
            ) : selected ? (
              <div className="flex items-center justify-center h-6 w-6 rounded-full bg-[color:var(--color-primary)] text-[color:var(--color-primary-foreground)]">
                <Icon name="check" size={14} />
              </div>
            ) : null}
          </div>
        )}
      </div>
    )

    if (label) {
      return (
        <div className="flex flex-col gap-1.5 w-full">
          <Label className="text-[13px] font-medium text-[color:var(--color-foreground)]">{label}</Label>
          {cardContent}
        </div>
      )
    }

    return cardContent
  }
)

SelectCard.displayName = 'SelectCard'
