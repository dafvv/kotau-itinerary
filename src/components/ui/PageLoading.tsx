import { Loader2 } from 'lucide-react'

export function PageLoading({ label = 'Memuat...' }: { label?: string }) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center w-full h-full bg-surface">
      <div className="bg-surface-card border border-ink-200/80 shadow-sm rounded-full px-5 py-3 flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary-600" strokeWidth={2} aria-hidden="true" />
        <p className="text-sm font-medium font-ui-round text-ink-700">{label}</p>
      </div>
    </div>
  )
}
