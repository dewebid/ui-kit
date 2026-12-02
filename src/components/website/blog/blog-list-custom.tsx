import * as React from 'react'
import { cn } from '../../../lib/utils'
import type { BlogListProps } from '../blog'

export function BlogListCustom({ 
  posts, 
  columns = 3, 
  limit, 
  className,
  renderItem,
  ...props 
}: BlogListProps) {
  const displayedPosts = limit ? posts.slice(0, limit) : posts;

  if (!renderItem) return null;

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
      {displayedPosts.map((post, idx) => (
        <React.Fragment key={post.id}>
          {renderItem(post, idx)}
        </React.Fragment>
      ))}
    </div>
  )
}
