import { AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from './Button'

interface ErrorStateProps {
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
      className={`bg-error-bg border border-error/20 rounded-2xl p-5 flex flex-col items-center text-center ${className}`}
    >
      <div className="w-10 h-10 rounded-full bg-white/80 text-error flex items-center justify-center mb-3">
        <AlertCircle size={20} strokeWidth={1.75} />
      </div>
      <h3 className="text-sm font-semibold text-stone-900">{title}</h3>
      <p className="text-xs text-stone-600 mt-1 max-w-sm">{message}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw size={14} strokeWidth={1.75} />}
          className="mt-4"
        >
          Coba Lagi
        </Button>
      )}
    </div>
  )
}
