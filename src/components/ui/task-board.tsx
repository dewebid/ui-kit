import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Kanban, KanbanColumn, KanbanCard } from './kanban'
import { Avatar, AvatarStack } from './avatar'
import { Badge } from './badge'
import { Button } from './button'
import { Icon } from '../../lib/icon/engine'
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from './dropdown'

export interface TaskCardData {
  id: string
  title: string
  priority: 'Tinggi' | 'Sedang' | 'Rendah' | string
  date: string
  assigneeInitials: string
}

export interface TaskColumnData {
  id: string
  title: string
  badge?: string
  cards: TaskCardData[]
}

export interface TaskBoardProps {
  /** The initial columns data */
  columns: TaskColumnData[]
  /** Callback fired when columns change (e.g. after drag and drop) */
  onChange?: (columns: TaskColumnData[]) => void
  /** Callback fired when the add card button is clicked */
  onAddCard?: (colId: string) => void
  /** Callback fired when a card's delete option is clicked */
  onDeleteCard?: (colId: string, cardId: string) => void
  /** Optional custom card renderer */
  renderCard?: (card: TaskCardData, col: TaskColumnData) => React.ReactNode
  /** Main container class */
  className?: string
}

export const TaskBoard: React.FC<TaskBoardProps> = ({
  columns: initialColumns,
  onChange,
  onAddCard,
  onDeleteCard,
  renderCard,
  className = "h-[500px] w-full border rounded-lg bg-slate-50/50"
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  
  // Local state for columns to allow immediate UI updates during drag
  const [columns, setColumns] = useState<TaskColumnData[]>(initialColumns)
  
  // Sync if props change
  useEffect(() => {
    setColumns(initialColumns)
  }, [initialColumns])

  const [draggedInfo, setDraggedInfo] = useState<{cardId: string, sourceColId: string} | null>(null)
  const [justDroppedId, setJustDroppedId] = useState<string | null>(null)
  const [pressedCardId, setPressedCardId] = useState<string | null>(null)
  const [dragPos, setDragPos] = useState<{x: number, y: number} | null>(null)
  const [dragOffset, setDragOffset] = useState({x: 0, y: 0})
  const [dragRect, setDragRect] = useState<{width: number, height: number} | null>(null)
  
  // To track the ultimate drop action so we can fire onChange correctly
  const [isDragging, setIsDragging] = useState(false)

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, cardId: string, sourceColId: string) => {
    e.dataTransfer.setData('cardId', cardId)
    e.dataTransfer.setData('sourceColId', sourceColId)
    
    // Transparent drag image
    const img = new Image()
    img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
    e.dataTransfer.setDragImage(img, 0, 0)
    
    const target = e.currentTarget
    const rect = target.getBoundingClientRect()
    setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top })
    setDragPos({ x: e.clientX, y: e.clientY })
    setDragRect({ width: rect.width, height: rect.height })
    
    setDraggedInfo({ cardId, sourceColId })
    setIsDragging(true)
  }

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.clientX === 0 && e.clientY === 0) return
    setDragPos({ x: e.clientX, y: e.clientY })
  }

  const handleDragOverContainer = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragPos({ x: e.clientX, y: e.clientY })
  }

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDraggedInfo(null)
    setPressedCardId(null)
    setDragPos(null)
    setDragRect(null)
    
    if (isDragging) {
      if (onChange) onChange(columns)
      setIsDragging(false)
    }
  }

  const handleDragOverCol = (e: React.DragEvent<HTMLDivElement>, targetColId: string) => {
    e.preventDefault()
    
    if (!draggedInfo) return
    if ((e.target as HTMLElement).closest('.kanban-card-wrapper') !== null) return

    setColumns(prev => {
      const newCols = [...prev]
      const sourceColIndex = newCols.findIndex(c => c.cards.some(card => card.id === draggedInfo.cardId))
      const targetColIndex = newCols.findIndex(c => c.id === targetColId)
      
      if (sourceColIndex === -1 || targetColIndex === -1) return prev
      
      const sourceCards = [...newCols[sourceColIndex].cards]
      const cardIndex = sourceCards.findIndex(c => c.id === draggedInfo.cardId)
      
      if (sourceColIndex === targetColIndex && cardIndex === sourceCards.length - 1) return prev

      const [movedCard] = sourceCards.splice(cardIndex, 1)
      const targetCards = sourceColIndex === targetColIndex ? sourceCards : [...newCols[targetColIndex].cards]
      
      targetCards.push(movedCard)

      newCols[sourceColIndex] = { ...newCols[sourceColIndex], cards: sourceCards, badge: String(sourceCards.length) }
      if (sourceColIndex !== targetColIndex) {
        newCols[targetColIndex] = { ...newCols[targetColIndex], cards: targetCards, badge: String(targetCards.length) }
      }
      return newCols
    })
  }

  const handleDragOverCard = (e: React.DragEvent<HTMLDivElement>, targetColId: string, targetCardId: string) => {
    e.preventDefault()
    e.stopPropagation()
    
    const target = e.currentTarget
    const rect = target.getBoundingClientRect()
    const isTopHalf = e.clientY < rect.top + rect.height / 2
    const position = isTopHalf ? 'before' : 'after'
    
    setDragPos({ x: e.clientX, y: e.clientY })

    if (!draggedInfo) return
    if (draggedInfo.cardId === targetCardId) return

    setColumns(prev => {
      const newCols = [...prev]
      const sourceColIndex = newCols.findIndex(c => c.cards.some(card => card.id === draggedInfo.cardId))
      const targetColIndex = newCols.findIndex(c => c.id === targetColId)
      
      if (sourceColIndex === -1 || targetColIndex === -1) return prev

      const sourceCards = [...newCols[sourceColIndex].cards]
      const cardIndex = sourceCards.findIndex(c => c.id === draggedInfo.cardId)
      const [movedCard] = sourceCards.splice(cardIndex, 1)

      const targetCards = sourceColIndex === targetColIndex ? sourceCards : [...newCols[targetColIndex].cards]
      
      const insertIndex = targetCards.findIndex(c => c.id === targetCardId)
      if (insertIndex !== -1) {
        const finalIndex = position === 'before' ? insertIndex : insertIndex + 1
        targetCards.splice(finalIndex, 0, movedCard)
      } else {
        targetCards.push(movedCard)
      }

      newCols[sourceColIndex] = { ...newCols[sourceColIndex], cards: sourceCards, badge: String(sourceCards.length) }
      if (sourceColIndex !== targetColIndex) {
        newCols[targetColIndex] = { ...newCols[targetColIndex], cards: targetCards, badge: String(targetCards.length) }
      }
      
      return newCols
    })
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    
    if (draggedInfo) {
      setJustDroppedId(draggedInfo.cardId)
      setTimeout(() => setJustDroppedId(null), 300)
    }

    setDraggedInfo(null)
    setDragRect(null)
    setPressedCardId(null)
    
    if (isDragging) {
      if (onChange) onChange(columns)
      setIsDragging(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    if (priority.toLowerCase() === 'tinggi' || priority.toLowerCase() === 'high') return 'bg-rose-100 text-rose-700 hover:bg-rose-100'
    if (priority.toLowerCase() === 'sedang' || priority.toLowerCase() === 'medium') return 'bg-amber-100 text-amber-700 hover:bg-amber-100'
    return 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
  }

  const defaultRenderCard = (card: TaskCardData, col: TaskColumnData) => (
    <KanbanCard 
      variant="modern"
      actionButton={
        <Dropdown>
          <DropdownTrigger asChild>
            <Button variant="ghost" size="icon" className="h-5 w-5 text-slate-400 hover:text-slate-700 hover:bg-slate-100">
              <Icon name="moreVertical" size={14} />
            </Button>
          </DropdownTrigger>
          <DropdownContent>
            <DropdownItem onClick={() => onDeleteCard && onDeleteCard(col.id, card.id)} className="text-red-600 focus:bg-red-50 focus:text-red-700">
              <Icon name="trash" className="mr-2 h-4 w-4" /> Hapus Kartu
            </DropdownItem>
          </DropdownContent>
        </Dropdown>
      }
    >
      <div className="flex justify-between items-center pr-6">
        <Badge className={`rounded-full px-2 py-0.5 border-0 font-medium text-[10px] ${getPriorityColor(card.priority)}`}>
          {card.priority}
        </Badge>
      </div>
      <h4 className="font-medium text-sm mt-1 mb-2 text-slate-800 pr-2">{card.title}</h4>
      <div className="flex justify-between items-center text-slate-500 text-xs font-medium">
        <div className="flex items-center gap-1.5">
          <Icon name="calendar" size={12} />
          <span>{card.date}</span>
        </div>
        {card.assigneeInitials && (
          <AvatarStack limit={1} size="xs">
            <Avatar initials={card.assigneeInitials} className="bg-blue-100 text-blue-700 border-white shadow-sm" />
          </AvatarStack>
        )}
      </div>
    </KanbanCard>
  )

  const cardRenderer = renderCard || defaultRenderCard

  return (
    <div 
      ref={containerRef}
      className={className}
      onDragOver={handleDragOverContainer}
    >
      <Kanban>
        {columns.map(col => (
          <div 
            key={col.id}
            onDragOver={(e) => handleDragOverCol(e, col.id)}
            onDragLeave={() => {}}
            onDrop={(e) => handleDrop(e)}
            className="h-full flex-1 min-w-[280px] flex flex-col transition-colors rounded-xl"
          >
            <KanbanColumn
              title={col.title}
              badge={col.badge}
              variant="modern"
              headerRight={<Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-slate-800"><Icon name="moreHorizontal" size={18} /></Button>}
            >
              <div className="flex-1 space-y-3">
                {col.cards.map(card => {
                  const isBeingDragged = draggedInfo?.cardId === card.id
                  const isJustDropped = justDroppedId === card.id
                  const isPressed = pressedCardId === card.id && !isBeingDragged
                  
                  return (
                    <React.Fragment key={card.id}>
                      <div
                        className={`kanban-card-wrapper transition-all duration-200 ${isBeingDragged ? 'rounded-2xl border-2 border-dashed border-zinc-300' : ''}`}
                        style={isBeingDragged ? { backgroundImage: 'repeating-linear-gradient(135deg, #fafafa, #fafafa 10px, #f4f4f5 10px, #f4f4f5 20px)' } : undefined}
                        draggable
                        onPointerDown={() => setPressedCardId(card.id)}
                        onPointerUp={() => setPressedCardId(null)}
                        onPointerLeave={() => setPressedCardId(null)}
                        onDragStart={(e) => handleDragStart(e, card.id, col.id)}
                        onDrag={(e) => handleDrag(e)}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => handleDragOverCard(e, col.id, card.id)}
                      >
                        <div 
                          className={`transition-all duration-300 cursor-grab active:cursor-grabbing ${isJustDropped ? 'animate-in zoom-in-95 fade-in-50 slide-in-from-top-2' : ''} ${isBeingDragged ? 'opacity-0' : ''}`}
                          style={
                            isPressed 
                              ? { boxShadow: '0 12px 24px -6px rgba(0, 0, 0, 0.4)', zIndex: 10, borderRadius: '1rem' }
                              : undefined
                          }
                        >
                          {cardRenderer(card, col)}
                        </div>
                      </div>
                    </React.Fragment>
                  )
                })}
              </div>

              {onAddCard && (
                <Button 
                  variant="ghost" 
                  className="w-full text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 justify-center gap-1.5"
                  onClick={() => onAddCard(col.id)}
                >
                  <Icon name="plus" size={16} />
                  Tambah Kartu
                </Button>
              )}
            </KanbanColumn>
          </div>
        ))}
      </Kanban>
      
      {draggedInfo && dragPos && typeof document !== 'undefined' && createPortal(
        <div 
          style={{
            position: 'fixed',
            left: dragPos.x - dragOffset.x,
            top: dragPos.y - dragOffset.y,
            width: dragRect ? `${dragRect.width}px` : '280px',
            height: dragRect ? `${dragRect.height}px` : 'auto',
            pointerEvents: 'none',
            zIndex: 999999,
            opacity: 1
          }}
        >
          <div className="w-full h-full" style={{ boxShadow: '0 12px 24px -6px rgba(0, 0, 0, 0.4)', borderRadius: '1rem' }}>
          {(() => {
            const sourceCol = columns.find(c => c.id === draggedInfo.sourceColId)
            const draggedCard = sourceCol?.cards.find(c => c.id === draggedInfo.cardId)
            if (!draggedCard) return null
            
            return cardRenderer(draggedCard, sourceCol!)
          })()}
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
