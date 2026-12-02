import * as React from 'react'
import { Button, type ButtonProps } from './button'
import { Icon } from '../../lib/icon'

export interface PrintOptions {
  /**
   * Target elemen yang akan dicetak.
   * Bisa berupa selector string ('#my-id', '.my-class'), HTMLElement, atau React.RefObject<HTMLElement | null>.
   */
  target?: string | HTMLElement | React.RefObject<HTMLElement | null> | null

  /**
   * Konten HTML mentah opsional jika tidak menggunakan selector elemen yang ada di DOM.
   */
  contentHtml?: string

  /**
   * Judul dokumen cetak (menggantikan document.title browser selama pencetakan).
   */
  documentTitle?: string

  /**
   * Hilangkan header/footer bawaan browser (URL, tanggal di pojok kertas) melalui @page margin.
   * Default: true
   */
  hideBrowserMetadata?: boolean

  /**
   * Orientasi halaman cetak ('portrait' | 'landscape').
   * Default: 'portrait'
   */
  orientation?: 'portrait' | 'landscape'

  /**
   * Ukuran kertas standar ('A4' | 'Letter' | 'Legal' | 'auto').
   * Default: 'A4'
   */
  paperSize?: 'A4' | 'Letter' | 'Legal' | 'auto'

  /**
   * Margin halaman cetak.
   * Default: '15mm' (Ukuran ideal yang menutupi margin URL/tanggal default browser).
   */
  pageMargin?: string

  /**
   * Gaya preset dokumen:
   * - 'document' / 'clean-word': Format tata letak dokumen resmi (font formal, margin proporsional, border tabel rapi).
   * - 'minimal': Mengadopsi styling dasar tanpa tipografi dokumen formal.
   * - 'raw': Murni HTML target tanpa tambahan styling dokumen.
   * Default: 'document'
   */
  documentStyle?: 'document' | 'clean-word' | 'minimal' | 'raw'

  /**
   * Header kustom (HTML string) yang disisipkan di awal dokumen (misal: Kop Surat resmi, logo perusahaan, header email).
   * Secara standar HANYA muncul di halaman pertama (Page 1) seperti dokumen resmi pada umumnya.
   */
  customHeader?: string

  /**
   * Apakah customHeader diulang di setiap lembar halaman cetak (menggunakan thead).
   * Default: false (hanya muncul di halaman pertama agar tidak memakan ruang di halaman berikutnya).
   */
  repeatHeader?: boolean

  /**
   * Running header kecil opsional yang muncul di atas setiap lembar halaman (misal: judul ringkas dokumen).
   */
  runningHeader?: string

  /**
   * Footer kustom (HTML string) yang disisipkan di bawah dokumen (misal: Kolom tanda tangan, catatan penutup, disclaimer verifikasi).
   * Secara standar HANYA muncul sekali di akhir dokumen setelah seluruh isi selesai.
   */
  customFooter?: string

  /**
   * Apakah customFooter diulang di bawah setiap lembar halaman cetak (menggunakan tfoot).
   * Default: false (hanya muncul di akhir dokumen agar tidak memotong isi di tengah-tengah halaman).
   */
  repeatFooter?: boolean

  /**
   * Running footer kecil opsional yang muncul di bawah setiap lembar halaman (misal: disclaimer kerahasiaan / nomor halaman).
   */
  runningFooter?: string

  /**
   * Watermark teks transparan di latar belakang dokumen (misal: "DRAFT", "LUNAS", "RAHASIA").
   */
  watermark?: string

  /**
   * Tambahan CSS khusus yang akan di-inject ke dalam sesi cetak.
   */
  extraCss?: string

  /**
   * Salin stylesheet/link tag yang sedang aktif di halaman utama ke dalam sesi cetak.
   * Default: true
   */
  copyStyles?: boolean

  /**
   * Buka preview dokumen bersih di tab baru alih-alih langsung memicu print dialog.
   * Default: false
   */
  openInNewTab?: boolean

  /**
   * Hilangkan border luar, box-shadow, sudut melengkung (rounded radius), dan padding kartu
   * container terluar agar isi dokumen mengalir bersih menyatu dengan lembar kertas.
   * Default: true
   */
  stripCardStyling?: boolean

  /**
   * Callback sebelum proses print dimulai.
   */
  onBeforePrint?: () => void

