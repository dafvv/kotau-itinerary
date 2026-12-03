import { Loader2 } from 'lucide-react'

export function PageLoading({ label = 'Memuat...' }: { label?: string }) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center w-full h-full">
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary-600" strokeWidth={2} />
        <p className="text-sm font-medium text-stone-500">{label}</p>
      </div>
    </div>
  )
}
