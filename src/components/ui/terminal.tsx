import * as React from 'react'
import { cn } from '../../lib/utils'
import { ButtonIcon } from './button-icon'
import { Badge } from './badge'
import { Icon } from '../../lib/icon'

export interface TerminalLine {
  text: string
  type?: 'default' | 'command' | 'info' | 'success' | 'warn' | 'error' | 'dim'
  timestamp?: string
}

export interface TerminalProps {
  /** Mode tampilan header: 'window' (ada title bar + 3 dots) atau 'plain' (polos) */
  variant?: 'window' | 'plain'
  /** Mode fungsional: 'interactive' (CLI input aktif) atau 'logs' (viewer log statis/streaming) */
  mode?: 'interactive' | 'logs'
  /** Judul pada header window (mis. 'bash — container-01') */
  title?: React.ReactNode
  /** Status koneksi: 'connected' | 'connecting' | 'disconnected' | 'live' */
  status?: 'connected' | 'connecting' | 'disconnected' | 'live' | (string & {})
  /** Teks label status custom jika ingin override */
  statusText?: string
  /** Prompt awalan CLI command (mis. 'ubuntu@container:~$ ') */
  prompt?: string
  /** Baris teks terminal (controlled) */
  lines?: string[]
  /** Baris teks awal (uncontrolled) */
  initialLines?: string[]
  /** Handler saat user menekan Enter pada input CLI */
  onCommand?: (command: string) => Promise<string | void> | string | void
  /** Izinkan tombol bersihkan layar (Clear) */
  allowClear?: boolean
  /** Izinkan tombol salin log / teks */
  allowCopy?: boolean
  /** Izinkan fitur pencarian log */
  allowSearch?: boolean
  /** Izinkan tombol download log .txt */
  allowDownload?: boolean
  /** Izinkan tombol refresh */
  onRefresh?: () => void
  /** Auto-scroll ke bawah saat ada output baru */
  autoScroll?: boolean
  /** Ketinggian tetap (mis. 'h-80', '320px', 320) */
  height?: number | string
  /** Ketinggian minimal (mis. 200, '200px', 'min-h-[250px]') */
  minHeight?: number | string
  /** Ketinggian maksimal dengan auto vertical scroll (mis. 500, '500px', 'max-h-[600px]') */
  maxHeight?: number | string
  /** Estimasi tinggi berdasarkan jumlah baris (seperti rows pada Textarea, mis. rows={15}) */
  rows?: number
  /** ClassName wrapper luar */
  className?: string
  /** ClassName area body terminal */
  bodyClassName?: string
}