  /**
   * Callback setelah dialog print selesai / ditutup.
   */
  onAfterPrint?: () => void
}

/**
 * Mengambil string HTML dan CSS dari target yang ditentukan.
 */
function resolveTargetHtml(target?: string | HTMLElement | React.RefObject<HTMLElement | null> | null, contentHtml?: string): string {
  if (contentHtml) return contentHtml

  if (!target) return ''

  let element: HTMLElement | null = null

  if (typeof target === 'string') {
    element = document.querySelector<HTMLElement>(target)
  } else if ('current' in target) {
    element = target.current
  } else if (target instanceof HTMLElement) {
    element = target
  }

  if (!element) {
    console.warn(`[Deweb Print] Target elemen tidak ditemukan:`, target)
    return ''
  }

  return element.outerHTML || element.innerHTML
}

/**
 * Mengumpulkan semua tag <style> dan <link rel="stylesheet"> dari dokumen aktif.
 */
function collectParentStylesheets(): string {
  let styles = ''
  const links = document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')
  links.forEach((link) => {
    styles += `<link rel="stylesheet" href="${link.href}" />\n`
  })

  const styleTags = document.querySelectorAll<HTMLStyleElement>('style')
  styleTags.forEach((styleTag) => {
    styles += `<style>${styleTag.innerHTML}</style>\n`
  })

  return styles
}

/**
 * Menghasilkan CSS styling cetak tata letak dokumen resmi.
 */
