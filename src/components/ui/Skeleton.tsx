import { Loader2 } from 'lucide-react'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`bg-stone-200/70 animate-pulse rounded-xl ${className}`}
      aria-hidden="true"
    />
  )
}

export function CardSkeleton() {
  return (
    <div className="bg-surface-card border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
      <div className="h-40 w-full bg-stone-200/70 animate-pulse" aria-hidden="true" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-2 pt-1">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </div>
    </div>
  )
}

/** Skeleton preset for the map panel */
export function MapSkeleton() {
  return (
    <div className="w-full h-full min-h-[400px] bg-surface-subtle flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-stone-500">
        <Loader2 className="h-7 w-7 animate-spin text-primary-600" strokeWidth={2} />
        <span className="text-sm font-medium">Memuat peta...</span>
      </div>
    </div>
  )
}
