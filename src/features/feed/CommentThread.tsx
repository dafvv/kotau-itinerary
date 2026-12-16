import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { MessageCircle, Reply, Send, Trash2 } from 'lucide-react'
import { addComment, deleteComment, fetchComments } from '@/lib/api/social'
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel'
import { useAuth } from '@/features/auth/useAuth'
import { Button, Card, useToast } from '@/components/ui'

interface CommentThreadProps {
  postId: string
  commentCount: number
}

export function CommentThread({ postId, commentCount }: CommentThreadProps) {
  const { isAuthenticated, user } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [commentBody, setCommentBody] = useState('')
  const [replyToId, setReplyToId] = useState<string | null>(null)
  const [replyBody, setReplyBody] = useState('')

  const { data: comments = [] } = useQuery({
    queryKey: ['post-comments', postId],
    queryFn: () => fetchComments(postId),
    enabled: !!postId,
  })

  const realtimeSubscriptions = useMemo(
    () => [
      {
        table: 'post_comments' as const,
        event: '*' as const,
        filter: `post_id=eq.${postId}`,
        callback: () => {
          void queryClient.invalidateQueries({ queryKey: ['post-comments', postId] })
          void queryClient.invalidateQueries({ queryKey: ['post', postId] })
        },
      },
      {
        table: 'post_likes' as const,
        event: '*' as const,
        filter: `post_id=eq.${postId}`,
        callback: () => {
          void queryClient.invalidateQueries({ queryKey: ['post', postId] })
        },
      },
    ],
    [postId, queryClient]
  )

  useRealtimeChannel({
    channelName: postId ? `post-live-${postId}` : '',
    enabled: Boolean(postId),
    subscriptions: realtimeSubscriptions,
  })

  const commentMutation = useMutation({
    mutationFn: ({ body, parentId }: { body: string; parentId?: string | null }) =>
      addComment(postId, body, parentId),
    onSuccess: () => {
      setCommentBody('')
      setReplyBody('')
      setReplyToId(null)
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] })
      queryClient.invalidateQueries({ queryKey: ['post', postId] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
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
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      toast.success('Komentar dihapus.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus komentar.')
    },
  })

  return (
    <Card padding="md" className="space-y-5 shadow-xs">
      <h2 className="font-display text-base font-semibold text-ink-900 flex items-center gap-2">
        <MessageCircle size={17} strokeWidth={1.85} className="text-primary-600" />
        <span className="tabular-nums">Diskusi ({commentCount})</span>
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
            aria-label="Tulis komentar"
            className="flex-1 h-10 rounded-full bg-surface-subtle/70 border border-ink-200 px-4 text-sm text-ink-900 placeholder:text-ink-400 transition-all focus:outline-none focus:bg-surface-card focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12"
          />
          <Button
            type="submit"
            pill
            variant="primary"
            isLoading={commentMutation.isPending}
            disabled={!commentBody.trim()}
            leftIcon={<Send size={14} strokeWidth={1.85} />}
          >
            Kirim
          </Button>
        </form>
      ) : (
        <div className="p-3.5 rounded-2xl bg-pastel-sky/50 border border-pastel-sky-border flex items-center justify-between gap-3">
          <p className="text-xs text-ink-700">
            Masuk untuk ikut berkomentar di diskusi ini.
          </p>
          <Link
            to={`/auth?redirect=${encodeURIComponent(`/feed/${postId}`)}`}
            className="h-8 px-3.5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold font-ui-round inline-flex items-center shrink-0 transition-colors"
          >
            Masuk
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-ink-500">Belum ada komentar.</p>
        ) : (
          comments.map((comment) => {
            const authorName =
              comment.author?.full_name || `@${comment.author?.username || 'traveler'}`
            return (
              <div key={comment.id} className="space-y-2.5">
                <div className="p-4 rounded-2xl bg-surface-cream border border-ink-200/80 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-semibold text-ink-900 truncate">
                        {authorName}
                      </span>
                      <span className="text-xs text-ink-400 shrink-0">
                        {new Date(comment.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isAuthenticated && (
                        <button
                          type="button"
                          onClick={() =>
                            setReplyToId(replyToId === comment.id ? null : comment.id)
                          }
                          aria-expanded={replyToId === comment.id}
                          className="h-7 px-2.5 rounded-full inline-flex items-center gap-1 text-xs font-medium font-ui-round text-ink-600 hover:text-pastel-sky-ink hover:bg-pastel-sky/60 transition-colors cursor-pointer"
                        >
                          <Reply size={13} strokeWidth={1.85} />
                          <span>Balas</span>
                        </button>
                      )}
                      {user?.id === comment.author_id && (
                        <button
                          type="button"
                          onClick={() => deleteCommentMutation.mutate(comment.id)}
                          className="p-1.5 rounded-full text-ink-400 hover:text-error hover:bg-pastel-blush transition-colors cursor-pointer"
                          aria-label="Hapus komentar"
                        >
                          <Trash2 size={13} strokeWidth={1.85} />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-ink-700 leading-relaxed">{comment.body}</p>
                </div>

                {/* 1-level Replies */}
                {comment.replies.length > 0 && (
                  <div className="pl-5 space-y-2 border-l-2 border-pastel-sky-border ml-3">
                    {comment.replies.map((reply) => {
                      const replyAuthor =
                        reply.author?.full_name || `@${reply.author?.username || 'traveler'}`
                      return (
                        <div
                          key={reply.id}
                          className="p-3.5 rounded-2xl bg-surface-subtle/60 border border-ink-200/75 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-ink-900">
                              {replyAuthor}
                            </span>
                            {user?.id === reply.author_id && (
                              <button
                                type="button"
                                onClick={() => deleteCommentMutation.mutate(reply.id)}
                                className="p-1 rounded-full text-ink-400 hover:text-error hover:bg-pastel-blush transition-colors cursor-pointer"
                                aria-label="Hapus balasan"
                              >
                                <Trash2 size={12} strokeWidth={1.85} />
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-ink-700 leading-relaxed">{reply.body}</p>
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
                    className="pl-5 flex gap-2"
                  >
                    <input
                      type="text"
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder={`Balas ${authorName}...`}
                      aria-label={`Balas ${authorName}`}
                      className="flex-1 h-9 rounded-full bg-surface-card border border-ink-200 px-3.5 text-xs text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12"
                      autoFocus
                    />
                    <Button
                      type="submit"
                      pill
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
  )
}
