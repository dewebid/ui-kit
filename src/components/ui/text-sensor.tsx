import * as React from 'react'
import { cn } from '../../lib/utils'

export interface TextSensorProps extends React.HTMLAttributes<HTMLSpanElement> {
  text?: string
  seedString?: string
  maskChar?: string
  visibility?: number
  random?: boolean
}

/**
 * Fungsi penyamaran acak deterministik per-kata
 * Menghasilkan pola acak seperti F***T *Y**N dengan mempertahankan sebagian karakter
 */
function scrambleWord(word: string, seed: number, maskChar: string): string {
  if (!word || word.length <= 1) return word
  if (word.length === 2) return `${word[0]}${maskChar}`
  
  const chars = word.split('')
  return chars
    .map((c, i) => {
      // Pertahankan tanda baca
      if (/[\s\-_.]/.test(c)) return c
      const hash = Math.abs((c.charCodeAt(0) * 31 + i * 19 + seed) % 100)
      
      // Karakter pertama atau terakhir kata: 60% chance terlihat
      if (i === 0 || i === chars.length - 1) {
        return hash > 40 ? c.toUpperCase() : maskChar
      }
      
      // Karakter tengah: 75% chance tersensor
      return hash > 75 ? c.toUpperCase() : maskChar
    })
    .join('')
}

export const TextSensor = React.forwardRef<HTMLSpanElement, TextSensorProps>(
  ({ text = '', seedString, maskChar = '*', visibility = 5, random = true, className, onClick, ...props }, ref) => {
    const [isMasked, setIsMasked] = React.useState(true)

    const maskedText = React.useMemo(() => {
      if (!text) return ''
      
      const seed = (seedString || text).split('').reduce((acc, c, idx) => acc + c.charCodeAt(0) * (idx + 1), 0)

      // Jika format email, sensor username dan domain belakangnya sekaligus
      if (text.includes('@')) {
        const [username, domain] = text.split('@')
        
        // Sensor acak username
        const maskedUser = random
          ? scrambleWord(username, seed, maskChar)
          : `${username.slice(0, 2)}${maskChar.repeat(Math.max(3, username.length - 2))}`

        // Sensor acak domain belakang
        let maskedDomain = domain
        if (domain) {
          const parts = domain.split('.')
          const maskedParts = parts.map((part, pIdx) => {
            // Jika TLD terakhir (misal .id atau .com) dan pendek, bisa disamarkan atau dipertahankan sebagian
            if (pIdx === parts.length - 1) {
              return part.length <= 2 ? part : `${part[0]}${maskChar.repeat(part.length - 1)}`
            }
            return scrambleWord(part, seed + pIdx * 13, maskChar)
          })
          maskedDomain = maskedParts.join('.')
        }

        return `${maskedUser}@${maskedDomain}`
      }
      
      // Jika teks nama atau string biasa: acak per-kata
      if (random) {
        const words = text.split(/(\s+)/)
        return words
          .map((w, wIdx) => (/^\s+$/.test(w) ? w : scrambleWord(w, seed + wIdx * 23, maskChar)))
          .join('')
      }

      // Mode sederhana klasik jika random = false
      if (text.length <= visibility) return text
      const visiblePart = text.slice(0, visibility)
      const maskedPart = maskChar.repeat(Math.max(3, text.length - visibility))
      return visiblePart + maskedPart
    }, [text, seedString, maskChar, visibility, random])

    return (
      <span 
        ref={ref} 
        className={cn("cursor-pointer select-none group relative inline-flex items-center", className)} 
        onClick={(e) => {
            setIsMasked(!isMasked)
            onClick?.(e)
        }}
        title={isMasked ? "Klik untuk melihat" : "Klik untuk menyembunyikan"}
        {...props}
      >
        {isMasked ? maskedText : text}
      </span>
    )
  }
)
TextSensor.displayName = 'TextSensor'
