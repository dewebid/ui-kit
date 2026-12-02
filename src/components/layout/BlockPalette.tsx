import { GripVertical, Search } from 'lucide-react'
import type { BlockDefinition } from "../../index"
import { useState } from 'react'
import { Input } from "../../index"

interface BlockPaletteProps {
  blocks: Record<string, BlockDefinition>
  onStartPlaceDrag: (blockId: string) => (e: React.PointerEvent) => void
  placingBlockId?: string | null
}

/**
 * Tray block yang tersedia (default + custom dari Block Manager) -- sumber drag utk
 * MENEMPATKAN block baru ke Zone/Section, menggantikan tombol "+ Add Block" lama yang
 * auto-pick block index 0. User drag card yang SPESIFIK dia mau, bukan pilih dari
 * dropdown setelah block ke-insert secara acak.
 */
export function BlockPalette({ blocks, onStartPlaceDrag, placingBlockId }: BlockPaletteProps) {
  const [searchQuery, setSearchQuery] = useState('')
  
  const blockKeys = Object.keys(blocks).filter(key => 
    blocks[key].name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2">
        <span className="font-semibold text-[color:var(--color-text-color)] uppercase tracking-wider text-sm">Blocks Palette</span>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[color:var(--color-text-color)]" size={14} />
          <Input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari block..." 
            className="pl-8 h-8 text-sm"
          />
        </div>
      </div>
      <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto lg:max-h-[calc(100vh-120px)] pb-2 pr-2 custom-scrollbar">
        {blockKeys.map((key) => {
          const block = blocks[key]
          const isPlacing = placingBlockId === key
          return (
            <div
              key={key}
              data-palette-card
              className={`relative shrink-0 w-36 lg:w-full rounded-lg border border-[color:var(--color-border)] bg-[var(--color-background)] p-2 flex items-center justify-between gap-1.5 shadow-sm group transition-all duration-200 hover:border-indigo-400 ${isPlacing ? 'opacity-30 scale-95 z-10' : 'opacity-100 scale-100 z-0'}`}
            >
              {/* Invisible drag handle covering the whole card */}
              <div 
                onPointerDown={onStartPlaceDrag(key)}
                className="absolute inset-0 cursor-grab active:cursor-grabbing touch-none select-none z-10"
              />
              <div className="flex items-center gap-1.5 overflow-hidden">
                <GripVertical size={14} className="text-[color:var(--color-text-color)] group-hover:text-[color:var(--color-foreground)] shrink-0" />
                <span className="text-xs font-semibold text-[color:var(--color-foreground)] truncate">{block.name}</span>
              </div>
              <span className="text-[9px] font-semibold uppercase text-[color:var(--color-text-color)] shrink-0">
                {block.type === 'component' ? 'Cmp' : 'HTML'}
              </span>
            </div>
          )
        })}

        {blockKeys.length === 0 && (
          <p className="text-xs text-[color:var(--color-text-color)]">
            Belum ada block -- buat di <a href="/blocks" className="text-[color:var(--color-primary)] hover:underline">Block Manager</a>.
          </p>
        )}
      </div>
    </div>
  )
}

