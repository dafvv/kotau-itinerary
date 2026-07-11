import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Navbar } from './Navbar'
import { EASE_OUT } from '@/lib/motion'

interface AppShellProps {
  children: ReactNode
  disableTransitions?: boolean
}

/**
 * KotaU Application Shell — responsive layout container for the core app.
 *
 * Desktop: Top-left navbar + Top-right account icon. No padding for full-screen maps.
 * Mobile:  Bottom tab nav.
 *
 * Page transitions: Desktop-only, snappy slide-up entrance with spring physics.
 * Mobile transitions are suppressed for perf on lower-end devices.
 */

/** Snappy editorial easing — matches the brand aesthetic */
const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.32, ease: EASE_OUT },
}

export function AppShell({ children, disableTransitions = false }: AppShellProps) {
  const location = useLocation()

  return (
    <div className="noise-overlay h-[100dvh] bg-surface text-text-primary overflow-hidden flex flex-col">
      <Navbar />

      <main
        className="flex-1 relative w-full h-full z-0 isolate"
        id="main-content"
      >
        {disableTransitions ? (
          children
        ) : (
          <>
            {/* Desktop-only AnimatePresence page transitions */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={location.pathname}
                className="w-full h-full hidden lg:block"
                {...PAGE_TRANSITION}
              >
                {children}
              </motion.div>
            </AnimatePresence>
    
            {/* Mobile: no transition wrapper for performance */}
            <div className="w-full h-full lg:hidden">
              {children}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
