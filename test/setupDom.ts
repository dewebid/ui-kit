import { JSDOM } from 'jsdom'

/**
 * Preload wajib untuk `bun test` di UI Kit (2026-08-18, PLAN_KIT_TRINITY_HARDENING
 * § Fase 2) -- fondasi test infra PERTAMA di UI Kit, sebelumnya 0%.
 *
 * `DOMPurify` (dipakai `lib/sanitize/sanitizeHtml.ts`) di-import sebagai
 * default export browser-mode -- dia butuh `window`/`document` global SUDAH
 * ADA saat modul itu di-import, bukan disuntik lewat factory function.
 * Karena itu setup ini WAJIB jalan sebagai `preload` (lihat `bunfig.toml`),
 * BUKAN di dalam file test biasa -- kalau cuma di-import biasa di file
 * test, urutan eksekusi tidak terjamin lebih dulu dari `import DOMPurify`
 * di modul yang dites.
 */
const dom = new JSDOM('<!doctype html><html><body></body></html>')

// @ts-expect-error -- global augmentation minimal, cukup untuk DOMPurify baca window/document.
globalThis.window = dom.window
globalThis.document = dom.window.document