function buildPrintCss({
  orientation = 'portrait',
  paperSize = 'A4',
  pageMargin = '15mm',
  hideBrowserMetadata = true,
  documentStyle = 'document',
  stripCardStyling = true,
  watermark,
  extraCss = '',
}: Partial<PrintOptions>): string {
  // Jika hideBrowserMetadata aktif, kita gunakan margin: 0 pada @page untuk membungkam
  // header/footer bawaan browser secara total (sehingga teks URL, tanggal, dan judul browser
  // tidak punya ruang fisik untuk dicetak bahkan jika checkbox browser tercentang).
  // Padding kertas sesungguhnya diatur rapi:
  // - Kiri & kanan: padding pada body (0 ${pageMargin})
  // - Atas & bawah pada SETIAP lembar halaman (multi-page): dikontrol secara presisi oleh thead & tfoot spacer
  const pageMarginRule = hideBrowserMetadata ? '0' : pageMargin
  const bodyPaddingRule = hideBrowserMetadata ? `0 ${pageMargin}` : '0'

  let baseTypography = ''
  if (documentStyle === 'document' || documentStyle === 'clean-word') {
    baseTypography = `
      body {
        margin: 0 !important;
        padding: ${bodyPaddingRule} !important;
        background: #ffffff !important;
        color: #1f2937 !important;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        font-size: 13.5px;
        line-height: 1.65;
        -webkit-font-smoothing: antialiased;
      }
      .deweb-print-container {
        width: 100%;
        max-width: 100%;
        margin: 0 auto;
      }
      .deweb-print-page-table {
        width: 100% !important;
        border: none !important;
        border-collapse: collapse !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .deweb-print-page-table > thead {
        display: table-header-group;
      }
      .deweb-print-page-table > tfoot {
        display: table-footer-group;
      }
      .deweb-print-page-table > thead > tr > td,
      .deweb-print-page-table > tfoot > tr > td,
      .deweb-print-page-table > tbody > tr > td {
        border: none !important;
        padding: 0 !important;
        background: transparent !important;
      }
      .deweb-print-header {
        margin-bottom: 16px;
        break-inside: avoid;
        page-break-inside: avoid;
      }
      .deweb-print-first-page-header {
        margin-bottom: 18px;
        break-inside: avoid;
        page-break-inside: avoid;
      }
      .deweb-print-footer {
        margin-top: 24px;
        break-inside: avoid;
        page-break-inside: avoid;
      }
      .deweb-print-last-page-footer {
        margin-top: 24px;
        break-inside: avoid;
        page-break-inside: avoid;
      }
      .deweb-print-running-header {
        width: 100%;
        font-size: 10px;
        color: #94a3b8;
        border-bottom: 1px solid #f1f5f9;
        padding-bottom: 4px;
      }
      .deweb-print-running-footer {
        width: 100%;
        font-size: 10px;
        color: #94a3b8;
        border-top: 1px solid #f1f5f9;
        padding-top: 4px;
      }
      h1, h2, h3, h4, h5, h6 {
        color: #111827 !important;
        font-weight: 700;
        line-height: 1.3;
        margin-top: 0;
      }
      h1 { font-size: 22px; margin-bottom: 12px; }
      h2 { font-size: 18px; margin-bottom: 10px; }
      h3 { font-size: 15px; margin-bottom: 8px; }
      p { margin-top: 0; margin-bottom: 10px; }
      table {
        width: 100%;
        max-width: 100% !important;
        border-collapse: collapse;
        margin: 16px 0;
        font-size: 12.5px;
      }
      .deweb-print-body table,
      .deweb-print-body div,
      .deweb-print-body [style*="width:"] {
        max-width: 100% !important;
        box-sizing: border-box !important;
      }
      table th, table td {
        border: 1px solid #e5e7eb !important;
        padding: 8px 12px;
        text-align: left;
      }
      table th {
        background-color: #f9fafb !important;
        font-weight: 600;
        color: #374151;
      }
      blockquote {
        margin: 14px 0;
        padding: 8px 16px;
        border-left: 3px solid #3b82f6;
        background-color: #f8fafc;
        color: #475569;
        font-style: italic;
      }
      hr {
        border: 0;
        border-top: 1px solid #e5e7eb;
        margin: 20px 0;
      }
      img {
        max-width: 100%;
        height: auto;
      }
    `
  } else if (documentStyle === 'minimal') {
    baseTypography = `
      body {
        margin: 0 !important;
        padding: ${bodyPaddingRule} !important;
        background: #ffffff !important;
        color: #000000 !important;
        font-family: inherit;
        font-size: 13px;
        line-height: 1.5;
      }
    `
  }

  // Strip border kartu, rounded corner, dan shadow container terluar agar cetakan bersih
  const stripCardRule = stripCardStyling
    ? `
      .deweb-print-body > *:first-child,
      .deweb-print-body > * {
        border: none !important;
        border-width: 0 !important;
        box-shadow: none !important;
        border-radius: 0 !important;
        background: transparent !important;
        outline: none !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        padding-top: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
      }
      .deweb-print-body [class*="shadow-"],
      .deweb-print-body [class*="shadow"] {
        box-shadow: none !important;
      }
      .deweb-print-body [class*="rounded-xl"],
      .deweb-print-body [class*="rounded-2xl"],
      .deweb-print-body [class*="rounded-lg"],
      .deweb-print-body [class*="rounded-md"] {
        border-radius: 0 !important;
      }
    `
    : ''

  const watermarkRule = watermark
    ? `
      body::before {
        content: '${watermark}';
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(-35deg);
        font-size: 80px;
        font-weight: 800;
        color: rgba(0, 0, 0, 0.05);
        pointer-events: none;
        z-index: 99999;
        text-transform: uppercase;
        letter-spacing: 0.15em;
        white-space: nowrap;
      }
    `
    : ''

  return `
    @page {
      size: ${paperSize} ${orientation};
      margin: ${pageMarginRule};
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html {
      background: #ffffff !important;
    }
    .no-print, [data-no-print], button, .btn {
      display: none !important;
    }
    ${baseTypography}
    ${stripCardRule}
    ${watermarkRule}
    ${extraCss}
  `
}

/**
 * Fungsi inti pencetakan elemen DOM secara terisolasi tanpa merusak halaman utama.
 */
