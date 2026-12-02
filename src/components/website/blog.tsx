import * as React from 'react'
import { cn } from '../../lib/utils'
import { Icon } from '../../lib/icon/engine'
import { Button } from '../ui/button'
import { Avatar } from '../ui/avatar'
import { FormatDate } from '../ui/format-date'
import { sanitizeHtml } from '../../lib/sanitize/sanitizeHtml'

export interface BlogAuthor {
  name: string
  avatar?: string
  role?: string
}

export interface BlogStats {
  likes?: number
  comments?: number
  views?: number
  shares?: number
}

export interface BlogItemData {
  id: string
  title: string
  excerpt?: string
  content?: React.ReactNode // Full content for single post
  slug?: string
  coverImage?: string
  images?: string[] // Optional array of images for gallery type posts
  date: string | Date
  readTime?: string
  category?: string
  tags?: string[]
  author?: BlogAuthor
  stats?: BlogStats
  attributes?: React.ReactNode // Custom attributes like ratings or other buttons
}

export function renderBlogStats(stats?: BlogStats) {
  if (!stats) return null;
  return (
    <div className="flex items-center gap-3">
      {stats.likes !== undefined && (
        <span className="flex items-center gap-1 cursor-pointer hover:text-[color:var(--color-primary)] transition-colors" title="Likes">
          <Icon name="heart" size={14} /> <span className="text-xs">{stats.likes}</span>
        </span>
      )}
      {stats.comments !== undefined && (
        <span className="flex items-center gap-1 cursor-pointer hover:text-[color:var(--color-primary)] transition-colors" title="Comments">
          <Icon name="messageCircle" size={14} /> <span className="text-xs">{stats.comments}</span>
        </span>
      )}
      {stats.views !== undefined && (
        <span className="flex items-center gap-1 cursor-pointer hover:text-[color:var(--color-primary)] transition-colors" title="Views">
          <Icon name="eye" size={14} /> <span className="text-xs">{stats.views}</span>
        </span>
      )}
      {stats.shares !== undefined && (
        <span className="flex items-center gap-1 cursor-pointer hover:text-[color:var(--color-primary)] transition-colors" title="Shares">
          <Icon name="share2" size={14} /> <span className="text-xs">{stats.shares}</span>
        </span>
      )}
    </div>
  )
}

export interface BlogListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  posts: BlogItemData[]
  template?: 'list' | 'grid' | 'gallery' | 'custom' | ((post: BlogItemData, index: number) => React.ReactNode) | (string & {})
  columns?: 1 | 2 | 3 | 4
  limit?: number
  hasMore?: boolean
  onLoadMore?: () => void
  onPostClick?: (post: BlogItemData) => void
  /** Custom render function per-item -- diteruskan ke BlogListCustom saat `template` diisi
   *  fungsi. Sebelumnya BlogListCustom sudah menerima prop ini tapi tidak pernah
   *  dideklarasikan di sini (gap 2026-08-13). */
  renderItem?: (post: BlogItemData, index: number) => React.ReactNode
}

import { BlogListGrid } from './blog/blog-list-grid'
import { BlogListList } from './blog/blog-list-list'
import { BlogListGallery } from './blog/blog-list-gallery'
import { BlogListCustom } from './blog/blog-list-custom'

export function BlogList({
  template = 'grid',
  hasMore,
  onLoadMore,
  className,
  ...props
}: BlogListProps) {
  
  if (props.posts.length === 0) {
    return (
      <div className={cn("py-12 text-center text-[color:var(--color-muted-foreground)]", className)} {...props}>
        Belum ada artikel.
      </div>
    )
  }

  const renderContent = () => {
    // If template is a function, treat it as a custom render item
    if (typeof template === 'function') {
      return <BlogListCustom renderItem={template} className={className} {...props} />
    }

    switch (template) {
      case 'list':
        return <BlogListList className={className} {...props} />
      case 'gallery':
        return <BlogListGallery className={className} {...props} />
      case 'custom':
        // Fallback for string 'custom' without a function
        return <BlogListCustom className={className} {...props} />
      case 'grid':
      default:
        // Try to load custom template if provided as string
        if (typeof template === 'string' && !['grid', 'list', 'gallery', 'custom'].includes(template)) {
          console.warn(`Template ${template} not found in BlogList built-ins. Make sure you have implemented it.`)
        }
        return <BlogListGrid className={className} {...props} />
    }
  }

  if (hasMore && onLoadMore) {
    return (
      <div className={cn("space-y-8", className)}>
        {renderContent()}
        <div className="flex justify-center pt-4">
          <Button variant="outline" onClick={onLoadMore}>Load More</Button>
        </div>
      </div>
    )
  }

  return renderContent()
}