export const Terminal = React.forwardRef<HTMLDivElement, TerminalProps>(
  (
    {
      variant = 'window',
      mode = 'interactive',
      title = 'Terminal',
      status = mode === 'logs' ? 'live' : 'connected',
      statusText,
      prompt = 'user@terminal:~$ ',
      lines: controlledLines,
      initialLines = [],
      onCommand,
      allowClear = true,
      allowCopy = true,
      allowSearch = false,
      allowDownload = false,
      onRefresh,
      autoScroll = true,
      height,
      minHeight = 240,
      maxHeight,
      rows,
      className = '',
      bodyClassName = '',
    },
    ref
  ) => {
    const [internalLines, setInternalLines] = React.useState<string[]>(initialLines)
    const [inputVal, setInputVal] = React.useState('')
    const [history, setHistory] = React.useState<string[]>([])
    const [historyIndex, setHistoryIndex] = React.useState<number>(-1)
    const [searchQuery, setSearchQuery] = React.useState('')
    const [isSearching, setIsSearching] = React.useState(false)
    const [copied, setCopied] = React.useState(false)

    const scrollRef = React.useRef<HTMLDivElement>(null)
    const inputRef = React.useRef<HTMLInputElement>(null)

    const activeLines = controlledLines !== undefined ? controlledLines : internalLines

    // Auto scroll ke paling bawah saat baris baru masuk
    React.useEffect(() => {
      if (autoScroll && scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight
      }
    }, [activeLines, autoScroll])

    // Handle submit CLI command
    const handleSubmitCommand = async () => {
      const trimmed = inputVal.trim()
      if (!trimmed) return

      const commandLine = `${prompt}${inputVal}`
      const newLines = [...activeLines, commandLine]
      
      // Update history
      setHistory((prev) => [...prev, inputVal])
      setHistoryIndex(-1)
      setInputVal('')

      if (trimmed === 'clear' || trimmed === 'cls') {
        if (controlledLines === undefined) {
          setInternalLines([])
        }
        return
      }

      if (controlledLines === undefined) {
        setInternalLines(newLines)
      }

      if (onCommand) {
        try {
          const res = await onCommand(trimmed)
          if (res && typeof res === 'string' && controlledLines === undefined) {
            setInternalLines((prev) => [...prev, res])
          }
        } catch (err: any) {
          if (controlledLines === undefined) {
            setInternalLines((prev) => [...prev, `[ERROR] ${err?.message || 'Command execution failed'}`])
          }
        }
      }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        handleSubmitCommand()
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        if (history.length === 0) return
        const nextIdx = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1)
        setHistoryIndex(nextIdx)
        setInputVal(history[nextIdx] || '')
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        if (historyIndex === -1) return
        const nextIdx = historyIndex + 1
        if (nextIdx >= history.length) {
          setHistoryIndex(-1)
          setInputVal('')
        } else {
          setHistoryIndex(nextIdx)
          setInputVal(history[nextIdx] || '')
        }
      }
    }

    const handleCopyAll = () => {
      const fullText = activeLines.join('\n')
      navigator.clipboard.writeText(fullText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }

    const handleClear = () => {
      if (controlledLines === undefined) {
        setInternalLines([])
      }
    }

    const handleDownload = () => {
      const fullText = activeLines.join('\n')
      const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `terminal-output-${Date.now()}.txt`
      a.click()
      URL.revokeObjectURL(url)
    }

    // Filter lines if search query active
    const filteredLines = searchQuery
      ? activeLines.filter((l) => l.toLowerCase().includes(searchQuery.toLowerCase()))
      : activeLines

    // Colorizer untuk baris log
    const renderLine = (line: string, idx: number) => {
      let colorClass = 'text-zinc-300'

      if (line.startsWith(prompt) || line.startsWith('$') || line.startsWith('>')) {
        return (
          <div key={idx} className="flex items-start gap-1 text-emerald-400 font-medium">
            <span>{line}</span>
          </div>
        )
      }

      if (line.includes('[ERROR]') || line.includes('[ERR]') || line.includes('Error:') || line.includes('FATAL')) {
        colorClass = 'text-rose-400 font-medium'
      } else if (line.includes('[WARN]') || line.includes('[WARNING]')) {
        colorClass = 'text-amber-400'
      } else if (line.includes('[SUCCESS]') || line.includes('[READY]') || line.includes('200 OK')) {
        colorClass = 'text-emerald-400'
      } else if (line.includes('[INFO]')) {
        colorClass = 'text-cyan-400'
      } else if (line.includes('[DEBUG]')) {
        colorClass = 'text-purple-400'
      } else if (line.startsWith('[') && line.includes(']')) {
        colorClass = 'text-zinc-400'
      }

      return (
        <div key={idx} className={cn('whitespace-pre-wrap break-all leading-relaxed', colorClass)}>
          {line}
        </div>
      )
    }

    const renderStatusBadge = () => {
      if (!status) return null

      let badgeVariant: 'success' | 'warning' | 'secondary' | 'danger' = 'secondary'
      let label = statusText || status

      if (status === 'connected' || status === 'live') {
        badgeVariant = 'success'
        label = statusText || (status === 'live' ? 'Live Stream' : 'Connected')
      } else if (status === 'connecting') {
        badgeVariant = 'warning'
        label = statusText || 'Connecting...'
      } else if (status === 'disconnected') {
        badgeVariant = 'secondary'
        label = statusText || 'Disconnected'
      }

      return (
        <Badge variant={badgeVariant} className="px-2 py-0.5 text-[10.5px]">
          {label}
        </Badge>
      )
    }

    // Dynamic Style & Height Computation
    const bodyStyle: React.CSSProperties = {}
    if (typeof height === 'number') bodyStyle.height = `${height}px`
    else if (typeof height === 'string' && !height.startsWith('h-')) bodyStyle.height = height

    if (typeof minHeight === 'number') bodyStyle.minHeight = `${minHeight}px`
    else if (typeof minHeight === 'string' && !minHeight.startsWith('min-h-')) bodyStyle.minHeight = minHeight

    if (typeof maxHeight === 'number') bodyStyle.maxHeight = `${maxHeight}px`
    else if (typeof maxHeight === 'string' && !maxHeight.startsWith('max-h-')) bodyStyle.maxHeight = maxHeight

    if (rows && !height) {
      bodyStyle.minHeight = `${rows * 20}px`
    }

    const heightClasses = cn(
      typeof height === 'string' && height.startsWith('h-') && height,
      typeof minHeight === 'string' && minHeight.startsWith('min-h-') && minHeight,
      typeof maxHeight === 'string' && maxHeight.startsWith('max-h-') && maxHeight
    )

    return (
      <div
        ref={ref}
        className={cn(
          'w-full flex flex-col rounded-xl overflow-hidden font-mono text-[12.5px] border border-[color:var(--color-border)] bg-[#0d1117] text-zinc-200 shadow-md',
          className
        )}
      >
        {/* Header Window (Jika variant="window") */}
        {variant === 'window' && (
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#161b22] border-b border-zinc-800 select-none">
            <div className="flex items-center gap-2.5">
              {/* 3 Dots Mac/Linux Style */}
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#ff5f56] inline-block border border-[#e0443e]" />
                <span className="h-3 w-3 rounded-full bg-[#ffbd2e] inline-block border border-[#dea123]" />
                <span className="h-3 w-3 rounded-full bg-[#27c93f] inline-block border border-[#1aab29]" />
              </div>
              <span className="text-[12px] font-medium text-zinc-300 ml-1.5 truncate max-w-[200px] sm:max-w-md">
                {title}
              </span>
            </div>

            {/* Action Bar Kanan */}
            <div className="flex items-center gap-2">
              {renderStatusBadge()}

              {allowSearch && (
                <ButtonIcon
                  variant="ghost"
                  size="xs"
                  icon="search"
                  className="text-zinc-400 hover:text-white"
                  onClick={() => setIsSearching((v) => !v)}
                  title="Cari log"
                />
              )}

              {onRefresh && (
                <ButtonIcon
                  variant="ghost"
                  size="xs"
                  icon="rotateCcw"
                  className="text-zinc-400 hover:text-white"
                  onClick={onRefresh}
                  title="Segarkan output"
                />
              )}

              {allowCopy && (
                <ButtonIcon
                  variant="ghost"
                  size="xs"
                  icon={copied ? 'check' : 'copy'}
                  className={cn('text-zinc-400 hover:text-white', copied && 'text-emerald-400')}
                  onClick={handleCopyAll}
                  title={copied ? 'Tersalin!' : 'Salin Semua'}
                />
              )}

              {allowDownload && (
                <ButtonIcon
                  variant="ghost"
                  size="xs"
                  icon="download"
                  className="text-zinc-400 hover:text-white"
                  onClick={handleDownload}
                  title="Unduh file log"
                />
              )}

              {allowClear && (
                <ButtonIcon
                  variant="ghost"
                  size="xs"
                  icon="trash"
                  className="text-zinc-400 hover:text-rose-400"
                  onClick={handleClear}
                  title="Bersihkan layar"
                />
              )}
            </div>
          </div>
        )}

        {/* Search Bar Input (Kondisional jika allowSearch aktif) */}
        {isSearching && (
          <div className="flex items-center gap-2 px-4 py-2 bg-[#161b22] border-b border-zinc-800 text-xs">
            <Icon name="search" size={14} className="text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kata kunci dalam terminal..."
              className="bg-transparent border-none text-zinc-100 placeholder-zinc-500 focus:outline-none w-full text-xs"
              autoFocus
            />
            {searchQuery && (
              <ButtonIcon
                variant="ghost"
                size="xs"
                icon="close"
                onClick={() => setSearchQuery('')}
                className="text-zinc-400 hover:text-white"
              />
            )}
          </div>
        )}

        {/* Content Body Area */}
        <div
          ref={scrollRef}
          onClick={() => inputRef.current?.focus()}
          style={bodyStyle}
          className={cn(
            'flex-1 p-4 overflow-y-auto flex flex-col gap-1 cursor-text select-text',
            heightClasses,
            bodyClassName
          )}
        >
          {filteredLines.length === 0 && searchQuery ? (
            <div className="text-zinc-500 italic py-4 text-center">
              Tidak ada baris yang cocok dengan kata kunci "{searchQuery}"
            </div>
          ) : (
            filteredLines.map((line, idx) => renderLine(line, idx))
          )}

          {/* Baris Input Interaktif CLI (Jika mode="interactive") */}
          {mode === 'interactive' && (
            <div className="flex items-center gap-1 mt-1 text-emerald-400">
              <span className="shrink-0 font-bold select-none">{prompt}</span>
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent border-none text-zinc-100 font-mono text-[12.5px] p-0 focus:outline-none caret-emerald-400"
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
              />
            </div>
          )}
        </div>
      </div>
    )
  }
)

Terminal.displayName = 'Terminal'
