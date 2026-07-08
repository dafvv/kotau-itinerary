import { useEffect, useState } from 'react'

/**
 * Returns true when the viewport matches the given CSS media query.
 * Updates reactively when viewport changes.
 *
 * @example
 * const isMobile = useMediaQuery('(max-width: 767px)')
 * const isDesktop = useMediaQuery('(min-width: 1024px)')
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    // Server-safe default (lazy init)
    if (typeof window === 'undefined') return false
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    setMatches(mediaQuery.matches)

    const handler = (e: MediaQueryListEvent) => setMatches(e.matches)
    // Modern API — addEventListener (not deprecated addListener)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [query])

  return matches
}

/** Convenience: matches mobile breakpoint (< 768px) */
export function useIsMobile(): boolean {
  return useMediaQuery('(max-width: 767px)')
}

/** Convenience: matches desktop breakpoint (≥ 1024px) */
export function useIsDesktop(): boolean {
  return useMediaQuery('(min-width: 1024px)')
}
