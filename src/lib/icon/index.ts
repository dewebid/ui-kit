// Barrel export -- satu titik masuk untuk semua yang berkaitan dengan icon (registry,
// komponen <Icon>, preset). Konsumen (internal komponen kit maupun consumer eksternal)
// SELALU import dari sini (`lib/icon`), bukan langsung dari `lib/icon/config` atau
// `lib/icon/presets` -- kalau nanti file di dalam folder ini dipecah lagi/direorganisasi,
// import path di tempat lain tidak perlu ikut berubah.
export * from './config'
export * from './presets'
export * from './engine'
