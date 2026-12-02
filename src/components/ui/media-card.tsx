// @ts-nocheck
import * as React from 'react';
import { cn } from '../../lib/utils';
import { Card, CardContent } from './card';
import { Badge } from './badge';
import { Button } from './button';
import { Icon } from '../../lib/icon';

// Helper bawaan untuk format bytes
function defaultFormatBytes(bytes?: number): string {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

// Helper bawaan untuk format durasi (detik -> mm:ss)
function defaultFormatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// Helper deteksi icon format dokumen
function getDocIconName(ext?: string): string {
  const e = (ext || '').toLowerCase().replace('.', '');
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(e)) return 'fileArchive';
  if (['sql', 'json', 'ts', 'js', 'html', 'css'].includes(e)) return 'fileCode';
  if (['xlsx', 'xls', 'csv'].includes(e)) return 'fileSpreadsheet';
  return 'fileText';
}

/* ==========================================================================
 * 1. FOLDER CARD COMPONENT
 * ========================================================================== */

export interface FolderCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Nama folder */
  name: string;
  /** Jumlah berkas di dalam folder */
  itemCount?: number;
  /** Label satuan item (bawaan: 'berkas') */
  itemCountLabel?: string;
  /** Ikon folder bawaan (bawaan: 'folder') */
  icon?: string;
  /** Handler saat tombol hapus diklik */
  onDelete?: (e: React.MouseEvent) => void;
  /** Tooltip tombol hapus */
  deleteTitle?: string;
}

export const FolderCard = React.forwardRef<HTMLDivElement, FolderCardProps>(
  (
    {
      name,
      itemCount = 0,
      itemCountLabel = 'berkas',
      icon = 'folder',
      onDelete,
      deleteTitle = 'Hapus Folder',
      className = '',
      onClick,
      ...props
    },
    ref
  ) => {
    return (
      <Card
        ref={ref}
        onClick={onClick}
        className={cn(
          'hover:border-primary/50 transition-colors cursor-pointer group select-none',
          className
        )}
        {...props}
      >
        <CardContent className="p-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Icon name={icon} size={16} />
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                {name}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {itemCount} {itemCountLabel}
              </p>
            </div>
          </div>
          {onDelete && (
            <Button
              variant="ghost"
              size="xs"
              color="danger"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(e);
              }}
              className="opacity-0 group-hover:opacity-100 p-1 h-auto transition-opacity"
              title={deleteTitle}
            >
              <Icon name="trash" size={13} />
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }
);
FolderCard.displayName = 'FolderCard';

/* ==========================================================================
 * 2. MEDIA CARD COMPONENT
 * ========================================================================== */

export interface MediaCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Nama berkas */
  name: string;
  /** Kategori tipe berkas */
  fileType?: 'image' | 'video' | 'audio' | 'pdf' | 'document' | 'other' | string;
  /** Ekstensi berkas (misal: 'jpg', 'mp4', 'pdf', 'zip') */
  extension?: string;
  /** URL publik berkas */
  url?: string;
  /** Ukuran berkas dalam bytes */
  sizeBytes?: number;
  /** Dimensi lebar x tinggi gambar/video */
  dimensions?: { width?: number; height?: number };
  /** Durasi audio/video dalam detik */
  durationSeconds?: number;
  /** Badge kustom tambahan */
  badge?: React.ReactNode;
  /** Custom formatter untuk bytes */
  formatBytes?: (bytes: number) => string;
  /** Custom formatter untuk durasi */
  formatDuration?: (seconds: number) => string;
  /** Handler saat tombol salin URL diklik */
  onCopyUrl?: (url: string, e: React.MouseEvent) => void;
  /** Handler saat tombol hapus diklik */
  onDelete?: (e: React.MouseEvent) => void;
  /** Tooltip tombol salin URL */
  copyTitle?: string;
  /** Tooltip tombol hapus */
  deleteTitle?: string;
}

