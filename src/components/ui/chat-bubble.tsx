import * as React from 'react'
import { cn } from '../../lib/utils'
import { Icon } from '../../lib/icon'
import type { IconLibraryKey } from '../../lib/icon/config'
import { Button } from './button'
import { Badge } from './badge'
import { Card } from './card'
import { Lightbox } from './lightbox'
import type { DewebColor } from '../../lib/theme/types'

export type ChatSenderType = 'user' | 'agent' | 'support' | 'system' | string

export interface ChatAttachment {
  id?: string
  name: string
  size?: number
  type?: string
  url: string
  isImage?: boolean
  isPdf?: boolean
}

export interface ChatMessage {
  id: string
  senderType?: ChatSenderType
  senderName?: string
  senderBadge?: string
  avatarUrl?: string
  timestamp?: string
  text: string
  isSelf?: boolean
  images?: string[]
  attachments?: ChatAttachment[]
  feedback?: 'thumbs_up' | 'thumbs_down' | null
}

export interface PendingChatAttachment {
  id: string
  file?: File
  name: string
  size: number
  type: string
  isImage: boolean
  previewUrl: string
}

/* =========================================================================
   1. CHAT BUBBLE
   ========================================================================= */

export interface ChatBubbleProps {
  message: ChatMessage
  isSelf?: boolean
  onFeedback?: (messageId: string, type: 'thumbs_up' | 'thumbs_down') => void
  onImageClick?: (images: string[], index: number) => void
  onAttachmentClick?: (attachment: ChatAttachment) => void
  showFeedback?: boolean
  className?: string
}

