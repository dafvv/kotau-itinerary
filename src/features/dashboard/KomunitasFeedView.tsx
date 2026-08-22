import { useState } from 'react'
import {
  INITIAL_FEED_POSTS,
  INITIAL_TRENDING_TOPICS,
  INITIAL_RECOMMENDED_USERS,
  type FeedPost,
  type RecommendedUser,
} from '@/features/feed/mockFeedData'
import { FeedComposer } from '@/features/feed/FeedComposer'
import { FeedPostCard } from '@/features/feed/FeedPostCard'
import { PostDetailModal } from '@/features/feed/PostDetailModal'
import { Flame, Map, MapPin, Star, User, X } from 'lucide-react'

type FeedFilterType = 'all' | 'itinerary' | 'poi' | 'following'

export function KomunitasFeedView() {
  const [activeFilter, setActiveFilter] = useState<FeedFilterType>('all')
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_FEED_POSTS)
  const [users, setUsers] = useState<RecommendedUser[]>(INITIAL_RECOMMENDED_USERS)
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [selectedPost, setSelectedPost] = useState<FeedPost | null>(null)

  const handlePostCreated = (newPost: FeedPost) => {
    setPosts([newPost, ...posts])
  }

  const handleToggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const nextIsLiked = !p.is_liked
          return {
            ...p,
            is_liked: nextIsLiked,
            like_count: nextIsLiked ? p.like_count + 1 : Math.max(0, p.like_count - 1),
          }
        }
        return p
      })
    )
  }

  const handleToggleFollow = (authorId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.author_id === authorId) {
          return { ...p, is_following: !p.is_following }
        }
        return p
      })
    )
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === authorId || u.name.includes(authorId)) {
          return { ...u, is_following: !u.is_following }
        }
        return u
      })
    )
  }

  const handleAddComment = (postId: string, commentText: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const newComment = {
            id: `c-${Date.now()}`,
            author_name: 'Budi Pratama',
            author_handle: '@budipratama',
            content: commentText,
            created_at: 'Baru saja',
          }
          return {
            ...p,
            comment_count: (p.comment_count || 0) + 1,
            comments: [...p.comments, newComment],
          }
        }
        return p
      })
    )
  }

  // Filter posts
  const filteredPosts = posts.filter((p) => {
    if (selectedTag) {
      return (
        p.caption.toLowerCase().includes(selectedTag.toLowerCase()) ||
        p.author_city.toLowerCase().includes(selectedTag.replace('#', '').toLowerCase())
      )
    }

    if (activeFilter === 'itinerary') {
      return !!p.attached_itinerary
    }
    if (activeFilter === 'poi') {
      return p.category_tag === 'poi'
    }
    if (activeFilter === 'following') {
      return p.is_following
    }
    return true
  })

  const currentModalPost = selectedPost
    ? posts.find((p) => p.id === selectedPost.id) || selectedPost
    : null

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* ── Column 1: Left Navigation Sidebar (Figma Node 39:740) ── */}
      <aside className="lg:col-span-3 bg-white border-4 border-neutral-900 shadow-hard-8 p-4 lg:sticky lg:top-[96px] rounded-none">
        <p className="text-[10px] font-black text-neutral-900 tracking-widest uppercase mb-3 flex items-center gap-1.5">
          <span className="w-2 h-2 bg-bauhaus-blue border border-neutral-900" />
          FEED KOMUNITAS
        </p>

        <nav className="space-y-2" aria-label="Kategori Feed">
          <button
            type="button"
            onClick={() => {
              setActiveFilter('all')
              setSelectedTag(null)
            }}
            className={`w-full text-left h-[40px] px-3 text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 border-2 rounded-none ${
              activeFilter === 'all' && !selectedTag
                ? 'bg-bauhaus-yellow border-neutral-900 text-neutral-900 shadow-hard-sm'
                : 'bg-white border-transparent text-neutral-800 hover:bg-neutral-100 hover:border-neutral-900'
            }`}
          >
            <Flame size={16} strokeWidth={2.5} />
            <span>Semua Postingan</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveFilter('itinerary')
              setSelectedTag(null)
            }}
            className={`w-full text-left h-[40px] px-3 text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 border-2 rounded-none ${
              activeFilter === 'itinerary' && !selectedTag
                ? 'bg-bauhaus-yellow border-neutral-900 text-neutral-900 shadow-hard-sm'
                : 'bg-white border-transparent text-neutral-800 hover:bg-neutral-100 hover:border-neutral-900'
            }`}
          >
            <Map size={16} strokeWidth={2.5} />
            <span>Post Itinerary</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveFilter('poi')
              setSelectedTag(null)
            }}
            className={`w-full text-left h-[40px] px-3 text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 border-2 rounded-none ${
              activeFilter === 'poi' && !selectedTag
                ? 'bg-bauhaus-yellow border-neutral-900 text-neutral-900 shadow-hard-sm'
                : 'bg-white border-transparent text-neutral-800 hover:bg-neutral-100 hover:border-neutral-900'
            }`}
          >
            <MapPin size={16} strokeWidth={2.5} />
            <span>Check-in POI</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveFilter('following')
              setSelectedTag(null)
            }}
            className={`w-full text-left h-[40px] px-3 text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 border-2 rounded-none ${
              activeFilter === 'following' && !selectedTag
                ? 'bg-bauhaus-yellow border-neutral-900 text-neutral-900 shadow-hard-sm'
                : 'bg-white border-transparent text-neutral-800 hover:bg-neutral-100 hover:border-neutral-900'
            }`}
          >
            <Star fill='currentColor' size={16} strokeWidth={2.5} />
            <span>Mengikuti</span>
          </button>
        </nav>
      </aside>

      {/* ── Column 2: Center Feed Stream (Figma Node 39:750) ── */}
      <main className="lg:col-span-6 space-y-4">
        {/* Selected Tag Notice (if active) */}
        {selectedTag && (
          <div className="flex items-center justify-between p-3.5 bg-bauhaus-yellow border-2 border-neutral-900 shadow-hard-sm text-xs">
            <span className="font-black uppercase tracking-wide text-neutral-900">
              Topik: <strong>{selectedTag}</strong>
            </span>
            <button
              onClick={() => setSelectedTag(null)}
              className="text-xs font-black text-neutral-900 hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>Hapus Filter</span>
              <X size={14} strokeWidth={2.5} />
            </button>
          </div>
        )}

        {/* Composer Card (Figma Node 39:751) */}
        <FeedComposer onPostCreated={handlePostCreated} />

        {/* Feed Posts List */}
        {filteredPosts.length === 0 ? (
          <div className="p-8 text-center bg-white border-4 border-neutral-900 shadow-hard-8">
            <p className="text-neutral-600 text-xs font-bold uppercase tracking-wider">
              Belum ada postingan dalam kategori ini.
            </p>
          </div>
        ) : (
          filteredPosts.map((post) => (
            <FeedPostCard
              key={post.id}
              post={post}
              onToggleLike={handleToggleLike}
              onToggleFollow={handleToggleFollow}
              onAddComment={handleAddComment}
              onOpenDetail={(p) => setSelectedPost(p)}
            />
          ))
        )}
      </main>

      {/* ── Instagram-Style Post Detail Modal ── */}
      {currentModalPost && (
        <PostDetailModal
          post={currentModalPost}
          onClose={() => setSelectedPost(null)}
          onToggleLike={handleToggleLike}
          onToggleFollow={handleToggleFollow}
          onAddComment={handleAddComment}
        />
      )}

      {/* ── Column 3: Right Sidebar (Trends & Recommendations) (Figma Node 39:784) ── */}
      <aside className="lg:col-span-3 space-y-6 lg:sticky lg:top-[96px]">
        {/* Topik Hangat Perkotaan (Trending Hashtags) */}
        <div className="bg-white border-4 border-neutral-900 shadow-hard-8 p-4 rounded-none">
          <p className="text-[10px] font-black text-neutral-900 tracking-widest uppercase mb-3 flex items-center gap-1.5">
            <span className="w-2 h-2 bg-bauhaus-red border border-neutral-900 rounded-full" />
            TOPIK HANGAT
          </p>

          <div className="space-y-2">
            {INITIAL_TRENDING_TOPICS.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedTag(topic.tag)}
                className={`w-full text-left p-3 border-2 transition-all cursor-pointer rounded-none ${
                  selectedTag === topic.tag
                    ? 'bg-bauhaus-yellow border-neutral-900 shadow-hard-sm'
                    : 'bg-neutral-50 border-neutral-900 hover:bg-neutral-100'
                }`}
              >
                <p className="text-xs font-black text-bauhaus-blue uppercase tracking-tight leading-tight">
                  {topic.tag}
                </p>
                <p className="text-[10px] font-bold text-neutral-600 mt-1 uppercase tracking-wider leading-tight">
                  {topic.posts_count}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Rekomendasi Traveler Lokal */}
        <div className="bg-white border-4 border-neutral-900 shadow-hard-8 p-4 rounded-none">
          <p className="text-[10px] font-black text-neutral-900 tracking-widest uppercase mb-3 flex items-center gap-1.5">
            <span className="w-2 h-2 bg-bauhaus-yellow border border-neutral-900" />
            REKOMENDASI TRAVELER
          </p>

          <div className="space-y-3">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-2.5 bg-neutral-50 border-2 border-neutral-900 shadow-hard-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-[36px] h-[36px] bg-bauhaus-blue border-2 border-neutral-900 flex items-center justify-center text-white shrink-0 overflow-hidden shadow-hard-sm">
                    <User size={18} strokeWidth={2} />
                  </div>
                  <div className="min-w-0">
                    <h5 className="text-xs font-black text-neutral-900 uppercase tracking-tight leading-tight truncate">
                      {user.name}
                    </h5>
                    <p className="text-[10px] font-bold text-neutral-600 uppercase tracking-wider leading-tight truncate mt-0.5">
                      {user.handle} • {user.role}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleFollow(user.id)}
                  className={`shrink-0 h-[28px] px-2.5 text-[10px] font-black uppercase tracking-wider border-2 border-neutral-900 transition-all cursor-pointer ml-2 shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] ${
                    user.is_following
                      ? 'bg-white text-neutral-600'
                      : 'bg-bauhaus-yellow text-neutral-900 hover:bg-bauhaus-yellow/90'
                  }`}
                >
                  {user.is_following ? 'Mengikuti' : '+ Ikuti'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  )
}
