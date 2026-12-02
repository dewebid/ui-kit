import * as React from 'react';
import { useRef, useEffect, useState, useCallback } from 'react';
import { Button } from './button';
import { Code } from './code';
import { Icon } from '../../lib/icon';
import { cn } from '../../lib/utils';

export type RichTextTool =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'headings'
  | 'align'
  | 'list'
  | 'image'
  | 'video'
  | 'link'
  | 'undo'
  | 'html';

export type RichTextPreset = 'minimal' | 'standard' | 'full' | 'email';

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minHeight?: string | number;
  maxHeight?: string | number;
  showHtmlToggle?: boolean;
  className?: string;
  variant?: 'boxed' | 'inline';
  as?: 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'span' | 'article' | 'section';
  /**
   * Preset kelengkapan toolbar:
   * - 'minimal': format dasar (bold, italic, underline, list, link, undo)
   * - 'standard' / 'email' (default): format lengkap dokumen & email (tanpa video)
   * - 'full': seluruh tool termasuk video embed (YouTube/MP4)
   */
  preset?: RichTextPreset;
  /**
   * Pilihan eksplisit tools yang ingin ditampilkan di toolbar
   */
  tools?: RichTextTool[];
}

function resolveActiveTools(preset?: RichTextPreset, tools?: RichTextTool[]): Set<RichTextTool> {
  if (tools && tools.length > 0) {
    return new Set(tools);
  }
  switch (preset) {
    case 'minimal':
      return new Set(['bold', 'italic', 'underline', 'list', 'link', 'undo']);
    case 'full':
      return new Set(['bold', 'italic', 'underline', 'strike', 'headings', 'align', 'list', 'image', 'video', 'link', 'undo', 'html']);
    case 'email':
    case 'standard':
    default:
      // Default: Lengkap tanpa tombol Video (standar ramah email & dokumen)
      return new Set(['bold', 'italic', 'underline', 'strike', 'headings', 'align', 'list', 'image', 'link', 'undo', 'html']);
  }
}

/* =========================================================================
   SCOPED TYPOGRAPHY STYLES (OVERRIDE TAILWIND PREFLIGHT RESET)
   ========================================================================= */
const EDITOR_TYPOGRAPHY_CLASSES = `
  [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:my-2 [&_h1]:leading-tight [&_h1]:text-[color:var(--color-foreground)]
  [&_h2]:text-xl [&_h2]:font-bold [&_h2]:my-2 [&_h2]:leading-snug [&_h2]:text-[color:var(--color-foreground)]
  [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:my-1.5 [&_h3]:text-[color:var(--color-foreground)]
  [&_p]:my-1 [&_p]:leading-relaxed
  [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-2 [&_ul]:space-y-1
  [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-2 [&_ol]:space-y-1
  [&_li]:my-0.5 [&_li]:leading-relaxed
  [&_a]:text-[color:var(--color-primary)] [&_a]:underline [&_a]:cursor-pointer [&_a]:hover:opacity-80
  [&_strong]:font-bold
  [&_em]:italic
  [&_u]:underline
  [&_s]:line-through
  [&_blockquote]:border-l-4 [&_blockquote]:border-[color:var(--color-primary)]/40 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:my-2
  [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-lg [&_img]:my-3 [&_img]:border [&_img]:border-[color:var(--color-border)] [&_img]:shadow-xs
  [&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:rounded-lg [&_iframe]:my-3 [&_iframe]:border [&_iframe]:border-[color:var(--color-border)] [&_iframe]:shadow-xs
  [&_video]:w-full [&_video]:max-h-[420px] [&_video]:rounded-lg [&_video]:my-3 [&_video]:border [&_video]:border-[color:var(--color-border)] [&_video]:shadow-xs
`;

/* =========================================================================
   HELPER: PARSE VIDEO EMBED URL (YOUTUBE / VIMEO / DIRECT MP4)
   ========================================================================= */
function parseVideoEmbed(url: string): string {
  // YouTube Watch: youtube.com/watch?v=ID atau youtu.be/ID
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i
  );
  if (ytMatch && ytMatch[1]) {
    return `<iframe src="https://www.youtube-nocookie.com/embed/${ytMatch[1]}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe><p><br></p>`;
  }

  // Vimeo: vimeo.com/ID
  const vimeoMatch = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)(?:$|\/|\?)/);
  if (vimeoMatch && vimeoMatch[3]) {
    return `<iframe src="https://player.vimeo.com/video/${vimeoMatch[3]}" frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe><p><br></p>`;
  }

  // Direct MP4 / WebM / OGG video file
  if (url.match(/\.(mp4|webm|ogg|mov)$/i)) {
    return `<video controls src="${url}"></video><p><br></p>`;
  }

  // Generic fallback iframe
  return `<iframe src="${url}" frameborder="0" allowfullscreen></iframe><p><br></p>`;
}

