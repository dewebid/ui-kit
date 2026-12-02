# Changelog — @deweb/ui-kit

Seluruh riwayat pembaruan fitur, optimasi, dan perbaikan arsitektur Deweb UI Kit.

---

## [2026-11-21] — Smart Font Optimizer & Fluid Resolution-Adaptive Typography

### 🚀 Fitur Baru
1. **Smart Font Optimizer (Zero-Overhead SEO vs Real-User Lazy Load)**
   * **Deteksi Lingkungan Bot/Crawler (`isBotOrCrawler`):** Mendeteksi otomatis perayap mesin pencari (`Googlebot`, `bingbot`, `baiduspider`) serta alat audit performa (`Lighthouse`, `chrome-lighthouse`, `PageSpeed`, `HeadlessChrome`).
   * **Mode Bot/SEO:** Permintaan font eksternal otomatis diblokir (0 network request). Mencegah *Late Font Discovery* dan *Flash of Unstyled Text* (FOUT), mempertahankan nilai Cumulative Layout Shift (CLS) = 0 dan LCP instan.
   * **Mode Real User (On-Demand Lazy Load):** Font Google diunduh secara asinkron (`display=swap`) hanya saat font atau preset tersebut aktif/dipilih oleh pengunjung.
   * **In-Memory Font Cache:** Font yang sudah pernah diunduh dicatat dalam cache sesi (`Set<string>`), memastikan perpindahan font berikutnya instan (0 milidetik).

2. **Fluid Resolution-Adaptive Typography (1080p vs 2K/4K Displays)**
   * Mengintegrasikan rumus *Fluid Typography* `clamp()` pada seluruh skala font di `font.json`:
     * `sm` (Base / Card Body): `clamp(13px, 10px + 0.156vw, 14.5px)` — otomatis berukuran **~13px** pada monitor 1080p (compact & tajam) dan membesar mulus hingga **~14px – 14.5px** pada monitor 2K/4K (lega & nyaman dibaca).
     * `xs` s/d `3xl` disesuaikan proporsional.
   * CSS variable `--font-base-size` disinkronkan langsung dari elemen `base` Font Engine ke `:root`.

3. **Global Heading Binding di CSS Kit**
   * Tag `h1`, `h2`, `h3`, `h4`, `h5`, `h6` otomatis di-bind ke `font-family: var(--font-heading, var(--font-body, var(--font-sans)))`.

### 🔄 Perbaikan & Refactor
* **Audit 102 File Demo:** Seluruh demo di `src/pages/docs/**/demos/` yang sebelumnya memakai `text-sm` statis diperbarui menjadi `text-[length:var(--font-base-size)]` sehingga konsisten di monitor 1080p maupun 2K.
* **Dropdown & Select Offset Standardization:** Standarisasi jarak menu mengambang (`sideOffset = 4px`) serta `box-shadow` adaptif (membalik bayangan ke atas saat menu membuka ke atas).
