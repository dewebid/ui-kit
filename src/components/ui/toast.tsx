import * as React from 'react'
import { Toaster as Sonner, toast as sonnerToast, type ExternalToast } from 'sonner'
import { Alert } from './alert'
import type { DewebColor } from '../../lib/theme/types'

/**
 * Port dari D:\Project\SBR\Cyclopedia-New\app\components\ui\Toast.tsx --
 * Dirombak 2026-07-29: Tidak lagi melakukan override class `.toast` secara CSS,
 * melainkan me-wrap objek `toast` agar me-render komponen `<Alert>` APA ADANYA
 * menggunakan `toast.custom()`.
 * Ini menjamin 100% kesamaan visual (pixel-perfect) antara Toast yang muncul
 * dan Preview Statis, karena mereka secara literal menggunakan komponen React yang sama.
 */
type ToasterProps = React.ComponentProps<typeof Sonner>

export function Toaster({ position = 'bottom-right', ...props }: ToasterProps) {
  return (
    <Sonner
      className="toaster group"
      position={position}
      closeButton={false}
      toastOptions={{
        classNames: {
          toast: 'group toast !p-0 !bg-transparent !border-none !shadow-none w-full !block',
        },
      }}
      {...props}
    />
  )
}

function renderCustomToast(msg: string | React.ReactNode, color: DewebColor | 'error', options?: ExternalToast) {
  const { description, ...restOptions } = options || {}
  
  return sonnerToast.custom((t) => {
    // Default: tampilkan tombol close hanya untuk error, danger dan warning
    const showClose = color === 'error' || color === 'danger' || color === 'warning'
    
    return (
      <Alert 
        color={color} 
        variant="solid" 
        onDismiss={showClose ? () => sonnerToast.dismiss(t) : undefined} 
        className="w-full shadow-lg border-0 m-0"
        title={msg as string}
      >
        {description as any}
      </Alert>
    )
  }, {
    ...restOptions,
  })
}

// Custom wrapper untuk meng-intercept pemanggilan toast standar menjadi custom Alert
const customToast = Object.assign(
  (msg: string | React.ReactNode, options?: ExternalToast) => renderCustomToast(msg, 'default', options),
  {
    primary: (msg: string | React.ReactNode, options?: ExternalToast) => renderCustomToast(msg, 'primary', options),
    secondary: (msg: string | React.ReactNode, options?: ExternalToast) => renderCustomToast(msg, 'secondary', options),
    accent: (msg: string | React.ReactNode, options?: ExternalToast) => renderCustomToast(msg, 'accent', options),
    success: (msg: string | React.ReactNode, options?: ExternalToast) => renderCustomToast(msg, 'success', options),
    danger: (msg: string | React.ReactNode, options?: ExternalToast) => renderCustomToast(msg, 'danger', options),
    error: (msg: string | React.ReactNode, options?: ExternalToast) => renderCustomToast(msg, 'error', options),
    warning: (msg: string | React.ReactNode, options?: ExternalToast) => renderCustomToast(msg, 'warning', options),
    info: (msg: string | React.ReactNode, options?: ExternalToast) => renderCustomToast(msg, 'info', options),
    dismiss: sonnerToast.dismiss,
    promise: sonnerToast.promise,
    custom: sonnerToast.custom,
  }
)

export { customToast as toast }
