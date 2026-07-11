interface SkeletonProps {
  className?: string
}

/**
 * Skeleton loading placeholder — enhanced with a directional shimmer sweep
 * instead of the generic `animate-pulse`, for a more premium loading feel.
 *
 * Reserves space for async content to prevent layout jumps (content-jumping rule).
 */
export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-shimmer rounded-lg ${className}`}
      aria-hidden="true"
    />
  )
}

/** Skeleton preset for a POI/listing card */
export function CardSkeleton() {
  return (
    <div className="bezel-shell">
      <div className="rounded-[--radius-inner] bg-surface-card border border-border-subtle overflow-hidden">
        <Skeleton className="h-40 w-full rounded-none" />
        <div className="p-4 space-y-3">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

/** Skeleton preset for the map panel */
export function MapSkeleton() {
  return (
    <div className="bezel-shell w-full h-full min-h-[400px]">
      <div className="rounded-[--radius-inner] bg-border/20 h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-text-muted">
          <div className="animate-spin h-8 w-8 rounded-full border-2 border-brand-blue border-t-transparent" />
          <span className="text-sm">Memuat peta...</span>
        </div>
      </div>
    </div>
  )
}
