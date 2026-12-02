export interface SyntaxErrorItem {
  row: number // 0-indexed untuk Ace Editor
  column: number
  text: string
  type: 'error' | 'warning'
}

/**
 * Validasi sintaksis kode (kurung kurawal, titik dua CSS, tag HTML, format JSON)
 */
export function validateCodeSyntax(code: string, lang: string): SyntaxErrorItem[] {
  const errors: SyntaxErrorItem[] = []
  if (!code || !code.trim()) return errors

  const lines = code.split('\n')
  const l = (lang || '').toLowerCase().trim()

  // 1. Validasi format JSON
  if (l === 'json') {
    try {
      JSON.parse(code)
    } catch (err: any) {
      const msg = err.message || 'Format JSON tidak valid'
      let row = 0
      let col = 0
      const match = msg.match(/position\s+(\d+)/i) || msg.match(/line\s+(\d+)/i)
      if (match) {
        const pos = parseInt(match[1], 10)
        let count = 0
        for (let r = 0; r < lines.length; r++) {
          if (count + lines[r].length >= pos) {
            row = r
            col = Math.max(0, pos - count)
            break
          }
          count += lines[r].length + 1
        }
      }
      errors.push({
        row,
        column: col,
        text: `Format JSON tidak valid: ${msg.replace(/in JSON at position \d+/, '').trim()}`,
        type: 'error',
      })
      return errors
    }
  }

  // 2. Pemeriksaan Kurung Berpasangan (Braces {}, Parentheses (), Brackets [])
  // Mengabaikan karakter di dalam string quotes dan baris komentar
  const bracketStack: Array<{ char: string; row: number; col: number }> = []
  let inSingleQuote = false
  let inDoubleQuote = false
  let inBacktick = false
  let inBlockComment = false

  for (let r = 0; r < lines.length; r++) {
    const line = lines[r]
    let inLineComment = false

    for (let c = 0; c < line.length; c++) {
      const char = line[c]
      const nextChar = line[c + 1]
      const prevChar = line[c - 1]

      // Deteksi Komentar
      if (!inSingleQuote && !inDoubleQuote && !inBacktick) {
        if (!inBlockComment && char === '/' && nextChar === '/') {
          inLineComment = true
          break
        }
        if (!inBlockComment && char === '/' && nextChar === '*') {
          inBlockComment = true
          c++
          continue
        }
        if (inBlockComment && char === '*' && nextChar === '/') {
          inBlockComment = false
          c++
          continue
        }
      }

      if (inBlockComment || inLineComment) continue

      // Deteksi String Literal
      if (char === "'" && prevChar !== '\\' && !inDoubleQuote && !inBacktick) {
        inSingleQuote = !inSingleQuote
        continue
      }
      if (char === '"' && prevChar !== '\\' && !inSingleQuote && !inBacktick) {
        inDoubleQuote = !inDoubleQuote
        continue
      }
      if (char === '`' && prevChar !== '\\' && !inSingleQuote && !inDoubleQuote) {
        inBacktick = !inBacktick
        continue
      }

      if (inSingleQuote || inDoubleQuote || inBacktick) continue

      // Kurung Pembuka
      if (char === '{' || char === '(' || char === '[') {
        bracketStack.push({ char, row: r, col: c })
      }
      // Kurung Penutup
      else if (char === '}' || char === ')' || char === ']') {
        const expected: Record<string, string> = { '}': '{', ')': '(', ']': '[' }
        const matchingOpen = expected[char]
        const last = bracketStack[bracketStack.length - 1]

        if (!last) {
          errors.push({
            row: r,
            column: c,
            text: `Tanda penutup '${char}' berlebih atau tidak memiliki kurung pembuka.`,
            type: 'error',
          })
        } else if (last.char !== matchingOpen) {
          errors.push({
            row: r,
            column: c,
            text: `Tanda kurung tidak cocok: '${last.char}' ditutup oleh '${char}'.`,
            type: 'error',
          })
          bracketStack.pop()
        } else {
          bracketStack.pop()
        }
      }
    }
  }

  // Cek apakah ada kurung pembuka yang tidak ditutup
  if (bracketStack.length > 0) {
    const unclosed = bracketStack[bracketStack.length - 1]
    const names: Record<string, string> = {
      '{': 'Kurung kurawal "{"',
      '(': 'Kurung buka "("',
      '[': 'Kurung siku "["',
    }
    errors.push({
      row: unclosed.row,
      column: unclosed.col,
      text: `${names[unclosed.char] || unclosed.char} pada baris ${unclosed.row + 1} belum ditutup.`,
      type: 'error',
    })
  }

  // 3. Validasi Khusus CSS
  if (l === 'css' || (l === 'auto' && code.includes('{') && !code.includes('<'))) {
    let insideRule = false
    for (let r = 0; r < lines.length; r++) {
      const trimmed = lines[r].trim()
      if (trimmed.includes('{')) insideRule = true
      if (trimmed.includes('}')) insideRule = false

      if (insideRule && trimmed && !trimmed.startsWith('/*') && !trimmed.startsWith('//') && !trimmed.startsWith('@')) {
        // Cek deklarasi properti yang lupa titik dua (:)
        if (trimmed.endsWith(';') && !trimmed.includes(':') && !trimmed.includes('{') && !trimmed.includes('}')) {
          errors.push({
            row: r,
            column: 0,
            text: `Deklarasi CSS tidak valid: Properti tidak memiliki titik dua (:) sebelum nilai.`,
            type: 'error',
          })
        }
        // Cek properti kosong tanpa nilai (misal: "color: ;")
        if (trimmed.endsWith(';') && /^[a-zA-Z-]+\s*:\s*;$/.test(trimmed)) {
          errors.push({
            row: r,
            column: 0,
            text: `Nilai properti CSS tidak boleh kosong.`,
            type: 'error',
          })
        }
      }
    }
  }

  // 4. Validasi Khusus HTML (Tag Script & Style Berpasangan)
  if (l === 'html' || l === 'auto') {
    const scriptOpens = (code.match(/<script\b[^>]*>/gi) || []).length
    const scriptCloses = (code.match(/<\/script>/gi) || []).length
    if (scriptOpens !== scriptCloses) {
      errors.push({
        row: Math.max(0, lines.length - 1),
        column: 0,
        text: `Tag <script> tidak seimbang: ditemukan ${scriptOpens} tag pembuka dan ${scriptCloses} tag penutup.`,
        type: 'error',
      })
    }

    const styleOpens = (code.match(/<style\b[^>]*>/gi) || []).length
    const styleCloses = (code.match(/<\/style>/gi) || []).length
    if (styleOpens !== styleCloses) {
      errors.push({
        row: Math.max(0, lines.length - 1),
        column: 0,
        text: `Tag <style> tidak seimbang: ditemukan ${styleOpens} tag pembuka dan ${styleCloses} tag penutup.`,
        type: 'error',
      })
    }
  }

  return errors
}