/* =========================================================================
   HELPER: GET EXACT CARET / SELECTION RECT ON CURRENT LINE
   ========================================================================= */
function getCaretOrSelectionRect(containerEl: HTMLElement | null): { x: number; y: number } | null {
  if (typeof window === 'undefined') return null;
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);

  // Pastikan seleksi berada di dalam container editor kita
  if (containerEl && !containerEl.contains(range.commonAncestorContainer)) {
    return null;
  }

  // 1. Jika pengguna memblok teks (selection range)
  const rangeRect = range.getBoundingClientRect();
  if (rangeRect.width > 0 || rangeRect.height > 0) {
    return {
      x: rangeRect.left + rangeRect.width / 2,
      y: rangeRect.top,
    };
  }

  // 2. Jika kursor hanya berkedip (collapsed caret saat mengetik)
  const clientRects = range.getClientRects();
  if (clientRects.length > 0 && clientRects[0].height > 0) {
    return {
      x: clientRects[0].left,
      y: clientRects[0].top,
    };
  }

  // 3. Penanda sementara untuk mendapatkan koordinat baris kursor yang presisi
  try {
    const clone = range.cloneRange();
    const marker = document.createElement('span');
    marker.textContent = '\u200b';
    clone.insertNode(marker);
    const markerRect = marker.getBoundingClientRect();
    marker.parentNode?.removeChild(marker);
    clone.detach();
    if (markerRect.height > 0) {
      return {
        x: markerRect.left,
        y: markerRect.top,
      };
    }
  } catch {
    // fallback
  }

  return null;
}

/* =========================================================================
   FLOATING TOOLBAR COMPONENT (HIGH CONTRAST SOLID ELEVATION, NO GLASSY)
   ========================================================================= */
interface FloatingToolbarProps {
  toolbarRef: React.RefObject<HTMLDivElement | null>;
  pos: { left: number; top: number };
  activeTools: Set<RichTextTool>;
  onExec: (command: string, arg?: string) => void;
  onInsertLink: () => void;
  onInsertImage: () => void;
  onInsertVideo: () => void;
}

