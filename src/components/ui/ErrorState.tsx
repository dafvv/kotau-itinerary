import { AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from './Button'

export interface ErrorStateProps {
  title?: string
  message?: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({
  title = 'Gagal memuat data',
  message = 'Terjadi kendala saat mengambil data. Silakan coba lagi.',
  onRetry,
  className = '',
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`bg-pastel-blush rounded-[28px] p-8 flex flex-col items-center text-center ${className}`}
    >
      <div
        className="w-13 h-13 rounded-[16px] bg-paper text-error shadow-xs flex items-center justify-center mb-3"
        aria-hidden="true"
      >
        <AlertCircle size={22} strokeWidth={2} />
      </div>
      <h3 className="font-display text-lg font-black text-ink-900">{title}</h3>
      <p className="text-[15px] text-ink-700 mt-1.5 max-w-md">{message}</p>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw size={14} strokeWidth={2} />}
          className="mt-5"
        >
          Coba Lagi
        </Button>
      )}
    </div>
  )
}
