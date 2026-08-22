import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { FeedPost } from './mockFeedData'
import { Heart, Map, Send, Share2, User, X } from 'lucide-react'

interface PostDetailModalProps {
  post: FeedPost | null
  onClose: () => void
  onToggleLike: (postId: string) => void
  onToggleFollow: (authorId: string) => void
  onAddComment: (postId: string, commentText: string) => void
}

export function PostDetailModal({
  post,
  onClose,
  onToggleLike,
  onToggleFollow,
  onAddComment,
}: PostDetailModalProps) {
  const [commentText, setCommentText] = useState('')
  const [copied, setCopied] = useState(false)

  if (!post) return null

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim()) return
    onAddComment(post.id, commentText.trim())
    setCommentText('')
  }

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[88vh] max-h-[740px] bg-white border-4 border-neutral-900 shadow-hard-8 flex flex-col md:flex-row overflow-hidden relative rounded-none animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-30 w-8 h-8 bg-bauhaus-red border-2 border-neutral-900 shadow-hard-sm text-white flex items-center justify-center hover:bg-bauhaus-red/90 active:translate-x-[1px] active:translate-y-[1px] cursor-pointer"
          aria-label="Tutup"
        >
          <X size={18} strokeWidth={2.5} />
        </button>

        {/* ── Left Column: Media / Image (Desktop 60% Width) ── */}
        <div className="w-full md:w-3/5 h-[300px] md:h-full bg-neutral-900 border-b-4 md:border-b-0 md:border-r-4 border-neutral-900 flex items-center justify-center relative overflow-hidden shrink-0">
          {post.image_url ? (
            <img
              src={post.image_url}
              alt={post.caption}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-6 text-center text-white">
              <Map size={48} strokeWidth={2} className="text-bauhaus-yellow mb-2" />
              <p className="font-display font-black text-lg uppercase tracking-tight">
                {post.author_city}
              </p>
            </div>
          )}

          {/* Attached Itinerary Tag Overlay if present */}
          {post.attached_itinerary && (
            <div className="absolute bottom-3 left-3 right-3 bg-white/95 border-2 border-neutral-900 p-3 shadow-hard-sm flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] font-black text-bauhaus-blue uppercase tracking-widest">
                  TERTAUT ITINERARY
                </p>
                <p className="text-xs font-black text-neutral-900 uppercase tracking-tight truncate">
                  {post.attached_itinerary.title}
                </p>
              </div>
              <Link
                to="/itinerary"
                className="shrink-0 h-[28px] px-3 bg-bauhaus-yellow border-2 border-neutral-900 text-neutral-900 text-[10px] font-black uppercase tracking-wider flex items-center justify-center shadow-hard-sm hover:bg-bauhaus-yellow/90 active:translate-x-[1px] active:translate-y-[1px]"
              >
                Buka Rute
              </Link>
            </div>
          )}
        </div>

        {/* ── Right Column: Author, Caption, Scrollable Comments, Composer (Desktop 40% Width) ── */}
        <div className="w-full md:w-2/5 flex-1 flex flex-col justify-between bg-white h-full overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b-2 border-neutral-900 flex items-center justify-between gap-3 bg-neutral-50 shrink-0">
            <div className="flex items-center gap-3 min-w-0 pr-6">
              <div className="w-[40px] h-[40px] bg-bauhaus-blue border-2 border-neutral-900 shadow-hard-sm flex items-center justify-center text-white font-black shrink-0 overflow-hidden">
                {post.author_avatar ? (
                  <img
                    src={post.author_avatar}
                    alt={post.author_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={18} strokeWidth={2} />
                )}
              </div>
              <div className="min-w-0">
                <h4 className="font-display font-black text-xs uppercase tracking-tight text-neutral-900 truncate">
                  {post.author_name}
                </h4>
                <p className="text-[10px] font-bold text-neutral-600 uppercase tracking-wider truncate">
                  {post.author_handle} • {post.author_city}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleFollow(post.author_id)}
              className={`shrink-0 h-[28px] px-2.5 text-[10px] font-black uppercase tracking-wider border-2 border-neutral-900 shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer ${
                post.is_following
                  ? 'bg-white text-neutral-600'
                  : 'bg-bauhaus-yellow text-neutral-900 hover:bg-bauhaus-yellow/90'
              }`}
            >
              {post.is_following ? 'Mengikuti' : '+ Ikuti'}
            </button>
          </div>

          {/* Comments & Caption Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Caption as top message */}
            <div className="flex items-start gap-3 pb-3 border-b border-neutral-200">
              <div className="w-[32px] h-[32px] bg-bauhaus-blue border-2 border-neutral-900 flex items-center justify-center text-white text-xs font-black shrink-0 overflow-hidden">
                {post.author_avatar ? (
                  <img src={post.author_avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  post.author_name.charAt(0)
                )}
              </div>
              <div className="flex-1 min-w-0 text-xs">
                <p className="font-black text-neutral-900 uppercase tracking-tight inline mr-1.5">
                  {post.author_name}
                </p>
                <span className="font-medium text-neutral-800 leading-relaxed whitespace-pre-line">
                  {post.caption}
                </span>
                <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mt-1">
                  {post.time_ago}
                </p>
              </div>
            </div>

            {/* Comment Thread */}
            {post.comments.length === 0 ? (
              <div className="py-8 text-center text-neutral-500">
                <p className="text-xs font-bold uppercase tracking-wider">
                  Belum ada komentar. Jadilah yang pertama berkomentar!
                </p>
              </div>
            ) : (
              post.comments.map((comment) => (
                <div key={comment.id} className="flex items-start gap-3">
                  <div className="w-[30px] h-[30px] bg-neutral-200 border-2 border-neutral-900 flex items-center justify-center text-neutral-900 text-xs font-black shrink-0 overflow-hidden">
                    {comment.author_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0 bg-neutral-50 border-2 border-neutral-900 p-2.5 shadow-hard-sm text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-black uppercase tracking-tight text-neutral-900">
                        {comment.author_name}
                      </span>
                      <span className="text-[9px] font-bold text-neutral-500 uppercase">
                        {comment.created_at}
                      </span>
                    </div>
                    <p className="text-neutral-800 font-medium leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Interaction & Composer Area */}
          <div className="p-4 border-t-2 border-neutral-900 bg-neutral-50 shrink-0 space-y-3">
            {/* Stats Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onToggleLike(post.id)}
                  className={`h-[32px] px-3 border-2 border-neutral-900 shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] flex items-center gap-1.5 text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                    post.is_liked
                      ? 'bg-bauhaus-red text-white'
                      : 'bg-white text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  <Heart
                    size={14}
                    strokeWidth={2.5}
                    className={post.is_liked ? 'fill-white text-white' : ''}
                  />
                  <span>{post.like_count} Suka</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="h-[32px] px-3 bg-white border-2 border-neutral-900 shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-neutral-900 hover:bg-neutral-100 transition-all cursor-pointer"
                >
                  <Share2 size={14} strokeWidth={2.5} />
                  <span>{copied ? 'Tersalin!' : 'Bagikan'}</span>
                </button>
              </div>

              <span className="text-[10px] font-bold text-neutral-600 uppercase tracking-wider">
                {post.comments.length} Komentar
              </span>
            </div>

            {/* Comment Form */}
            <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Tulis komentar Anda..."
                className="flex-1 h-[38px] px-3 bg-white border-2 border-neutral-900 shadow-hard-sm text-xs font-bold text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="h-[38px] px-4 bg-bauhaus-yellow border-2 border-neutral-900 shadow-hard text-neutral-900 text-xs font-black uppercase tracking-widest hover:bg-bauhaus-yellow/90 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Send size={14} strokeWidth={2.5} />
                <span>Kirim</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
