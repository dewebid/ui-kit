import * as React from 'react'

export type RippleType = {
  x: number
  y: number
  size: number
  key: number
}

export function useRipple() {
  const [ripples, setRipples] = React.useState<RippleType[]>([])

  const onRippleClick = React.useCallback((e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height)
    const x = e.clientX - rect.left - size / 2
    const y = e.clientY - rect.top - size / 2
    
    const newRipple = { x, y, size, key: Date.now() }
    setRipples((prev) => [...prev, newRipple])
    
    setTimeout(() => {
      setRipples((prev) => prev.filter(r => r.key !== newRipple.key))
    }, 600)
  }, [])

  return { ripples, onRippleClick }
}

export function RippleEffect({ ripples }: { ripples: RippleType[] }) {
  if (ripples.length === 0) return null
  return (
    <>
      {ripples.map(r => (
        <span 
          key={r.key} 
          className="deweb-ripple"
          style={{ top: r.y, left: r.x, width: r.size, height: r.size }} 
        />
      ))}
    </>
  )
}
