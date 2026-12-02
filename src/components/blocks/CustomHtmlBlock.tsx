import parse, { attributesToProps, Element } from 'html-react-parser'
import type { DOMNode } from 'html-react-parser'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import type { LayoutSchema, BlockDefinition } from '../../index'
import { getBlockComponent, getBlockDefaultProps } from '../../lib/layout/engine'
import { renderSection, DynamicLayout } from '../layout/DynamicLayout'
import { sanitizeHtml, sanitizeCss } from '../../lib/sanitize/sanitizeHtml'

/** Tag custom `deweb-*` (dipakai builder untuk memanggil komponen/section/
 * preset/partial UI Kit dari dalam HTML mentah) -- SATU-SATUNYA tag di luar
 * default DOMPurify yang diizinkan di sini. `link`, `meta`, `html`, `body`
 * SENGAJA DIBUANG dari allowlist sebelumnya (audit 2026-08-18): `link`
 * cukup untuk menarik stylesheet dari origin eksternal sembarangan
 * (`<link rel="stylesheet" href="https://attacker.example/x.css">`), dan
 * `html`/`body`/`meta`/`style` tidak relevan untuk fragment HTML block
 * (bukan dokumen penuh). `style` DIPERTAHANKAN (dipakai `<style>` tag
 * scoped styling di block ini sendiri) TAPI HANYA sebagai default
 * DOMPurify -- kontennya TETAP tunduk pada sanitasi CSS lewat `sanitizeCss`
 * di bagian `customCss` (di bawah), tag `<style>` HTML biasa yang muncul
 * DI DALAM `htmlContent` tidak divalidasi isinya sedalam itu (di luar
 * scope perbaikan ini). */
const DEWEB_CUSTOM_TAGS = ['deweb-block', 'deweb-section', 'deweb-preset', 'deweb-include', 'style']

export interface CustomHtmlBlockProps {
  /** String HTML mentah (misal dari hasil generate AI atau Figma export) */
  htmlContent?: string
  /** CSS custom opsional untuk scoped styling (sementara inject via <style> tag) */
  customCss?: string
  /** Layout schema utuh (opsional) untuk merender <deweb-section> dan <deweb-preset> */
  schema?: LayoutSchema
  /** Block registry utuh (opsional) untuk merender <deweb-section> dan <deweb-preset> */
  blocks?: Record<string, BlockDefinition>
  /** Dictionary berisi kumpulan snippet HTML untuk disisipkan via <deweb-include> */
  partials?: Record<string, string>
}

export function CustomHtmlBlock(props: CustomHtmlBlockProps) {
  const { htmlContent = '', customCss, schema, blocks, partials } = props
  if (!htmlContent) return null

  // 1. Sanitasi HTML mentah -- lewat helper terpusat `sanitizeHtml` (2026-08-18,
  // sebelumnya DOMPurify dipanggil inline langsung di sini dengan allowlist
  // yang kebobolan `link`/`meta`/`html`/`body`, lihat `DEWEB_CUSTOM_TAGS`).
  const cleanHtml = sanitizeHtml(htmlContent, { extraAllowedTags: DEWEB_CUSTOM_TAGS })

  // 2. Parser options untuk intercept tag
  const parseOptions = {
    replace: (domNode: DOMNode) => {
      if (domNode instanceof Element && domNode.attribs) {
        const props = attributesToProps(domNode.attribs)
        
        // --- Button Replacement ---
        if (domNode.name === 'button') {
          // Hanya mendukung text children yang sangat sederhana dalam rilis pertama ini
          let text = ''
          if (domNode.children && domNode.children.length > 0) {
            const firstChild = domNode.children[0]
            if (firstChild.type === 'text') {
              text = firstChild.data
            }
          }
          return (
            <Button {...props}>
              {text || 'Button'}
            </Button>
          )
        }

        // --- Input Text Replacement ---
        if (domNode.name === 'input' && (!domNode.attribs.type || domNode.attribs.type === 'text')) {
          return <Input {...props} />
        }

        // --- Custom Block Replacement (HTML memanggil Block UI Kit) ---
        if (domNode.name === 'deweb-block') {
          const blockKey = domNode.attribs['name'] || domNode.attribs['id']
          if (blockKey) {
            const Component = getBlockComponent(blockKey)
            if (Component) {
              const defaultProps = getBlockDefaultProps(blockKey)
              return <Component {...defaultProps} />
            }
            
            // Block not found fallback
            return (
              <div className="p-4 bg-red-50 border border-red-200 rounded shadow-sm text-center text-sm font-medium text-red-500 w-full my-2">
                Block "{blockKey}" Not Found
              </div>
            )
          }
        }

        // --- Custom SECTION Replacement (HTML memanggil Section utuh dari Schema) ---
        if (domNode.name === 'deweb-section') {
          const sectionKey = domNode.attribs['name'] || domNode.attribs['id']
          if (sectionKey && schema && blocks) {
            const allSections = [
              ...(schema.top?.sections || []),
              ...(schema.main?.sections || []),
              ...(schema.bottom?.sections || []),
              ...(schema.offcanvas?.sections || [])
            ]
            const targetSection = allSections.find(s => s.name === sectionKey || s.id === sectionKey)
            if (targetSection) {
              return renderSection(targetSection, blocks, 'base')
            }
            
            return (
              <div className="p-4 bg-red-50 border border-red-200 rounded shadow-sm text-center text-sm font-medium text-red-500 w-full my-2">
                Section "{sectionKey}" Not Found
              </div>
            )
          }
        }

        // --- Custom PRESET Replacement (HTML memanggil Full Layout) ---
        if (domNode.name === 'deweb-preset') {
          if (schema && blocks) {
            // Pura-puranya kita pakai breakpoint base untuk rendering preset di sini
            return <DynamicLayout schema={schema} blocks={blocks} />
          }
        }

        // --- Custom INCLUDE Replacement (HTML memanggil Partial Snippet) ---
        if (domNode.name === 'deweb-include') {
          const srcKey = domNode.attribs['src'] || domNode.attribs['name']
          if (srcKey && partials && partials[srcKey]) {
            // Rekursif render CustomHtmlBlock dengan isi snippet partials
            return <CustomHtmlBlock htmlContent={partials[srcKey]} customCss={customCss} schema={schema} blocks={blocks} partials={partials} />
          }
          
          return (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded shadow-sm text-center text-sm font-medium text-yellow-600 w-full my-2">
              Partial "{srcKey}" Not Found
            </div>
          )
        }
      }
    }
  }

  return (
    <div className="w-full relative">
      {customCss && (
        // Disanitasi (2026-08-18) -- sebelumnya diinjeksi mentah, rentan
        // `@import` ke origin eksternal / pemutusan konteks `</style>`.
        <style dangerouslySetInnerHTML={{ __html: sanitizeCss(customCss) }} />
      )}
      <div className="custom-html-wrapper">
        {parse(cleanHtml, parseOptions)}
      </div>
    </div>
  )
}
