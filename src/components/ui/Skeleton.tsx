interface SkeletonProps {
  className?: string
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-shimmer rounded-none ${className}`}
      aria-hidden="true"
    />
  )
}

export function CardSkeleton() {
  return (
    <div className="bg-neutral-0 border border-neutral-200 rounded-none overflow-hidden shadow-xs">
      <Skeleton className="h-40 w-full" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-6 w-20" />
        </div>
      </div>
    </div>
  )
}

/** Skeleton preset for the map panel */
export function MapSkeleton() {
  return (
    <div className="w-full h-full min-h-[400px] bg-neutral-0 border-2 border-neutral-900 shadow-hard-sm rounded-none flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-neutral-900">
        <div className="animate-spin h-8 w-8 border-4 border-neutral-900 border-t-bauhaus-yellow shadow-hard-sm" />
        <span className="text-xs font-black uppercase tracking-widest">Memuat peta...</span>
      </div>
    </div>
  )
}
