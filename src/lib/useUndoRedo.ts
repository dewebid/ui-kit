import { useCallback, useRef, useState } from 'react'

/**
 * History undo/redo GENERIK -- snapshot array + pointer, dipakai Layout Builder & Color
 * Engine (dan Engine lain nanti). Scope PER-SESI EDITING, bukan persistence: history di
 * reset tiap reload halaman/remount komponen (state React biasa, TIDAK ditulis ke
 * localStorage/JSON). Begitu user "Save" (Simpan sebagai Preset / commit ke config JSON),
 * itu jadi checkpoint PERMANEN terpisah dari history sesi ini -- undo/redo tidak pernah
 * menyentuh file config, cuma state di memory selama sesi berjalan.
 *
 * `push()` BUKAN dipanggil tiap kali value berubah sedikit (mis. tiap pixel drag-resize)
 * -- consumer yang menentukan KAPAN commit ke history (biasanya di titik "commit selesai",
 * bukan "sedang live-preview"), supaya 1 aksi user (1 resize, 1 drag, 1 ganti warna) = 1
 * entry history, bukan puluhan entry per gerakan mouse.
 */
export function useUndoRedo<T>(initial: T) {
  const [history, setHistory] = useState<T[]>([initial])
  const [pointer, setPointer] = useState(0)
  // Ref-mirror supaya push() bisa baca pointer/history TERKINI tanpa jadi dependency
  // useCallback (sama pola ref-mirrored state yang dipakai useBlockDrag/useSectionDrag).
  const historyRef = useRef(history)
  const pointerRef = useRef(pointer)
  historyRef.current = history
  pointerRef.current = pointer

  const push = useCallback((next: T) => {
    const trimmed = historyRef.current.slice(0, pointerRef.current + 1)
    const nextHistory = [...trimmed, next]
    setHistory(nextHistory)
    setPointer(nextHistory.length - 1)
  }, [])

  const undo = useCallback((): T | undefined => {
    if (pointerRef.current <= 0) return undefined
    const nextPointer = pointerRef.current - 1
    setPointer(nextPointer)
    return historyRef.current[nextPointer]
  }, [])

  const redo = useCallback((): T | undefined => {
    if (pointerRef.current >= historyRef.current.length - 1) return undefined
    const nextPointer = pointerRef.current + 1
    setPointer(nextPointer)
    return historyRef.current[nextPointer]
  }, [])

  /** Reset history ke 1 snapshot -- dipakai saat ganti preset/dokumen lain (histori lama
   * tidak relevan lagi, bukan bagian dari editing session yang sama). */
  const reset = useCallback((value: T) => {
    setHistory([value])
    setPointer(0)
  }, [])

  return {
    push,
    undo,
    redo,
    reset,
    canUndo: pointer > 0,
    canRedo: pointer < history.length - 1,
  }
}
