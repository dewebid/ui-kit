import * as React from 'react'
import { cn } from "../../index"
import { Input, type InputProps } from "../../index"
import { PortalTooltip } from "../../index"
import { Icon } from "../../index"
import { Button } from "../../index"

export interface SidebarSearchProps extends Omit<InputProps, 'icon'> {
  open?: boolean
  onSearchClick?: () => void
}

export const SidebarSearch = React.forwardRef<HTMLInputElement, SidebarSearchProps>(
  ({ open = true, onSearchClick, className, ...props }, ref) => {
    if (!open) {
      return (
        <div className="flex justify-center p-2 mb-2">
          <PortalTooltip content="Search" side="right">
            <button
              type="button"
              onClick={onSearchClick}
              className="group relative flex items-center justify-center rounded-md font-medium transition-colors h-[var(--sidebar-menu-height,36px)] w-9 mx-auto text-[color:var(--color-sidebar-foreground)] hover:bg-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)] hover:text-[color:var(--color-sidebar-foreground)]"
            >
              <Icon name="search" size="var(--sidebar-icon-size,18px)" className="flex-none opacity-80 group-hover:opacity-100" />
            </button>
          </PortalTooltip>
        </div>
      )
    }

    return (
      <div className={cn("p-3 mb-2", className)}>
        <div className="relative w-full">
          <Input 
            ref={ref}
            placeholder="Search..." 
            inputSize="sm" 
            className={cn(
              "w-full !bg-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_5%,transparent)] !border-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_15%,transparent)]",
              "focus-within:!bg-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)] focus-within:!border-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_25%,transparent)]",
              "focus-within:!ring-[3px] focus-within:!ring-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)] focus-within:!ring-offset-transparent"
            )}
            inputClassName="!pr-9 !text-[color:var(--color-sidebar-foreground)] placeholder:!text-[color:var(--color-sidebar-foreground)] placeholder:opacity-50"
            {...props}
          />
          <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onSearchClick}
              className="px-1.5 text-[color:var(--color-sidebar-foreground)] opacity-70 hover:opacity-100 hover:bg-[color:color-mix(in_srgb,var(--color-sidebar-foreground)_10%,transparent)]"
            >
              <span className="sr-only">Search</span>
              <Icon name="search" size={14} />
            </Button>
          </div>
        </div>
      </div>
    )
  }
)
SidebarSearch.displayName = 'SidebarSearch'

