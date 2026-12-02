import * as React from 'react'
import { createPortal } from 'react-dom'
import ace from 'ace-builds'

import {
  Copy,
  Check,
  Download,
  WrapText,
  RotateCcw,
  RotateCw,
  Trash2,
  Info,
  Sun,
  Moon,
  ChevronDown,
  Search,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { registerVscThemes } from './vsc-themes'
import type { SyntaxErrorItem } from './validator'

// Pastikan instance ace selalu tersedia di window/globalThis sebelum modul mode dimuat
if (typeof window !== 'undefined') {
  ;(window as any).ace = ace
}
if (typeof globalThis !== 'undefined') {
  ;(globalThis as any).ace = ace
}

let modesPromise: Promise<void> | null = null

export function ensureAceModes(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.resolve()
  }
  ;(window as any).ace = ace
  ;(globalThis as any).ace = ace
  registerVscThemes()

  if (!modesPromise) {
    modesPromise = Promise.all([
      import('ace-builds/src-noconflict/theme-one_dark'),
      import('ace-builds/src-noconflict/theme-chrome'),
      import('ace-builds/src-noconflict/mode-css'),
      import('ace-builds/src-noconflict/mode-html'),
      import('ace-builds/src-noconflict/mode-javascript'),
      import('ace-builds/src-noconflict/mode-jsx'),
      import('ace-builds/src-noconflict/mode-tsx'),
      import('ace-builds/src-noconflict/mode-typescript'),
      import('ace-builds/src-noconflict/mode-json'),
      import('ace-builds/src-noconflict/mode-sql'),
      import('ace-builds/src-noconflict/ext-searchbox'),
    ]).then(() => undefined)
  }
  return modesPromise
}

export interface CodeEditorProps {
  /** Nilai kode */
  value: string
  /** Callback saat nilai kode berubah */
  onChange?: (value: string) => void
  /** Bahasa pemrograman untuk sintaks (css, html, javascript, jsx, tsx, json, sql, dll) */
  lang?: string
  /** Mode tema: 'light' | 'dark' | 'auto' (default: 'light') */
  theme?: 'light' | 'dark' | 'auto'
  /** Placeholder saat kosong */
  placeholder?: string
  /** Teks bantuan atau informasi di bilah bawah */
  helpText?: string
  /** Jumlah baris default untuk tinggi */
  rows?: number
  /** Tinggi manual (misal: '360px' atau 400) */
  height?: string | number
  /** Lebar manual */
  width?: string | number
  /** Tampilkan kolom nomor baris (default: true) */
  line?: boolean
  /** Bungkus teks otomatis (default: true) */
  wrap?: boolean
  /** Tampilkan tombol fold widget kode (default: true) */
  fold?: boolean
  /** Sorot baris aktif (default: true) */
  highlightActiveLine?: boolean
  /** Mode hanya-baca */
  readOnly?: boolean
  /** Unduh berkas jika nama file disediakan */
  downloadFilename?: string
  /** Tampilkan lencana bahasa di bilah atas (default: true) */
  languageBadge?: boolean
  /** Tampilkan statistik baris & karakter di bilah status bawah (default: true) */
  showStats?: boolean
  /** Izinkan sakelar tema Light / Dark di toolbar (default: true) */
  allowThemeToggle?: boolean
  /** Izinkan pengalihan bahasa manual via menu lencana (default: true) */
  allowLanguageSelect?: boolean
  /** Callback saat status validasi sintaksis berubah (isValid: boolean, errors: SyntaxErrorItem[]) */
  onValidationChange?: (isValid: boolean, errors: SyntaxErrorItem[]) => void
  /** Kelas CSS untuk kontainer luar */
  className?: string
}

const SUPPORTED_LANGUAGES = [
  { id: 'auto', label: 'Otomatis' },
  { id: 'html', label: 'HTML' },
  { id: 'jsx', label: 'JSX / React' },
  { id: 'tsx', label: 'TSX / React' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'css', label: 'CSS' },
  { id: 'json', label: 'JSON' },
  { id: 'sql', label: 'SQL' },
]

