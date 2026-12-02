import * as React from 'react'
import { Button, type ButtonProps } from './button'
import { Icon } from '../../lib/icon'
import type { IconLibraryKey } from '../../lib/icon/config'

export interface ButtonIconProps extends Omit<ButtonProps, 'children' | 'size'> {
  icon: IconLibraryKey | (string & {})
  iconSize?: number
  size?: 'xs' | 'sm' | 'md' | 'default' | 'lg' | 'xl' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-md' | 'icon-lg' | 'icon-xl'
}

export const ButtonIcon = React.forwardRef<HTMLButtonElement, ButtonIconProps>(
  ({ icon, iconSize, size = 'default', className = '', ...props }, ref) => {
    const s = size as string
    const buttonSize =
      s === 'xs' || s === 'icon-xs'
        ? 'icon-xs'
        : s === 'sm' || s === 'icon-sm'
        ? 'icon-sm'
        : s === 'lg' || s === 'icon-lg'
        ? 'icon-lg'
        : s === 'xl' || s === 'icon-xl'
        ? 'icon-xl'
        : 'icon-md'
    const defaultIconSize =
      s === 'xs' || s === 'icon-xs'
        ? 13
        : s === 'sm' || s === 'icon-sm'
        ? 16
        : s === 'lg' || s === 'icon-lg'
        ? 20
        : s === 'xl' || s === 'icon-xl'
        ? 22
        : 18

    return (
      <Button ref={ref} size={buttonSize} className={className} {...props}>
        <Icon name={icon} size={iconSize || defaultIconSize} />
      </Button>
    )
  }
)
ButtonIcon.displayName = 'ButtonIcon'