export type BlogElement = 'header' | 'image' | 'content' | 'tags' | 'author' | 'stats'

export interface BlogPostProps extends React.HTMLAttributes<HTMLDivElement> {
  post: BlogItemData
  template?: 'hero' | 'sidebar' | 'minimal' | 'custom'
  templateOrder?: BlogElement[]
}

export function BlogPost({
  post,
  template = 'minimal',
  templateOrder = ['header', 'image', 'content', 'stats', 'author', 'tags'],
  className,
  ...props
}: BlogPostProps) {
  // Disanitasi (2026-08-18, audit PLAN_KIT_TRINITY_HARDENING § Fase 2) --
  // `post.content` string BISA datang dari CMS/user submission, sebelumnya
  // dirender mentah tanpa sanitasi apa pun (celah XSS nyata, beda dari
  // `blockDef.html` di DynamicLayout yang memang "trusted by design").
  const contentNode = typeof post.content === 'string'
    ? <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }} />
    : post.content;

  // --- 1. HERO HEADER LAYOUT ---
  if (template === 'hero') {
    return (
      <article className={cn("w-full bg-[var(--color-background)] rounded-xl border border-[color:var(--color-border)] overflow-hidden", className)} {...props}>
        {post.coverImage && (
          <div className="w-full h-[50vh] min-h-[300px] relative bg-[var(--color-secondary)]">
            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center p-6">
              <div className="max-w-3xl mx-auto space-y-4">
                {post.category && (
                  <span className="inline-block bg-[var(--color-primary)] text-white text-xs font-bold uppercase px-3 py-1 rounded-full">
                    {post.category}
                  </span>
                )}
                <h1 className="text-3xl md:text-5xl font-extrabold text-white leading-tight">
                  {post.title}
                </h1>
                <div className="flex items-center justify-center gap-4 text-white/80 text-sm">
                  {post.author && <span>{post.author.name}</span>}
                  <span>&bull;</span>
                  <FormatDate value={post.date} format="date" />
                  {post.readTime && (
                    <>
                      <span>&bull;</span>
                      <span>{post.readTime}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        <div className="max-w-3xl mx-auto px-4 py-8 md:py-12">
          {contentNode}
        </div>
      </article>
    )
  }

  // --- 2. SIDEBAR LAYOUT ---
  if (template === 'sidebar') {
    return (
      <article className={cn("max-w-6xl mx-auto px-4 py-8 md:py-12 bg-[var(--color-background)] border border-[color:var(--color-border)] rounded-xl", className)} {...props}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
          <div className="md:col-span-8 lg:col-span-9 space-y-6 md:space-y-8">
            <header className="space-y-4">
              {post.category && (
                <span className="text-[color:var(--color-primary)] font-bold uppercase tracking-widest text-sm">
                  {post.category}
                </span>
              )}
              <h1 className="text-3xl md:text-5xl font-bold text-[color:var(--color-foreground)] leading-tight">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="text-lg md:text-xl text-[color:var(--color-muted-foreground)] leading-relaxed">
                  {post.excerpt}
                </p>
              )}
            </header>
            
            {post.coverImage && (
              <div className="w-full aspect-video rounded-2xl overflow-hidden bg-[var(--color-secondary)]">
                <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
              </div>
            )}
            
            <div className="prose prose-zinc dark:prose-invert max-w-none text-[color:var(--color-foreground)]">
              {contentNode}
            </div>
          </div>
          
          <aside className="md:col-span-4 lg:col-span-3">
            <div className="sticky top-24 space-y-8">
              {post.author && (
                <div className="p-5 md:p-6 rounded-2xl bg-[var(--color-secondary)] border border-[color:var(--color-border)]">
                  <h3 className="font-semibold text-[color:var(--color-foreground)] mb-4 text-sm uppercase tracking-wider">Tentang Penulis</h3>
                  <div className="flex items-center gap-4 mb-4">
                    {post.author && (
                      <Avatar 
                        src={post.author.avatar} 
                        initials={post.author.name.substring(0, 2).toUpperCase()} 
                        size="lg" 
                        className="md:w-16 md:h-16 w-12 h-12"
                      />
                    )}
                    <div>
                      <div className="font-bold text-[color:var(--color-foreground)]">{post.author.name}</div>
                      {post.author.role && <div className="text-xs md:text-sm text-[color:var(--color-muted-foreground)]">{post.author.role}</div>}
                    </div>
                  </div>
                  <Button variant="outline" className="w-full text-xs" size="sm">Ikuti Penulis</Button>
                </div>
              )}
              
              <div>
                <h3 className="font-semibold text-[color:var(--color-foreground)] mb-4 text-sm uppercase tracking-wider">Detail Artikel</h3>
                <ul className="space-y-3 text-sm text-[color:var(--color-muted-foreground)]">
                  <li className="flex justify-between items-center border-b border-[color:var(--color-border)] pb-2">
                    <span>Diterbitkan</span>
                    <span className="text-[color:var(--color-foreground)]"><FormatDate value={post.date} format="date" /></span>
                  </li>
                  {post.readTime && (
                    <li className="flex justify-between items-center border-b border-[color:var(--color-border)] pb-2">
                      <span>Waktu Baca</span>
                      <span className="text-[color:var(--color-foreground)]">{post.readTime}</span>
                    </li>
                  )}
                </ul>
              </div>
              
              {post.tags && post.tags.length > 0 && (
                <div>
                  <h3 className="font-semibold text-[color:var(--color-foreground)] mb-4 text-sm uppercase tracking-wider">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map(tag => (
                      <span key={tag} className="px-3 py-1 bg-[var(--color-muted)] text-[color:var(--color-foreground)] text-xs rounded-full cursor-pointer hover:bg-[var(--color-primary)] hover:text-white transition-colors">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </article>
    )
  }

  // --- 3. MINIMAL CENTERED LAYOUT (Medium-like) ---
  if (template === 'minimal') {
    return (
      <article className={cn("max-w-3xl mx-auto px-4 py-8 md:py-16 bg-[var(--color-background)] border border-[color:var(--color-border)] rounded-xl", className)} {...props}>
        <header className="mb-8 md:mb-10 text-center space-y-4 md:space-y-6">
          <h1 className="text-3xl md:text-5xl font-extrabold text-[color:var(--color-foreground)] leading-tight">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="text-lg md:text-xl text-[color:var(--color-muted-foreground)] font-serif italic">
              {post.excerpt}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4 text-xs md:text-sm text-[color:var(--color-muted-foreground)] pt-6 border-t border-[color:var(--color-border)]">
            {post.author && (
              <div className="flex items-center gap-2">
                {post.author && (
                  <Avatar 
                    src={post.author.avatar} 
                    initials={post.author.name.substring(0, 2).toUpperCase()} 
                    size="default" 
                    className="w-6 h-6 md:w-8 md:h-8"
                  />
                )}
                <span className="font-medium text-[color:var(--color-foreground)]">{post.author.name}</span>
              </div>
            )}
            <span>&bull;</span>
            <FormatDate value={post.date} format="date" />
            {post.readTime && (
              <>
                <span>&bull;</span>
                <span>{post.readTime}</span>
              </>
            )}
            {post.stats && (
              <>
                <span>&bull;</span>
                {renderBlogStats(post.stats)}
              </>
            )}
          </div>
        </header>

        {post.coverImage && (
          <figure className="mb-8 md:mb-12 rounded-xl overflow-hidden bg-[var(--color-secondary)]">
            <img src={post.coverImage} alt={post.title} className="w-full h-auto" />
          </figure>
        )}

        <div className="prose prose-base md:prose-lg prose-zinc dark:prose-invert max-w-none font-serif leading-loose text-[color:var(--color-foreground)]">
          {contentNode}
        </div>
        
        {post.tags && post.tags.length > 0 && (
          <div className="mt-12 pt-8 border-t border-[color:var(--color-border)] flex flex-wrap gap-2">
            {post.tags.map(tag => (
              <span key={tag} className="text-[color:var(--color-muted-foreground)] text-xs md:text-sm">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </article>
    )
  }

  // --- 4. CUSTOM / DYNAMIC LAYOUT ---
  if (template === 'custom') {
    const renderElement = (type: BlogElement) => {
      switch (type) {
        case 'header':
          return (
            <header key="header" className="space-y-4">
              {post.category && (
                <span className="text-[color:var(--color-primary)] font-bold uppercase tracking-widest text-sm">
                  {post.category}
                </span>
              )}
              <h1 className="text-3xl md:text-5xl font-bold text-[color:var(--color-foreground)] leading-tight">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="text-lg md:text-xl text-[color:var(--color-muted-foreground)]">
                  {post.excerpt}
                </p>
              )}
              <div className="flex items-center gap-2 text-xs md:text-sm text-[color:var(--color-muted-foreground)] pt-2">
                <FormatDate value={post.date} format="date" />
                {post.readTime && (
                  <>
                    <span>&bull;</span>
                    <span>{post.readTime}</span>
                  </>
                )}
              </div>
            </header>
          )
        case 'image':
          if (!post.coverImage && (!post.images || post.images.length === 0)) return null;
          return (
            <figure key="image" className="rounded-xl overflow-hidden bg-[var(--color-secondary)]">
              {post.coverImage && <img src={post.coverImage} alt={post.title} className="w-full h-auto" />}
              {post.images && post.images.length > 0 && !post.coverImage && (
                <img src={post.images[0]} alt={post.title} className="w-full h-auto" />
              )}
            </figure>
          )
        case 'content':
          if (!post.content) return null;
          return (
            <div key="content" className="prose prose-base md:prose-lg prose-zinc dark:prose-invert max-w-none text-[color:var(--color-foreground)]">
              {contentNode}
            </div>
          )
        case 'tags':
          if (!post.tags || post.tags.length === 0) return null;
          return (
            <div key="tags" className="flex flex-wrap gap-2">
              {post.tags.map(tag => (
                <span key={tag} className="px-3 py-1 bg-[var(--color-muted)] text-[color:var(--color-foreground)] text-xs rounded-full cursor-pointer hover:bg-[var(--color-primary)] hover:text-white transition-colors">
                  {tag}
                </span>
              ))}
            </div>
          )
        case 'author':
          if (!post.author) return null;
          return (
            <div key="author" className="flex items-center gap-4 p-4 rounded-xl bg-[var(--color-secondary)] border border-[color:var(--color-border)]">
              <Avatar 
                src={post.author.avatar} 
                initials={post.author.name.substring(0, 2).toUpperCase()} 
                size="lg" 
              />
              <div>
                <div className="font-bold text-[color:var(--color-foreground)]">{post.author.name}</div>
                {post.author.role && <div className="text-xs text-[color:var(--color-muted-foreground)]">{post.author.role}</div>}
              </div>
            </div>
          )
        case 'stats':
          if (!post.stats && !post.attributes) return null;
          return (
            <div key="stats" className="flex items-center gap-4 py-4 border-t border-b border-[color:var(--color-border)]">
              {post.stats && renderBlogStats(post.stats)}
              {post.attributes && <div className="flex items-center gap-2">{post.attributes}</div>}
            </div>
          )
        default:
          return null
      }
    }

    return (
      <article className={cn("max-w-4xl mx-auto px-4 py-8 md:py-12 bg-[var(--color-background)] rounded-xl space-y-8", className)} {...props}>
        {templateOrder.map((type) => renderElement(type))}
      </article>
    )
  }

  return null
}

