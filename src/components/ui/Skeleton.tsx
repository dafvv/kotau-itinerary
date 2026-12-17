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
    <div className="bg-paper crest-hairline rounded-[26px] overflow-hidden">
      <div className="h-40 w-full animate-shimmer" aria-hidden="true" />
      <div className="p-6 space-y-3.5">
        <Skeleton className="h-5 w-3/4 rounded-[10px]" />
        <Skeleton className="h-4 w-1/2 rounded-[10px]" />
        <div className="flex gap-2 pt-1">
          <Skeleton className="h-6 w-16 rounded-[10px]" />
          <Skeleton className="h-6 w-20 rounded-[10px]" />
        </div>
      </div>
    </div>
  )
}

/** Skeleton preset for the map panel */
export function MapSkeleton() {
  return (
    <div className="w-full h-full min-h-[400px] bg-field flex items-center justify-center">
      <div className="bg-paper crest-hairline shadow-md rounded-[18px] px-6 py-3.5 flex items-center gap-2.5 text-ink-900">
        <Loader2 className="h-5 w-5 animate-spin text-primary-600" strokeWidth={2.25} aria-hidden="true" />
        <span className="text-[15px] font-extrabold font-display text-ink-900">Memuat peta...</span>
      </div>
    </div>
  )
}
