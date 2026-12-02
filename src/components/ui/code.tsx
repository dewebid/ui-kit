import * as React from 'react'
import { Copy, Check, Download, WrapText, ChevronDown, ChevronUp, Code2, Globe, Braces } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Collapsible, CollapsibleContent } from './collapsible'
import { Card } from './card'
import { Tabs, TabList, Tab, TabPanels, TabPanel } from './tabs'
import type { SyntaxErrorItem } from '../code/validator'

export type CodeMode = 'inline' | 'block' | 'preview' | 'editor'

export interface CodeFileItem {
  label: string
  lang?: string
  code: string
  downloadFilename?: string
}

export interface CodeProps {
  /** Konten kode (string untuk inline/block, atau ReactNode untuk inline/preview) */
  children?: React.ReactNode
  /** Mode tampilan terpadu: 'inline' | 'block' | 'preview' | 'editor'. Jika kosong, auto-detect. */
  mode?: CodeMode
  /** Daftar file untuk mode block multi-tab */
  files?: CodeFileItem[]
  /** Bahasa pemrograman (js, html, css, json, tsx, dll) */
  lang?: string
  /** Jumlah baris untuk tinggi tetap. Berguna agar ukurannya seragam. */
  rows?: number | string
  /** Tinggi manual */
  height?: string | number
  /** Lebar manual */
  width?: string | number
  /** Kelas kustom untuk wadah (container) */
  className?: string
  /** Tema syntax highlighter atau editor ('light' | 'dark' | 'auto') */
  theme?: any
  /** Menampilkan nomor baris di sebelah kiri (default: true) */
  line?: boolean
  /** Mengaktifkan bungkus teks (wrap) */
  wrap?: boolean
  /** Mengaktifkan code folding interaktif kurung kurawal/blok (default: true) */
  fold?: boolean
  /** Jika diisi, akan memunculkan tombol download dengan nama file tersebut */
  downloadFilename?: string
  /** Menampilkan lencana bahasa (misal: "JSX") */
  languageBadge?: boolean
  /** Mengizinkan expand/collapse jika baris kode melebihi nilai ini. Jika 0, fitur ini nonaktif (buka semua). */
  expandable?: number
  /** Controlled expanded state */
  expanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /** Props khusus mode 'inline' */
  variant?: InlineCodeProps['variant']
  size?: InlineCodeProps['size']
  /** Props khusus mode 'editor' */
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  helpText?: string
  highlightActiveLine?: boolean
  readOnly?: boolean
  showStats?: boolean
  allowThemeToggle?: boolean
  allowLanguageSelect?: boolean
  onValidationChange?: (isValid: boolean, errors: SyntaxErrorItem[]) => void
  /** Props khusus mode 'preview' */
  id?: string
  title?: string
  description?: string
  reactCode?: string
  htmlCode?: string
  jsonCode?: string
  jsxCode?: string
  responsive?: boolean
  numbered?: boolean
  bleed?: boolean
}

const LazyCodeEditor = React.lazy(() =>
  import('../code/code-editor').then((m) => ({ default: m.CodeEditor }))
)
const LazyCodePreview = React.lazy(() =>
  import('../code/code-preview').then((m) => ({ default: m.CodePreview }))
)

import { ensureAceModes, resolveAceMode, enhanceModeTokenizer } from '../code/code-editor'
import { registerVscThemes } from '../code/vsc-themes'
import ace from 'ace-builds'

