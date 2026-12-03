import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, MessageCircle, Reply, Send, Trash2 } from 'lucide-react'
import { fetchPostById } from '@/lib/api/feed'
import { addComment, deleteComment, fetchComments, toggleLike } from '@/lib/api/social'
import { useAuth } from '@/features/auth/useAuth'
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageLoading,
  useToast,
} from '@/components/ui'
import { FeedPostCard } from '@/features/feed/FeedPostCard'

export function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [commentBody, setCommentBody] = useState('')
  const [replyToId, setReplyToId] = useState<string | null>(null)
  const [replyBody, setReplyBody] = useState('')

  const {
    data: post,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['post', postId],
    queryFn: () => fetchPostById(postId!),
    enabled: !!postId,
  })

  const { data: comments = [] } = useQuery({
    queryKey: ['post-comments', postId],
    queryFn: () => fetchComments(postId!),
    enabled: !!postId,
  })

  const likeMutation = useMutation({
    mutationFn: () => toggleLike(postId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post', postId] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui suka.')
    },
  })

  const commentMutation = useMutation({
    mutationFn: ({ body, parentId }: { body: string; parentId?: string | null }) =>
      addComment(postId!, body, parentId),
    onSuccess: () => {
      setCommentBody('')
      setReplyBody('')
      setReplyToId(null)
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] })
      queryClient.invalidateQueries({ queryKey: ['post', postId] })
      toast.success('Komentar terkirim.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal mengirim komentar.')
    },
  })

  const deleteCommentMutation = useMutation({
    mutationFn: deleteComment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] })
      queryClient.invalidateQueries({ queryKey: ['post', postId] })
      toast.success('Komentar dihapus.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus komentar.')
    },
  })

  if (isLoading) {
    return <PageLoading label="Memuat postingan..." />
  }

  if (isError) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <ErrorState
          title="Gagal memuat postingan"
          message="Terjadi kendala saat mengambil detail postingan."
          onRetry={() => refetch()}
        />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <EmptyState
          icon={<MessageCircle size={22} strokeWidth={1.75} />}
          title="Postingan tidak ditemukan"
          description="Postingan ini mungkin telah dihapus oleh penulisnya."
          action={
            <Link
              to="/feed"
              className="inline-flex items-center justify-center h-10 px-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
            >
              Kembali ke Komunitas
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link
        to="/feed"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors"
      >
        <ArrowLeft size={16} strokeWidth={1.75} />
        <span>Kembali ke Feed</span>
      </Link>

      <FeedPostCard
        post={post}
        onToggleLike={() => likeMutation.mutate()}
        onDeletePost={() => navigate('/feed')}
      />

      {/* Comment Section */}
      <Card padding="md" className="space-y-5">
        <h2 className="text-base font-semibold text-stone-900 flex items-center gap-2">
          <MessageCircle size={17} strokeWidth={1.75} className="text-primary-600" />
          <span>Diskusi ({post.comment_count})</span>
        </h2>

        {isAuthenticated ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!commentBody.trim()) return
              commentMutation.mutate({ body: commentBody })
            }}
            className="flex gap-2.5"
          >
            <input
              type="text"
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder="Tulis komentar..."
              className="flex-1 h-10 rounded-xl bg-surface-subtle border border-stone-200 px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-primary-600"
            />
            <Button
              type="submit"
              variant="primary"
              isLoading={commentMutation.isPending}
              disabled={!commentBody.trim()}
              leftIcon={<Send size={14} strokeWidth={1.75} />}
            >
              Kirim
            </Button>
          </form>
        ) : (
          <p className="text-xs text-stone-500">
            <Link
              to={`/auth?redirect=${encodeURIComponent(`/feed/${post.id}`)}`}
              className="font-semibold text-primary-600 hover:underline"
            >
              Masuk
            </Link>{' '}
            untuk ikut berkomentar.
          </p>
        )}

        <div className="space-y-4">
          {comments.length === 0 ? (
            <p className="text-sm text-stone-500">Belum ada komentar.</p>
          ) : (
            comments.map((comment) => {
              const authorName =
                comment.author?.full_name || `@${comment.author?.username || 'traveler'}`
              return (
                <div key={comment.id} className="space-y-2.5">
                  <div className="p-3.5 rounded-xl bg-surface border border-stone-200 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-stone-900">
                          {authorName}
                        </span>
                        <span className="text-xs text-stone-400">
                          {new Date(comment.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {isAuthenticated && (
                          <button
                            type="button"
                            onClick={() =>
                              setReplyToId(replyToId === comment.id ? null : comment.id)
                            }
                            className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-primary-700 cursor-pointer"
                          >
                            <Reply size={13} strokeWidth={1.75} />
                            <span>Balas</span>
                          </button>
                        )}
                        {user?.id === comment.author_id && (
                          <button
                            type="button"
                            onClick={() => deleteCommentMutation.mutate(comment.id)}
                            className="text-stone-400 hover:text-error cursor-pointer"
                            aria-label="Hapus komentar"
                          >
                            <Trash2 size={13} strokeWidth={1.75} />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-stone-700">{comment.body}</p>
                  </div>

                  {/* 1-level Replies */}
                  {comment.replies.length > 0 && (
                    <div className="pl-6 space-y-2 border-l-2 border-stone-200 ml-3">
                      {comment.replies.map((reply) => {
                        const replyAuthor =
                          reply.author?.full_name || `@${reply.author?.username || 'traveler'}`
                        return (
                          <div
                            key={reply.id}
                            className="p-3 rounded-xl bg-surface-subtle border border-stone-200 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-stone-900">
                                {replyAuthor}
                              </span>
                              {user?.id === reply.author_id && (
                                <button
                                  type="button"
                                  onClick={() => deleteCommentMutation.mutate(reply.id)}
                                  className="text-stone-400 hover:text-error cursor-pointer"
                                  aria-label="Hapus balasan"
                                >
                                  <Trash2 size={12} strokeWidth={1.75} />
                                </button>
                              )}
                            </div>
                            <p className="text-xs text-stone-700">{reply.body}</p>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Inline Reply Form */}
                  {replyToId === comment.id && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (!replyBody.trim()) return
                        commentMutation.mutate({ body: replyBody, parentId: comment.id })
                      }}
                      className="pl-6 flex gap-2"
                    >
                      <input
                        type="text"
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                        placeholder={`Balas ${authorName}...`}
                        className="flex-1 h-9 rounded-xl bg-white border border-stone-300 px-3 text-xs text-stone-900 focus:outline-none focus:border-primary-600"
                        autoFocus
                      />
                      <Button
                        type="submit"
                        size="sm"
                        variant="primary"
                        isLoading={commentMutation.isPending}
                        disabled={!replyBody.trim()}
                      >
                        Balas
                      </Button>
                    </form>
                  )}
                </div>
              )
            })
          )}
        </div>
      </Card>
    </div>
  )
}
