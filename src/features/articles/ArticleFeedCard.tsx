import { useState } from 'react'

interface Comment {
  id: string
  author_name: string
  avatar: string | null
  text: string
  created_at: string
}

interface ArticleFeedCardProps {
  article: {
    id: string
    author_name: string
    author_avatar: string | null
    title: string
    excerpt: string | null
    cover_image_url: string | null
    city: string | null
    tags: { id: string; name: string; slug: string }[]
    read_time_minutes: number | null
    like_count: number
    view_count: number
    comment_count: number
    published_at: string | null
    comments?: Comment[]
  }
}

/** Human-readable relative timestamp in Indonesian */
function timeAgo(isoString: string | null): string {
  if (!isoString) return ''
  const seconds = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000)
  if (seconds < 60) return `${seconds} detik yang lalu`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} menit yang lalu`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} jam yang lalu`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} hari yang lalu`
  const months = Math.floor(days / 30)
  return `${months} bulan yang lalu`
}

/** Avatar initials circle */
function AvatarCircle({ name, src }: { name: string; src: string | null }) {
  if (src) {
    return <img src={src} alt={name} className="w-9 h-9 rounded-full object-cover border border-border" />
  }
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  // Derive a deterministic color from the name
  const hue = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 360
  return (
    <div
      className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 border border-white/20"
      style={{ background: `hsl(${hue}, 60%, 45%)` }}
    >
      {initials}
    </div>
  )
}

export function ArticleFeedCard({ article }: ArticleFeedCardProps) {
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(article.like_count)
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [localComments, setLocalComments] = useState<Comment[]>(article.comments ?? [])

  const handleLike = () => {
    if (liked) {
      setLiked(false)
      setLikeCount(c => c - 1)
    } else {
      setLiked(true)
      setLikeCount(c => c + 1)
    }
  }

  const handleAddComment = () => {
    if (!newComment.trim()) return
    const comment: Comment = {
      id: `local-${Date.now()}`,
      author_name: 'Kamu',
      avatar: null,
      text: newComment.trim(),
      created_at: new Date().toISOString(),
    }
    setLocalComments(prev => [...prev, comment])
    setNewComment('')
  }

  return (
    <article className="bg-surface-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group">

      {/* ── Header: Author + Meta ─────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <AvatarCircle name={article.author_name} src={article.author_avatar} />
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm text-text-primary leading-tight truncate">{article.author_name}</p>
          <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
            {article.city && (
              <>
                <span className="material-symbols-outlined text-[12px]">location_on</span>
                <span>{article.city}</span>
                <span>·</span>
              </>
            )}
            <span>{timeAgo(article.published_at)}</span>
          </div>
        </div>
        {/* Tags */}
        <div className="flex gap-1.5 shrink-0">
          {article.tags.slice(0, 1).map(tag => (
            <span
              key={tag.id}
              className="px-2.5 py-1 bg-surface-secondary border border-border rounded-full text-[10px] font-bold uppercase tracking-widest text-text-secondary"
            >
              {tag.name}
            </span>
          ))}
        </div>
      </div>

      {/* ── Cover Image ───────────────────────────────────────── */}
      {article.cover_image_url && (
        <div className="relative overflow-hidden bg-surface-secondary" style={{ aspectRatio: '16/9' }}>
          <img
            src={article.cover_image_url}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700"
            loading="lazy"
          />
        </div>
      )}

      {/* ── Action Bar ────────────────────────────────────────── */}
      <div className="flex items-center gap-1 px-3 pt-3 pb-1">
        {/* Like button */}
        <button
          onClick={handleLike}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-full font-bold text-sm transition-all duration-200 cursor-pointer active:scale-90 ${
            liked
              ? 'text-red-500 bg-red-500/10 hover:bg-red-500/20'
              : 'text-text-secondary hover:text-text-primary hover:bg-surface-secondary'
          }`}
          aria-label={liked ? 'Batal suka' : 'Suka'}
        >
          <span
            className="material-symbols-outlined text-[22px] transition-transform duration-200"
            style={{
              fontVariationSettings: liked ? "'FILL' 1" : "'FILL' 0",
              transform: liked ? 'scale(1.15)' : 'scale(1)',
            }}
          >
            favorite
          </span>
          <span className="text-xs font-bold tabular-nums">{likeCount.toLocaleString('id-ID')}</span>
        </button>

        {/* Comment button */}
        <button
          onClick={() => setCommentsOpen(v => !v)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-full font-bold text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-colors duration-200 cursor-pointer"
          aria-label="Komentar"
        >
          <span className="material-symbols-outlined text-[22px]">chat_bubble</span>
          <span className="text-xs font-bold tabular-nums">{localComments.length.toLocaleString('id-ID')}</span>
        </button>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Read time */}
        <div className="flex items-center gap-1 text-text-muted text-xs font-medium mr-1">
          <span className="material-symbols-outlined text-[14px]">schedule</span>
          <span>{article.read_time_minutes} mnt baca</span>
        </div>

        {/* Views */}
        <div className="flex items-center gap-1 text-text-muted text-xs font-medium">
          <span className="material-symbols-outlined text-[14px]">visibility</span>
          <span>{article.view_count.toLocaleString('id-ID')}</span>
        </div>
      </div>

      {/* ── Caption (Title + Excerpt) ─────────────────────────── */}
      <div className="px-4 pb-4">
        <h2 className="font-display font-black text-base text-text-primary leading-snug mb-1 group-hover:text-brand-blue transition-colors">
          {article.title}
        </h2>
        {article.excerpt && (
          <p className="text-sm text-text-secondary leading-relaxed line-clamp-2">{article.excerpt}</p>
        )}
      </div>

      {/* ── Comments Panel (collapsible) ─────────────────────── */}
      {commentsOpen && (
        <div className="border-t border-border/60 px-4 py-3 space-y-3 bg-surface/50">
          {localComments.length === 0 ? (
            <p className="text-sm text-text-muted text-center py-2">Belum ada komentar. Jadilah yang pertama!</p>
          ) : (
            <div className="space-y-2.5 max-h-48 overflow-y-auto scrollbar-thin pr-1">
              {localComments.map(comment => (
                <div key={comment.id} className="flex gap-2.5 items-start">
                  <AvatarCircle name={comment.author_name} src={comment.avatar} />
                  <div className="flex-1 min-w-0">
                    <div className="bg-surface-secondary rounded-xl px-3 py-2">
                      <p className="font-bold text-xs text-text-primary mb-0.5">{comment.author_name}</p>
                      <p className="text-sm text-text-secondary leading-snug">{comment.text}</p>
                    </div>
                    <p className="text-[10px] text-text-muted mt-1 ml-1">{timeAgo(comment.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* New comment input */}
          <div className="flex gap-2 items-center pt-1">
            <AvatarCircle name="Kamu" src={null} />
            <div className="flex-1 flex items-center gap-2 bg-surface-secondary rounded-full px-3 py-2 border border-border focus-within:border-brand-blue transition-colors">
              <input
                type="text"
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddComment()}
                placeholder="Tulis komentar..."
                className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted outline-none"
              />
              <button
                onClick={handleAddComment}
                disabled={!newComment.trim()}
                className="text-brand-blue disabled:text-text-muted transition-colors cursor-pointer disabled:cursor-not-allowed"
                aria-label="Kirim komentar"
              >
                <span className="material-symbols-outlined text-[20px]">send</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  )
}