const VSC_DARK_CODE_CSS = `
.ace-one-dark, .ace-one-dark .ace_scroller, .ace-one-dark .ace_content {
  background-color: #1e1e1e !important;
  color: #d4d4d4 !important;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace !important;
}
.ace-one-dark .ace_line {
  color: #d4d4d4 !important;
}
.ace-one-dark .ace_gutter {
  background: #1e1e1e !important;
  color: #858585 !important;
  border-right: 1px solid rgba(255, 255, 255, 0.07) !important;
}
.ace-one-dark .ace_gutter-active-line {
  background-color: #282828 !important;
  color: #c6c6c6 !important;
}
.ace-one-dark .ace_fold {
  background-color: #569cd6 !important;
  border-color: #858585 !important;
}
.ace-one-dark .ace_fold-widget {
  cursor: pointer !important;
}
.ace-one-dark .ace_keyword {
  color: #c586c0 !important;
}
.ace-one-dark .ace_storage,
.ace-one-dark .ace_storage.ace_type {
  color: #569cd6 !important;
}
.ace-one-dark .ace_entity.ace_name.ace_function,
.ace-one-dark .ace_support.ace_function {
  color: #dcdcaa !important;
}
.ace-one-dark .ace_support.ace_class,
.ace-one-dark .ace_support.ace_type {
  color: #4ec9b0 !important;
}
.ace-one-dark .ace_identifier,
.ace-one-dark .ace_variable {
  color: #9cdcfe !important;
}
.ace-one-dark .ace_string {
  color: #ce9178 !important;
}
.ace-one-dark .ace_constant.ace_numeric {
  color: #b5cea8 !important;
}
.ace-one-dark .ace_constant.ace_language {
  color: #569cd6 !important;
}
.ace-one-dark .ace_comment {
  color: #6a9955 !important;
  font-style: italic !important;
}
.ace-one-dark .ace_keyword.ace_operator,
.ace-one-dark .ace_paren,
.ace-one-dark .ace_punctuation {
  color: #d4d4d4 !important;
}
`

function ensureThemeCss() {
  if (typeof document === 'undefined') return
  let styleEl = document.getElementById('deweb-code-ace-theme')
  if (!styleEl) {
    styleEl = document.createElement('style')
    styleEl.id = 'deweb-code-ace-theme'
    styleEl.textContent = VSC_DARK_CODE_CSS
    document.head.appendChild(styleEl)
  }
}

