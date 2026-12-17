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
    <Card padding="none" className="rounded-[28px] p-6 sm:p-7 space-y-5 shadow-xs">
      <h2 className="font-display text-xl font-black text-ink-900 flex items-center gap-2.5">
        <MessageCircle size={19} strokeWidth={1.85} className="text-primary-600" />
        <span className="tabular-nums">Diskusi ({commentCount})</span>
      </h2>

      {isAuthenticated ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!commentBody.trim()) return
            commentMutation.mutate({ body: commentBody })
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
            placeholder="Tulis komentar..."
            aria-label="Tulis komentar"
            className="flex-1 h-11 rounded-[16px] bg-field crest-hairline px-4 text-[15px] text-ink-900 placeholder:text-ink-400 transition-all focus:outline-none focus:bg-paper focus:ring-2 focus:ring-primary-600"
          />
          <Button
            type="submit"
            variant="primary"
            isLoading={commentMutation.isPending}
            disabled={!commentBody.trim()}
            leftIcon={<Send size={14} strokeWidth={1.85} />}
          >
            Kirim
          </Button>
        </form>
      ) : (
        <div className="p-4 rounded-[20px] bg-pastel-sky flex items-center justify-between gap-3">
          <p className="text-[14px] font-medium text-ink-900">
            Masuk untuk ikut berkomentar di diskusi ini.
          </p>
          <Link
            to={`/auth?redirect=${encodeURIComponent(`/feed/${postId}`)}`}
            className="h-9 px-4 rounded-[14px] bg-primary-600 hover:bg-primary-700 text-white text-[13px] font-extrabold font-display inline-flex items-center shrink-0 transition-colors"
          >
            Masuk
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-[15px] text-ink-500">Belum ada komentar.</p>
        ) : (
          comments.map((comment) => {
            const authorName =
              comment.author?.full_name || `@${comment.author?.username || 'traveler'}`
            return (
              <div key={comment.id} className="space-y-3">
                <div className="p-5 rounded-[22px] bg-field/70 crest-hairline space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-display text-[14px] font-black text-ink-900 truncate">
                        {authorName}
                      </span>
                      <span className="text-[13px] text-ink-400 shrink-0">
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
                          className="h-8 px-3 rounded-[12px] inline-flex items-center gap-1.5 text-[13px] font-bold font-display text-ink-600 hover:text-pastel-sky-ink hover:bg-pastel-sky transition-colors cursor-pointer"
                        >
                          <Reply size={14} strokeWidth={1.85} />
                          <span>Balas</span>
                        </button>
                      )}
                      {user?.id === comment.author_id && (
                        <button
                          type="button"
                          onClick={() => deleteCommentMutation.mutate(comment.id)}
                          className="p-2 rounded-[12px] text-ink-400 hover:text-error hover:bg-pastel-blush transition-colors cursor-pointer"
                          aria-label="Hapus komentar"
                        >
                          <Trash2 size={14} strokeWidth={1.85} />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-[15px] text-ink-700 leading-relaxed">{comment.body}</p>
                </div>

                {/* 1-level Replies */}
                {comment.replies.length > 0 && (
                  <div className="pl-5 space-y-2.5 border-l border-pastel-sky-border ml-3">
                    {comment.replies.map((reply) => {
                      const replyAuthor =
                        reply.author?.full_name || `@${reply.author?.username || 'traveler'}`
                      return (
                        <div
                          key={reply.id}
                          className="p-4 rounded-[18px] bg-paper crest-hairline space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-[13px] font-black text-ink-900">
                              {replyAuthor}
                            </span>
                            {user?.id === reply.author_id && (
                              <button
                                type="button"
                                onClick={() => deleteCommentMutation.mutate(reply.id)}
                                className="p-1.5 rounded-[10px] text-ink-400 hover:text-error hover:bg-pastel-blush transition-colors cursor-pointer"
                                aria-label="Hapus balasan"
                              >
                                <Trash2 size={13} strokeWidth={1.85} />
                              </button>
                            )}
                          </div>
                          <p className="text-[14px] text-ink-700 leading-relaxed">{reply.body}</p>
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
                    className="pl-5 flex gap-2.5"
                  >
                    <input
                      type="text"
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder={`Balas ${authorName}...`}
                      aria-label={`Balas ${authorName}`}
                      className="flex-1 h-10 rounded-[14px] bg-field crest-hairline px-3.5 text-[14px] text-ink-900 placeholder:text-ink-400 focus:outline-none focus:bg-paper focus:ring-2 focus:ring-primary-600"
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
  )
}
