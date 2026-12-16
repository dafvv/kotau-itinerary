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
      className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
        liked ? 'text-accent-600 font-semibold' : 'hover:text-accent-600'
      }`}
    >
      <Heart
        size={16}
        strokeWidth={1.75}
        className={liked ? 'fill-accent-500 text-accent-500' : ''}
      />
      <span>{count} Suka</span>
    </button>
  )
}
