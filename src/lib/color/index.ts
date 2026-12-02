// Barrel export -- satu titik masuk untuk semua yang berkaitan dengan color palette
// (registry, apply/override runtime, helper className). Konsumen SELALU import dari sini
// (`lib/color`), bukan langsung dari `lib/color/engine` -- mirror pola lib/icon/.
export * from './engine'
export * from './className'
export * from './config'
export * from './generator'
export * from './types'