export function ChatBubble({
  message,
  isSelf: isSelfProp,
  onFeedback,
  onImageClick,
  onAttachmentClick,
  showFeedback = true,
  className,
}: ChatBubbleProps) {
  const isSystem = message.senderType === 'system'
  const isSelf = isSelfProp !== undefined ? isSelfProp : Boolean(message.isSelf)

  // System Message (Center Pill)
  if (isSystem) {
    return (
      <div className={cn('flex justify-center my-1.5', className)}>
        <div className="flex items-center gap-1.5 rounded-full px-3.5 py-1 bg-[var(--color-surface)] border border-[color:var(--color-border)] text-[11px] text-[color:var(--color-muted-foreground)] shadow-2xs">
          <Icon name="info" size={13} className="shrink-0 text-[color:var(--color-muted-foreground)]" />
          <span className="font-medium">{message.text}</span>
          {message.timestamp && <span>• {message.timestamp}</span>}
        </div>
      </div>
    )
  }

  const senderBadgeColor: DewebColor = isSelf
    ? 'primary'
    : message.senderType === 'agent'
      ? 'info'
      : message.senderType === 'support'
        ? 'warning'
        : 'secondary'

  const badgeLabel =
    message.senderBadge ||
    (isSelf ? 'Anda' : message.senderType === 'agent' ? 'AI Agent' : message.senderType === 'support' ? 'Support' : 'Pengguna')

  return (
    <div
      id={`chat-msg-${message.id}`}
      className={cn(
        'flex flex-col max-w-[85%] sm:max-w-[75%] gap-1 transition-all',
        isSelf ? 'items-end self-end' : 'items-start self-start',
        className
      )}
    >
      {/* Header Info (Sender Name, Badge, Timestamp) */}
      <div className={cn('flex items-center gap-2 px-1 text-xs', isSelf && 'flex-row-reverse')}>
        {message.senderName && (
          <span className="font-semibold text-[color:var(--color-text-color)]">
            {message.senderName}
          </span>
        )}
        <Badge size="xs" color={senderBadgeColor} variant="soft" radius="full">
          {badgeLabel}
        </Badge>
        {message.timestamp && (
          <span className="text-[10px] text-[color:var(--color-muted-foreground)]">
            {message.timestamp}
          </span>
        )}
      </div>

      {/* Bubble Container */}
      <div
        id={`chat-bubble-${message.id}`}
        className={cn(
          'rounded-2xl p-3.5 text-[13px] leading-relaxed shadow-xs transition-all duration-200 border',
          isSelf
            ? 'rounded-tr-xs bg-[var(--color-primary)] border-transparent text-[color:var(--color-primary-foreground)]'
            : 'rounded-tl-xs bg-[var(--color-surface)] border-[color:var(--color-border)] text-[color:var(--color-text-color)]'
        )}
      >
        {/* Text Content */}
        {message.text && (
          <div className="whitespace-pre-wrap break-words">{message.text}</div>
        )}

        {/* Lampiran Gambar */}
        {message.images && message.images.length > 0 && (
          <div className={cn('flex flex-col gap-2', message.text && 'mt-2.5')}>
            {message.images.map((imgSrc, imgIdx) => (
              <div
                key={imgIdx}
                className="overflow-hidden rounded-lg border border-[color:var(--color-border)] bg-[var(--color-background)] group relative max-w-sm"
              >
                <img
                  src={imgSrc}
                  alt={`Lampiran ${imgIdx + 1}`}
                  className="max-h-64 w-auto object-contain cursor-zoom-in transition-transform duration-200 group-hover:scale-[1.02]"
                  onClick={() => onImageClick?.(message.images!, imgIdx)}
                  title="Klik untuk memperbesar gambar"
                />
              </div>
            ))}
          </div>
        )}

        {/* Lampiran Berkas / Dokumen */}
        {message.attachments && message.attachments.length > 0 && (
          <div className={cn('flex flex-col gap-1.5', (message.text || message.images?.length) && 'mt-2.5')}>
            {message.attachments.map((file, fIdx) => (
              <div
                key={file.id || fIdx}
                className={cn(
                  'flex items-center justify-between gap-3 p-2 rounded-lg border text-xs transition-colors',
                  isSelf
                    ? 'bg-black/10 border-white/20 text-inherit'
                    : 'bg-[var(--color-card)]/90 border-[color:var(--color-border)] text-[color:var(--color-text-color)]'
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={cn(
                      'w-8 h-8 rounded flex items-center justify-center shrink-0',
                      isSelf ? 'bg-white/20 text-white' : 'bg-[var(--color-primary)]/10 text-[color:var(--color-primary)]'
                    )}
                  >
                    <Icon name={file.isPdf || file.type?.includes('pdf') ? 'fileText' : 'file'} size={16} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-medium truncate max-w-[180px] sm:max-w-[220px]">
                      {file.name}
                    </span>
                    <span className={cn('text-[10px]', isSelf ? 'text-white/80' : 'text-[color:var(--color-muted-foreground)]')}>
                      {file.size ? `${(file.size / 1024).toFixed(0)} KB • ` : ''}
                      {file.isPdf || file.type?.includes('pdf') ? 'PDF Dokumen' : 'Berkas'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {onAttachmentClick ? (
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      color={isSelf ? 'muted' : 'primary'}
                      icon="eye"
                      onClick={() => onAttachmentClick(file)}
                      title="Lihat Dokumen"
                    />
                  ) : file.url ? (
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      color={isSelf ? 'muted' : 'primary'}
                      icon="eye"
                      onClick={() => window.open(file.url, '_blank')}
                      title="Buka Dokumen di Tab Baru"
                    />
                  ) : null}

                  {file.url && (
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      color={isSelf ? 'muted' : 'muted'}
                      icon="download"
                      onClick={() => {
                        const a = document.createElement('a')
                        a.href = file.url
                        a.download = file.name
                        document.body.appendChild(a)
                        a.click()
                        document.body.removeChild(a)
                      }}
                      title="Unduh Berkas"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback Bar (Thumbs Up & Thumbs Down) */}
      {showFeedback && onFeedback && (
        <div className={cn('flex items-center gap-1 mt-0.5 px-0.5', isSelf ? 'self-end' : 'self-start')}>
          <button
            type="button"
            onClick={() => onFeedback(message.id, 'thumbs_up')}
            className={cn(
              'inline-flex items-center justify-center w-7 h-7 rounded-md transition-all duration-150 cursor-pointer select-none',
              message.feedback === 'thumbs_up'
                ? 'text-[color:var(--color-primary)] bg-[var(--color-primary-dimmy)]'
                : 'text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-primary)] hover:bg-[var(--color-primary-dimmy)]/50'
            )}
            title="Sangat Membantu (Jempol Naik)"
            aria-label="Jempol Naik"
          >
            <Icon name="thumbsUp" size={14} />
          </button>

          <button
            type="button"
            onClick={() => onFeedback(message.id, 'thumbs_down')}
            className={cn(
              'inline-flex items-center justify-center w-7 h-7 rounded-md transition-all duration-150 cursor-pointer select-none',
              message.feedback === 'thumbs_down'
                ? 'text-[color:var(--color-danger)] bg-[var(--color-danger-dimmy)]'
                : 'text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-danger)] hover:bg-[var(--color-danger-dimmy)]/50'
            )}
            title="Kurang Membantu (Jempol Turun)"
            aria-label="Jempol Turun"
          >
            <Icon name="thumbsDown" size={14} />
          </button>
        </div>
      )}
    </div>
  )
}

/* =========================================================================
   2. CHAT THREAD (CONTAINER & LIST)
   ========================================================================= */

export interface ChatThreadProps {
  messages: ChatMessage[]
  isSelf?: (message: ChatMessage) => boolean
  onFeedback?: (messageId: string, type: 'thumbs_up' | 'thumbs_down') => void
  onAttachmentClick?: (attachment: ChatAttachment) => void
  onImageClick?: (images: string[], index: number) => void
  emptyTitle?: string
  emptyDescription?: string
  emptyIcon?: IconLibraryKey | string
  autoScroll?: boolean
  showFeedback?: boolean
  className?: string
  children?: React.ReactNode
}

export function ChatThread({
  messages,
  isSelf,
  onFeedback,
  onAttachmentClick,
  onImageClick,
  emptyTitle = 'Belum ada riwayat percakapan',
  emptyDescription = 'Pesan pertama akan muncul setelah percakapan dimulai.',
  emptyIcon = 'messageSquare',
  autoScroll = true,
  showFeedback = true,
  className,
  children,
}: ChatThreadProps) {
  const threadEndRef = React.useRef<HTMLDivElement>(null)

  // Internal Lightbox State
  const [lightboxOpen, setLightboxOpen] = React.useState(false)
  const [lightboxImages, setLightboxImages] = React.useState<string[]>([])
  const [lightboxIndex, setLightboxIndex] = React.useState(0)

  const handleImageClick = (images: string[], index: number) => {
    if (onImageClick) {
      onImageClick(images, index)
    } else {
      setLightboxImages(images)
      setLightboxIndex(index)
      setLightboxOpen(true)
    }
  }

  // Auto-scroll saat pesan bertambah
  React.useEffect(() => {
    if (autoScroll) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages.length, autoScroll])

  return (
    <div
      className={cn(
        'flex-1 min-h-0 overflow-y-auto p-4 rounded-xl border border-[color:var(--color-border)] bg-[var(--color-background)] flex flex-col gap-5 scroll-smooth',
        className
      )}
    >
      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full py-12 text-center my-auto">
          <Icon name={emptyIcon} size={32} className="text-[color:var(--color-muted-foreground)] mb-2" />
          <p className="text-sm font-semibold text-[color:var(--color-text-color)]">{emptyTitle}</p>
          <p className="text-xs text-[color:var(--color-muted-foreground)] mt-0.5 max-w-sm">
            {emptyDescription}
          </p>
        </div>
      ) : (
        messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            isSelf={isSelf ? isSelf(msg) : undefined}
            onFeedback={onFeedback}
            onAttachmentClick={onAttachmentClick}
            onImageClick={handleImageClick}
            showFeedback={showFeedback}
          />
        ))
      )}

      {children}
      <div ref={threadEndRef} />

      {/* Integrated Lightbox Modal */}
      {lightboxOpen && lightboxImages.length > 0 && (
        <Lightbox
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          images={lightboxImages}
          initialIndex={lightboxIndex}
        />
      )}
    </div>
  )
}

/* =========================================================================
   3. CHAT INPUT BAR
   ========================================================================= */

export interface ChatInputProps {
  value?: string
  onChange?: (val: string) => void
  onSend: (text: string, attachments: PendingChatAttachment[]) => void | Promise<void>
  placeholder?: string
  disabled?: boolean
  isLoading?: boolean
  senderBadge?: string
  senderBadgeColor?: DewebColor
  allowAttachments?: boolean
  acceptedFileTypes?: string
  className?: string
}

export function ChatInput({
  value,
  onChange,
  onSend,
  placeholder = 'Ketik pesan balasan...',
  disabled = false,
  isLoading = false,
  senderBadge,
  senderBadgeColor = 'primary',
  allowAttachments = true,
  acceptedFileTypes = 'image/*,application/pdf,.pdf,.doc,.docx,.txt,.log,.json,.zip',
  className,
}: ChatInputProps) {
  const [internalText, setInternalText] = React.useState('')
  const [pendingAttachments, setPendingAttachments] = React.useState<PendingChatAttachment[]>([])
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const [lightboxOpen, setLightboxOpen] = React.useState(false)
  const [lightboxPreview, setLightboxPreview] = React.useState<string[]>([])

  const currentText = value !== undefined ? value : internalText
  const setText = (next: string) => {
    if (onChange) onChange(next)
    setInternalText(next)
  }

  // Auto-resize textarea height (38px -> 110px)
  const adjustHeight = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const newHeight = Math.min(el.scrollHeight, 110)
    el.style.height = `${Math.max(newHeight, 38)}px`
  }

  React.useEffect(() => {
    adjustHeight()
  }, [currentText])

  const processFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files)
    fileArray.forEach((file) => {
      const isImage = file.type.startsWith('image/')
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      const resolvedType = file.type || (isPdf ? 'application/pdf' : 'application/octet-stream')

      const reader = new FileReader()
      reader.onload = (loadEvent) => {
        const previewUrl = (loadEvent.target?.result as string) || ''
        setPendingAttachments((prev) => [
          ...prev,
          {
            id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            file,
            name: file.name,
            size: file.size,
            type: resolvedType,
            isImage,
            previewUrl,
          },
        ])
      }
      reader.readAsDataURL(file)
    })
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    if (!allowAttachments) return
    const items = e.clipboardData?.items
    if (!items) return

    const imageFiles: File[] = []
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (item.type.indexOf('image') !== -1) {
        const file = item.getAsFile()
        if (file) imageFiles.push(file)
      }
    }
    if (imageFiles.length > 0) {
      processFiles(imageFiles)
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files)
      e.target.value = ''
    }
  }

  const removeAttachment = (id: string) => {
    setPendingAttachments((prev) => prev.filter((a) => a.id !== id))
  }

  const handleSend = async () => {
    if ((!currentText.trim() && pendingAttachments.length === 0) || disabled || isLoading) {
      return
    }

    const textToSend = currentText
    const attsToSend = [...pendingAttachments]

    setText('')
    setPendingAttachments([])
    if (textareaRef.current) {
      textareaRef.current.style.height = '38px'
    }

    await onSend(textToSend, attsToSend)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      if (e.shiftKey || e.altKey) {
        return // Allow newline
      }
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <Card
      variant="outline"
      onPaste={handlePaste}
      className={cn(
        'shrink-0 p-3 bg-[var(--color-input)] border border-[color:var(--color-border-field-normal)] hover:border-[color:var(--color-border-hover)] focus-within:border-[color:var(--color-primary)] focus-within:ring-[3px] focus-within:ring-[var(--color-primary-dimmy)] flex flex-col gap-2 rounded-lg shadow-xs transition-all duration-200',
        className
      )}
    >
      {/* 1. Chips Lampiran Pending */}
      {pendingAttachments.length > 0 && (
        <div className="flex flex-wrap gap-2 pb-2 border-b border-[color:var(--color-border)]">
          {pendingAttachments.map((att) => (
            <div
              key={att.id}
              className="flex items-center gap-2 p-1.5 pl-2 pr-1 rounded-md bg-[var(--color-surface)] border border-[color:var(--color-border)] text-xs"
            >
              {att.isImage ? (
                <img
                  src={att.previewUrl}
                  alt={att.name}
                  className="w-7 h-7 rounded object-cover border border-[color:var(--color-border)] shrink-0 cursor-zoom-in"
                  onClick={() => {
                    setLightboxPreview([att.previewUrl])
                    setLightboxOpen(true)
                  }}
                  title="Pratinjau gambar"
                />
              ) : (
                <div className="w-7 h-7 rounded bg-[var(--color-card)] flex items-center justify-center text-[color:var(--color-primary)] shrink-0">
                  <Icon name="fileText" size={14} />
                </div>
              )}
              <div className="flex flex-col max-w-[130px] truncate">
                <span className="truncate text-xs font-medium text-[color:var(--color-text-color)]">
                  {att.name}
                </span>
                <span className="text-[10px] text-[color:var(--color-muted-foreground)]">
                  {(att.size / 1024).toFixed(0)} KB
                </span>
              </div>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                color="danger"
                icon="x"
                onClick={() => removeAttachment(att.id)}
                title="Hapus Lampiran"
              />
            </div>
          ))}
        </div>
      )}

      {/* 2. Textarea Auto-Height */}
      <textarea
        ref={textareaRef}
        rows={1}
        value={currentText}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled || isLoading}
        className="w-full bg-transparent border-0 outline-none focus:outline-none focus:ring-0 resize-none text-xs sm:text-sm text-[color:var(--color-text-color)] placeholder:text-[color:var(--color-muted-foreground)] p-0 min-h-[38px] max-h-[110px] overflow-y-auto leading-[20px]"
      />

      {/* 3. Bottom Toolbar */}
      <div className="flex items-center justify-between pt-2 border-t border-[color:var(--color-border)]">
        <div className="flex items-center gap-2">
          {allowAttachments && (
            <>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileInputChange}
                multiple
                accept={acceptedFileTypes}
                className="hidden"
              />
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                color="muted"
                icon="plus"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled || isLoading}
                title="Tambah Lampiran File / Gambar"
              />
            </>
          )}

          {senderBadge && (
            <Badge size="sm" color={senderBadgeColor} variant="soft">
              {senderBadge}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="icon-sm"
            color="primary"
            icon="arrowUp"
            onClick={handleSend}
            isLoading={isLoading}
            disabled={disabled || isLoading || (!currentText.trim() && pendingAttachments.length === 0)}
            title="Kirim Pesan (Enter)"
          />
        </div>
      </div>

      {/* Lightbox for pending attachment preview */}
      {lightboxOpen && lightboxPreview.length > 0 && (
        <Lightbox
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          images={lightboxPreview}
          initialIndex={0}
        />
      )}
    </Card>
  )
}
