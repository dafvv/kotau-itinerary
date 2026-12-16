import { useNavigate } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { useToast } from '@/components/ui'

interface LikeButtonProps {
  liked: boolean
  count: number
  disabled?: boolean
  redirectPath?: string
  onToggle: () => void
}

export function LikeButton({
  liked,
  count,
  disabled = false,
  redirectPath = '/feed',
  onToggle,
}: LikeButtonProps) {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()

  const handleClick = () => {
    if (!isAuthenticated) {
      toast.info('Masuk terlebih dahulu untuk menyukai postingan.')
      navigate(`/auth?redirect=${encodeURIComponent(redirectPath)}`)
      return
    }
    onToggle()
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-pressed={liked}
      className={`h-8 px-3 rounded-full border text-xs font-semibold font-ui-round inline-flex items-center gap-1.5 transition-all duration-150 active:scale-[0.97] cursor-pointer disabled:opacity-60 tabular-nums ${
        liked
          ? 'bg-pastel-blush text-pastel-blush-ink border-pastel-blush-border shadow-xs'
          : 'bg-surface-subtle/70 hover:bg-pastel-blush/55 text-ink-600 hover:text-pastel-blush-ink border-ink-200/75 hover:border-pastel-blush-border'
      }`}
    >
      <Heart
        size={14}
        strokeWidth={1.9}
        className={liked ? 'fill-current' : ''}
        aria-hidden="true"
      />
      <span>{count} Suka</span>
    </button>
  )
}
