import { Loader2 } from 'lucide-react'

export function PageLoading({ label = 'Memuat...' }: { label?: string }) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center w-full h-full bg-cream">
      <div className="bg-paper crest-hairline shadow-md rounded-[18px] px-6 py-3.5 flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary-600" strokeWidth={2.25} aria-hidden="true" />
        <p className="text-[15px] font-extrabold font-display text-ink-900">{label}</p>
      </div>
    </div>
  )
}