export async function printElement(options: PrintOptions): Promise<void> {
  const {
    target,
    contentHtml,
    documentTitle = document.title || 'Dokumen Cetak',
    hideBrowserMetadata = true,
    orientation = 'portrait',
    paperSize = 'A4',
    pageMargin = '15mm',
    documentStyle = 'document',
    customHeader = '',
    repeatHeader = false,
    runningHeader = '',
    customFooter = '',
    repeatFooter = false,
    runningFooter = '',
    watermark,
    extraCss = '',
    copyStyles = true,
    openInNewTab = false,
    onBeforePrint,
    onAfterPrint,
  } = options

  const innerHtml = resolveTargetHtml(target, contentHtml)
  if (!innerHtml) {
    console.error('[Deweb Print] Tidak ada konten yang dapat dicetak.')
    return
  }

  if (onBeforePrint) onBeforePrint()

  const parentStyles = copyStyles ? collectParentStylesheets() : ''
  const printCss = buildPrintCss({
    orientation,
    paperSize,
    pageMargin,
    hideBrowserMetadata,
    documentStyle,
    stripCardStyling: options.stripCardStyling !== false,
    watermark,
    extraCss,
  })

  const spacerHeight = hideBrowserMetadata ? pageMargin : '0'

  const hasThead = (repeatHeader && customHeader) || runningHeader || hideBrowserMetadata
  const hasTfoot = (repeatFooter && customFooter) || runningFooter || hideBrowserMetadata

  const theadContent = (repeatHeader && customHeader)
    ? `<div class="deweb-print-header">${customHeader}</div>`
    : (runningHeader
        ? `<div class="deweb-print-running-header" style="min-height: ${spacerHeight}; display: flex; align-items: flex-end; padding-bottom: 2mm;">${runningHeader}</div>`
        : `<div style="height: ${spacerHeight}; font-size: 1px; line-height: ${spacerHeight};">&nbsp;</div>`)

  const tfootContent = (repeatFooter && customFooter)
    ? `<div class="deweb-print-footer">${customFooter}</div>`
    : (runningFooter
        ? `<div class="deweb-print-running-footer" style="min-height: ${spacerHeight}; display: flex; align-items: flex-start; padding-top: 2mm;">${runningFooter}</div>`
        : `<div style="height: ${spacerHeight}; font-size: 1px; line-height: ${spacerHeight};">&nbsp;</div>`)

  const fullDocumentHtml = `
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${documentTitle}</title>
        ${parentStyles}
        <style>
          ${printCss}
        </style>
      </head>
      <body>
        <table class="deweb-print-page-table">
          ${hasThead ? `
            <thead>
              <tr>
                <td>
                  ${theadContent}
                </td>
              </tr>
            </thead>
          ` : ''}
          <tbody>
            <tr>
              <td>
                <!-- Header Dokumen / Kop Surat (Hanya di Halaman Pertama jika repeatHeader false) -->
                ${(!repeatHeader && customHeader) ? `
                  <div class="deweb-print-header deweb-print-first-page-header">
                    ${customHeader}
                  </div>
                ` : ''}

                <!-- Body Utama Konten -->
                <div class="deweb-print-body">
                  ${innerHtml}
                </div>

                <!-- Footer Dokumen / Tanda Tangan / Stempel (Hanya di Akhir Dokumen jika repeatFooter false) -->
                ${(!repeatFooter && customFooter) ? `
                  <div class="deweb-print-footer deweb-print-last-page-footer">
                    ${customFooter}
                  </div>
                ` : ''}
              </td>
            </tr>
          </tbody>
          ${hasTfoot ? `
            <tfoot>
              <tr>
                <td>
                  ${tfootContent}
                </td>
              </tr>
            </tfoot>
          ` : ''}
        </table>
      </body>
    </html>
  `

  // Mode preview tab baru
  if (openInNewTab) {
    const newTab = window.open('', '_blank')
    if (newTab) {
      newTab.document.open()
      newTab.document.write(fullDocumentHtml)
      newTab.document.close()
    }
    if (onAfterPrint) onAfterPrint()
    return
  }

  // Mode Direct Print via Hidden Isolated Iframe
  const iframe = document.createElement('iframe')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  iframe.style.zIndex = '-9999'
  iframe.setAttribute('title', 'Deweb Print Frame')

  document.body.appendChild(iframe)

  const frameDoc = iframe.contentWindow?.document
  if (!frameDoc) {
    document.body.removeChild(iframe)
    throw new Error('[Deweb Print] Gagal menginisialisasi print frame.')
  }

  frameDoc.open()
  frameDoc.write(fullDocumentHtml)
  frameDoc.close()

  // Tunggu gambar di dalam frame selesai dimuat sebelum trigger print
  const images = frameDoc.querySelectorAll('img')
  const imageLoadPromises = Array.from(images).map((img) => {
    if (img.complete) return Promise.resolve()
    return new Promise((resolve) => {
      img.onload = () => resolve(true)
      img.onerror = () => resolve(true)
    })
  })

  await Promise.all(imageLoadPromises)

  // Delay sejenak untuk rendering engine
  await new Promise((r) => setTimeout(r, 120))

  return new Promise((resolve) => {
    let cleanedUp = false
    const cleanup = () => {
      if (cleanedUp) return
      cleanedUp = true
      try {
        if (iframe.parentNode) {
          document.body.removeChild(iframe)
        }
      } catch (err) {
        // Abaikan jika sudah terhapus
      }
      if (onAfterPrint) onAfterPrint()
      resolve()
    }

    try {
      const win = iframe.contentWindow
      if (!win) {
        cleanup()
        return
      }

      win.onafterprint = cleanup
      win.focus()
      win.print()

      // Fallback cleanup jika user membatalkan atau browser tidak trigger onafterprint
      setTimeout(cleanup, 2000)
    } catch (err) {
      console.error('[Deweb Print] Error saat memanggil print dialog:', err)
      cleanup()
    }
  })
}

