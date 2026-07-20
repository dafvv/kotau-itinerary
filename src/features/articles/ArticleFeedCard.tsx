import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  checkIsArticleLiked,
  toggleArticleLike,
  fetchArticleComments,
  addArticleComment,
} from '@/lib/api/articles'

interface Comment {
  id: string
  author_name: string
  author_avatar: string | null
  text: string
  created_at: string
}

interface ContentBlock {
  id: string
  type: string
  text?: string
  image_url?: string
  caption?: string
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
    content?: ContentBlock[]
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
  const queryClient = useQueryClient()

  // 1. Liked Query & Mutation
  const { data: liked = false } = useQuery({
    queryKey: ['article-liked', article.id],
    queryFn: () => checkIsArticleLiked(article.id),
  })

  const [likeCount, setLikeCount] = useState(article.like_count)

  useEffect(() => {
    setLikeCount(article.like_count)
  }, [article.like_count])

  const likeMutation = useMutation({
    mutationFn: () => toggleArticleLike(article.id),
    onSuccess: (res) => {
      setLikeCount(res.newCount)
      queryClient.invalidateQueries({ queryKey: ['article-liked', article.id] })
      queryClient.invalidateQueries({ queryKey: ['articles'] })
    }
  })

  const handleLike = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    likeMutation.mutate()
  }

  // 2. Comments Query & Mutation
  const { data: localComments = article.comments ?? [] } = useQuery({
    queryKey: ['article-comments', article.id],
    queryFn: () => fetchArticleComments(article.id),
    initialData: article.comments ?? []
  })

  const [showOverlay, setShowOverlay] = useState(false)
  const [newComment, setNewComment] = useState('')

  const commentMutation = useMutation({
    mutationFn: (text: string) => addArticleComment(article.id, text),
    onSuccess: () => {
      setNewComment('')
      queryClient.invalidateQueries({ queryKey: ['article-comments', article.id] })
      queryClient.invalidateQueries({ queryKey: ['articles'] })
    }
  })

  const handleAddComment = () => {
    if (!newComment.trim() || commentMutation.isPending) return
    commentMutation.mutate(newComment.trim())
  }

  const rawTags = (article as any).tags
  const safeTags = Array.isArray(rawTags) && rawTags.length > 0
    ? rawTags.map((t, idx) => (typeof t === 'string' ? { id: `tag-${idx}`, name: t } : t))
    : [{ id: 't-default', name: article.city || 'Wisata' }]

  return (
    <>
      {/* ── Standard Feed Card ── */}
      <article className="bg-surface-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col">
        
        {/* Header: Author + Meta */}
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
            {safeTags.slice(0, 1).map((tag: any) => (
              <span
                key={tag.id || tag.name}
                className="px-2.5 py-1 bg-surface-secondary border border-border rounded-full text-[10px] font-bold uppercase tracking-widest text-text-secondary"
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>

        {/* Cover Image (Clickable to open overlay) */}
        {article.cover_image_url && (
          <div 
            onClick={() => setShowOverlay(true)}
            className="relative overflow-hidden bg-surface-secondary cursor-pointer" 
            style={{ aspectRatio: '16/9' }}
          >
            <img
              src={article.cover_image_url}
              alt={article.title}
              referrerPolicy="no-referrer"
              onError={(e) => {
                const target = e.currentTarget
                target.onerror = null
                target.src = 'https://klncaeynmhvbiolugbft.supabase.co/storage/v1/object/public/pois/10100000-0000-0000-0000-000000000001.jpg'
              }}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700"
              loading="lazy"
            />
          </div>
        )}

        {/* Action Bar */}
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

          {/* Comment button (Clickable to open overlay) */}
          <button
            onClick={() => setShowOverlay(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full font-bold text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-colors duration-200 cursor-pointer"
            aria-label="Komentar"
          >
            <span className="material-symbols-outlined text-[22px]">chat_bubble</span>
            <span className="text-xs font-bold tabular-nums">{localComments.length.toLocaleString('id-ID')}</span>
          </button>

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

        {/* Caption (Title clickable to open overlay) */}
        <div className="px-4 pb-4">
          <h2 
            onClick={() => setShowOverlay(true)}
            className="font-display font-black text-base text-text-primary leading-snug mb-1 hover:text-brand-blue transition-colors cursor-pointer"
          >
            {article.title}
          </h2>
          {article.excerpt && (
            <p className="text-sm text-text-secondary leading-relaxed line-clamp-2">{article.excerpt}</p>
          )}
        </div>
      </article>

      {/* ── YouTube Shorts/Instagram style Split Overlay Modal ── */}
      {showOverlay && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 pointer-events-auto bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          
          {/* Backdrop close click */}
          <div className="absolute inset-0 cursor-default" onClick={() => setShowOverlay(false)} />

          {/* Overlay Box */}
          <div 
            className="relative w-full max-w-5xl h-[85vh] md:h-[80vh] bg-surface-card border border-border rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl animate-in slide-in-from-bottom-8 duration-300"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
          >
            
            {/* LEFT COLUMN: Media Cover & Structured Post Details (60%) */}
            <div className="flex-1 h-full overflow-y-auto p-6 space-y-5 scrollbar-thin">
              
              {/* Author Header */}
              <div className="flex items-center gap-3">
                <AvatarCircle name={article.author_name} src={article.author_avatar} />
                <div>
                  <p className="font-bold text-sm text-text-primary">{article.author_name}</p>
                  <p className="text-[11px] text-text-muted flex items-center gap-1 mt-0.5">
                    {article.city && (
                      <>
                        <span className="material-symbols-outlined text-[12px]">location_on</span>
                        <span>{article.city}</span>
                        <span>·</span>
                      </>
                    )}
                    <span>{timeAgo(article.published_at)}</span>
                  </p>
                </div>
              </div>

              {/* Cover Image in 16/9 Frame */}
              {article.cover_image_url && (
                <div className="w-full rounded-2xl overflow-hidden bg-surface-secondary border border-border shadow-sm aspect-video">
                  <img
                    src={article.cover_image_url}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const target = e.currentTarget
                      target.onerror = null
                      target.src = 'https://klncaeynmhvbiolugbft.supabase.co/storage/v1/object/public/pois/10100000-0000-0000-0000-000000000001.jpg'
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Title & Stats */}
              <div>
                <h1 className="font-display font-black text-2xl md:text-3xl text-text-primary leading-tight mb-2">
                  {article.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted">
                  <span className="flex items-center gap-1 font-bold text-brand-blue uppercase bg-brand-blue/5 border border-brand-blue/10 px-2.5 py-1 rounded-full text-[10px]">
                    {safeTags[0]?.name || article.city || 'Travel'}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">schedule</span>
                    {article.read_time_minutes} mnt baca
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">visibility</span>
                    {article.view_count.toLocaleString('id-ID')} kali dilihat
                  </span>
                </div>
              </div>

              {/* Excerpt Summary Block */}
              {article.excerpt && (
                <div className="bg-surface-secondary/40 border-l-4 border-brand-blue p-4 rounded-r-xl italic text-sm text-text-secondary leading-relaxed">
                  {article.excerpt}
                </div>
              )}

              {/* Main Structured Article Content */}
              <div className="border-t border-border/50 pt-4 prose prose-sm max-w-none text-text-secondary">
                {article.content && article.content.length > 0 ? (
                  article.content.map(block => {
                    switch (block.type) {
                      case 'paragraph':
                        return <p key={block.id} className="text-sm leading-relaxed mb-4">{block.text}</p>
                      case 'heading':
                        return <h3 key={block.id} className="font-display font-bold text-lg text-text-primary mt-5 mb-2">{block.text}</h3>
                      default:
                        return null
                    }
                  })
                ) : (
                  <p className="text-sm italic text-text-muted">Tidak ada konten terstruktur untuk ditampilkan.</p>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Interaction action header + Scrollable Comments (40%) */}
            <div className="w-full md:w-[380px] border-t md:border-t-0 md:border-l border-border flex flex-col h-full bg-surface-secondary/20 shrink-0">
              
              {/* Interaction Header (Likes & General Stats) */}
              <div className="p-4 border-b border-border bg-surface-card flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleLike}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-xs transition-all duration-200 cursor-pointer active:scale-95 ${
                      liked
                        ? 'text-red-500 bg-red-500/10 hover:bg-red-500/20'
                        : 'text-text-secondary hover:text-text-primary hover:bg-surface-secondary'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: liked ? "'FILL' 1" : "'FILL' 0" }}
                    >
                      favorite
                    </span>
                    <span>{likeCount.toLocaleString('id-ID')}</span>
                  </button>
                  
                  <div className="flex items-center gap-1 text-text-secondary px-3 py-1.5 rounded-full text-xs font-bold bg-surface-secondary/40 border border-border/50">
                    <span className="material-symbols-outlined text-[18px]">chat_bubble</span>
                    <span>{localComments.length}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-text-secondary tracking-widest uppercase bg-surface-secondary px-2.5 py-1 rounded border border-border/50">
                    Komentar
                  </span>
                  <button
                    onClick={() => setShowOverlay(false)}
                    className="w-8 h-8 rounded-full bg-surface-secondary hover:bg-border text-text-primary flex items-center justify-center cursor-pointer transition-colors border border-border"
                    aria-label="Tutup"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>
              </div>

              {/* Scrollable Comments List (Handles overflow with scrolling) */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
                {localComments.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-text-muted p-4">
                    <span className="material-symbols-outlined text-[40px] mb-2">chat_bubble_outline</span>
                    <p className="text-xs font-bold">Belum ada komentar</p>
                    <p className="text-[10px] mt-0.5">Jadilah yang pertama untuk membagikan tanggapanmu!</p>
                  </div>
                ) : (
                  localComments.map(comment => (
                    <div key={comment.id} className="flex gap-2.5 items-start animate-fade-in">
                      <AvatarCircle name={comment.author_name} src={comment.author_avatar || (comment as any).avatar || null} />
                      <div className="flex-1 min-w-0">
                        <div className="bg-surface-card border border-border/50 rounded-2xl px-3 py-2.5 shadow-sm">
                          <p className="font-bold text-xs text-text-primary mb-0.5">{comment.author_name}</p>
                          <p className="text-xs text-text-secondary leading-normal whitespace-pre-wrap">{comment.text}</p>
                        </div>
                        <p className="text-[9px] text-text-muted mt-1 ml-1">{timeAgo(comment.created_at)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Sticky Footer: Comment Input Bar */}
              <div className="p-4 border-t border-border bg-surface-card shrink-0">
                <div className="flex gap-2 items-center">
                  <AvatarCircle name="Kamu" src={null} />
                  <div className="flex-1 flex items-center gap-2 bg-surface-secondary rounded-full px-3.5 py-2 border border-border focus-within:border-brand-blue transition-colors">
                    <input
                      type="text"
                      value={newComment}
                      onChange={e => setNewComment(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAddComment()}
                      placeholder="Tulis komentar..."
                      className="flex-1 bg-transparent text-xs text-text-primary placeholder:text-text-muted outline-none"
                    />
                    <button
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      className="text-brand-blue disabled:text-text-muted transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center shrink-0"
                      aria-label="Kirim komentar"
                    >
                      <span className="material-symbols-outlined text-[18px]">send</span>
                    </button>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>,
        document.body
      )}
    </>
  )
}
