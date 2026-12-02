import * as React from 'react'
import { cn } from '../../lib/utils'
import { Button } from './button'
import { Dropdown, DropdownTrigger, DropdownContent } from './dropdown'
import { Input } from './input'
import { Icon } from '../../lib/icon/engine'

export interface PaginationProps extends React.HTMLAttributes<HTMLDivElement> {
  page: number
  totalPages: number
  onPageChange?: (page: number) => void
  onPrevious: () => void
  onNext: () => void
  canPrevious?: boolean
  canNext?: boolean
  /** 
   * numbered (default): Menampilkan angka 1, 2, 3 dengan dropdown jump page. Cocok untuk Table/List.
   * simple: Hanya tombol Prev dan Next. Cocok untuk Calendar (bulan) atau Kanban.
   */
  mode?: 'numbered' | 'simple'
}

export const Pagination = React.forwardRef<HTMLDivElement, PaginationProps>(
  ({ className, page = 1, totalPages = 1, onPageChange, onPrevious, onNext, canPrevious, canNext, mode = 'numbered', ...props }, ref) => {
    const safePage = Number(page) || 1
    const safeTotalPages = Math.max(1, Number(totalPages) || 1)

    const [jumpOpen, setJumpOpen] = React.useState<string | false>(false)
    const [jumpValue, setJumpValue] = React.useState(safePage.toString())

    React.useEffect(() => {
      setJumpValue(safePage.toString())
    }, [safePage])

    // Generate page numbers with ellipses
    const getPages = () => {
      const pages: (number | string)[] = []
      
      const prevPage = safePage - 1
      const nextPage = safePage + 1
      
      if (prevPage > 1) {
        pages.push('...-left')
      }
      
      if (prevPage >= 1) {
        pages.push(prevPage)
      }
      
      pages.push(safePage)
      
      if (nextPage <= safeTotalPages) {
        pages.push(nextPage)
      }
      
      if (nextPage < safeTotalPages) {
        pages.push('...-right')
      }
      
      return pages
    }

    const pages = getPages()

    const handleJumpSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        const val = parseInt(jumpValue)
        if (!isNaN(val) && val >= 1 && val <= safeTotalPages) {
          onPageChange?.(val)
          setJumpOpen(false)
        } else {
          // Reset to current if invalid
          setJumpValue(safePage.toString())
        }
      }
    }
    
    React.useEffect(() => {
      const handleGlobalKeyDown = (e: KeyboardEvent) => {
        // Jangan trigger jika sedang mengetik di input, textarea, dll
        const activeTag = document.activeElement?.tagName
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return

        // Cegah spam jika ditahan
        if (e.repeat) return

        if (e.key === 'ArrowLeft') {
          const isPrevDisabled = canPrevious !== undefined ? !canPrevious : page <= 1
          if (!isPrevDisabled) {
            e.preventDefault()
            onPrevious()
          }
        } else if (e.key === 'ArrowRight') {
          const isNextDisabled = canNext !== undefined ? !canNext : page >= totalPages
          if (!isNextDisabled) {
            e.preventDefault()
            onNext()
          }
        }
      }

      window.addEventListener('keydown', handleGlobalKeyDown)
      return () => window.removeEventListener('keydown', handleGlobalKeyDown)
    }, [page, totalPages, canPrevious, canNext, onPrevious, onNext])

    return (
        <div 
          ref={ref} 
          className={cn("flex items-center gap-1", className)} 
          {...props}
        >
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-muted-foreground hover:text-foreground h-8 w-8 p-0"
            disabled={canPrevious !== undefined ? !canPrevious : page <= 1}
            onClick={onPrevious}
          >
            <Icon name="chevronLeft" size={16} />
          </Button>
          
          {mode === 'numbered' && pages.map((p) => {
            if (typeof p === 'string' && p.startsWith('...')) {
              return (
                <Dropdown key={p} open={jumpOpen === p} onOpenChange={(open) => setJumpOpen(open ? p : false)} side="top" align="end">
                  <DropdownTrigger asChild>
                    <span className="px-1 text-muted-foreground text-xs cursor-pointer hover:text-foreground">
                      ...
                    </span>
                  </DropdownTrigger>
                  <DropdownContent className="w-[120px] p-2">
                    <div className="space-y-2">
                      <p className="text-[11px] font-medium text-muted-foreground text-center">Ke halaman</p>
                      <Input 
                        type="number" 
                        min={1} 
                        max={totalPages}
                        value={jumpValue}
                        onChange={(e) => {
                          const val = e.target.value
                          if (val === '') {
                            setJumpValue('')
                            return
                          }
                          const num = parseInt(val, 10)
                          if (!isNaN(num)) {
                            if (num > totalPages) {
                              setJumpValue(totalPages.toString())
                            } else if (num < 1) {
                              setJumpValue('1')
                            } else {
                              setJumpValue(num.toString())
                            }
                          }
                        }}
                        onKeyDown={handleJumpSubmit}
                        placeholder={`1 - ${totalPages}`}
                        className="h-8 text-[13px]"
                        autoFocus
                      />
                      <p className="text-[10px] text-muted-foreground text-right">Tekan Enter ↵</p>
                    </div>
                  </DropdownContent>
                </Dropdown>
              )
            }
            
            const pageNumber = p as number
            const isActive = pageNumber === page
            
            if (isActive) {
              return (
                <Button
                  key={`page-${pageNumber}`}
                  variant="default"
                  size="sm"
                  className="w-8 p-0"
                >
                  {pageNumber}
                </Button>
              )
            }
  
            return (
              <Button
                key={`page-${pageNumber}`}
                variant="ghost"
                size="sm"
                className="w-8 p-0 text-muted-foreground hover:text-foreground"
                onClick={() => onPageChange?.(pageNumber)}
              >
                {pageNumber}
              </Button>
            )
          })}
  
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-muted-foreground hover:text-foreground h-8 w-8 p-0"
            disabled={canNext !== undefined ? !canNext : page >= totalPages}
            onClick={onNext}
          >
            <Icon name="chevronRight" size={16} />
          </Button>
        </div>
      )
  }
)
Pagination.displayName = "Pagination"