export const MediaCard = React.forwardRef<HTMLDivElement, MediaCardProps>(
  (
    {
      name,
      fileType = 'other',
      extension = '',
      url = '',
      sizeBytes,
      dimensions,
      durationSeconds,
      badge,
      formatBytes = defaultFormatBytes,
      formatDuration = defaultFormatDuration,
      onCopyUrl,
      onDelete,
      copyTitle = 'Salin URL Berkas',
      deleteTitle = 'Hapus Berkas',
      className = '',
      onClick,
      ...props
    },
    ref
  ) => {
    const cleanExt = (extension || '').toUpperCase().replace('.', '');

    return (
      <Card
        ref={ref}
        onClick={onClick}
        className={cn(
          'hover:border-primary/50 transition-colors overflow-hidden group cursor-pointer flex flex-col select-none',
          className
        )}
        {...props}
      >
        {/* Thumbnail Preview Area */}
        <div className="aspect-square bg-muted/60 relative overflow-hidden flex items-center justify-center">
          {fileType === 'image' && url ? (
            <img
              src={url}
              alt={name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : fileType === 'video' ? (
            <div className="w-full h-full bg-foreground text-background flex flex-col items-center justify-center relative">
              <div className="w-8 h-8 rounded-full bg-background/20 backdrop-blur-xs flex items-center justify-center text-background group-hover:scale-110 transition-transform">
                <Icon name="play" size={16} />
              </div>
              {durationSeconds !== undefined && durationSeconds > 0 && (
                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-background/80 text-foreground text-xs font-mono">
                  {formatDuration(durationSeconds)}
                </span>
              )}
            </div>
          ) : fileType === 'audio' ? (
            <div className="w-full h-full bg-warning/10 flex flex-col items-center justify-center p-2 text-center">
              <div className="w-8 h-8 rounded-lg bg-warning/20 text-warning flex items-center justify-center mb-1.5">
                <Icon name="music" size={16} />
              </div>
              <Badge color="warning" variant="soft" size="xs" className="uppercase font-bold">
                AUDIO
              </Badge>
              {durationSeconds !== undefined && durationSeconds > 0 && (
                <span className="text-xs text-muted-foreground mt-1">
                  {formatDuration(durationSeconds)}
                </span>
              )}
            </div>
          ) : fileType === 'pdf' ? (
            <div className="w-full h-full bg-danger/10 flex flex-col items-center justify-center p-2 text-center">
              <div className="w-8 h-8 rounded-lg bg-danger/20 text-danger flex items-center justify-center mb-1.5">
                <Icon name="fileText" size={16} />
              </div>
              <Badge color="danger" variant="soft" size="xs" className="uppercase font-bold">
                PDF
              </Badge>
            </div>
          ) : (
            <div className="w-full h-full bg-muted/40 flex flex-col items-center justify-center p-2 text-center">
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-1.5">
                <Icon name={getDocIconName(extension)} size={16} />
              </div>
              <Badge color="default" variant="soft" size="xs" className="uppercase font-bold">
                {cleanExt || 'FILE'}
              </Badge>
            </div>
          )}

          {/* Format Badge Overlay (Sudut Kiri Atas) */}
          {cleanExt && (
            <Badge
              color="default"
              variant="solid"
              size="xs"
              className="absolute top-1.5 left-1.5 uppercase shadow-xs"
            >
              {cleanExt}
            </Badge>
          )}

          {/* Top-Right Quick Action Group (Hover-Only) */}
          <div className="absolute top-1.5 right-1.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {onCopyUrl && url && (
              <Button
                variant="soft"
                size="xs"
                onClick={(e) => {
                  e.stopPropagation();
                  onCopyUrl(url, e);
                }}
                className="p-1 h-auto shadow-xs"
                title={copyTitle}
              >
                <Icon name="copy" size={11} />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="soft"
                size="xs"
                color="danger"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(e);
                }}
                className="p-1 h-auto shadow-xs"
                title={deleteTitle}
              >
                <Icon name="trash" size={11} />
              </Button>
            )}
          </div>
        </div>

        {/* Metadata Details Area */}
        <CardContent className="p-2.5 flex flex-col gap-1 flex-1">
          <p
            className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors leading-tight"
            title={name}
          >
            {name}
          </p>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{sizeBytes !== undefined ? formatBytes(sizeBytes) : '-'}</span>
            {dimensions?.width && dimensions?.height && (
              <span>
                {dimensions.width}×{dimensions.height}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }
);
MediaCard.displayName = 'MediaCard';
