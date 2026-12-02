import * as React from 'react'
import { BREAKPOINT_PX } from './engine'
import type { Breakpoint } from './types'

const BREAKPOINT_ORDER: Breakpoint[] = ['base', 'sm', 'md', 'lg', 'xl']

function computeActiveBreakpoint(): Breakpoint {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'base'
  let resolved: Breakpoint = 'base'
  for (const bp of BREAKPOINT_ORDER) {
    if (bp === 'base') continue
    if (window.matchMedia(`(min-width: ${BREAKPOINT_PX[bp]}px)`).matches) resolved = bp
  }
  return resolved
}

/**
 * Breakpoint AKTIF browser sungguhan (lebar viewport nyata) -- BEDA dari `activeBp`
 * di LayoutBuilder (yang cuma state pilihan user, simulasi lewat width-constrained
 * preview box). Dipakai DynamicLayout di PRODUCTION supaya Section dgn
 * `responsiveZone` (lihat types.ts) pindah render location secara otomatis saat
 * browser di-resize/rotate -- SSR-safe (return 'base' kalau window/matchMedia
 * belum ada, sama filosofi guard `typeof localStorage === 'undefined'` yang sudah
 * dipakai saveLayoutToLocalStorage di engine.ts).
 *
 * Pakai matchMedia listener (bukan resize event polling) -- lebih murah, browser
 * yang urus threshold-nya, dan otomatis re-render React lewat setState di listener.
 */
export function useActiveBreakpoint(): Breakpoint {
  const [bp, setBp] = React.useState<Breakpoint>(() => computeActiveBreakpoint())

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return

    const queries = BREAKPOINT_ORDER.filter((b) => b !== 'base').map((b) => window.matchMedia(`(min-width: ${BREAKPOINT_PX[b]}px)`))
    const handleChange = () => setBp(computeActiveBreakpoint())

    queries.forEach((mq) => mq.addEventListener('change', handleChange))
    return () => queries.forEach((mq) => mq.removeEventListener('change', handleChange))
  }, [])

  return bp
}
