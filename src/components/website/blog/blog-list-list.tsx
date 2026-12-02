import { cn } from '../../../lib/utils'
import { Icon } from '../../../lib/icon/engine'
import { FormatDate } from '../../ui/format-date'
import { type BlogListProps, renderBlogStats } from '../blog'

export function BlogListList({
  posts,
  limit,
  onPostClick,
  className,
  ...props
}: BlogListProps) {
  const displayedPosts = limit ? posts.slice(0, limit) : posts;

  return (
    <div className={cn("flex flex-col gap-1", className)} {...props}>
      {displayedPosts.map(post => (
        <div
          key={post.id}
          onClick={() => onPostClick?.(post)}
          className="group flex flex-col md:flex-row md:items-center justify-between py-3 px-4 rounded-lg hover:bg-[var(--color-muted)] cursor-pointer transition-colors gap-3"
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="shrink-0 text-[color:var(--color-muted-foreground)] group-hover:text-[color:var(--color-foreground)] transition-colors">
              <Icon name="fileText" size={18} />
            </div>
            <h3 className="font-medium text-[color:var(--color-foreground)] truncate">{post.title}</h3>
          </div>
          <div className="flex items-center gap-4 shrink-0 text-sm text-[color:var(--color-muted-foreground)]">
            {post.stats && renderBlogStats(post.stats)}
            {post.attributes && (
              <div className="flex items-center gap-2 mr-2">
                {post.attributes}
              </div>
            )}
            {post.author && <span className="hidden md:inline">{post.author.name}</span>}
            <FormatDate value={post.date} format="date" />
          </div>
        </div>
      ))}
    </div>
  )
}

