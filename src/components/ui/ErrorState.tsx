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
      className={`bg-pastel-blush/80 border border-pastel-blush-border rounded-3xl p-6 flex flex-col items-center text-center ${className}`}
    >
      <div
        className="w-11 h-11 rounded-2xl bg-white/90 text-error border border-pastel-blush-border shadow-xs flex items-center justify-center mb-3"
        aria-hidden="true"
      >
        <AlertCircle size={20} strokeWidth={1.9} />
      </div>
      <h3 className="font-display text-sm font-semibold text-ink-900">{title}</h3>
      <p className="text-xs text-ink-600 mt-1 max-w-sm">{message}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          pill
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
