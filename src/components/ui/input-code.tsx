import * as React from 'react'
import { cn } from '../../lib/utils'
import { Input } from './input'

export interface InputCodeProps {
  /** The number of digits/boxes (default: 6, ignored if format is provided) */
  length?: number
  /** Format pattern with groups separated by dash, e.g. "4-4" or "4-4-4-4" */
  format?: string
  /** The current value of the OTP */
  value?: string
  /** Callback when value changes */
  onChange?: (value: string) => void
  /** Callback when all digits are filled (useful for auto-verify) */
  onComplete?: (value: string) => void
  /** Regex pattern for each character. Default is only numbers (^[0-9]$) */
  pattern?: RegExp
  /** Whether the input is disabled */
  disabled?: boolean
  /** Whether the input has an error state */
  hasError?: boolean
  /** Whether the input has a success state */
  isSuccess?: boolean
  /** Whether to automatically convert input to uppercase */
  forceUppercase?: boolean
  className?: string
  /** Class for individual input boxes */
  inputClassName?: string
}

export function InputCode({
  length = 6,
  format,
  value = '',
  onChange,
  onComplete,
  pattern = /^[0-9]$/,
  disabled = false,
  hasError = false,
  isSuccess = false,
  forceUppercase = false,
  className,
  inputClassName
}: InputCodeProps) {
  const groups = React.useMemo(() => {
    return format ? format.split('-').map(Number) : [length]
  }, [format, length])
  
  const totalLength = React.useMemo(() => {
    return groups.reduce((a, b) => a + b, 0)
  }, [groups])

  const [internalValue, setInternalValue] = React.useState<string[]>(Array(totalLength).fill(''))
  const inputRefs = React.useRef<(HTMLInputElement | null)[]>([])

  // Sync internal state with external value
  React.useEffect(() => {
    if (value !== undefined) {
      const chars = value.split('').slice(0, totalLength)
      const newValues = Array(totalLength).fill('')
      chars.forEach((char, index) => {
        newValues[index] = char
      })
      setInternalValue(newValues)
    }
  }, [value, totalLength])

  const triggerChange = (newValues: string[]) => {
    const stringValue = newValues.join('')
    setInternalValue(newValues)
    if (onChange) {
      onChange(stringValue)
    }
    if (stringValue.length === totalLength && onComplete) {
      onComplete(stringValue)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (disabled) return

    if (e.key === 'Backspace') {
      e.preventDefault()
      const newValues = [...internalValue]
      
      if (internalValue[index]) {
        // If current box has value, clear it
        newValues[index] = ''
        triggerChange(newValues)
      } else if (index > 0) {
        // If current box is empty, move back and clear previous
        newValues[index - 1] = ''
        inputRefs.current[index - 1]?.focus()
        triggerChange(newValues)
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      if (index > 0) {
        inputRefs.current[index - 1]?.focus()
      }
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      if (index < totalLength - 1) {
        inputRefs.current[index + 1]?.focus()
      }
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (disabled) return
    const val = e.target.value
    // Ignore if empty (handled by Backspace)
    if (!val) return

    let char = val.slice(-1)
    if (forceUppercase) char = char.toUpperCase()
    
    // Validate against pattern
    if (!pattern.test(char)) return

    const newValues = [...internalValue]
    newValues[index] = char
    triggerChange(newValues)

    // Move to next input automatically
    if (index < totalLength - 1) {
      inputRefs.current[index + 1]?.focus()
    } else {
      inputRefs.current[index]?.blur()
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (disabled) return

    let pastedData = e.clipboardData.getData('text/plain')
    if (forceUppercase) pastedData = pastedData.toUpperCase()
    
    // Filter out invalid characters
    const validChars = pastedData.split('').filter(char => pattern.test(char))
    
    if (validChars.length === 0) return

    const newValues = [...internalValue]
    let fillIndex = 0

    // Find first empty index or start from 0 if all filled
    const firstEmptyIndex = newValues.findIndex(v => v === '')
    const startIndex = firstEmptyIndex === -1 ? 0 : firstEmptyIndex

    for (let i = startIndex; i < totalLength && fillIndex < validChars.length; i++) {
      newValues[i] = validChars[fillIndex]
      fillIndex++
    }

    triggerChange(newValues)

    // Focus the next empty input or the last one
    const nextEmptyIndex = newValues.findIndex(v => v === '')
    if (nextEmptyIndex !== -1) {
      inputRefs.current[nextEmptyIndex]?.focus()
    } else {
      inputRefs.current[totalLength - 1]?.focus()
    }
  }

  const isCompact = totalLength > 8
  const isAlphanumeric = pattern.source.includes('a-z') || pattern.source.includes('A-Z')

  let currentIndex = 0

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5 sm:gap-2 justify-center", className)}>
      {groups.map((groupLen, groupIdx) => {
        const groupInputs = []
        for (let i = 0; i < groupLen; i++) {
          const index = currentIndex
          const val = internalValue[index] || ''
          groupInputs.push(
            <Input
              key={index}
              ref={(el) => { inputRefs.current[index] = el }}
              type="text"
              inputMode={isAlphanumeric ? "text" : "numeric"}
              autoComplete="one-time-code"
              value={val}
              onChange={(e) => handleChange(e, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={handlePaste}
              disabled={disabled}
              hasError={hasError}
              isSuccess={isSuccess}
              inputSize={isCompact ? "sm" : "lg"}
              className={cn(
                isCompact ? "h-11 w-9" : "h-14 w-12"
              )}
              inputClassName={cn(
                "text-center font-medium px-0",
                isCompact ? "text-xl" : "text-3xl",
                inputClassName
              )}
            />
          )
          currentIndex++
        }

        return (
          <React.Fragment key={`group-${groupIdx}`}>
            <div className="flex items-center gap-1.5 sm:gap-2">
              {groupInputs}
            </div>
            {groupIdx < groups.length - 1 && (
              <span className="text-[color:var(--color-muted-foreground)] font-bold px-0.5">-</span>
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

