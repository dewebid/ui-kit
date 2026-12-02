/** Diadaptasi dari Cyclopedia-New/app/components/ui/Heading.tsx. */
import { fontStyle } from '../../lib/font/engine'

type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: HeadingLevel
  as?: HeadingLevel
  className?: string
  children: React.ReactNode
}

const EXTRA_STYLES: Record<HeadingLevel, string> = {
  h1: '',
  h2: '',
  h3: '',
  h4: '',
  h5: '',
  h6: '',
}

export function Heading({ level = 'h2', as, className = '', children, ...props }: HeadingProps) {
  const Component = level
  const visualLevel = as || level

  return (
    <Component 
      className={`text-[color:var(--color-background-foreground)] tracking-tight ${EXTRA_STYLES[visualLevel]} ${className}`} 
      style={{ ...fontStyle(visualLevel), ...props.style }}
      {...props}
    >
      {children}
    </Component>
  )
}