/**
 * Deteksi pintar mode bahasa pemrograman
 */
export function resolveAceMode(code: string, preferredLang: string): string {
  const p = (preferredLang || '').toLowerCase().trim()
  if (p === 'css') return 'ace/mode/css'
  if (p === 'json') return 'ace/mode/json'
  if (p === 'sql') return 'ace/mode/sql'
  if (p === 'jsx' || p === 'react') return 'ace/mode/jsx'
  if (p === 'tsx') return 'ace/mode/tsx'
  if (p === 'ts' || p === 'typescript') return 'ace/mode/typescript'
  if (p === 'js' || p === 'javascript') return 'ace/mode/javascript'

  // Jika lang adalah 'auto' atau 'html', periksa apakah isinya sebenarnya React/JSX/TSX/JS murni
  if (code && typeof code === 'string') {
    const trimmed = code.trim()
    const hasJsMarkers =
      /^(import\s+|export\s+|const\s+|let\s+|var\s+|function\s+|class\s+|\/\/\s*@ts)/m.test(trimmed) ||
      (/useState\(|useEffect\(|className=|<[A-Z]\w+/.test(trimmed) && !/<!DOCTYPE|<html|<head|<body/i.test(trimmed))

    if (hasJsMarkers) {
      if (/:\s*(string|number|boolean|any|React\.)|interface\s+\w+|type\s+\w+\s*=|as\s+\w+/i.test(trimmed)) {
        return 'ace/mode/tsx'
      }
      return 'ace/mode/jsx'
    }

    if (/^[.#@][\w-]+\s*\{/m.test(trimmed) && !/<style/i.test(trimmed)) {
      return 'ace/mode/css'
    }

    if (/^[\{\[]\s*["']/.test(trimmed) && /[\}\]]$/.test(trimmed)) {
      try {
        JSON.parse(trimmed)
        return 'ace/mode/json'
      } catch (_) {}
    }
  }

  if (p === 'html' || p === 'htm') return 'ace/mode/html'
  return p ? `ace/mode/${p}` : 'ace/mode/html'
}

/**
 * Peningkatan tokenizer Ace untuk menandai komponen React (<InputCode) dan class identifier
 */
export function enhanceModeTokenizer(session: ace.Ace.EditSession) {
  try {
    const mode = session.getMode()
    const tokenizer = mode.getTokenizer()
    if (!tokenizer || (tokenizer as any).__vscEnhanced) return

    const origGetLineTokens = tokenizer.getLineTokens
    tokenizer.getLineTokens = function (line: string, startState: any) {
      const result = origGetLineTokens.call(this, line, startState)
      for (const token of result.tokens) {
        // Tag komponen React huruf kapital (<InputCode, <Button)
        if (token.type === 'meta.tag.tag-name.xml' && /^[A-Z]/.test(token.value)) {
          token.type = 'support.class.component.xml'
        }
        // Identifier huruf kapital (React, InputCode, Button)
        else if (token.type === 'identifier' && /^[A-Z]/.test(token.value)) {
          token.type = 'support.class.identifier'
        }
      }
      return result
    }
    ;(tokenizer as any).__vscEnhanced = true
  } catch (_) {}
}

export function CodeEditor({
  value = '',
  onChange,
  lang = 'auto',
  theme = 'light',
  placeholder,
  helpText,
  rows,
  height = '360px',
  width,
  line = true,
  wrap = true,
  fold = true,
  highlightActiveLine = true,
  readOnly = false,
  downloadFilename,
  languageBadge = true,
  showStats = true,
  allowThemeToggle = true,
  allowLanguageSelect = true,
  onValidationChange,
  className,
}: CodeEditorProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const editorRef = React.useRef<ace.Ace.Editor | null>(null)
  const isInternalChangeRef = React.useRef(false)
  const latestValueRef = React.useRef(value)
  latestValueRef.current = value

  // Bahasa terpilih (bisa diatur lewat menu atau mengikuti props)
  const [selectedLang, setSelectedLang] = React.useState<string>(lang)
  const [isLangMenuOpen, setIsLangMenuOpen] = React.useState(false)
  const [langMenuPos, setLangMenuPos] = React.useState<{ top: number; left: number }>({ top: 0, left: 0 })
  const langMenuRef = React.useRef<HTMLDivElement>(null)
  const langButtonRef = React.useRef<HTMLButtonElement>(null)
  const langPortalRef = React.useRef<HTMLDivElement>(null)

  // Tema aktif (Light: vsc_light_plus, Dark: vsc_dark_plus)
  const [currentTheme, setCurrentTheme] = React.useState<'light' | 'dark'>(() => {
    if (theme === 'auto') {
      return typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    }
    return theme
  })

  const [copied, setCopied] = React.useState(false)
  const [isWrapped, setIsWrapped] = React.useState(wrap)
  const [showClearConfirm, setShowClearConfirm] = React.useState(false)
  const [canUndo, setCanUndo] = React.useState(false)
  const [canRedo, setCanRedo] = React.useState(false)
  const [cursorPos, setCursorPos] = React.useState({ row: 1, col: 1 })
  const [stats, setStats] = React.useState({ lines: 1, chars: 0 })

  // Hitung mode aktif berdasarkan konten dan preferensi bahasa
  const resolvedMode = React.useMemo(() => {
    return resolveAceMode(value, selectedLang)
  }, [value, selectedLang])

  // Label lencana yang ramah pengguna
  const badgeLabel = React.useMemo(() => {
    const parts = resolvedMode.split('/')
    const modeName = parts[parts.length - 1] || 'code'
    if (modeName === 'jsx') return 'JSX'
    if (modeName === 'tsx') return 'TSX'
    if (modeName === 'javascript') return 'JS'
    if (modeName === 'typescript') return 'TS'
    return modeName.toUpperCase()
  }, [resolvedMode])

  // Tutup menu dropdown bahasa saat klik di luar
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      const insideTrigger = langMenuRef.current?.contains(target)
      const insidePortal = langPortalRef.current?.contains(target)
      if (!insideTrigger && !insidePortal) {
        setIsLangMenuOpen(false)
      }
    }
    const handleScrollOrResize = () => {
      if (isLangMenuOpen && langButtonRef.current) {
        const rect = langButtonRef.current.getBoundingClientRect()
        setLangMenuPos({ top: rect.bottom + 4, left: rect.left })
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('scroll', handleScrollOrResize, true)
    window.addEventListener('resize', handleScrollOrResize)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('scroll', handleScrollOrResize, true)
      window.removeEventListener('resize', handleScrollOrResize)
    }
  }, [isLangMenuOpen])

  // Inisialisasi Ace Editor
  React.useEffect(() => {
    if (!containerRef.current) return
    let isMounted = true

    ensureAceModes().then(() => {
      if (!isMounted || !containerRef.current) return

      // Pastikan tema terdaftar
      registerVscThemes()

      const editor = ace.edit(containerRef.current, {
        mode: resolvedMode,
        theme: currentTheme === 'dark' ? 'ace/theme/vsc_dark_plus' : 'ace/theme/vsc_light_plus',
        value: latestValueRef.current || '',
        placeholder: placeholder || undefined,
        readOnly,
        showLineNumbers: line,
        showGutter: line,
        showPrintMargin: false,
        highlightActiveLine,
        showFoldWidgets: fold,
        foldStyle: 'markbegin',
        wrap: isWrapped,
        tabSize: 2,
        useSoftTabs: true,
        fontSize: '13px',
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
        scrollPastEnd: 0.5,
        vScrollBarAlwaysVisible: true,
      } as any)

      // Nonaktifkan worker eksternal untuk menghindari panggilan network/fetch 404
      editor.session.setUseWorker(false)
      enhanceModeTokenizer(editor.session)

      if (onValidationChange) {
        onValidationChange(true, [])
      }

      // Daftarkan shortcut Go To Line (Ctrl+G) hanya aktif saat editor berfokus
      editor.commands.addCommand({
        name: 'gotolineCustom',
        bindKey: { win: 'Ctrl-G', mac: 'Command-G' },
        exec: (ed: any) => {
          const currentLine = ed.getCursorPosition().row + 1
          const total = ed.session.getLength()
          const target = window.prompt(`Menuju ke nomor baris (1 - ${total}):`, String(currentLine))
          if (target !== null) {
            const lineNum = parseInt(target.trim(), 10)
            if (!isNaN(lineNum) && lineNum > 0) {
              ed.gotoLine(lineNum, 0, true)
              ed.focus()
            }
          }
        },
      })

      editorRef.current = editor

      // Listener perubahan konten
      editor.on('change', () => {
        const newVal = editor.getValue()
        const undoManager = editor.session.getUndoManager()
        setCanUndo(undoManager ? undoManager.hasUndo() : false)
        setCanRedo(undoManager ? undoManager.hasRedo() : false)

        const lineCount = editor.session.getLength()
        setStats({ lines: lineCount, chars: newVal.length })

        if (!isInternalChangeRef.current) {
          onChange?.(newVal)
        }
      })

      // Listener posisi kursor
      editor.selection.on('changeCursor', () => {
        const pos = editor.getCursorPosition()
        setCursorPos({ row: pos.row + 1, col: pos.column + 1 })
      })

      // Set status awal
      setStats({
        lines: editor.session.getLength(),
        chars: (latestValueRef.current || '').length,
      })
    })

    return () => {
      isMounted = false
      if (editorRef.current) {
        editorRef.current.destroy()
        editorRef.current = null
      }
    }
  }, [])

  // Sinkronisasi value saat berubah dari props luar
  React.useEffect(() => {
    const editor = editorRef.current
    if (!editor) return

    const currentVal = editor.getValue()
    if (value !== currentVal) {
      isInternalChangeRef.current = true
      const pos = editor.getCursorPosition()
      editor.setValue(value || '', -1)
      editor.moveCursorToPosition(pos)
      isInternalChangeRef.current = false

      const undoManager = editor.session.getUndoManager()
      setCanUndo(undoManager ? undoManager.hasUndo() : false)
      setCanRedo(undoManager ? undoManager.hasRedo() : false)
      setStats({
        lines: editor.session.getLength(),
        chars: (value || '').length,
      })
    }
  }, [value])

  // Sinkronisasi bahasa / mode
  React.useEffect(() => {
    const editor = editorRef.current
    if (editor) {
      editor.session.setMode(resolvedMode)
      enhanceModeTokenizer(editor.session)
    }
  }, [resolvedMode])

  // Sinkronisasi tema visual (Light vs Dark)
  React.useEffect(() => {
    const editor = editorRef.current
    if (editor) {
      editor.setTheme(currentTheme === 'dark' ? 'ace/theme/vsc_dark_plus' : 'ace/theme/vsc_light_plus')
    }
  }, [currentTheme])

  // Sinkronisasi Wrap Text
  React.useEffect(() => {
    const editor = editorRef.current
    if (editor) {
      editor.session.setUseWrapMode(isWrapped)
    }
  }, [isWrapped])

  // Sinkronisasi ReadOnly
  React.useEffect(() => {
    const editor = editorRef.current
    if (editor) {
      editor.setReadOnly(readOnly)
    }
  }, [readOnly])

  const handleUndo = () => {
    const editor = editorRef.current
    if (!editor) return
    editor.undo()
    const undoManager = editor.session.getUndoManager()
    setCanUndo(undoManager ? undoManager.hasUndo() : false)
    setCanRedo(undoManager ? undoManager.hasRedo() : false)
  }

  const handleRedo = () => {
    const editor = editorRef.current
    if (!editor) return
    editor.redo()
    const undoManager = editor.session.getUndoManager()
    setCanUndo(undoManager ? undoManager.hasUndo() : false)
    setCanRedo(undoManager ? undoManager.hasRedo() : false)
  }

  const handleCopy = () => {
    const editor = editorRef.current
    const val = editor ? editor.getValue() : value
    navigator.clipboard.writeText(val)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    if (!downloadFilename) return
    const editor = editorRef.current
    const val = editor ? editor.getValue() : value
    const blob = new Blob([val], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = downloadFilename
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleConfirmClear = () => {
    const editor = editorRef.current
    if (editor) {
      editor.setValue('', -1)
    }
    setShowClearConfirm(false)
  }

  const toggleTheme = () => {
    setCurrentTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  const handleOpenSearch = () => {
    if (editorRef.current) {
      editorRef.current.execCommand('find')
    }
  }

  const handleOpenGoToLine = () => {
    if (editorRef.current) {
      editorRef.current.execCommand('gotolineCustom')
    }
  }

  // Hitung tinggi container
  const calculatedHeight = React.useMemo(() => {
    if (rows) {
      const numRows = typeof rows === 'string' ? parseInt(rows, 10) : rows
      return `${numRows * 21 + 80}px`
    }
    return typeof height === 'number' ? `${height}px` : height
  }, [rows, height])

  const isDark = currentTheme === 'dark'

  return (
    <div
      className={cn(
        "w-full relative group overflow-hidden flex flex-col font-mono text-[13px] border transition-colors",
        isDark
          ? "bg-[#1e1e1e] text-[#d4d4d4] border-white/10"
          : "bg-white text-zinc-900 border-zinc-200 shadow-2xs",
        className
      )}
      style={{ height: calculatedHeight, width }}
    >
      {/* 1. BILAH ATAS (HEADER / TOOLBAR RINGKAS) */}
      <div
        className={cn(
          "flex items-center justify-between px-3.5 py-1.5 border-b select-none shrink-0 min-h-[38px] transition-colors relative z-20",
          isDark
            ? "bg-[#252526] border-white/10 text-zinc-300"
            : "bg-zinc-50 border-zinc-200 text-zinc-700"
        )}
      >
        {/* Kiri: Lencana Bahasa & Pilihan Bahasa Interaktif */}
        <div className="flex items-center gap-2 min-w-0" ref={langMenuRef}>
          {languageBadge && (
            <div className="relative">
              <button
                ref={langButtonRef}
                type="button"
                onClick={() => {
                  if (!allowLanguageSelect) return
                  if (!isLangMenuOpen && langButtonRef.current) {
                    const rect = langButtonRef.current.getBoundingClientRect()
                    setLangMenuPos({ top: rect.bottom + 4, left: rect.left })
                  }
                  setIsLangMenuOpen(!isLangMenuOpen)
                }}
                className={cn(
                  "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border transition-colors flex items-center gap-1",
                  isDark
                    ? "text-[#569cd6] bg-[#569cd6]/15 border-[#569cd6]/30 hover:bg-[#569cd6]/25"
                    : "text-primary bg-primary/10 border-primary/20 hover:bg-primary/15",
                  !allowLanguageSelect && "pointer-events-none"
                )}
                title="Pilih mode sintaks bahasa"
              >
                <span>{badgeLabel}</span>
                {allowLanguageSelect && <ChevronDown size={11} className="opacity-70" />}
              </button>

              {/* Menu Pilihan Bahasa (Portal agar tidak terpotong container/Card overflow-hidden) */}
              {isLangMenuOpen &&
                typeof document !== 'undefined' &&
                createPortal(
                  <div
                    ref={langPortalRef}
                    style={{ position: 'fixed', top: langMenuPos.top, left: langMenuPos.left }}
                    className={cn(
                      "w-40 max-h-72 overflow-y-auto rounded-md shadow-lg border py-1 z-[9999] text-xs font-sans",
                      isDark
                        ? "bg-[#252526] border-white/15 text-zinc-200"
                        : "bg-white border-zinc-200 text-zinc-800"
                    )}
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => {
                          setSelectedLang(l.id)
                          setIsLangMenuOpen(false)
                        }}
                        className={cn(
                          "w-full text-left px-3 py-1.5 transition-colors flex items-center justify-between cursor-pointer",
                          selectedLang === l.id
                            ? isDark ? "bg-white/10 text-primary font-medium" : "bg-zinc-100 text-primary font-medium"
                            : isDark ? "hover:bg-white/5" : "hover:bg-zinc-50"
                        )}
                      >
                        <span>{l.label}</span>
                        {selectedLang === l.id && <Check size={12} className="text-primary" />}
                      </button>
                    ))}
                  </div>,
                  document.body
                )}
            </div>
          )}

          {readOnly && (
            <span className="text-[10px] uppercase font-semibold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded">
              Read Only
            </span>
          )}
        </div>

        {/* Kanan: Action Bar (Undo, Redo, Theme, Wrap, Search, Download, Copy, Clear) */}
        <div className="flex items-center gap-1">
          {/* Tombol Undo */}
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo || readOnly}
            title="Urungkan perubahan (Ctrl+Z)"
            aria-label="Undo"
            className={cn(
              "p-1.5 rounded transition-colors disabled:opacity-30 disabled:pointer-events-none",
              isDark
                ? "text-zinc-400 hover:text-zinc-100 hover:bg-white/10"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/70"
            )}
          >
            <RotateCcw size={14} />
          </button>

          {/* Tombol Redo */}
          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo || readOnly}
            title="Ulangi perubahan (Ctrl+Y)"
            aria-label="Redo"
            className={cn(
              "p-1.5 rounded transition-colors disabled:opacity-30 disabled:pointer-events-none",
              isDark
                ? "text-zinc-400 hover:text-zinc-100 hover:bg-white/10"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/70"
            )}
          >
            <RotateCw size={14} />
          </button>

          {/* Tombol Toggle Theme (Light / Dark) */}
          {allowThemeToggle && (
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? "Beralih ke Tema Terang (Light)" : "Beralih ke Tema Gelap (Dark)"}
              aria-label="Toggle Theme"
              className={cn(
                "p-1.5 rounded transition-colors ml-0.5",
                isDark
                  ? "text-amber-400 hover:bg-white/10"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/70"
              )}
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          )}

          <span
            className={cn(
              "w-px h-3.5 mx-1",
              isDark ? "bg-white/15" : "bg-zinc-300"
            )}
          />

          {/* Tombol Wrap Text */}
          <button
            type="button"
            onClick={() => setIsWrapped(!isWrapped)}
            title={isWrapped ? "Nonaktifkan bungkus baris (Wrap)" : "Aktifkan bungkus baris (Wrap)"}
            aria-label="Wrap text"
            className={cn(
              "p-1.5 rounded transition-colors",
              isWrapped
                ? isDark ? "text-primary bg-primary/20" : "text-primary bg-primary/10"
                : isDark ? "text-zinc-400 hover:text-zinc-100 hover:bg-white/10" : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/70"
            )}
          >
            <WrapText size={14} />
          </button>

          {/* Tombol Cari Teks (Ctrl+F) */}
          <button
            type="button"
            onClick={handleOpenSearch}
            title="Cari teks (Ctrl+F)"
            aria-label="Find text"
            className={cn(
              "p-1.5 rounded transition-colors",
              isDark
                ? "text-zinc-400 hover:text-zinc-100 hover:bg-white/10"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/70"
            )}
          >
            <Search size={14} />
          </button>

          {/* Tombol Download */}
          {downloadFilename && (
            <button
              type="button"
              onClick={handleDownload}
              title="Unduh berkas kode"
              aria-label="Download code"
              className={cn(
                "p-1.5 rounded transition-colors",
                isDark
                  ? "text-zinc-400 hover:text-zinc-100 hover:bg-white/10"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/70"
              )}
            >
              <Download size={14} />
            </button>
          )}

          {/* Tombol Copy */}
          <button
            type="button"
            onClick={handleCopy}
            title="Salin seluruh kode ke papan klip"
            aria-label="Copy code"
            className={cn(
              "p-1.5 rounded transition-colors",
              isDark
                ? "text-zinc-400 hover:text-zinc-100 hover:bg-white/10"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/70"
            )}
          >
            {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
          </button>

          {/* Tombol Bersihkan dengan Konfirmasi Inline */}
          {value && !readOnly && (
            showClearConfirm ? (
              <div className="flex items-center gap-1 bg-rose-500/10 border border-rose-500/30 rounded px-1.5 py-0.5 ml-1">
                <span className="text-[10px] text-rose-600 dark:text-rose-400 font-sans">Hapus?</span>
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  className="text-[10px] text-white bg-rose-600 hover:bg-rose-700 px-1.5 py-0.5 rounded font-sans transition-colors"
                >
                  Ya
                </button>
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="text-[10px] text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 px-1 py-0.5 font-sans"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowClearConfirm(true)}
                title="Bersihkan seluruh kode"
                aria-label="Clear code"
                className={cn(
                  "p-1.5 rounded transition-colors ml-0.5",
                  isDark
                    ? "text-zinc-400 hover:text-rose-400 hover:bg-rose-500/15"
                    : "text-zinc-600 hover:text-rose-600 hover:bg-rose-50"
                )}
              >
                <Trash2 size={14} />
              </button>
            )
          )}
        </div>
      </div>

      {/* 2. AREA ACE EDITOR BERBASIS TEMA VS CODE (DARK+ / LIGHT+) */}
      <div className="flex-1 w-full h-full relative overflow-hidden">
        <div
          ref={containerRef}
          className="absolute inset-0 w-full h-full"
          style={{
            lineHeight: '21px',
            fontSize: '13px',
          }}
        />
      </div>

      {/* 3. BILAH STATUS BAWAH: HELP TEXT + STATISTIK BARIS & KARAKTER */}
      <div
        className={cn(
          "px-3.5 py-1.5 border-t text-[11px] flex items-center justify-between shrink-0 select-none min-h-[30px] transition-colors relative z-20",
          isDark
            ? "bg-[#252526] border-white/10 text-zinc-400"
            : "bg-zinc-50 border-zinc-200 text-zinc-600"
        )}
      >
        {/* Kiri: Help Text */}
        <div className="flex items-center gap-1.5 min-w-0 pr-3">
          {helpText ? (
            <>
              <Info size={13} className="text-primary shrink-0" />
              <span className={cn("truncate", isDark ? "text-zinc-300" : "text-zinc-700")}>
                {helpText}
              </span>
            </>
          ) : (
            <span className="font-mono text-[10px] text-zinc-400">Siap mengetik</span>
          )}
        </div>

        {/* Kanan: Posisi Kursor (Bisa diklik untuk Go To Line Ctrl+G), Baris, Karakter, dan Encoding */}
        <div className="flex items-center gap-3 shrink-0 font-mono text-[10.5px]">
          <button
            type="button"
            onClick={handleOpenGoToLine}
            title="Klik atau tekan Ctrl+G untuk menuju baris spesifik"
            className={cn(
              "hover:underline cursor-pointer transition-colors focus:outline-none font-medium",
              isDark ? "text-zinc-300 hover:text-white" : "text-zinc-700 hover:text-zinc-950"
            )}
          >
            Ln {cursorPos.row}, Col {cursorPos.col}
          </button>
          {showStats && (
            <span>
              {stats.lines} baris · {stats.chars} karakter
            </span>
          )}
          <span className="hidden sm:inline-block text-zinc-400">
            Tab: 2 spasi · UTF-8
          </span>
        </div>
      </div>
    </div>
  )
}

export default CodeEditor
