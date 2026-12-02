import { cn } from '../../../lib/utils'
import { Avatar } from '../../ui/avatar'
import { FormatDate } from '../../ui/format-date'
import { type BlogListProps, renderBlogStats } from '../blog'

export function BlogListGrid({ 
  posts, 
  columns = 3, 
  limit, 
  onPostClick,
  className,
  ...props 
}: BlogListProps) {
  const displayedPosts = limit ? posts.slice(0, limit) : posts;

  return (
    <div 
      className={cn(
        "grid gap-6",
        columns === 1 ? "grid-cols-1" :
        columns === 2 ? "grid-cols-1 md:grid-cols-2" :
        columns === 3 ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" :
        "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
        className
      )} 
      {...props}
    >
      {displayedPosts.map(post => (
        <div 
          key={post.id}
          onClick={() => onPostClick?.(post)}
          className="flex flex-col group cursor-pointer bg-[var(--color-card)] rounded-xl border border-[color:var(--color-border)] overflow-hidden hover:border-[color:var(--color-primary)] transition-all hover:shadow-md"
        >
          {post.coverImage && (
            <div className="w-full aspect-video overflow-hidden bg-[var(--color-secondary)] relative">
              <img 
                src={post.coverImage} 
                alt={post.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {post.category && (
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                  {post.category}
                </div>
              )}
            </div>
          )}
          <div className="p-5 flex flex-col flex-1">
            <div className="flex items-center gap-2 text-[11px] text-[color:var(--color-muted-foreground)] font-medium uppercase tracking-wider mb-2">
              <FormatDate value={post.date} format="date" />
              {post.readTime && (
                <>
                  <span className="opacity-50">&bull;</span>
                  <span>{post.readTime}</span>
                </>
              )}
            </div>
            <h3 className="font-bold text-lg text-[color:var(--color-foreground)] leading-tight mb-2 group-hover:text-[color:var(--color-primary)] transition-colors line-clamp-2">
              {post.title}
            </h3>
            {post.excerpt && (
              <p className="text-sm text-[color:var(--color-muted-foreground)] line-clamp-3 mb-4 flex-1">
                {post.excerpt}
              </p>
            )}
            {post.author && (
              <div className="flex items-center gap-2 mt-auto pt-4 border-t border-[color:var(--color-border)]">
                <Avatar 
                  src={post.author.avatar} 
                  initials={post.author.name.substring(0, 2).toUpperCase()} 
                  size="sm" 
                />
                <span className="text-xs font-medium text-[color:var(--color-foreground)] flex-1">{post.author.name}</span>
                {post.stats && renderBlogStats(post.stats)}
                {post.attributes && (
                  <div className="flex items-center gap-2">
                    {post.attributes}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

