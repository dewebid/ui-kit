import * as React from 'react'
import { useState } from 'react'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { ButtonIcon } from '../ui/button-icon'
import { Badge } from '../ui/badge'
import { Input } from '../ui/input'
import { Avatar } from '../ui/avatar'
import { FormatDate } from '../ui/format-date'
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from '../ui/dropdown'
import { Icon } from '../../lib/icon/engine'

export interface CommentAuthor {
  name: string
  avatar?: string
  role?: string
}

export interface CommentItemData {
  id: string
  author: CommentAuthor
  date: string | Date
  content: string
  isLiked?: boolean
  isDisliked?: boolean
  likesCount?: number
  replies?: CommentItemData[]
}

export interface CommentListProps extends React.HTMLAttributes<HTMLDivElement> {
  comments: CommentItemData[]
  onReplySubmit?: (commentId: string, content: string) => void
  onLikeClick?: (commentId: string, type: 'like' | 'dislike') => void
}

export function CommentLikes({ 
  likes = 0, 
  isLiked, 
  isDisliked, 
  onLike, 
  onDislike,
  onReply,
  className,
  ...props
}: { 
  likes?: number
  isLiked?: boolean
  isDisliked?: boolean
  onLike?: () => void
  onDislike?: () => void
  onReply?: () => void
} & React.HTMLAttributes<HTMLDivElement>) {
  const [animatingLike, setAnimatingLike] = React.useState(false)
  const [animatingDislike, setAnimatingDislike] = React.useState(false)

  const handleLike = () => {
    if (!isLiked) {
      setAnimatingLike(true)
      setTimeout(() => setAnimatingLike(false), 400)
    }
    onLike?.()
  }

  const handleDislike = () => {
    if (!isDisliked) {
      setAnimatingDislike(true)
      setTimeout(() => setAnimatingDislike(false), 400)
    }
    onDislike?.()
  }
  return (
    <div className={cn("flex items-center gap-1", className)} {...props}>
      <button
        type="button"
        onClick={handleLike}
        className="relative flex items-center justify-center p-1.5 rounded-full transition-colors focus:outline-none"
        aria-label="Like"
      >
        <div className="relative" style={{ animation: animatingLike ? 'fav-blossom 0.4s ease-out forwards' : 'none' }}>
          <Icon 
            name="thumbsUp" 
            size={16} 
            className={cn(isLiked ? "text-[color:var(--color-success)]" : "text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-success)]")} 
          />
          {animatingLike && (
            <>
              <div className="fav-particle" style={{ top: '50%', left: '50%', animation: 'fav-particle-burst-1 0.4s ease-out forwards' }} />
              <div className="fav-particle" style={{ top: '50%', left: '50%', animation: 'fav-particle-burst-2 0.4s ease-out forwards' }} />
              <div className="fav-particle" style={{ top: '50%', left: '50%', animation: 'fav-particle-burst-3 0.4s ease-out forwards' }} />
              <div className="fav-particle" style={{ top: '50%', left: '50%', animation: 'fav-particle-burst-4 0.4s ease-out forwards' }} />
            </>
          )}
        </div>
      </button>
      {likes > 0 && <span className="text-xs text-[color:var(--color-muted-foreground)] font-medium pr-1">{likes}</span>}
      <button
        type="button"
        onClick={handleDislike}
        className="relative flex items-center justify-center p-1.5 rounded-full transition-colors focus:outline-none"
        aria-label="Dislike"
      >
        <div className="relative" style={{ animation: animatingDislike ? 'fav-shatter 0.4s ease-in forwards' : 'none' }}>
          <Icon 
            name="thumbsDown" 
            size={16} 
            className={cn(isDisliked ? "text-[color:var(--color-danger)]" : "text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-danger)]")} 
          />
        </div>
      </button>
      <button
        onClick={onReply}
        className="text-xs font-medium text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-primary)] ml-2"
      >
        Balas
      </button>
    </div>
  )
}

