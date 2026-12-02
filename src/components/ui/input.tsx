// @ts-nocheck
import * as React from 'react'
import { cn } from '../../lib/utils'
import { getIconLibrary, type IconComponent } from '../../lib/icon'
import type { DewebSize, DewebRadius, DewebShadow } from '../../lib/theme/types'
import { useFormContext } from './form-context'
import { Label } from './label'
type LegacySize = 'default' | 'sm' | 'lg'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  inputSize?: DewebSize | LegacySize
  size?: DewebSize | LegacySize
  radius?: DewebRadius
  shadow?: DewebShadow
  icon?: boolean | IconComponent | string | React.ReactNode
  iconRight?: boolean | IconComponent | string | React.ReactNode
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  buttonInsideLeft?: React.ReactNode
  buttonInsideRight?: React.ReactNode
  buttonInside?: React.ReactNode
  isLoading?: boolean
  hasError?: boolean
  isSuccess?: boolean
  errorMessage?: string
  inputClassName?: string
  label?: React.ReactNode
  helperText?: React.ReactNode
  description?: React.ReactNode
  clearable?: boolean
  onClear?: () => void
  /** Tampilkan tombol show/hide password bawaan saat type="password" (default: true) */
  showPasswordToggle?: boolean
  /** Tampilkan tombol InsideButton Generate Password saat type="password" */
  generatePassword?: boolean
  /** Callback saat password baru di-generate */
  onGeneratePassword?: (password: string) => void
  /** Hilangkan border standar, gunakan latar halus (soft/filled) tanpa garis tepi */
  borderless?: boolean
}

