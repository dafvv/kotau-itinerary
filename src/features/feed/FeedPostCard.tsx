import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { FeedPost } from './mockFeedData'
import { Heart, Map, MessageCircle, Share2, User } from 'lucide-react'

interface FeedPostCardProps {
  post: FeedPost
  onToggleLike: (postId: string) => void
  onToggleFollow: (authorId: string) => void
  onAddComment: (postId: string, commentText: string) => void
  onOpenDetail?: (post: FeedPost) => void
}

export function FeedPostCard({
  post,
  onToggleLike,
  onToggleFollow,
  onAddComment,
  onOpenDetail,
}: FeedPostCardProps) {
  const [commentText, setCommentText] = useState('')
  const [copied, setCopied] = useState(false)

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
    <article className="w-full bg-white border-4 border-neutral-900 shadow-hard-8 p-5 rounded-none">
      {/* 1. Header: Author Avatar, Name, Handle, Time, City & Follow Action */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-[42px] h-[42px] bg-bauhaus-blue border-2 border-neutral-900 shadow-hard-sm flex items-center justify-center text-white font-black shrink-0 overflow-hidden">
            {post.author_avatar ? (
              <img
                src={post.author_avatar}
                alt={post.author_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <User size={20} strokeWidth={2} />
            )}
          </div>
          <div>
            <h4 className="font-display font-black text-xs uppercase tracking-tight text-neutral-900 leading-tight">
              {post.author_name}
            </h4>
            <p className="text-[10px] font-bold text-neutral-600 uppercase tracking-wider leading-tight mt-0.5">
              {post.author_handle} • {post.time_ago} • {post.author_city}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleFollow(post.author_id)}
          className={`h-[28px] px-3 text-[10px] font-black uppercase tracking-wider border-2 border-neutral-900 shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer rounded-none ${
            post.is_following
              ? 'bg-white text-neutral-600'
              : 'bg-bauhaus-yellow text-neutral-900 hover:bg-bauhaus-yellow/90'
          }`}
        >
          {post.is_following ? 'Mengikuti' : '+ Ikuti'}
        </button>
      </div>

      {/* 2. Caption */}
      <p className="text-xs text-neutral-900 font-medium leading-relaxed mb-3 whitespace-pre-line">
        {post.caption}
      </p>

      {/* 3. Photo Attachment (if present) */}
      {post.image_url && (
        <div
          onClick={() => onOpenDetail?.(post)}
          className="w-full h-[280px] sm:h-[320px] bg-neutral-100 border-2 border-neutral-900 mb-3 overflow-hidden cursor-pointer group relative"
        >
          <img
            src={post.image_url}
            alt={post.caption}
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-102 transition-all duration-300"
          />
        </div>
      )}

      {/* 4. Attached Itinerary Banner (Figma Node 39:774) */}
      {post.attached_itinerary && (
        <div className="w-full bg-bauhaus-yellow/10 border-2 border-neutral-900 p-3 mb-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-hard-sm">
          <div>
            <div className="flex items-center gap-1.5">
              <Map size={14} strokeWidth={2.5} className="text-neutral-900" />
              <p className="text-[10px] font-black text-neutral-900 tracking-widest uppercase">
                TERTAUT ITINERARY:
              </p>
            </div>
            <p className="font-display font-black text-xs uppercase tracking-tight text-neutral-900 mt-0.5">
              {post.attached_itinerary.title}
            </p>
          </div>

          <Link
            to="/itinerary"
            className="shrink-0 h-[30px] px-3.5 bg-bauhaus-blue border-2 border-neutral-900 text-white text-[10px] font-black uppercase tracking-wider flex items-center justify-center hover:bg-bauhaus-blue/90 active:translate-x-[1px] active:translate-y-[1px] shadow-hard-sm transition-all whitespace-nowrap rounded-none"
          >
            Buka & Salin Rute →
          </Link>
        </div>
      )}

      {/* 5. Stats & Interactions Bar */}
      <div className="flex items-center gap-4 py-2 border-t-2 border-neutral-900 text-xs font-black text-neutral-900">
        <button
          type="button"
          onClick={() => onToggleLike(post.id)}
          className={`flex items-center gap-1.5 cursor-pointer uppercase tracking-wider transition-colors ${
            post.is_liked ? 'text-bauhaus-red' : 'text-neutral-900 hover:text-bauhaus-red'
          }`}
        >
          <Heart
            size={16}
            strokeWidth={2.5}
            className={post.is_liked ? 'fill-bauhaus-red text-bauhaus-red' : ''}
          />
          <span>{post.like_count} Suka</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenDetail?.(post)}
          className="flex items-center gap-1.5 text-neutral-900 hover:text-bauhaus-blue transition-colors cursor-pointer uppercase tracking-wider"
        >
          <MessageCircle size={16} strokeWidth={2.5} />
          <span>{post.comment_count || post.comments.length} Komentar</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-1.5 hover:text-bauhaus-blue transition-colors cursor-pointer ml-auto uppercase tracking-wider"
        >
          <Share2 size={16} strokeWidth={2.5} />
          <span>{copied ? 'Tersalin!' : 'Bagikan'}</span>
        </button>
      </div>

      {/* 6. Quick Comment Input Box */}
      <form onSubmit={handleCommentSubmit} className="mt-3">
        <div className="flex items-center gap-2 h-[38px] bg-neutral-50 border-2 border-neutral-900 px-3 shadow-hard-sm focus-within:bg-white transition-colors">
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={`Tulis komentar untuk ${post.author_name.split(' ')[0]}...`}
            className="flex-1 bg-transparent text-xs font-bold text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
          />
          {commentText.trim() && (
            <button
              type="submit"
              className="text-xs font-black text-bauhaus-blue uppercase tracking-wider hover:underline cursor-pointer"
            >
              Kirim
            </button>
          )}
        </div>
      </form>
    </article>
  )
}
