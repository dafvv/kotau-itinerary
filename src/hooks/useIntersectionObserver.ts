import { useEffect, useState } from 'react'

interface UseIntersectionObserverOptions extends IntersectionObserverInit {
  triggerOnce?: boolean
}

/**
 * Observes an element's visibility in the viewport using a callback ref so
 * conditionally rendered sentinels attach reliably on mount.
 */
export function useIntersectionObserver(
  options: UseIntersectionObserverOptions = {}
) {
  const {
    threshold = 0.15,
    root = null,
    rootMargin = '0px 0px -64px 0px',
    triggerOnce = false,
  } = options

  const [node, setNode] = useState<HTMLElement | null>(null)
  const [isIntersecting, setIsIntersecting] = useState(false)
  const [hasTriggered, setHasTriggered] = useState(false)

  useEffect(() => {
    if (!node) return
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

    observer.observe(node)
    return () => observer.disconnect()
  }, [node, threshold, root, rootMargin, triggerOnce, hasTriggered])

  return { ref: setNode, isIntersecting }
}