export interface DownloadPdfOptions extends PrintOptions {
  /**
   * Nama file dokumen yang akan dicetak / disimpan.
   * Default: `${documentTitle}`
   */
  fileName?: string
}

/**
 * Membuka sesi cetak dokumen terisolasi.
 */
export async function downloadPdf(options: DownloadPdfOptions): Promise<void> {
  const resolvedTitle = options.fileName
    ? options.fileName.replace(/\.pdf$/i, '')
    : (options.documentTitle || 'Dokumen')

  await printElement({
    ...options,
    documentTitle: resolvedTitle,
  })
}

/**
 * Mengunduh dokumen lengkap sebagai file HTML mandiri (.html)
 * yang siap disimpan sebagai arsip elektronik dan dibuka/dicetak offline kapan saja.
 */
export function downloadPrintableHtml(options: PrintOptions & { fileName?: string }): void {
  const {
    target,
    contentHtml,
    documentTitle = 'Dokumen',
    hideBrowserMetadata = true,
    orientation = 'portrait',
    paperSize = 'A4',
    pageMargin = '15mm',
    documentStyle = 'document',
    customHeader = '',
    repeatHeader = false,
    runningHeader = '',
    customFooter = '',
    repeatFooter = false,
    runningFooter = '',
    watermark,
    extraCss = '',
    copyStyles = true,
    fileName,
  } = options

  const innerHtml = resolveTargetHtml(target, contentHtml)
  if (!innerHtml) {
    console.error('[Deweb Print] Tidak ada konten yang dapat diunduh.')
    return
  }

  const parentStyles = copyStyles ? collectParentStylesheets() : ''
  const printCss = buildPrintCss({
    orientation,
    paperSize,
    pageMargin,
    hideBrowserMetadata,
    documentStyle,
    stripCardStyling: options.stripCardStyling !== false,
    watermark,
    extraCss,
  })

  const spacerHeight = hideBrowserMetadata ? pageMargin : '0'
  const hasThead = (repeatHeader && customHeader) || runningHeader || hideBrowserMetadata
  const hasTfoot = (repeatFooter && customFooter) || runningFooter || hideBrowserMetadata

  const theadContent = (repeatHeader && customHeader)
    ? `<div class="deweb-print-header">${customHeader}</div>`
    : (runningHeader
        ? `<div class="deweb-print-running-header" style="min-height: ${spacerHeight}; display: flex; align-items: flex-end; padding-bottom: 2mm;">${runningHeader}</div>`
        : `<div style="height: ${spacerHeight}; font-size: 1px; line-height: ${spacerHeight};">&nbsp;</div>`)

  const tfootContent = (repeatFooter && customFooter)
    ? `<div class="deweb-print-footer">${customFooter}</div>`
    : (runningFooter
        ? `<div class="deweb-print-running-footer" style="min-height: ${spacerHeight}; display: flex; align-items: flex-start; padding-top: 2mm;">${runningFooter}</div>`
        : `<div style="height: ${spacerHeight}; font-size: 1px; line-height: ${spacerHeight};">&nbsp;</div>`)

  const fullDocumentHtml = `<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${documentTitle}</title>
    ${parentStyles}
    <style>
      ${printCss}
      @media screen {
        body {
          max-width: 860px;
          margin: 30px auto !important;
          padding: 30px !important;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          box-shadow: 0 4px 16px rgba(0,0,0,0.06);
        }
      }
    </style>
  </head>
  <body>
    <table class="deweb-print-page-table">
      ${hasThead ? `<thead><tr><td>${theadContent}</td></tr></thead>` : ''}
      <tbody>
        <tr>
          <td>
            ${(!repeatHeader && customHeader) ? `<div class="deweb-print-header deweb-print-first-page-header">${customHeader}</div>` : ''}
            <div class="deweb-print-body">${innerHtml}</div>
            ${(!repeatFooter && customFooter) ? `<div class="deweb-print-footer deweb-print-last-page-footer">${customFooter}</div>` : ''}
          </td>
        </tr>
      </tbody>
      ${hasTfoot ? `<tfoot><tr><td>${tfootContent}</td></tr></tfoot>` : ''}
    </table>
  </body>
</html>`

  const blob = new Blob([fullDocumentHtml], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  const resolvedName = fileName || `${documentTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}.html`
  a.download = resolvedName.endsWith('.html') ? resolvedName : `${resolvedName}.html`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Hook usePrint untuk pemanggilan cetak dokumen terisolasi di komponen React.
 */
export function usePrint(defaultOptions?: Partial<PrintOptions & { fileName?: string }>) {
  const [isPrinting, setIsPrinting] = React.useState(false)

  const handlePrint = React.useCallback(
    async (overrideOptions?: Partial<PrintOptions>) => {
      setIsPrinting(true)
      try {
        await printElement({
          ...defaultOptions,
          ...overrideOptions,
        })
      } finally {
        setIsPrinting(false)
      }
    },
    [defaultOptions]
  )

  const handleDownloadHtml = React.useCallback(
    (overrideOptions?: Partial<PrintOptions & { fileName?: string }>) => {
      downloadPrintableHtml({
        ...defaultOptions,
        ...overrideOptions,
      })
    },
    [defaultOptions]
  )

  return {
    print: handlePrint,
    downloadHtml: handleDownloadHtml,
    isPrinting,
  }
}

export interface DownloadHtmlButtonProps extends ButtonProps {
  /**
   * Selector target elemen yang akan diekspor (#id atau .class).
   */
  target?: string | HTMLElement | React.RefObject<HTMLElement | null> | null
  /**
   * Nama file dokumen HTML yang akan diunduh.
   */
  fileName?: string
  /**
   * Opsi konfigurasi dokumen lengkap.
   */
  printOptions?: Partial<PrintOptions>
}

/**
 * Komponen tombol untuk mengunduh dokumen sebagai berkas HTML mandiri (.html).
 */
export const DownloadHtmlButton = React.forwardRef<HTMLButtonElement, DownloadHtmlButtonProps>(
  function DownloadHtmlButton(
    { target, fileName, printOptions, children, onClick, ...props },
    ref
  ) {
    const { downloadHtml } = usePrint({
      target,
      ...printOptions,
    })

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (onClick) onClick(e)
      downloadHtml({ fileName })
    }

    return (
      <Button ref={ref} onClick={handleClick} {...props}>
        {children || (
          <>
            <Icon name="download" size={15} className="mr-1.5" />
            <span>Download Berkas HTML</span>
          </>
        )}
      </Button>
    )
  }
)

export interface PrintButtonProps extends ButtonProps {
  /**
   * Selector target elemen yang akan dicetak (#id atau .class).
   */
  target?: string | HTMLElement | React.RefObject<HTMLElement | null> | null
  /**
   * Opsi konfigurasi cetak lengkap.
   */
  printOptions?: Partial<PrintOptions>
}

/**
 * Komponen tombol praktis untuk mencetak elemen secara langsung.
 */
export const PrintButton = React.forwardRef<HTMLButtonElement, PrintButtonProps>(function PrintButton(
  { target, printOptions, children, onClick, ...props },
  ref
) {
  const { print, isPrinting } = usePrint({
    target,
    ...printOptions,
  })

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick) onClick(e)
    print()
  }

  return (
    <Button
      ref={ref}
      onClick={handleClick}
      isLoading={isPrinting}
      {...props}
    >
      {children || (
        <>
          <Icon name="printer" size={15} className="mr-1.5" />
          <span>Cetak Dokumen</span>
        </>
      )}
    </Button>
  )
})

export const Printer = PrintButton
export const DownloadPdfButton = PrintButton
