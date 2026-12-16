import { Loader2 } from 'lucide-react'

export interface SkeletonProps {
  className?: string
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-shimmer rounded-2xl ${className}`}
      aria-hidden="true"
    />
  )
}

export function CardSkeleton() {
  return (
    <div className="bg-surface-card border border-ink-200/80 rounded-3xl overflow-hidden shadow-xs">
      <div className="h-40 w-full animate-shimmer" aria-hidden="true" />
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
      <div className="bg-surface-card/90 border border-ink-200/80 shadow-sm rounded-full px-5 py-2.5 flex items-center gap-2.5 text-ink-600">
        <Loader2 className="h-5 w-5 animate-spin text-primary-600" strokeWidth={2} aria-hidden="true" />
        <span className="text-sm font-medium font-ui-round">Memuat peta...</span>
      </div>
    </div>
  )
}
