import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import { deletePost, fetchPostById } from '@/lib/api/feed'
import { toggleLike } from '@/lib/api/social'
import {
  EmptyState,
  ErrorState,
  PageLoading,
  useToast,
} from '@/components/ui'
import { FeedPostCard } from '@/features/feed/FeedPostCard'
import { CommentThread } from '@/features/feed/CommentThread'

export function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { toast } = useToast()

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

  const deletePostMutation = useMutation({
    mutationFn: () => deletePost(postId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      toast.success('Postingan dihapus.')
      navigate('/feed', { replace: true })
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus postingan.')
    },
  })

  if (isLoading) {
    return <PageLoading label="Memuat postingan..." />
  }

  if (isError) {
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-8 py-14">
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
      <div className="max-w-[760px] mx-auto px-4 sm:px-8 py-14">
        <EmptyState
          icon={<MessageCircle size={22} strokeWidth={1.75} />}
          title="Postingan tidak ditemukan"
          description="Postingan ini mungkin telah dihapus oleh penulisnya."
          action={
            <Link
              to="/feed"
              className="inline-flex items-center justify-center h-11 px-5.5 rounded-[16px] bg-primary-600 hover:bg-primary-700 text-white text-[15px] font-extrabold font-display shadow-xs transition-colors"
            >
              Kembali ke Komunitas
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="max-w-[760px] mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-6">
      <Link
        to="/feed"
        className="inline-flex items-center gap-2 text-[14px] font-bold font-display text-ink-600 hover:text-ink-900 transition-colors"
      >
        <ArrowLeft size={16} strokeWidth={2} />
        <span>Kembali ke Feed</span>
      </Link>

      <FeedPostCard
        post={post}
        onToggleLike={() => likeMutation.mutate()}
        onDeletePost={() => deletePostMutation.mutate()}
      />

      <CommentThread postId={post.id} commentCount={post.comment_count} />
    </div>
  )
}
