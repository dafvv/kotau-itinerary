import { useCallback, useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

const STORAGE_KEY = 'kotau-theme'

/**
 * Theme management hook for KotaU dark/light mode (PRD NFR2).
 *
 * Persists preference to localStorage.
 * Applies .dark class to <html> element (Tailwind v4 dark mode strategy).
 * Defaults to system preference on first visit.
 */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    // Read cached preference first (lazy state init — react-best-practices skill)
    const stored = localStorage.getItem(STORAGE_KEY) as Theme | null
    if (stored === 'light' || stored === 'dark') return stored
    // Fall back to system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  })

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'))
  }, [])

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme)
  }, [])

  return { theme, isDark: theme === 'dark', toggleTheme, setTheme }
}