export interface CommentItemProps extends React.HTMLAttributes<HTMLDivElement> {
  comment: CommentItemData
  onReplySubmit?: (commentId: string, content: string) => void
  onLikeClick?: (id: string, type: 'like' | 'dislike') => void
  level?: number
}

export function CommentItem({ 
  comment, 
  onReplySubmit, 
  onLikeClick,
  level = 0,
  className,
  ...props
}: CommentItemProps) {
  const [isReplying, setIsReplying] = useState(false)

  const isReply = level > 0

  return (
    <div className={cn("relative group", className)} {...props}>
      <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 relative">
        {/* Left Column: Avatar & Vertical Line */}
        <div className="flex flex-col items-center">
          <Avatar 
            src={comment.author.avatar} 
            initials={comment.author.name.substring(0, 2).toUpperCase()}
            size={isReply ? "sm" : "default"}
            className="shrink-0 relative z-10"
          />
          {/* Vertical line stops at the bottom of the parent's content */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="flex-1 w-px border-l-2 border-[color:var(--color-border)]/30 group-hover:border-[color:var(--color-border)] transition-colors duration-200"></div>
          )}
        </div>

        {/* Right Column: Author, Date, Content, Actions */}
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-[color:var(--color-foreground)] text-sm">{comment.author.name}</span>
            {comment.author.role && (
              <Badge variant="default" className="text-[10px] px-1.5 py-0 leading-tight">
                {comment.author.role}
              </Badge>
            )}
            <FormatDate
              value={comment.date}
              format="relative"
              className="text-xs text-[color:var(--color-muted-foreground)]" 
            />
          </div>
          
          <p className="text-sm text-[color:var(--color-foreground)] leading-relaxed whitespace-pre-wrap mb-2">{comment.content}</p>
          
          <CommentLikes 
            likes={comment.likesCount}
            isLiked={comment.isLiked}
            isDisliked={comment.isDisliked}
            onLike={() => onLikeClick?.(comment.id, 'like')}
            onDislike={() => onLikeClick?.(comment.id, 'dislike')}
            onReply={() => setIsReplying(!isReplying)}
          />

          {/* Inline Reply Form */}
          {isReplying && (
            <div className="mt-2 mb-4">
              <CommentForm 
                isReply
                replyToName={comment.author.name}
                onCancel={() => setIsReplying(false)}
                onSubmitComment={(content) => {
                  onReplySubmit?.(comment.id, content)
                  setIsReplying(false)
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Replies Container (Below Parent Grid) */}
      {comment.replies && comment.replies.length > 0 && (
        <div className={cn("relative", isReply ? "ml-[36px]" : "ml-[44px]")}>
          {comment.replies.map((reply, index) => {
            const isLast = index === comment.replies!.length - 1;
            return (
              <div key={reply.id} className="relative pt-2">
                {/* Lines Wrapper to prevent opacity buildup when overlapping */}
                <div className="absolute inset-0 pointer-events-none opacity-30 group-hover:opacity-100 transition-opacity duration-200 z-0">
                  {/* Vertical line segment to connect to next sibling */}
                  {!isLast && (
                    <div className={cn(
                      "absolute border-l-2 border-[color:var(--color-border)]",
                      isReply ? "left-[-25px]" : "left-[-29px]",
                      "top-0 bottom-0"
                    )} />
                  )}
                  {/* Horizontal curve to connect to this child */}
                  <div className={cn(
                    "absolute border-l-2 border-b-2 rounded-bl-xl border-[color:var(--color-border)]",
                    isReply ? "left-[-25px] w-[37px]" : "left-[-29px] w-[41px]",
                    "top-0 h-[20px]"
                  )} />
                </div>
                
                <div className="relative z-10">
                  <CommentItem 
                    comment={reply} 
                    level={level + 1}
                    onLikeClick={onLikeClick}
                    onReplySubmit={onReplySubmit}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function CommentsCount({ count, className, ...props }: { count: number } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("text-xl font-bold text-[color:var(--color-foreground)]", className)} {...props}>
      {count} Komentar
    </div>
  )
}

export function CommentSort({ 
  value = 'newest', 
  onChange, 
  className, 
  ...props 
}: { 
  value?: 'newest' | 'popular'
  onChange?: (val: 'newest' | 'popular') => void
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-center gap-2", className)} {...props}>
      <Icon name="listFilter" size={18} className="text-[color:var(--color-foreground)]" />
      <Dropdown align="start">
        <DropdownTrigger asChild>
          <button className="bg-transparent text-[color:var(--color-foreground)] text-sm font-semibold focus:outline-none cursor-pointer flex items-center gap-1 hover:text-[color:var(--color-primary)] transition-colors">
            {value === 'popular' ? 'Komentar teratas' : 'Terbaru dulu'}
          </button>
        </DropdownTrigger>
        <DropdownContent className="w-48">
          <DropdownItem 
            onClick={() => onChange?.('popular')} 
            className={value === 'popular' ? 'font-bold' : ''}
            icon={value === 'popular' ? 'check' : undefined}
          >
            Komentar teratas
          </DropdownItem>
          <DropdownItem 
            onClick={() => onChange?.('newest')} 
            className={value === 'newest' ? 'font-bold' : ''}
            icon={value === 'newest' ? 'check' : undefined}
          >
            Terbaru dulu
          </DropdownItem>
        </DropdownContent>
      </Dropdown>
    </div>
  )
}

export function CommentList({
  comments,
  onReplySubmit,
  onLikeClick,
  className,
  ...props
}: CommentListProps) {
  if (comments.length === 0) {
    return (
      <div className={cn("py-8 text-center text-[color:var(--color-muted-foreground)] text-sm", className)} {...props}>
        Jadilah yang pertama berkomentar.
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col", className)} {...props}>
      {comments.map(comment => (
        <CommentItem 
          key={comment.id} 
          comment={comment} 
          onReplySubmit={onReplySubmit}
          onLikeClick={onLikeClick}
        />
      ))}
    </div>
  )
}

export interface CommentFormProps extends React.HTMLAttributes<HTMLFormElement> {
  onSubmitComment?: (content: string) => void
  onCancel?: () => void
  isReply?: boolean
  replyToName?: string
  avatarUrl?: string
}

export function CommentForm({
  onSubmitComment,
  onCancel,
  isReply = false,
  replyToName,
  avatarUrl,
  className,
  ...props
}: CommentFormProps) {
  const [content, setContent] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (content.trim()) {
      onSubmitComment?.(content)
      setContent('')
      setIsFocused(false)
    }
  }

  const handleCancel = () => {
    setContent('')
    setIsFocused(false)
    onCancel?.()
  }

  const showActions = isFocused || content.trim().length > 0 || isReply

  return (
    <form onSubmit={handleSubmit} className={cn("flex gap-3", isReply ? "py-2" : "", className)} {...props}>
      {/* Avatar */}
      {!isReply && (
        <Avatar 
          src={avatarUrl}
          size="default"
          className="shrink-0"
        />
      )}

      <div className="flex-1 flex flex-col gap-1">
        <div className="relative flex items-center">
          <Input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsFocused(true)}
            placeholder={isReply ? `Balas ke ${replyToName || 'komentar'}...` : "Tambahkan komentar..."}
            className="pr-9"
          />
          {showActions && (
            <ButtonIcon 
              icon="smile"
              type="button" 
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 -translate-y-1/2 text-[color:var(--color-muted-foreground)] hover:text-[color:var(--color-foreground)] rounded-full h-7 w-7"
              aria-label="Insert emoticon"
            />
          )}
        </div>
        {showActions && (
          <div className="flex items-center justify-end mt-2">
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={handleCancel} className="rounded-full">Batal</Button>
              <Button type="submit" size="sm" disabled={!content.trim()} className="rounded-full px-4">
                {isReply ? "Balas" : "Komentar"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </form>
  )
}