function FloatingToolbar({
  toolbarRef,
  pos,
  activeTools,
  onExec,
  onInsertLink,
  onInsertImage,
  onInsertVideo,
}: FloatingToolbarProps) {
  const has = (t: RichTextTool) => activeTools.has(t);

  return (
    <div
      ref={toolbarRef}
      style={{
        left: `${pos.left}px`,
        top: `${pos.top}px`,
        backgroundColor: 'var(--color-card, #ffffff)',
      }}
      onMouseDown={(e) => {
        // Mencegah blur pada contentEditable agar seleksi teks tidak hilang
        e.preventDefault();
      }}
      className="absolute z-50 flex items-center gap-0.5 p-1 rounded-[var(--ui-input-radius,var(--ui-radius-md,8px))] bg-white dark:bg-[#18181b] border border-[color:var(--ui-border-input,var(--color-border))] shadow-lg text-[color:var(--color-foreground,#18181b)] select-none whitespace-nowrap transition-[left,top] duration-100 ease-out"
    >
      {/* Format Teks */}
      {has('bold') && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="h-7 w-7 p-0 font-bold"
          onClick={() => onExec('bold')}
          title="Tebal (Ctrl+B)"
        >
          B
        </Button>
      )}
      {has('italic') && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="h-7 w-7 p-0 italic font-serif"
          onClick={() => onExec('italic')}
          title="Miring (Ctrl+I)"
        >
          I
        </Button>
      )}
      {has('underline') && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="h-7 w-7 p-0 underline"
          onClick={() => onExec('underline')}
          title="Garis Bawah (Ctrl+U)"
        >
          U
        </Button>
      )}
      {has('strike') && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="h-7 w-7 p-0 line-through"
          onClick={() => onExec('strikeThrough')}
          title="Coret"
        >
          S
        </Button>
      )}

      {has('headings') && (
        <>
          <div className="h-4 w-px bg-[var(--color-border)] mx-1" />
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-7 px-1.5 text-xs font-semibold"
            onClick={() => onExec('formatBlock', '<h1>')}
            title="Judul Utama (H1)"
          >
            H1
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-7 px-1.5 text-xs font-semibold"
            onClick={() => onExec('formatBlock', '<h2>')}
            title="Subjudul (H2)"
          >
            H2
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-7 px-1.5 text-xs font-semibold"
            onClick={() => onExec('formatBlock', '<h3>')}
            title="Subjudul Kecil (H3)"
          >
            H3
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-7 px-1.5 text-xs"
            onClick={() => onExec('formatBlock', '<p>')}
            title="Paragraf Normal"
          >
            Teks
          </Button>
        </>
      )}

      {has('align') && (
        <>
          <div className="h-4 w-px bg-[var(--color-border)] mx-1" />
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-7 w-7 p-0"
            onClick={() => onExec('justifyLeft')}
            title="Rata Kiri"
          >
            <Icon name="alignLeft" size={13} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-7 w-7 p-0"
            onClick={() => onExec('justifyCenter')}
            title="Rata Tengah"
          >
            <Icon name="alignCenter" size={13} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-7 w-7 p-0"
            onClick={() => onExec('justifyRight')}
            title="Rata Kanan"
          >
            <Icon name="alignRight" size={13} />
          </Button>
        </>
      )}

      {has('list') && (
        <>
          <div className="h-4 w-px bg-[var(--color-border)] mx-1" />
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-7 w-7 p-0"
            onClick={() => onExec('insertUnorderedList')}
            title="Daftar Poin Bullets"
          >
            <Icon name="list" size={13} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-7 w-7 p-0"
            onClick={() => onExec('insertOrderedList')}
            title="Daftar Nomor Angka"
          >
            <Icon name="listOrdered" size={13} />
          </Button>
        </>
      )}

      {(has('image') || has('video') || has('link')) && (
        <div className="h-4 w-px bg-[var(--color-border)] mx-1" />
      )}

      {has('image') && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="h-7 w-7 p-0"
          onClick={onInsertImage}
          title="Sisipkan Gambar (URL)"
        >
          <Icon name="image" size={14} />
        </Button>
      )}
      {has('video') && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="h-7 w-7 p-0"
          onClick={onInsertVideo}
          title="Sisipkan Video (YouTube / MP4)"
        >
          <Icon name="video" size={14} />
        </Button>
      )}
      {has('link') && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="h-7 w-7 p-0"
          onClick={onInsertLink}
          title="Sisipkan Tautan (Link)"
        >
          <Icon name="link" size={13} />
        </Button>
      )}
      {has('undo') && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="h-7 w-7 p-0"
          onClick={() => onExec('removeFormat')}
          title="Hapus Format"
        >
          <Icon name="rotateCcw" size={13} />
        </Button>
      )}
    </div>
  );
}

/* =========================================================================
   MAIN COMPONENT: RICHTEXTEDITOR
   ========================================================================= */
