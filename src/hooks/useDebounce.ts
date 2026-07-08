import { useEffect, useState } from 'react'

/**
 * Debounces a value for the given delay in milliseconds.
 * Useful for search inputs to prevent excessive API calls.
 *
 * @example
 * const debouncedSearch = useDebounce(searchTerm, 400)
 * // debouncedSearch updates 400ms after searchTerm stops changing
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
