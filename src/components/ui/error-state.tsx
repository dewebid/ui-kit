import React, { useState } from 'react'
import { AlertTriangle, Copy, Check, ChevronDown } from 'lucide-react'
import { Button } from './button'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from './collapsible'
import { Font } from './font'
import { colorClassName } from '../../lib/color/className'

export interface ErrorStateProps {
  status?: number | null
  title?: string
  message?: string
  description?: string
  onRetry?: () => void
  detail?: string
  illustration?: React.ReactNode
  variant?: 'default' | 'fullscreen'
  className?: string
  detailLabel?: string
  retryLabel?: string
}

interface ErrorPreset {
  title: string
  defaultMessage: string
  color?: 'danger' | 'warning' | 'info' | 'secondary'
}

const STATUS_PRESETS: Record<number, ErrorPreset> = {
  400: { title: 'Permintaan Tidak Valid', defaultMessage: 'Permintaan tidak valid.', color: 'warning' },
  401: { title: 'Sesi Berakhir', defaultMessage: 'Sesi Anda telah habis, silakan login kembali.', color: 'warning' },
  403: { title: 'Akses Ditolak', defaultMessage: 'Anda tidak punya akses untuk melakukan ini.', color: 'warning' },
  404: { title: 'Tidak Ditemukan', defaultMessage: 'Data yang dicari tidak ditemukan.', color: 'secondary' },
  408: { title: 'Waktu Habis', defaultMessage: 'Permintaan memakan waktu terlalu lama.', color: 'warning' },
  409: { title: 'Konflik Data', defaultMessage: 'Terjadi konflik data — coba muat ulang.', color: 'warning' },
  422: { title: 'Data Tidak Valid', defaultMessage: 'Data yang dikirim tidak valid.', color: 'warning' },
  429: { title: 'Terlalu Banyak Permintaan', defaultMessage: 'Terlalu banyak permintaan, coba lagi sebentar.', color: 'warning' },
  500: { title: 'Kesalahan Server', defaultMessage: 'Terjadi kesalahan pada server.', color: 'danger' },
  502: { title: 'Server Tidak Terhubung', defaultMessage: 'Server tidak dapat dihubungi.', color: 'danger' },
  503: { title: 'Layanan Tidak Tersedia', defaultMessage: 'Layanan sedang tidak tersedia.', color: 'danger' },
  504: { title: 'Server Tidak Merespons', defaultMessage: 'Server tidak merespons tepat waktu.', color: 'danger' },
}

const DEFAULT_PRESET: ErrorPreset = {
  title: 'Terjadi Kesalahan',
  defaultMessage: 'Terjadi kesalahan tak terduga.',
  color: 'danger',
}

function CopyButton({ content }: { content: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`absolute top-2.5 right-2.5 p-1 rounded border ${colorClassName('border', 'base', 'border')} ${colorClassName('muted', 'base', 'bg')} hover:opacity-80 transition-opacity z-10`}
      title="Salin log teknis"
    >
      {copied ? (
        <Check className={`w-3.5 h-3.5 ${colorClassName('success', 'safe', 'text')}`} />
      ) : (
        <Copy className={`w-3.5 h-3.5 ${colorClassName('muted-foreground', 'base', 'text')}`} />
      )}
    </button>
  )
}

export function ErrorState({ status, title, message, description, onRetry, detail, illustration, variant = 'default', className = '', detailLabel = 'Lihat Detail Teknis', retryLabel = 'Coba Lagi' }: ErrorStateProps) {
  const preset = (status !== null && status !== undefined ? STATUS_PRESETS[status] : undefined) ?? DEFAULT_PRESET
  const isFullscreen = variant === 'fullscreen'
  // Gunakan 'safe' tone agar warna teks autocolor memiliki kontras tinggi terhadap background
  const textColorClass = colorClassName(preset.color || 'danger', 'safe', 'text')

  return (
    <div className={`flex flex-col items-center justify-center w-full ${className}`}>
      <div className={`flex w-full justify-center ${isFullscreen ? 'flex-col items-center text-center py-12 gap-4' : 'flex-col md:flex-row items-center py-4 gap-5 md:gap-8'}`}>
        <div className="flex flex-col items-center justify-center">
          {illustration && (
            <div className="mb-4">
              {illustration}
            </div>
          )}
          <div className={`flex items-center justify-center font-black leading-none tracking-tight ${textColorClass} ${isFullscreen ? 'text-[120px] md:text-[160px]' : 'text-[80px] md:text-[100px]'}`}>
            {status ? status : <AlertTriangle className="w-[1em] h-[1em]" strokeWidth={2.5} />}
          </div>
        </div>
        <div className={`flex flex-col justify-center ${isFullscreen ? 'items-center text-center max-w-xl' : 'items-center md:items-start text-center md:text-left max-w-md'}`}>
          <Font name={isFullscreen ? 'h3' : 'h6'} as="h3" className={colorClassName('foreground', 'base', 'text')}>{title || preset.title}</Font>
          {message && (
            <Font name={isFullscreen ? 'large-text' : 'base'} as="p" className={`mt-2 font-medium leading-relaxed ${colorClassName('foreground', 'base', 'text')}`}>{message}</Font>
          )}
          <Font name={isFullscreen ? 'large-text' : 'base'} as="p" className={`${message ? 'mt-1' : 'mt-2'} leading-relaxed ${colorClassName('text-color', 'base', 'text')}`}>{description || (!message ? preset.defaultMessage : '')}</Font>
        </div>
      </div>
      {detail && (
        <div className={`w-full ${isFullscreen ? 'max-w-xl' : 'max-w-md'} mx-auto ${isFullscreen ? 'mt-6' : 'mt-4'}`}>
          <Collapsible className={`group rounded-md border ${colorClassName('border', 'base', 'border')} overflow-hidden`}>
            <CollapsibleTrigger className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-xs font-medium ${colorClassName('foreground', 'base', 'text')} outline-none bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/5 dark:hover:bg-white/5 transition-colors`}>
              <span>{detailLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 transition-transform group-data-[state=open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className={`relative border-t ${colorClassName('border', 'base', 'border')} p-3.5 text-left text-[11px] ${colorClassName('muted-foreground', 'base', 'text')} bg-transparent`}>
                <CopyButton content={detail} />
                <pre className="max-h-60 w-full overflow-auto font-mono whitespace-pre-wrap pr-8">
                  {detail}
                </pre>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      )}
      {onRetry && (
        <div className="mt-6 flex justify-center w-full">
          <Button variant="secondary" size={isFullscreen ? 'lg' : 'default'} onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  )
}