function CodeBlock({
  children,
  lang = 'text',
  rows,
  height,
  width,
  className,
  theme,
  line = true,
  wrap = true,
  fold = true,
  downloadFilename,
  languageBadge = true,
  expandable = 10,
  expanded,
  onExpandedChange,
}: CodeProps) {
  const codeText = typeof children === 'string' ? children : String(children ?? '')
  const containerRef = React.useRef<HTMLDivElement>(null)
  const editorRef = React.useRef<ace.Ace.Editor | null>(null)
  const [copied, setCopied] = React.useState(false)
  const [isWrapped, setIsWrapped] = React.useState(wrap)
  const [aceReady, setAceReady] = React.useState(false)

  const linesCount = codeText ? codeText.split('\n').length : 0
  const isExpandable = expandable > 0 && linesCount > expandable
  const [internalExpanded, setInternalExpanded] = React.useState(!isExpandable)
  const isExpanded = !isExpandable ? true : (expanded !== undefined ? expanded : internalExpanded)

  const themeColors = React.useMemo(() => {
    if (!theme) return { bg: '#1e1e1e', fg: '#d4d4d4' }
    const bg = theme['pre[class*="language-"]']?.background 
            || theme['pre']?.background 
            || theme['code[class*="language-"]']?.background
            || '#1e1e1e'
    const fg = theme['pre[class*="language-"]']?.color
            || theme['pre']?.color
            || theme['code[class*="language-"]']?.color
            || '#d4d4d4'
    return { bg, fg }
  }, [theme])

  const collapsedMaxHeight = React.useMemo(() => {
    if (!isExpandable) return '3000px'
    const paddingTop = languageBadge ? 28 : 20
    const paddingBottom = 20
    const calculatedPx = (expandable * 19.5) + paddingTop + paddingBottom
    return `${calculatedPx}px`
  }, [isExpandable, expandable, languageBadge])

  // Hitung tinggi jika parameter rows diberikan
  const calculatedHeight = React.useMemo(() => {
    if (height) return height
    if (rows) {
      const numRows = typeof rows === 'string' ? parseInt(rows, 10) : rows
      return `${numRows * 1.5 + 2}em`
    }
    return undefined
  }, [rows, height])

  const resolvedMode = React.useMemo(() => {
    return resolveAceMode(codeText, lang)
  }, [codeText, lang])

  // Inisialisasi Ace Editor mode ReadOnly dengan Full Code Folding Widget
  React.useEffect(() => {
    if (!containerRef.current) return
    let isMounted = true

    ensureAceModes().then(() => {
      if (!isMounted || !containerRef.current) return
      ensureThemeCss()

      const editor = ace.edit(containerRef.current, {
        mode: resolvedMode,
        theme: 'ace/theme/one_dark',
        value: codeText,
        readOnly: true,
        showLineNumbers: line,
        showGutter: line,
        showPrintMargin: false,
        highlightActiveLine: false,
        showFoldWidgets: fold,
        foldStyle: 'markbegin',
        wrap: isWrapped,
        tabSize: 2,
        useSoftTabs: true,
        fontSize: '13px',
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
        scrollPastEnd: 0,
        maxLines: calculatedHeight ? undefined : Infinity,
      } as any)

      editor.session.setUseWorker(false)
      enhanceModeTokenizer(editor.session)
      if (editor.renderer && editor.renderer.$cursorLayer) {
        editor.renderer.$cursorLayer.element.style.display = 'none'
      }
      editor.resize(true)

      editorRef.current = editor
      setAceReady(true)
    })

    return () => {
      isMounted = false
      if (editorRef.current) {
        editorRef.current.destroy()
        editorRef.current = null
      }
    }
  }, [])

  // Sinkronisasi value
  React.useEffect(() => {
    const editor = editorRef.current
    if (editor && editor.getValue() !== codeText) {
      editor.setValue(codeText, -1)
      editor.resize(true)
    }
  }, [codeText])

  // Sinkronisasi mode
  React.useEffect(() => {
    const editor = editorRef.current
    if (editor) {
      editor.session.setMode(resolvedMode)
      enhanceModeTokenizer(editor.session)
      editor.resize(true)
    }
  }, [resolvedMode])

  // Sinkronisasi wrap
  React.useEffect(() => {
    const editor = editorRef.current
    if (editor) {
      editor.session.setUseWrapMode(isWrapped)
    }
  }, [isWrapped])

  const handleCopy = () => {
    navigator.clipboard.writeText(codeText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    if (!downloadFilename) return
    const blob = new Blob([codeText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = downloadFilename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div 
      className={cn("w-full relative group overflow-hidden flex flex-col font-mono text-[13px] rounded-[var(--ui-card-radius,var(--ui-radius-md,8px))]", className)}
      style={{ height: calculatedHeight, width, backgroundColor: themeColors.bg }}
    >
      {/* ACTION BAR */}
      <div className="absolute right-2 top-2 z-20 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {downloadFilename && (
          <button
            onClick={handleDownload}
            title="Download file"
            className="p-1.5 rounded-md transition-all opacity-70 hover:opacity-100 backdrop-blur-sm cursor-pointer"
            style={{ color: themeColors.fg, backgroundColor: `color-mix(in srgb, ${themeColors.fg} 10%, transparent)` }}
          >
            <Download size={14} />
          </button>
        )}
        {wrap && (
          <button
            onClick={() => setIsWrapped(!isWrapped)}
            title="Wrap text"
            className="p-1.5 rounded-md transition-all opacity-70 hover:opacity-100 backdrop-blur-sm cursor-pointer"
            style={{ 
              color: isWrapped ? themeColors.bg : themeColors.fg, 
              backgroundColor: isWrapped ? themeColors.fg : `color-mix(in srgb, ${themeColors.fg} 10%, transparent)` 
            }}
          >
            <WrapText size={14} />
          </button>
        )}
        
        <button
          onClick={handleCopy}
          title="Copy code"
          className="p-1.5 rounded-md transition-all opacity-70 hover:opacity-100 backdrop-blur-sm cursor-pointer"
          style={{ 
            color: copied ? themeColors.bg : themeColors.fg, 
            backgroundColor: copied ? themeColors.fg : `color-mix(in srgb, ${themeColors.fg} 10%, transparent)` 
          }}
        >
          {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
        </button>
      </div>

      {languageBadge && lang && lang !== 'text' && (
        <div className="absolute left-4 top-2 z-20 pointer-events-none">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[color:color-mix(in_srgb,var(--color-foreground)_30%,transparent)] select-none">
            {lang}
          </span>
        </div>
      )}

      {/* CODE CONTENT DENGAN CODE FOLDING INTERAKTIF */}
      <Collapsible open={isExpanded}>
        <CollapsibleContent
          collapsedHeight={collapsedMaxHeight}
          className={cn(
            "flex-1 relative",
            isExpandable && !isExpanded && "[mask-image:linear-gradient(to_bottom,black_50%,transparent_100%)]"
          )}
        >
          <div 
            className={cn("w-full relative", languageBadge ? "pt-6" : "pt-4", isExpandable && !isExpanded ? "pb-8" : "pb-4")}
            style={{ minHeight: calculatedHeight || '120px' }}
          >
            <div
              ref={containerRef}
              className="w-full"
              style={{
                minHeight: calculatedHeight || `${Math.max(linesCount * 21, 80)}px`,
                fontSize: '13px',
                lineHeight: '21px',
              }}
            />
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* EXPAND BUTTON JIKA MELEBIHI EXPANDABLE ROWS */}
      {isExpandable && (
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 flex justify-center z-20 pointer-events-none transition-all duration-300 ease-out",
            !isExpanded ? "pt-12 pb-2" : "py-2"
          )}
          style={{
            background: !isExpanded
              ? expandable <= 5
                ? `linear-gradient(to top, ${themeColors.bg} 0%, color-mix(in srgb, ${themeColors.bg} 70%, transparent) 60%, transparent 100%)`
                : `linear-gradient(to top, ${themeColors.bg} 0%, ${themeColors.bg} 60%, transparent 100%)`
              : 'transparent',
          }}
        >
          <div
            className={cn(
              "transition-transform duration-300 ease-out",
              !isExpanded && expandable <= 5 ? "-translate-y-11" : "translate-y-0"
            )}
          >
            <button
              type="button"
              onClick={() => {
                const next = !isExpanded
                if (onExpandedChange) onExpandedChange(next)
                else setInternalExpanded(next)
              }}
              className="pointer-events-auto flex items-center gap-1.5 font-sans text-[13px] font-medium leading-none rounded-[var(--ui-radius-lg,12px)] border border-white/15 px-4 py-2 hover:px-5 opacity-95 hover:opacity-100 transition-all duration-200 ease-out shadow-md cursor-pointer"
              style={{
                color: themeColors.fg,
                backgroundColor: `color-mix(in srgb, ${themeColors.fg} 16%, ${themeColors.bg})`,
              }}
            >
              <ChevronDown
                size={14}
                className={cn("transition-transform duration-300 ease-out", isExpanded && "rotate-180")}
              />
              <span>{isExpanded ? 'Collapse' : 'Show More'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * `<Code>` — Komponen kode terpadu Deweb UI Kit.
 * Mendukung 4 mode: `inline` (default ringan untuk teks 1 baris), `block` (single atau multi-tab `files`),
 * `preview` (Live Preview + Source Code), dan `editor` (mini-IDE interaktif).
 */
export function Code(props: CodeProps) {
  const {
    mode,
    files,
    lang,
    children,
    variant,
    size,
    className,
    onChange,
    value,
    reactCode,
    htmlCode,
    jsonCode,
    jsxCode,
    title,
    description,
    id,
    responsive,
    numbered,
    bleed,
    rows,
    height,
    width,
    theme,
    line,
    wrap,
    fold,
    downloadFilename,
    languageBadge,
    expandable,
    placeholder,
    helpText,
    highlightActiveLine,
    readOnly,
    showStats,
    allowThemeToggle,
    allowLanguageSelect,
    onValidationChange,
  } = props

  const resolvedMode: CodeMode = React.useMemo(() => {
    if (mode) return mode
    if (files && files.length > 0) return 'block'
    if (typeof onChange === 'function') return 'editor'
    if (reactCode || htmlCode || jsonCode || jsxCode) return 'preview'
    if (lang) return 'block'
    if (typeof children === 'string' && children.includes('\n')) return 'block'
    return 'inline'
  }, [mode, files, onChange, reactCode, htmlCode, jsonCode, jsxCode, lang, children])

  if (resolvedMode === 'inline') {
    return (
      <InlineCode variant={variant} size={size} className={className}>
        {children}
      </InlineCode>
    )
  }

  if (resolvedMode === 'editor') {
    return (
      <React.Suspense
        fallback={
          <div
            className={cn(
              'w-full min-h-[180px] rounded-[var(--ui-card-radius,var(--ui-radius-md,8px))] border border-[color:var(--color-border)] bg-[var(--color-card)] animate-pulse',
              className
            )}
          />
        }
      >
        <LazyCodeEditor
          value={value ?? (typeof children === 'string' ? children : '')}
          onChange={onChange}
          lang={lang}
          theme={theme}
          placeholder={placeholder}
          helpText={helpText}
          rows={typeof rows === 'string' ? parseInt(rows, 10) : rows}
          height={height}
          width={width}
          line={line}
          wrap={wrap}
          fold={fold}
          highlightActiveLine={highlightActiveLine}
          readOnly={readOnly}
          downloadFilename={downloadFilename}
          languageBadge={languageBadge}
          showStats={showStats}
          allowThemeToggle={allowThemeToggle}
          allowLanguageSelect={allowLanguageSelect}
          onValidationChange={onValidationChange}
          className={className}
        />
      </React.Suspense>
    )
  }

  if (resolvedMode === 'preview') {
    return (
      <React.Suspense
        fallback={
          <div
            className={cn(
              'w-full min-h-[220px] rounded-[var(--ui-card-radius,var(--ui-radius-md,8px))] border border-[color:var(--color-border)] bg-[var(--color-card)] animate-pulse',
              className
            )}
          />
        }
      >
        <LazyCodePreview
          id={id}
          title={title}
          description={description}
          reactCode={reactCode}
          htmlCode={htmlCode}
          jsonCode={jsonCode}
          jsxCode={jsxCode}
          responsive={responsive}
          numbered={numbered}
          bleed={bleed}
        >
          {children}
        </LazyCodePreview>
      </React.Suspense>
    )
  }

  if (files && files.length > 0) {
    const getLangIcon = (fileLang?: string) => {
      const l = (fileLang || '').toLowerCase()
      if (l === 'json') return <Braces size={12} />
      if (l === 'html') return <Globe size={12} />
      return <Code2 size={12} />
    }

    return (
      <Card className={cn('flex flex-col border-[color:var(--color-border)] overflow-hidden shadow-sm', className)}>
        <Tabs defaultIndex={0} className="w-full">
          <div className="bg-[#181818] border-b border-white/10 px-4 flex items-center justify-between">
            <h3 className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest py-2">
              Source
            </h3>
            <TabList>
              {files.map((file, idx) => (
                <Tab
                  key={`${file.label}-${idx}`}
                  className="text-[13px] font-medium text-zinc-400 hover:text-zinc-200 aria-selected:text-white"
                >
                  <div className="flex items-center gap-1.5">
                    {getLangIcon(file.lang || lang)}
                    <span>{file.label}</span>
                  </div>
                </Tab>
              ))}
            </TabList>
          </div>
          <TabPanels className="">
            {files.map((file, idx) => (
              <TabPanel key={`${file.label}-${idx}`} className="p-0">
                <CodeBlock
                  lang={file.lang || lang || 'text'}
                  rows={rows}
                  height={height}
                  width={width}
                  theme={theme}
                  line={line}
                  wrap={wrap}
                  fold={fold}
                  downloadFilename={file.downloadFilename}
                  languageBadge={languageBadge}
                  expandable={expandable}
                  className="rounded-none"
                >
                  {file.code}
                </CodeBlock>
              </TabPanel>
            ))}
          </TabPanels>
        </Tabs>
      </Card>
    )
  }

  return <CodeBlock {...props} />
}

export interface InlineCodeProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode
  variant?: 'subtle' | 'outline' | 'solid'
  size?: 'xs' | 'sm' | 'md'
}

/**
 * `<InlineCode>` — Komponen resmi Deweb UI Kit untuk kode ringkas sebaris (inline code).
 * Menjamin kontras tinggi yang aman di mode gelap dan terang tanpa risiko background bertabrakan.
 */
export function InlineCode({
  children,
  className,
  variant = 'subtle',
  size = 'sm',
  ...props
}: InlineCodeProps) {
  const sizeMap = {
    xs: 'text-[10.5px] px-1.5 py-0',
    sm: 'text-[11.5px] px-1.5 py-0',
    md: 'text-[12.5px] px-2 py-[1px]',
  }

  let variantClass = ''
  if (variant === 'outline') {
    variantClass = 'border border-[color:var(--color-primary-safe,#1d5b96)] bg-transparent text-[color:var(--color-primary-safe,#1d5b96)] dark:border-[color:var(--color-primary,#3377bb)] dark:text-[color:var(--color-primary,#3377bb)]'
  } else if (variant === 'solid') {
    variantClass = 'bg-[var(--color-primary)] text-[color:var(--color-primary-foreground)]'
  } else {
    variantClass = 'border border-[color:var(--color-border)] bg-[color:color-mix(in_srgb,var(--color-foreground)_6%,transparent)] text-[color:var(--color-primary-safe,#1d5b96)] dark:text-[color:var(--color-primary,#3377bb)]'
  }

  return (
    <code
      className={cn(
        'inline-block align-baseline font-mono font-semibold rounded-[var(--ui-radius-sm,4px)] leading-[1.15] tracking-tight',
        sizeMap[size] || sizeMap.sm,
        variantClass,
        className
      )}
      {...props}
    >
      {children}
    </code>
  )
}
