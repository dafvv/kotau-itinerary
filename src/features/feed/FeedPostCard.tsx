import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Route,
  Share2,
  Trash2,
} from 'lucide-react'
import type { FeedPost } from '@/lib/api/feed'
import { useAuth } from '@/features/auth/useAuth'
import { handleImageError } from '@/lib/imageFallback'
import { Badge, Card, useToast } from '@/components/ui'
import { LikeButton } from './LikeButton'
import { FollowButton } from './FollowButton'

interface FeedPostCardProps {
  post: FeedPost
  onToggleLike: (postId: string) => void
  onDeletePost?: (postId: string) => void
}

function formatRelativeTime(isoDate: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000))
  if (diffSec < 60) return 'Baru saja'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin} mnt lalu`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour} jam lalu`
  const diffDay = Math.floor(diffHour / 24)
  if (diffDay < 7) return `${diffDay} hari lalu`
  return new Date(isoDate).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function FeedPostCard({
  post,
  onToggleLike,
  onDeletePost,
}: FeedPostCardProps) {
  const { user } = useAuth()
  const { toast } = useToast()

  const authorUsername = post.author?.username || 'traveler'
  const authorName = post.author?.full_name || `@${authorUsername}`
  const isOwner = user?.id === post.author_id

  const handleShare = async () => {
    const url = `${window.location.origin}/feed/${post.id}`
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Tautan postingan disalin.')
    } catch {
      toast.info('Salin tautan dari bilah alamat.')
    }
  }

  return (
    <Card padding="md" className="space-y-4 shadow-xs">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <Link to={`/profile/${authorUsername}`} className="flex items-center gap-3 min-w-0 group">
          <div className="w-10 h-10 rounded-full bg-pastel-sky border border-pastel-sky-border text-pastel-sky-ink font-semibold text-sm flex items-center justify-center shrink-0 overflow-hidden">
            {post.author?.avatar_url ? (
              <img
                src={post.author.avatar_url}
                alt={authorName}
                className="w-full h-full object-cover"
              />
            ) : (
              authorName.charAt(0).toUpperCase()
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-ink-900 truncate group-hover:text-primary-700 transition-colors">
                {authorName}
              </span>
              {post.author?.is_verified && (
                <CheckCircle2 size={14} className="text-primary-600 shrink-0" />
              )}
            </div>
            <p className="text-xs text-ink-500 truncate">
              @{authorUsername} • {formatRelativeTime(post.created_at)}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          {isOwner && onDeletePost ? (
            <button
              type="button"
              onClick={() => onDeletePost(post.id)}
              className="text-ink-400 hover:text-error p-2 rounded-full hover:bg-pastel-blush transition-colors cursor-pointer shrink-0"
              aria-label="Hapus postingan"
            >
              <Trash2 size={15} strokeWidth={1.85} />
            </button>
          ) : post.author?.id ? (
            <FollowButton
              targetUserId={post.author.id}
              targetUsername={authorUsername}
              size="sm"
            />
          ) : null}
        </div>
      </div>

      {/* Caption */}
      <p className="text-[15px] text-ink-800 leading-relaxed whitespace-pre-line">
        {post.content}
      </p>

      {/* Optional City / POI chips */}
      {(post.city || post.poi) && (
        <div className="flex flex-wrap items-center gap-2">
          {post.city && (
            <Badge variant="sky">
              <MapPin size={11} strokeWidth={1.9} />
              <span>{post.city}</span>
            </Badge>
          )}
          {post.poi && (
            <Link to={`/explore?poi=${post.poi.id}`}>
              <Badge variant="peach" className="hover:opacity-90 transition-opacity">
                <MapPin size={11} strokeWidth={1.9} />
                <span>{post.poi.name}</span>
              </Badge>
            </Link>
          )}
        </div>
      )}

      {/* Gallery */}
      {post.image_urls.length > 0 && (
        <Link
          to={`/feed/${post.id}`}
          className={`grid gap-2.5 overflow-hidden rounded-2xl ${
            post.image_urls.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {post.image_urls.slice(0, 4).map((url, idx) => (
            <div
              key={`${post.id}-img-${idx}`}
              className="aspect-[16/10] bg-surface-subtle overflow-hidden rounded-2xl border border-ink-200/75"
            >
              <img
                src={url}
                alt={`Foto perjalanan ${idx + 1}`}
                referrerPolicy="no-referrer"
                onError={handleImageError}
                className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                loading="lazy"
              />
            </div>
          ))}
        </Link>
      )}

      {/* Attached Itinerary */}
      {post.itinerary && (
        <Link
          to={`/itinerary/${post.itinerary.id}`}
          className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-pastel-sky/45 border border-pastel-sky-border hover:bg-pastel-sky/75 transition-colors group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-surface-card text-pastel-sky-ink border border-pastel-sky-border flex items-center justify-center shrink-0">
              <Route size={16} strokeWidth={1.85} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold font-ui-round text-pastel-sky-ink">
                Rute Perjalanan
              </p>
              <p className="text-sm font-semibold text-ink-900 truncate group-hover:text-primary-700 transition-colors">
                {post.itinerary.title}
              </p>
            </div>
          </div>
          <span className="h-8 px-3 rounded-full bg-surface-card border border-pastel-sky-border inline-flex items-center text-xs font-semibold font-ui-round text-pastel-sky-ink shrink-0">
            Lihat Rute →
          </span>
        </Link>
      )}

      {/* Actions Bar */}
      <div className="pt-3 border-t border-ink-200/70 flex items-center gap-2 text-xs font-medium text-ink-600">
        <LikeButton
          liked={post.is_liked}
          count={post.like_count}
          onToggle={() => onToggleLike(post.id)}
        />

        <Link
          to={`/feed/${post.id}`}
          className="h-8 px-3 rounded-full bg-surface-subtle/70 hover:bg-surface-subtle border border-ink-200/75 inline-flex items-center gap-1.5 text-xs font-semibold font-ui-round text-ink-600 hover:text-ink-900 transition-colors tabular-nums"
        >
          <MessageCircle size={14} strokeWidth={1.85} />
          <span>{post.comment_count} Komentar</span>
        </Link>

        <button
          type="button"
          onClick={handleShare}
          className="h-8 px-3 rounded-full hover:bg-surface-subtle inline-flex items-center gap-1.5 text-xs font-semibold font-ui-round text-ink-500 hover:text-ink-900 transition-colors cursor-pointer ml-auto"
        >
          <Share2 size={14} strokeWidth={1.85} />
          <span>Bagikan</span>
        </button>
      </div>
    </Card>
  )
}
