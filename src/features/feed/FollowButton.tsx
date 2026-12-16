import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { UserCheck, UserPlus } from 'lucide-react'
import { checkIsFollowing, toggleFollow } from '@/lib/api/social'
import { useAuth } from '@/features/auth/useAuth'
import { Button, useToast } from '@/components/ui'

interface FollowButtonProps {
  targetUserId: string
  targetUsername?: string
  size?: 'sm' | 'md'
  redirectPath?: string
}

export function FollowButton({
  targetUserId,
  targetUsername,
  size = 'sm',
  redirectPath = '/feed',
}: FollowButtonProps) {
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const isSelf = user?.id === targetUserId

  const { data: isFollowing = false } = useQuery({
    queryKey: ['is-following', targetUserId],
    queryFn: () => checkIsFollowing(targetUserId),
    enabled: isAuthenticated && !!targetUserId && !isSelf,
  })

  const followMutation = useMutation({
    mutationFn: () => toggleFollow(targetUserId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['is-following', targetUserId] })
      queryClient.invalidateQueries({ queryKey: ['follow-counts', targetUserId] })
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      const handle = targetUsername ? `@${targetUsername}` : 'pengguna'
      toast.success(
        res.following ? `Mulai mengikuti ${handle}.` : `Berhenti mengikuti ${handle}.`
      )
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui status ikuti.')
    },
  })

  if (isSelf || !targetUserId) return null

  const handleClick = () => {
    if (!isAuthenticated) {
      toast.info('Masuk terlebih dahulu untuk mengikuti pengguna ini.')
      navigate(`/auth?redirect=${encodeURIComponent(redirectPath)}`)
      return
    }
    followMutation.mutate()
  }

  if (size === 'sm') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={followMutation.isPending}
        aria-pressed={isFollowing}
        className={`h-8 px-3.5 rounded-full text-xs font-semibold font-ui-round border transition-all duration-150 active:scale-[0.97] cursor-pointer disabled:opacity-60 shrink-0 ${
          isFollowing
            ? 'bg-surface-subtle border-ink-200/80 text-ink-700 hover:bg-surface-hover'
            : 'bg-pastel-sky border-pastel-sky-border text-pastel-sky-ink hover:bg-primary-100'
        }`}
      >
        {isFollowing ? 'Mengikuti' : 'Ikuti'}
      </button>
    )
  }

  return (
    <Button
      pill
      variant={isFollowing ? 'outline' : 'primary'}
      isLoading={followMutation.isPending}
      onClick={handleClick}
      leftIcon={
        isFollowing ? (
          <UserCheck size={16} strokeWidth={1.75} />
        ) : (
          <UserPlus size={16} strokeWidth={1.75} />
        )
      }
    >
      {isFollowing ? 'Mengikuti' : 'Ikuti'}
    </Button>
  )
}
