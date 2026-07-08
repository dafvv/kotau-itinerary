import { useEffect, useRef, useState } from 'react'

interface UseIntersectionObserverOptions extends IntersectionObserverInit {
  /**
   * If true, disconnect the observer after the element is first intersected.
   * Useful for one-shot scroll-entry animations.
   */
  triggerOnce?: boolean
}

/**
 * Observes an element's visibility in the viewport.
 * Used for:
 *  - Scroll-entry animations (High-End Visual Design skill directive)
 *  - Lazy-loading images/content
 *
 * Uses IntersectionObserver — never window.addEventListener('scroll')
 * (which causes continuous reflows — react-best-practices skill).
 *
 * @example
 * const { ref, isIntersecting } = useIntersectionObserver({ triggerOnce: true })
 * <div ref={ref} className={isIntersecting ? 'in-view' : ''}>...</div>
 */
export function useIntersectionObserver(
  options: UseIntersectionObserverOptions = {}
) {
  const {
    threshold = 0.15,
    root = null,
    rootMargin = '0px 0px -64px 0px', // Trigger slightly before element enters viewport bottom
    triggerOnce = false,
  } = options

  const ref = useRef<HTMLElement | null>(null)
  const [isIntersecting, setIsIntersecting] = useState(false)
  const [hasTriggered, setHasTriggered] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (triggerOnce && hasTriggered) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsIntersecting(true)
          if (triggerOnce) {
            setHasTriggered(true)
            observer.disconnect()
          }
        } else if (!triggerOnce) {
          setIsIntersecting(false)
        }
      },
      { threshold, root, rootMargin }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [threshold, root, rootMargin, triggerOnce, hasTriggered])

  return { ref, isIntersecting }
}