const resolveStyles = (sizeProp: string | undefined, inputSizeProp: string | undefined, radiusProp: DewebRadius | undefined, shadowProp: DewebShadow | undefined) => {
  let finalSize = sizeProp || inputSizeProp || 'md'
  if (finalSize === 'default') finalSize = 'md'

  const sizeMap: Record<string, { base: string; height: string; pl: string; pr: string; prAction: string; icon: number }> = {
    xs: { base: 'px-2 text-[11px]', height: 'h-[var(--ui-input-h-xs,24px)]', pl: 'pl-5', pr: 'pr-5', prAction: 'pr-7', icon: 13 },
    sm: { base: 'px-2.5 text-xs', height: 'h-[var(--ui-input-h-sm,30px)]', pl: 'pl-8', pr: 'pr-8', prAction: 'pr-10', icon: 16 },
    md: { base: 'px-3 text-[13px]', height: 'h-[var(--ui-input-h-md,36px)]', pl: 'pl-9', pr: 'pr-9', prAction: 'pr-11', icon: 18 },
    lg: { base: 'px-4 text-sm', height: 'h-[var(--ui-input-h-lg,42px)]', pl: 'pl-10', pr: 'pr-10', prAction: 'pr-12', icon: 20 },
    xl: { base: 'px-5 text-base', height: 'h-[var(--ui-input-h-xl,48px)]', pl: 'pl-11', pr: 'pr-11', prAction: 'pr-14', icon: 22 },
    '2xl': { base: 'px-6 text-lg', height: 'h-[var(--ui-input-h-2xl,56px)]', pl: 'pl-12', pr: 'pr-12', prAction: 'pr-16', icon: 24 },
  }

  const s = sizeMap[finalSize] || sizeMap['md']

  // Radius classes
  const radiusMap: Record<DewebRadius, string> = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-[var(--ui-input-radius,var(--ui-radius-md,8px))]',
    lg: 'rounded-lg',
    full: 'rounded-full'
  }
  const radiusClass = radiusProp ? radiusMap[radiusProp] : 'rounded-[var(--ui-input-radius,var(--ui-radius-md,8px))]'

  // Shadow classes
  const shadowMap: Record<DewebShadow, string> = {
    none: 'shadow-none',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl'
  }
  const shadowClass = shadowProp ? shadowMap[shadowProp] : 'shadow-none'

  return { s, radiusClass, shadowClass, finalSize }
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      inputSize,
      size,
      radius,
      shadow,
      icon,
      iconRight,
      prefix,
      suffix,
      buttonInside,
      buttonInsideLeft,
      buttonInsideRight,
      isLoading,
      hasError,
      isSuccess,
      errorMessage,
      inputClassName,
      clearable,
      onClear,
      showPasswordToggle = true,
      generatePassword = false,
      onGeneratePassword,
      borderless = false,
      label,
      helperText,
      description,
      ...props
    },
    ref,
  ) => {
    const { labelPosition, labelWidth } = useFormContext()
    const { s, radiusClass, shadowClass, finalSize } = resolveStyles(size as string, inputSize as string, radius, shadow)

    // Icons / Text / Prefix / Suffix resolution
    const lib = getIconLibrary()
    const isComponent = (val: any) => {
      if (!val) return false
      if (typeof val === 'function') return true
      if (typeof val === 'object') {
        const type = val.$$typeof
        return (
          type === Symbol.for('react.forward_ref') ||
          type === Symbol.for('react.memo') ||
          type === Symbol.for('react.lazy') ||
          typeof val.render === 'function'
        )
      }
      return false
    }

    const resolveSide = (prop: any) => {
      if (prop === undefined || prop === null || prop === false) return { icon: null, text: null, node: null }
      if (typeof prop === 'string') {
        if (lib[prop]) return { icon: lib[prop], text: null, node: null }
        return { icon: null, text: prop, node: null }
      }
      if (typeof prop === 'number') return { icon: null, text: String(prop), node: null }
      if (React.isValidElement(prop)) return { icon: null, text: null, node: prop }
      if (isComponent(prop)) return { icon: prop, text: null, node: null }
      if (prop === true) return { icon: lib.text, text: null, node: null }
      return { icon: null, text: null, node: null }
    }

    const { icon: LeftIcon, text: leftText, node: leftNode } = resolveSide(prefix !== undefined ? prefix : icon)
    const { icon: RightIcon, text: rightText, node: rightNode } = resolveSide(suffix !== undefined ? suffix : iconRight)
    const hasLeftContent = Boolean(LeftIcon || leftText !== null || leftNode)
    const hasRightContent = Boolean(RightIcon || rightText !== null || rightNode)

    const containerClass = cn(
      'relative flex items-center w-full overflow-hidden transition-all duration-200',
      borderless
        ? 'bg-muted/40 hover:bg-muted/60 focus-within:bg-background [border-width:1px] border-transparent focus-within:ring-[length:var(--ui-focus-ring-width,3px)] focus-within:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] focus-within:border-[color:var(--color-primary)]'
        : 'bg-[var(--color-input)] [border-width:var(--ui-border-width,1px)] border-solid border-[color:var(--ui-border-input)] hover:border-[color:var(--color-primary)] focus-within:ring-[length:var(--ui-focus-ring-width,3px)] focus-within:ring-[color:var(--ui-focus-ring-color,var(--color-primary-dimmy))] focus-within:border-[color:var(--color-primary)]',
      'focus-within:outline-none text-[color:var(--color-foreground)]',
      s.height,
      props.disabled && 'cursor-not-allowed opacity-50 bg-[var(--color-muted)]',
      radiusClass,
      shadowClass,
      hasError && 'border-[color:var(--color-danger)] hover:border-[color:var(--color-danger)] focus-within:ring-[var(--color-danger-dimmy)] focus-within:border-[color:var(--color-danger)]',
      isSuccess && 'border-[color:var(--color-success)] hover:border-[color:var(--color-success)] focus-within:ring-[var(--color-success-dimmy)] focus-within:border-[color:var(--color-success)]',
      className
    )

    const baseInputClass = cn(
      'flex-1 h-full bg-transparent border-0 outline-none shadow-none min-w-0 placeholder:text-[color:var(--color-muted-foreground)] text-[color:var(--color-foreground)] disabled:cursor-not-allowed disabled:opacity-100 disabled:bg-transparent file:border-0 file:bg-transparent file:text-sm file:font-medium',
      '[&:-webkit-autofill]:[transition:background-color_9999999s_ease-in-out_0s]',
      '[&:-webkit-autofill]:[-webkit-text-fill-color:var(--color-foreground)]',
      '[&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [appearance:textfield]',
      s.base,
      (hasLeftContent || buttonInsideLeft) && 'pl-0',
      (hasRightContent || isLoading || buttonInside || buttonInsideRight) && 'pr-0',
      inputClassName
    )

    const processInsideButton = (btn: React.ReactNode): React.ReactNode => {
      if (!React.isValidElement(btn)) return btn
      if (typeof btn.type === 'string') {
        if ((btn.props as any).children) {
          return React.cloneElement(btn as React.ReactElement, {
            children: React.Children.map((btn.props as any).children, processInsideButton)
          })
        }
        return btn
      }
      const btnProps = btn.props as any

      // Only format components that are actual Buttons (e.g. Button component or elements with variant/color prop)
      // Never alter Icon components or other arbitrary UI components
      const isButton = (btn.type as any)?.displayName === 'Button' || 
                       (btn.type as any)?.name === 'Button' || 
                       btnProps?.variant !== undefined

      if (!isButton) {
        if (btnProps?.children) {
          return React.cloneElement(btn as React.ReactElement, {
            children: React.Children.map(btnProps.children, processInsideButton)
          })
        }
        return btn
      }

      let newSize = btnProps.size
      let newClassName = btnProps.className || ''

      const hasOnlyIconChildren = () => {
        if (!btnProps.children) return false
        const count = React.Children.count(btnProps.children)
        if (count === 1) {
          const onlyChild = React.Children.toArray(btnProps.children)[0]
          if (React.isValidElement(onlyChild)) {
            const type = onlyChild.type as any
            const isLucide = typeof type === 'object' && type?.render !== undefined
            const isSvg = typeof type === 'string' && type === 'svg'
            const isNamedIcon = type?.name === 'Icon' || type?.displayName?.includes('Icon')
            return isLucide || isSvg || isNamedIcon || Boolean((onlyChild.props as any)?.size && !(onlyChild.props as any)?.children)
          }
        }
        return false
      }

      const isIconOnly = btnProps.size === 'icon' || btnProps.size === 'icon-sm' || btnProps.size === 'icon-xs' || (!btnProps.children && (btnProps.icon || btnProps.iconRight)) || hasOnlyIconChildren()

      if (isIconOnly) {
        const iconSizeMap: Record<string, string> = {
          xs: 'icon-xs', sm: 'icon-xs', md: 'icon-sm', lg: 'icon-md', xl: 'icon-lg', '2xl': 'icon-xl'
        }
        newSize = iconSizeMap[finalSize] || 'icon-sm'
        // Dimensi tombol insideButton diselaraskan proporsional dengan height input (gap ~4-5px atas/bawah/samping):
        // xs: h-[24px] -> 18px x 18px
        // sm: h-[30px] -> 24px x 24px
        // md: h-[36px] -> 28px x 28px (proporsi ideal acuan)
        // lg: h-[42px] -> 32px x 32px (sebelumnya 36px terlalu mepet ke border bawah)
        // xl: h-[48px] -> 38px x 38px
        // 2xl: h-[56px] -> 46px x 46px
        const iconHeightMap: Record<string, string> = {
          xs: '!h-[18px] !w-[18px] !p-0 rounded-sm',
          sm: '!h-[24px] !w-[24px] !p-0 rounded-md',
          md: '!h-[28px] !w-[28px] !p-0 rounded-md',
          lg: '!h-[32px] !w-[32px] !p-0 rounded-md',
          xl: '!h-[38px] !w-[38px] !p-0 rounded-md',
          '2xl': '!h-[46px] !w-[46px] !p-0 rounded-lg',
        }
        if (iconHeightMap[finalSize]) {
          newClassName = `${newClassName} ${iconHeightMap[finalSize]}`.trim()
        }
      } else {
        const regSizeMap: Record<string, string> = {
          xs: 'xs', sm: 'xs', md: 'sm', lg: 'md', xl: 'lg', '2xl': 'xl'
        }
        newSize = regSizeMap[finalSize] || 'sm'

        // Tinggi tombol teks disesuaikan proporsional agar tidak menempel ke border bawah pada ukuran lg
        const heightFitMap: Record<string, string> = {
          xs: '!h-[18px] !text-[11px] !px-1.5 rounded-sm',
          sm: '!h-[24px] !text-[12px] !px-2.5 rounded-md',
          md: '!h-[28px] !text-[12.5px] !px-3 rounded-md',
          lg: '!h-[32px] !text-[13px] !px-3.5 rounded-md',
          xl: '!h-[38px] !text-sm !px-4 rounded-md',
          '2xl': '!h-[46px] !text-base !px-4.5 rounded-lg'
        }
        if (heightFitMap[finalSize]) {
           newClassName = `${newClassName} ${heightFitMap[finalSize]}`.trim()
        }
      }

      if (newSize !== btnProps.size || newClassName !== btnProps.className) {
        return React.cloneElement(btn as React.ReactElement, { 
          size: newSize, 
          className: newClassName 
        })
      }
      return btn
    }

    const isPasswordType = type === 'password'
    const [showPassword, setShowPassword] = React.useState(false)
    const effectiveType = isPasswordType && showPassword ? 'text' : type

    const innerRef = React.useRef<HTMLInputElement | null>(null)
    const setRefs = React.useCallback(
      (node: HTMLInputElement | null) => {
        innerRef.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node
      },
      [ref],
    )

    const handleGeneratePassword = (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$%&*?'
      let pwd = ''
      for (let i = 0; i < 14; i++) {
        pwd += chars.charAt(Math.floor(Math.random() * chars.length))
      }
      if (innerRef.current) {
        innerRef.current.value = pwd
      }
      const event = {
        target: { value: pwd, name: props.name },
        currentTarget: { value: pwd, name: props.name },
      } as React.ChangeEvent<HTMLInputElement>
      props.onChange?.(event)
      onGeneratePassword?.(pwd)
      setShowPassword(true)
    }

    const renderedInsideButtonLeft = processInsideButton(buttonInsideLeft)
    const renderedInsideButtonRight = processInsideButton(buttonInsideRight || buttonInside)

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      // Only intercept printable characters
      if (e.key.length === 1) {
        if (type === 'email' && !/[\w@.\-+]/.test(e.key)) {
          e.preventDefault()
        } else if (type === 'url' && !/[\w:\/.\-?&#%=@]/.test(e.key)) {
          e.preventDefault()
        } else if (type === 'tel' && !/[\d\s\+\-\(\)]/.test(e.key)) {
          e.preventDefault()
        } else if (type === 'number' && !/[\d\.\-\+]/.test(e.key)) {
          e.preventDefault()
        }
      }
      props.onKeyDown?.(e)
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const el = e.target
      let val = el.value

      if (type === 'email') {
        val = val.replace(/[^\w@.\-+]/g, '')
        // Prevent multiple @
        const parts = val.split('@')
        if (parts.length > 2) {
          val = parts[0] + '@' + parts.slice(1).join('').replace(/@/g, '')
        }
      } else if (type === 'url') {
        val = val.replace(/[^\w:\/.\-?&#%=@]/g, '')
      } else if (type === 'tel') {
        val = val.replace(/[^\d\s\+\-\(\)]/g, '')
      } else if (type === 'number') {
        val = val.replace(/[^\d\.\-\+]/g, '')
        // Prevent multiple decimal points
        const numParts = val.split('.')
        if (numParts.length > 2) {
          val = numParts[0] + '.' + numParts.slice(1).join('').replace(/\./g, '')
        }
      }

      if (val !== el.value) {
        el.value = val
      }

      props.onChange?.(e)
    }

    const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
      // Don't intercept if clicking insideButton
      if ((e.target as HTMLElement).closest('button')) return
      
      const inputEl = e.currentTarget.querySelector('input')
      if (inputEl && e.target !== inputEl) {
        inputEl.focus()
        inputEl.click()
      }
    }

    const inputElement = (
      <div className={containerClass} onClick={handleContainerClick}>
        {renderedInsideButtonLeft && (
          <div className={cn("flex-none pr-1 flex items-center justify-center", finalSize === 'md' ? "pl-1" : "pl-[3px]")}>
            {renderedInsideButtonLeft}
          </div>
        )}

        {hasLeftContent && (
          <div className={cn(
            "flex-none flex items-center justify-center select-none",
            renderedInsideButtonLeft ? "pl-1 pr-1.5" : "pl-2.5 pr-1.5",
            "text-[color:var(--color-muted-foreground)]"
          )}>
            {leftNode ? (
              leftNode
            ) : leftText !== null ? (
              <span className="text-xs font-mono whitespace-nowrap">
                {leftText}
              </span>
            ) : LeftIcon ? (
              <LeftIcon
                size={s.icon}
                className={cn(
                  "text-[color:var(--color-muted-foreground)]",
                  hasError && "!text-[color:var(--color-danger)]",
                  isSuccess && "!text-[color:var(--color-success)]"
                )}
              />
            ) : null}
          </div>
        )}
        
        <input 
          type={effectiveType} 
          className={cn(baseInputClass, isPasswordType && "[&::-ms-reveal]:hidden [&::-ms-clear]:hidden")} 
          ref={setRefs} 
          {...props} 
          aria-label={props['aria-label'] || props.placeholder || props.name || undefined}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
        />
        
        {clearable && Boolean(props.value) && (
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onClear?.()
              const event = {
                target: { value: '' },
                currentTarget: { value: '' },
              } as React.ChangeEvent<HTMLInputElement>
              props.onChange?.(event)
            }}
            className="flex-none px-1.5 flex items-center justify-center text-[color:var(--ui-border-input,color-mix(in_srgb,var(--color-foreground)_20%,transparent))] hover:text-[color:var(--color-foreground)] transition-colors cursor-pointer"
            aria-label="Clear input"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
        
        {/* Suffix (Posisi sebelum insideButton) */}
        {hasRightContent && (
          <div className={cn(
            "flex-none flex items-center justify-center select-none",
            renderedInsideButtonRight || isLoading ? "pr-1.5 pl-1" : "pr-2.5 pl-1",
            "text-[color:var(--color-muted-foreground)]"
          )}>
            {rightNode ? (
              rightNode
            ) : rightText !== null ? (
              <span className="text-xs font-mono whitespace-nowrap">
                {rightText}
              </span>
            ) : RightIcon ? (
              <RightIcon
                size={s.icon}
                className={cn(
                  "text-[color:var(--color-muted-foreground)]",
                  hasError && "!text-[color:var(--color-danger)]",
                  isSuccess && "!text-[color:var(--color-success)]"
                )}
              />
            ) : null}
          </div>
        )}

        {/* Loading Spinner */}
        {isLoading && (
          <div className={cn(
            "flex-none flex items-center justify-center",
            renderedInsideButtonRight ? "pr-1.5 pl-1" : "pr-3 pl-1"
          )}>
            <svg className="animate-spin h-4 w-4 text-[color:var(--color-muted-foreground)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        )}

        {/* Built-in Password Show/Hide & Generate InsideButton */}
        {isPasswordType && showPasswordToggle && !renderedInsideButtonRight && (
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setShowPassword((prev) => !prev)
            }}
            className="flex-none px-1.5 flex items-center justify-center text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-foreground)] transition-colors cursor-pointer"
            aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
            title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
          >
            {showPassword ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}

        {isPasswordType && generatePassword && !renderedInsideButtonRight && (
          <div className={cn("flex-none pl-1 flex items-center justify-center", finalSize === 'lg' ? "pr-1.5" : "pr-1")}>
            <button
              type="button"
              tabIndex={-1}
              onClick={handleGeneratePassword}
              className="inline-flex items-center justify-center font-medium !h-[26px] !text-[11.5px] !px-2.5 rounded-md bg-[color-mix(in_srgb,var(--color-primary),transparent_88%)] text-[color:var(--color-primary)] hover:bg-[color-mix(in_srgb,var(--color-primary),transparent_80%)] transition-colors cursor-pointer"
              title="Generate password acak yang kuat"
            >
              Generate
            </button>
          </div>
        )}

        {/* Right Inside Button (paling kanan) */}
        {renderedInsideButtonRight && (
          <div className={cn("flex-none pl-1 flex items-center justify-center", finalSize === 'lg' ? "pr-1.5" : "pr-1")}>
            {renderedInsideButtonRight}
          </div>
        )}
      </div>
    )

    const helpContent = helperText || description

    const withFeedback = (
      <div className="w-full flex flex-col gap-1.5">
        {inputElement}
        {errorMessage ? (
          <span className="text-xs text-[color:var(--color-danger)] font-medium">
            {errorMessage}
          </span>
        ) : helpContent ? (
          <span className="text-xs text-[color:var(--color-muted-foreground)]">
            {helpContent}
          </span>
        ) : null}
      </div>
    )

    const mainNode = (errorMessage || helpContent) ? withFeedback : inputElement

    if (label) {
      if (labelPosition === 'left') {
        return (
          <div className="flex items-start gap-4">
            <div style={{ width: labelWidth }} className="shrink-0 mt-1.5">
              <Label className="text-[13px] font-medium text-[color:var(--color-foreground)]">{label}</Label>
            </div>
            <div className="flex-1 min-w-0">
              {mainNode}
            </div>
          </div>
        )
      } else {
        return (
          <div className="flex flex-col gap-1.5">
            <Label className="text-[13px] font-medium text-[color:var(--color-foreground)]">{label}</Label>
            {mainNode}
          </div>
        )
      }
    }

    return mainNode
  },
)
Input.displayName = 'Input'
