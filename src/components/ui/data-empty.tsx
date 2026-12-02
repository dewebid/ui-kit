import * as React from 'react'
import { Icon } from '../../lib/icon'
import type { IconLibraryKey } from '../../lib/icon/config'
import { Card } from './card'

export interface DataEmptyProps {
  /** Nama icon atau ReactNode custom */
  icon?: IconLibraryKey | (string & {}) | React.ReactNode
  /** Judul pesan status kosong */
  title?: React.ReactNode
  /** Keterangan / subjudul tambahan */
  description?: React.ReactNode
  /** Tombol aksi (mis. 'Tambah Data', 'Reset Filter') */
  action?: React.ReactNode
  /** Bungkus dalam komponen Card polos standar (default true) */
  card?: boolean
  /** Ukuran tampilan: 'sm' untuk widget/tabel kecil, 'md' default, 'lg' untuk halaman utama */
  size?: 'sm' | 'md' | 'lg'
  /** Custom className */
  className?: string
  children?: React.ReactNode
}

export function DataEmpty({
  icon = 'inbox',
  title = 'Tidak ada data ditemukan.',
  description,
  action,
  card = true,
  size = 'md',
  className = '',
  children,
}: DataEmptyProps) {
  const iconSize = size === 'sm' ? 20 : size === 'lg' ? 36 : 28
  const containerPad = size === 'sm' ? 'py-8 px-4' : size === 'lg' ? 'py-16 px-6' : 'py-12 px-4'
  const bubbleSize = size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-16 w-16' : 'h-12 w-12'

  const content = (
    <div className={`flex flex-col items-center justify-center text-center opacity-70 ${containerPad}`}>
      {icon && (
        <div
          className={`flex ${bubbleSize} items-center justify-center rounded-full bg-muted text-[color:var(--color-muted-foreground)] mb-3`}
        >
          {typeof icon === 'string' ? <Icon name={icon} size={iconSize} /> : icon}
        </div>
      )}

      {title && (
        <p
          className={`font-medium text-[color:var(--color-muted-foreground)] ${
            size === 'sm' ? 'text-[12px]' : size === 'lg' ? 'text-[14.5px]' : 'text-[13px]'
          }`}
        >
          {title}
        </p>
      )}

      {description && (
        <p
          className={`text-[color:var(--color-muted-foreground)] max-w-sm mt-1 leading-relaxed ${
            size === 'sm' ? 'text-[11px]' : 'text-[12px]'
          }`}
        >
          {description}
        </p>
      )}

      {children && <div className="mt-2">{children}</div>}

      {action && <div className="mt-4">{action}</div>}
    </div>
  )

  if (card) {
    return <Card className={className}>{content}</Card>
  }

  return <div className={className}>{content}</div>
}

DataEmpty.displayName = 'DataEmpty'
export const EmptyState = DataEmpty
