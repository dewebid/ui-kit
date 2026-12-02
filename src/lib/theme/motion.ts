import type { 
  DewebMotionSpeed, 
  DewebMotionEasing, 
  DewebMotionPreset, 
  DewebMotionIntensity, 
  ThemeMotionConfig, 
  DewebMotionAction 
} from './types'

export interface ResolvedMotionSettings {
  level: number
  enabled: boolean
  preset: DewebMotionPreset
  speed: DewebMotionSpeed
  durationMs: number
  easing: DewebMotionEasing
  easingCss: string
  action: DewebMotionAction
  hasDelight: boolean
}

const SPEED_DURATION_MAP: Record<DewebMotionSpeed, number> = {
  none: 0,
  instant: 75,
  fast: 150,
  normal: 250,
  slow: 450,
  gentle: 700,
}

const EASING_CSS_MAP: Record<DewebMotionEasing, string> = {
  natural: 'cubic-bezier(0.16, 1, 0.3, 1)',
  spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
  linear: 'linear',
}

const PRESET_LEVEL_MAP: Record<DewebMotionPreset, number> = {
  none: 0,
  minimal: 2,
  normal: 5,
  expressive: 7,
  playful: 10,
}

/**
 * resolveMotion
 * Mengonversi input intensitas (angka 0-10 atau preset string) menjadi setting gerak konkret.
 */
export function resolveMotion(
  input: DewebMotionIntensity | DewebMotionPreset | ThemeMotionConfig | number | string = 5
): ResolvedMotionSettings {
  let rawLevel = 5
  let customSpeed: DewebMotionSpeed | undefined
  let customEasing: DewebMotionEasing | undefined
  let customAction: DewebMotionAction | undefined

  if (typeof input === 'number') {
    rawLevel = Math.max(0, Math.min(10, Math.round(input)))
  } else if (typeof input === 'string') {
    rawLevel = PRESET_LEVEL_MAP[input as DewebMotionPreset] ?? 5
  } else if (typeof input === 'object' && input !== null) {
    const intensity = input.intensity
    if (typeof intensity === 'number') {
      rawLevel = Math.max(0, Math.min(10, Math.round(intensity)))
    } else if (typeof intensity === 'string') {
      rawLevel = PRESET_LEVEL_MAP[intensity as DewebMotionPreset] ?? 5
    }
    customSpeed = input.speed
    customEasing = input.easing
    customAction = input.action_effect
  }

  // Determine preset name from level
  let preset: DewebMotionPreset = 'normal'
  if (rawLevel === 0) preset = 'none'
  else if (rawLevel <= 3) preset = 'minimal'
  else if (rawLevel <= 6) preset = 'normal'
  else if (rawLevel <= 8) preset = 'expressive'
  else preset = 'playful'

  // Default speed from level
  const defaultSpeed: DewebMotionSpeed = 
    rawLevel === 0 ? 'none' : rawLevel <= 3 ? 'fast' : rawLevel <= 6 ? 'normal' : 'slow'
  const speed = customSpeed || defaultSpeed
  const durationMs = SPEED_DURATION_MAP[speed] ?? 250

  const easing: DewebMotionEasing = customEasing || 'natural'
  const easingCss = EASING_CSS_MAP[easing] ?? 'cubic-bezier(0.16, 1, 0.3, 1)'

  const defaultAction: DewebMotionAction = rawLevel <= 3 ? 'tactile' : 'ripple'
  const action = customAction || defaultAction

  return {
    level: rawLevel,
    enabled: rawLevel > 0,
    preset,
    speed,
    durationMs,
    easing,
    easingCss,
    action,
    hasDelight: rawLevel >= 8,
  }
}

/**
 * getMotionDurationMs
 * Mengembalikan durasi waktu dalam milidetik dari token speed.
 */
export function getMotionDurationMs(speed: DewebMotionSpeed = 'normal'): number {
  return SPEED_DURATION_MAP[speed] ?? 250
}

/**
 * getMotionEasingCss
 * Mengembalikan fungsi kurva CSS dari token easing.
 */
export function getMotionEasingCss(easing: DewebMotionEasing = 'natural'): string {
  return EASING_CSS_MAP[easing] ?? 'cubic-bezier(0.16, 1, 0.3, 1)'
}
