import DOMPurify from 'dompurify'

/**
 * Helper sanitasi HTML terpusat -- SATU kebijakan DOMPurify dipakai semua
 * komponen yang merender HTML tidak terpercaya (2026-08-18, audit
 * PLAN_KIT_TRINITY_HARDENING § Fase 2). Sebelumnya `CustomHtmlBlock.tsx`
 * punya konfigurasi DOMPurify sendiri inline, `blog.tsx` (`post.content`)
 * TIDAK disanitasi sama sekali -- risiko XSS nyata untuk konten yang bisa
 * datang dari CMS/user submission.
 *
 * TIDAK dipakai di `DynamicLayout.tsx` (`blockDef.html`) -- SENGAJA, itu
 * jalur "trusted by design" (HTML diisi admin lewat Layout Builder, level
 * trust sama seperti JSX hardcode di kode, BUKAN konten user-submitted).
 * Ryan (2026-08-18): DynamicLayout dibiarkan dulu, khawatir menyanitasi
 * jalur itu bisa membuang `<script>`/event-handler inline yang mungkin
 * SENGAJA dipakai admin untuk widget embed -- kalau nanti mau disanitasi
 * juga, cek dulu apakah ada block existing yang bergantung pada itu.
 *
 * `extraAllowedTags`/`extraAllowedAttr` -- untuk komponen yang butuh tag
 * kustom tambahan (mis. `deweb-block`/`deweb-section`/`deweb-preset`/
 * `deweb-include` di `CustomHtmlBlock`), TIDAK sekadar terima config
 * DOMPurify mentah supaya kebijakan DASAR (larangan `script`, `on*`,
 * `javascript:`, dst) tidak bisa diam-diam dilonggarkan oleh pemanggil.
 */
export interface SanitizeHtmlOptions {
  /** Tag tambahan di luar default DOMPurify (mis. custom element `deweb-*`). */
  extraAllowedTags?: string[]
  /** Atribut tambahan di luar default DOMPurify. */
  extraAllowedAttr?: string[]
}

export function sanitizeHtml(html: string, options: SanitizeHtmlOptions = {}): string {
  return DOMPurify.sanitize(html, {
    ADD_TAGS: options.extraAllowedTags,
    ADD_ATTR: options.extraAllowedAttr,
    // FORCE_BODY: false -- konsisten dengan konfigurasi CustomHtmlBlock
    // sebelumnya, biar fragment HTML biasa (bukan dokumen penuh) tidak
    // dibungkus <body> tambahan yang tidak perlu.
    FORCE_BODY: false,
  })
}

/**
 * Sanitasi CSS mentah (mis. `customCss` yang diinjeksi lewat `<style>` tag)
 * -- DOMPurify TIDAK punya mode CSS-sanitizer, jadi ini pembersih naif
 * berbasis regex untuk vektor serangan CSS yang paling umum:
 *
 * - `@import` -- bisa menarik stylesheet/font dari origin eksternal
 *   sembarangan (data exfiltration via CSS attribute selector, atau
 *   sekadar tracking).
 * - `url(...)` yang menunjuk ke `javascript:` -- vektor XSS lama di
 *   browser tertentu, dan beberapa browser lama mengeksekusi `expression()`
 *   IE-style -- keduanya jarang relevan di browser modern tapi murah untuk
 *   ditolak sekalian.
 * - `</style>` di tengah teks -- mencegah pemutusan konteks tag `<style>`
 *   yang bisa menyisipkan tag lain (mis. `<script>`) setelahnya kalau CSS
 *   ini nanti dirender lewat `dangerouslySetInnerHTML` di dalam `<style>`.
 *
 * INI BUKAN parser CSS lengkap -- CSS valid yang genuinely butuh `url()` ke
 * asset sendiri/data URI TETAP LOLOS (cuma skema berbahaya yang ditolak).
 * Untuk kebutuhan yang lebih ketat (mis. whitelist origin `url()`), pakai
 * parser CSS sungguhan (`postcss` dst) di level aplikasi -- di luar scope
 * helper generik ini.
 */
export function sanitizeCss(css: string): string {
  return css
    .replace(/@import\s+[^;]+;?/gi, '')
    .replace(/<\/style\s*>/gi, '')
    .replace(/url\(\s*['"]?\s*(javascript|data:text\/html):[^)]*\)/gi, 'url()')
    .replace(/expression\s*\([^)]*\)/gi, '')
}
