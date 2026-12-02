import { cn } from '../../../lib/utils'
import { FormatDate } from '../../ui/format-date'
import { type BlogListProps, renderBlogStats } from '../blog'

export function BlogListGallery({ 
  posts, 
  limit, 
  onPostClick,
  className,
  ...props 
}: BlogListProps) {
  const displayedPosts = limit ? posts.slice(0, limit) : posts;

  return (
    <div className={cn("columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4", className)} {...props}>
      {displayedPosts.map((post, idx) => (
        <div 
          key={post.id}
          onClick={() => onPostClick?.(post)}
          className={cn(
            "group relative overflow-hidden rounded-2xl cursor-pointer bg-[var(--color-secondary)] break-inside-avoid w-full"
          )}
          style={{ aspectRatio: idx % 4 === 0 ? '1/1' : idx % 3 === 0 ? '4/5' : idx % 2 === 0 ? '16/9' : '3/4' }}
        >
          {post.coverImage && (
            <img 
              src={post.coverImage} 
              alt={post.title} 
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-6">
            {post.category && (
              <span className="text-[color:var(--color-primary)] text-xs font-bold uppercase tracking-wider mb-2">
                {post.category}
              </span>
            )}
            <h3 className={cn("font-bold text-white leading-tight mb-2", idx % 4 === 0 ? "text-2xl" : "text-lg")}>
              {post.title}
            </h3>
            <div className="flex items-center gap-3 text-xs text-white/70">
              {post.author && <span>{post.author.name}</span>}
              <FormatDate value={post.date} format="date" className="flex-1" />
              {post.stats && renderBlogStats(post.stats)}
              {post.attributes && (
                <div className="flex items-center gap-2">
                  {post.attributes}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

