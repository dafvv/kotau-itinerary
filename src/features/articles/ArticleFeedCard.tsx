import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  checkIsArticleLiked,
  toggleArticleLike,
  fetchArticleComments,
  addArticleComment,
} from '@/lib/api/articles'
import { handleImageError } from '@/lib/imageFallback'
import { Clock, Eye, Heart, MapPin, MessageSquare, Send, X } from 'lucide-react'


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

/** Avatar initials box */
function AvatarCircle({ name, src }: { name: string; src: string | null }) {
  if (src) {
    return <img src={src} alt={name} className="w-8 h-8 rounded-none object-cover border border-neutral-900 shadow-hard-sm" />
  }
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  return (
    <div
      className="w-8 h-8 rounded-none flex items-center justify-center text-neutral-0 font-bold text-xs shrink-0 border border-neutral-900 shadow-hard-sm bg-primary-700"
    >
      {initials}
    </div>
  )
}

export function ArticleFeedCard({ article }: ArticleFeedCardProps) {
  const queryClient = useQueryClient()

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
      {/* ── Standard Feed Card (Bauhaus Spec) ── */}
      <article className="bg-neutral-0 border border-neutral-200 rounded-none overflow-hidden shadow-xs hover:border-neutral-900:border-neutral-500 hover:shadow-hard-sm transition-all duration-150 group flex flex-col">
        
        {/* Header: Author + Meta */}
        <div className="flex items-center gap-3 px-4 pt-4 pb-3">
          <AvatarCircle name={article.author_name} src={article.author_avatar} />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-xs text-neutral-900 leading-tight truncate">{article.author_name}</p>
            <div className="flex items-center gap-1.5 text-[10px] text-neutral-500">
              {article.city && (
                <>
                  <MapPin size={12} />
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
                className="px-2 py-0.5 bg-primary-50 border border-primary-700 rounded-none text-[10px] font-bold uppercase tracking-wider text-primary-700 shadow-hard-sm"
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
            className="relative overflow-hidden bg-neutral-100 border-y border-neutral-200 cursor-pointer" 
            style={{ aspectRatio: '16/9' }}
          >
            <img
              src={article.cover_image_url}
              alt={article.title}
              referrerPolicy="no-referrer"
              onError={handleImageError}
              className="w-full h-full object-cover rounded-none"
              loading="lazy"
            />
          </div>
        )}

        {/* Action Bar */}
        <div className="flex items-center gap-1 px-3 pt-3 pb-1">
          {/* Like button */}
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-none border text-xs font-bold transition-colors duration-150 cursor-pointer shadow-hard-sm ${
              liked
                ? 'text-error bg-error-bg border-neutral-900'
                : 'text-neutral-700 bg-neutral-50 border-neutral-200 hover:border-neutral-900'
            }`}
            aria-label={liked ? 'Batal suka' : 'Suka'}
          >
            <Heart
              size={18}
              fill={liked ? 'currentColor' : 'none'}
            />
            <span className="tabular-nums">{likeCount.toLocaleString('id-ID')}</span>
          </button>

          {/* Comment button */}
          <button
            onClick={() => setShowOverlay(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-none border border-neutral-200 bg-neutral-50 text-xs font-bold text-neutral-700 hover:border-neutral-900 transition-colors shadow-hard-sm cursor-pointer"
            aria-label="Komentar"
          >
            <MessageSquare size={18} />
            <span className="tabular-nums">{localComments.length.toLocaleString('id-ID')}</span>
          </button>

          <div className="flex-1" />

          {/* Read time */}
          <div className="flex items-center gap-1 text-neutral-500 text-[11px] font-medium mr-2">
            <Clock size={14} />
            <span>{article.read_time_minutes} mnt baca</span>
          </div>

          {/* Views */}
          <div className="flex items-center gap-1 text-neutral-500 text-[11px] font-medium">
            <Eye size={14} />
            <span>{article.view_count.toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* Caption */}
        <div className="px-4 pb-4 pt-1">
          <h2 
            onClick={() => setShowOverlay(true)}
            className="font-display font-bold text-base text-neutral-900 leading-snug mb-1 hover:text-primary-700:text-primary-300 transition-colors cursor-pointer"
          >
            {article.title}
          </h2>
          {article.excerpt && (
            <p className="text-xs text-neutral-600 leading-relaxed line-clamp-2">{article.excerpt}</p>
          )}
        </div>
      </article>

      {/* ── Split Overlay Modal ── */}
      {showOverlay && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 pointer-events-auto bg-neutral-900/60 animate-in fade-in duration-150">
          
          <div className="absolute inset-0 cursor-default" onClick={() => setShowOverlay(false)} />

          {/* Overlay Box */}
          <div 
            className="relative w-full max-w-5xl h-[85vh] md:h-[80vh] bg-neutral-0 border-2 border-neutral-900 rounded-none overflow-hidden flex flex-col md:flex-row shadow-hard-4 animate-in slide-in-from-bottom-6 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* LEFT COLUMN: Media Cover & Structured Post Details (60%) */}
            <div className="flex-1 h-full overflow-y-auto p-6 space-y-4 scrollbar-thin">
              
              {/* Author Header */}
              <div className="flex items-center gap-3">
                <AvatarCircle name={article.author_name} src={article.author_avatar} />
                <div>
                  <p className="font-bold text-sm text-neutral-900">{article.author_name}</p>
                  <p className="text-[10px] text-neutral-500 flex items-center gap-1 mt-0.5">
                    {article.city && (
                      <>
                        <MapPin size={12} />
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
                <div className="w-full rounded-none overflow-hidden bg-neutral-100 border-2 border-neutral-900 shadow-hard-sm aspect-video">
                  <img
                    src={article.cover_image_url}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    onError={handleImageError}
                    className="w-full h-full object-cover rounded-none"
                  />
                </div>
              )}

              {/* Title & Stats */}
              <div>
                <h1 className="font-display font-bold text-xl md:text-2xl text-neutral-900 leading-tight mb-2 uppercase tracking-tight">
                  {article.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
                  <span className="flex items-center gap-1 font-bold text-primary-700 uppercase bg-primary-50 border border-primary-700 px-2 py-0.5 rounded-none text-[10px] shadow-hard-sm">
                    {safeTags[0]?.name || article.city || 'Travel'}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock size={14} />
                    {article.read_time_minutes} mnt baca
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Eye size={14} />
                    {article.view_count.toLocaleString('id-ID')} kali dilihat
                  </span>
                </div>
              </div>

              {/* Excerpt Summary Block */}
              {article.excerpt && (
                <div className="bg-neutral-50 border-l-4 border-primary-700 p-3 rounded-none text-xs text-neutral-700 leading-relaxed">
                  {article.excerpt}
                </div>
              )}

              {/* Main Structured Article Content */}
              <div className="border-t border-neutral-200 pt-3 text-neutral-700">
                {article.content && article.content.length > 0 ? (
                  article.content.map(block => {
                    switch (block.type) {
                      case 'paragraph':
                        return <p key={block.id} className="text-xs leading-relaxed mb-3">{block.text}</p>
                      case 'heading':
                        return <h3 key={block.id} className="font-display font-bold text-sm text-neutral-900 mt-4 mb-1.5 uppercase tracking-wide">{block.text}</h3>
                      default:
                        return null
                    }
                  })
                ) : (
                  <p className="text-xs italic text-neutral-500">Tidak ada konten terstruktur untuk ditampilkan.</p>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Interaction action header + Scrollable Comments (40%) */}
            <div className="w-full md:w-[380px] border-t md:border-t-0 md:border-l-2 md:border-neutral-900 flex flex-col h-full bg-neutral-50 shrink-0">
              
              {/* Interaction Header */}
              <div className="p-3 border-b border-neutral-200 bg-neutral-0 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleLike}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-none border text-xs font-bold shadow-hard-sm cursor-pointer ${
                      liked
                        ? 'text-error bg-error-bg border-neutral-900'
                        : 'text-neutral-700 bg-neutral-50 border-neutral-200 hover:border-neutral-900'
                    }`}
                  >
                    <Heart
                      size={18}
                      fill={liked ? 'currentColor' : 'none'}
                    />
                    <span>{likeCount.toLocaleString('id-ID')}</span>
                  </button>
                  
                  <div className="flex items-center gap-1 text-neutral-700 px-2 py-1 rounded-none text-xs font-bold bg-neutral-50 border border-neutral-200">
                    <MessageSquare size={16} />
                    <span>{localComments.length}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-neutral-500 tracking-wider uppercase">
                    Komentar
                  </span>
                  <button
                    onClick={() => setShowOverlay(false)}
                    className="w-7 h-7 rounded-none bg-neutral-50 hover:bg-neutral-200:bg-neutral-700 text-neutral-900 flex items-center justify-center cursor-pointer transition-colors border border-neutral-900 shadow-hard-sm"
                    aria-label="Tutup"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Scrollable Comments List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
                {localComments.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-neutral-500 p-4">
                    <MessageSquare size={32} className="mb-1.5" />
                    <p className="text-xs font-bold uppercase tracking-wider">Belum ada komentar</p>
                    <p className="text-[10px] mt-0.5">Jadilah yang pertama untuk membagikan tanggapanmu!</p>
                  </div>
                ) : (
                  localComments.map(comment => (
                    <div key={comment.id} className="flex gap-2 items-start">
                      <AvatarCircle name={comment.author_name} src={comment.author_avatar || (comment as any).avatar || null} />
                      <div className="flex-1 min-w-0">
                        <div className="bg-neutral-0 border border-neutral-200 rounded-none px-3 py-2 shadow-xs">
                          <p className="font-bold text-xs text-neutral-900 mb-0.5">{comment.author_name}</p>
                          <p className="text-xs text-neutral-700 leading-normal whitespace-pre-wrap">{comment.text}</p>
                        </div>
                        <p className="text-[9px] text-neutral-500 mt-0.5 ml-1">{timeAgo(comment.created_at)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Sticky Footer: Comment Input Bar */}
              <div className="p-3 border-t border-neutral-200 bg-neutral-0 shrink-0">
                <div className="flex gap-2 items-center">
                  <AvatarCircle name="Kamu" src={null} />
                  <div className="flex-1 flex items-center gap-2 bg-neutral-50 rounded-none px-3 py-1.5 border border-neutral-200 focus-within:border-2 focus-within:border-primary-700 transition-colors">
                    <input
                      type="text"
                      value={newComment}
                      onChange={e => setNewComment(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAddComment()}
                      placeholder="Tulis komentar..."
                      className="flex-1 bg-transparent text-xs text-neutral-900 placeholder:text-neutral-500 outline-none"
                    />
                    <button
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      className="text-primary-700 disabled:text-neutral-400 transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center shrink-0"
                      aria-label="Kirim komentar"
                    >
                      <Send size={18} />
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