export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Tulis konten Anda di sini...',
  disabled = false,
  minHeight,
  maxHeight: _maxHeight,
  showHtmlToggle = true,
  className = '',
  variant = 'boxed',
  as: ComponentTag = 'div',
  preset = 'standard',
  tools,
}: RichTextEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLElement>(null);
  const [isHtmlMode, setIsHtmlMode] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [toolbarPos, setToolbarPos] = useState<{ left: number; top: number }>({ left: 4, top: -46 });

  // Resolve set tool yang aktif sesuai preset & custom tools
  const activeTools = resolveActiveTools(preset, tools);
  const has = (t: RichTextTool) => activeTools.has(t);

  // Mode boxed default 200px, mode inline default auto (tanpa padding/tinggi paksaan)
  const resolvedMinHeight = minHeight !== undefined ? minHeight : (variant === 'boxed' ? '200px' : undefined);

  // Sinkronisasi nilai value ke innerHTML
  useEffect(() => {
    if (editorRef.current && !isHtmlMode) {
      if (editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value || '';
      }
    }
  }, [value, isHtmlMode]);

  // Handler klik di luar untuk mode inline
  useEffect(() => {
    if (variant !== 'inline') return;

    const handleDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleDocClick);
    return () => {
      document.removeEventListener('mousedown', handleDocClick);
    };
  }, [variant]);

  // Update posisi toolbar floating mengikuti letak kursor/baris aktif (X & Y)
  const updatePosition = useCallback((fallbackX?: number, fallbackY?: number) => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const caretCoords = getCaretOrSelectionRect(containerRef.current);

    const tbWidth = toolbarRef.current?.offsetWidth || 440;
    const tbHeight = toolbarRef.current?.offsetHeight || 38;
    const gap = 8;

    let targetClientX = fallbackX;
    let targetClientY = fallbackY;

    if (caretCoords) {
      targetClientX = caretCoords.x;
      targetClientY = caretCoords.y;
    }

    if (targetClientX === undefined || targetClientY === undefined) {
      return;
    }

    const relX = targetClientX - containerRect.left;
    const relY = targetClientY - containerRect.top;

    // Horizontal: posisikan tengah toolbar tepat pada posisi kursor/blok
    let left = relX - tbWidth / 2;
    const minLeft = 0;
    const maxLeft = Math.max(minLeft, containerRect.width - tbWidth);
    left = Math.max(minLeft, Math.min(left, maxLeft));

    // Vertikal: posisikan melayang tepat di atas baris teks yang sedang aktif
    let top = relY - tbHeight - gap;
    // Jika berada di baris paling atas, batasi agar tidak kurang dari -tbHeight - gap
    if (top < -tbHeight - gap) {
      top = -tbHeight - gap;
    }

    setToolbarPos({ left, top });
  }, []);

  // Update posisi saat seleksi berubah
  useEffect(() => {
    if (!isFocused || variant !== 'inline') return;

    const handleSelectionChange = () => {
      updatePosition();
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [isFocused, variant, updatePosition]);

  const exec = (command: string, arg: string | undefined = undefined) => {
    if (disabled || isHtmlMode) return;

    try {
      document.execCommand(command, false, arg);
    } catch {
      // fallback
    }

    // Jika formatBlock menggunakan tag kurung siku, coba juga versi plain untuk kompatibilitas browser
    if (command === 'formatBlock' && arg && arg.startsWith('<')) {
      const clean = arg.replace(/[<>]/g, '');
      try {
        document.execCommand('formatBlock', false, clean);
      } catch {
        // ignore
      }
    }

    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
    setTimeout(updatePosition, 10);
  };

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
    updatePosition();
  };

  const handleInsertLink = () => {
    if (disabled || isHtmlMode) return;
    const url = prompt('Masukkan tautan URL (contoh: https://contoh.com):', 'https://');
    if (url && url !== 'https://') {
      exec('createLink', url);
    }
  };

  const handleInsertImage = () => {
    if (disabled || isHtmlMode) return;
    const url = prompt(
      'Masukkan URL Gambar (contoh: https://images.unsplash.com/...):',
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80'
    );
    if (url && url.trim() && url !== 'https://') {
      const html = `<img src="${url.trim()}" alt="Gambar Sisipan" /><p><br></p>`;
      document.execCommand('insertHTML', false, html);
      if (editorRef.current) {
        onChange(editorRef.current.innerHTML);
      }
      setTimeout(updatePosition, 10);
    }
  };

  const handleInsertVideo = () => {
    if (disabled || isHtmlMode) return;
    const url = prompt(
      'Masukkan URL Video (contoh: https://www.youtube.com/watch?v=... atau file .mp4):',
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
    );
    if (url && url.trim() && url !== 'https://') {
      const html = parseVideoEmbed(url.trim());
      document.execCommand('insertHTML', false, html);
      if (editorRef.current) {
        onChange(editorRef.current.innerHTML);
      }
      setTimeout(updatePosition, 10);
    }
  };

  /* =========================================================================
     INLINE VARIANT (SEAMLESS ELEMENT EDITABLE: DIV, P, H1, H2, DLL)
     ========================================================================= */
  if (variant === 'inline') {
    const Tag = ComponentTag as any;

    return (
      <div
        ref={containerRef}
        className={cn(
          'relative rounded-md transition-colors duration-150 border',
          isFocused
            ? 'ring-2 ring-[var(--color-primary)]/20 border-solid border-[color:var(--color-primary)]/70 bg-[var(--color-muted)]/40 px-1.5 py-0.5'
            : 'border-dashed border-transparent hover:border-[color:var(--color-border)] hover:bg-[var(--color-muted)]/20 cursor-text px-1.5 py-0.5',
          className
        )}
        onPointerDown={(e) => {
          if (!disabled) {
            setIsFocused(true);
            updatePosition(e.clientX, e.clientY);
          }
        }}
        onMouseUp={() => updatePosition()}
        onKeyUp={() => updatePosition()}
      >
        {/* Floating Toolbar yang Aktif Mengikuti Posisi Kursor / Baris */}
        {isFocused && !disabled && (
          <FloatingToolbar
            toolbarRef={toolbarRef}
            pos={toolbarPos}
            activeTools={activeTools}
            onExec={exec}
            onInsertLink={handleInsertLink}
            onInsertImage={handleInsertImage}
            onInsertVideo={handleInsertVideo}
          />
        )}

        {/* Elemen HTML Asli yang ContentEditable dengan Tipografi Lengkap */}
        <Tag
          ref={editorRef}
          contentEditable={!disabled}
          suppressContentEditableWarning
          onInput={handleInput}
          onFocus={() => {
            setIsFocused(true);
            updatePosition();
          }}
          data-placeholder={placeholder}
          className={cn(
            'outline-none focus:outline-none leading-relaxed [&:empty:before]:content-[attr(data-placeholder)] [&:empty:before]:text-[color:var(--color-muted-foreground)] [&:empty:before]:pointer-events-none',
            EDITOR_TYPOGRAPHY_CLASSES
          )}
          style={resolvedMinHeight ? { minHeight: resolvedMinHeight } : undefined}
        />
      </div>
    );
  }

  /* =========================================================================
     BOXED VARIANT (DEFAULT FIXED HEADER TOOLBAR)
     ========================================================================= */
  return (
    <div
      ref={containerRef}
      className={cn(
        'border border-[color:var(--color-border)] rounded-lg overflow-hidden bg-[var(--color-background)] focus-within:ring-2 focus-within:ring-[var(--color-primary)]/20 focus-within:border-[color:var(--color-primary)] transition-all flex flex-col',
        className
      )}
    >
      {/* Formatting Toolbar */}
      <div className="flex items-center justify-between p-1.5 border-b border-[color:var(--color-border)] bg-[var(--color-muted)]/50 gap-1 flex-wrap text-[color:var(--color-foreground)]">
        <div className="flex items-center gap-0.5 flex-wrap">
          {has('bold') && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="h-7 w-7 p-0 font-bold"
              onClick={() => exec('bold')}
              disabled={disabled || isHtmlMode}
              title="Tebal (Ctrl+B)"
            >
              B
            </Button>
          )}
          {has('italic') && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="h-7 w-7 p-0 italic font-serif"
              onClick={() => exec('italic')}
              disabled={disabled || isHtmlMode}
              title="Miring (Ctrl+I)"
            >
              I
            </Button>
          )}
          {has('underline') && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="h-7 w-7 p-0 underline"
              onClick={() => exec('underline')}
              disabled={disabled || isHtmlMode}
              title="Garis Bawah (Ctrl+U)"
            >
              U
            </Button>
          )}
          {has('strike') && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="h-7 w-7 p-0 line-through"
              onClick={() => exec('strikeThrough')}
              disabled={disabled || isHtmlMode}
              title="Coret"
            >
              S
            </Button>
          )}

          {has('headings') && (
            <>
              <div className="h-4 w-px bg-[var(--color-border)] mx-1" />
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-7 px-1.5 text-xs font-semibold"
                onClick={() => exec('formatBlock', '<h1>')}
                disabled={disabled || isHtmlMode}
                title="Judul Utama (H1)"
              >
                H1
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-7 px-1.5 text-xs font-semibold"
                onClick={() => exec('formatBlock', '<h2>')}
                disabled={disabled || isHtmlMode}
                title="Subjudul (H2)"
              >
                H2
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-7 px-1.5 text-xs font-semibold"
                onClick={() => exec('formatBlock', '<h3>')}
                disabled={disabled || isHtmlMode}
                title="Subjudul Kecil (H3)"
              >
                H3
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-7 px-1.5 text-xs"
                onClick={() => exec('formatBlock', '<p>')}
                disabled={disabled || isHtmlMode}
                title="Paragraf Normal"
              >
                Teks
              </Button>
            </>
          )}

          {has('align') && (
            <>
              <div className="h-4 w-px bg-[var(--color-border)] mx-1" />
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-7 w-7 p-0"
                onClick={() => exec('justifyLeft')}
                disabled={disabled || isHtmlMode}
                title="Rata Kiri"
              >
                <Icon name="alignLeft" size={13} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-7 w-7 p-0"
                onClick={() => exec('justifyCenter')}
                disabled={disabled || isHtmlMode}
                title="Rata Tengah"
              >
                <Icon name="alignCenter" size={13} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-7 w-7 p-0"
                onClick={() => exec('justifyRight')}
                disabled={disabled || isHtmlMode}
                title="Rata Kanan"
              >
                <Icon name="alignRight" size={13} />
              </Button>
            </>
          )}

          {has('list') && (
            <>
              <div className="h-4 w-px bg-[var(--color-border)] mx-1" />
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-7 w-7 p-0"
                onClick={() => exec('insertUnorderedList')}
                disabled={disabled || isHtmlMode}
                title="Daftar Poin Bullets"
              >
                <Icon name="list" size={13} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-7 w-7 p-0"
                onClick={() => exec('insertOrderedList')}
                disabled={disabled || isHtmlMode}
                title="Daftar Nomor Angka"
              >
                <Icon name="listOrdered" size={13} />
              </Button>
            </>
          )}

          {(has('image') || has('video') || has('link') || has('undo')) && (
            <div className="h-4 w-px bg-[var(--color-border)] mx-1" />
          )}

          {has('image') && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="h-7 w-7 p-0"
              onClick={handleInsertImage}
              disabled={disabled || isHtmlMode}
              title="Sisipkan Gambar (URL)"
            >
              <Icon name="image" size={14} />
            </Button>
          )}
          {has('video') && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="h-7 w-7 p-0"
              onClick={handleInsertVideo}
              disabled={disabled || isHtmlMode}
              title="Sisipkan Video (YouTube / MP4)"
            >
              <Icon name="video" size={14} />
            </Button>
          )}
          {has('link') && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="h-7 w-7 p-0"
              onClick={handleInsertLink}
              disabled={disabled || isHtmlMode}
              title="Sisipkan Tautan (Link)"
            >
              <Icon name="link" size={13} />
            </Button>
          )}
          {has('undo') && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="h-7 w-7 p-0"
              onClick={() => exec('removeFormat')}
              disabled={disabled || isHtmlMode}
              title="Hapus Format"
            >
              <Icon name="rotateCcw" size={13} />
            </Button>
          )}
        </div>

        {showHtmlToggle && has('html') && (
          <div className="flex items-center">
            <Button
              type="button"
              variant={isHtmlMode ? 'default' : 'ghost'}
              size="xs"
              className="h-6 text-[10px] px-2 flex items-center gap-1"
              onClick={() => setIsHtmlMode(!isHtmlMode)}
              title="Beralih antara mode Visual dan HTML"
            >
              <Icon name="code" size={11} />
              <span>{isHtmlMode ? 'Mode Visual' : 'Kode HTML'}</span>
            </Button>
          </div>
        )}
      </div>

      {isHtmlMode ? (
        <Code
          mode="editor"
          lang="html"
          value={value}
          onChange={onChange}
          readOnly={disabled}
          height={resolvedMinHeight || '220px'}
          allowLanguageSelect={false}
          showStats={false}
          className="rounded-none border-0"
          placeholder="<html>Tulis atau tempel kode HTML di sini...</html>"
        />
      ) : (
        <div
          ref={editorRef as React.RefObject<HTMLDivElement>}
          contentEditable={!disabled}
          suppressContentEditableWarning
          onInput={handleInput}
          data-placeholder={placeholder}
          className={cn(
            'flex-1 overflow-y-auto p-3 text-sm text-[color:var(--color-foreground)] focus:outline-none leading-relaxed [&:empty:before]:content-[attr(data-placeholder)] [&:empty:before]:text-[color:var(--color-muted-foreground)] [&:empty:before]:pointer-events-none',
            EDITOR_TYPOGRAPHY_CLASSES
          )}
          style={resolvedMinHeight ? { minHeight: resolvedMinHeight } : undefined}
        />
      )}
    </div>
  );
}

/**
 * Convenience component for inline text editing with floating toolbar on any HTML tag
 */
export function InlineRichTextEditor(props: Omit<RichTextEditorProps, 'variant'>) {
  return <RichTextEditor {...props} variant="inline" />;
}

export const InlineEditable = InlineRichTextEditor;
