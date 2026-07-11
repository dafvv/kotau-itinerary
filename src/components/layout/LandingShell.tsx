import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LandingNavbar } from './LandingNavbar'
import { Footer } from './Footer'
import { EASE_OUT } from '@/lib/motion'

interface LandingShellProps {
  children: ReactNode
}

/**
 * KotaU Landing Shell
 *
 * Dedicated layout for the landing/marketing page.
 * Uses a transparent/blur navbar that becomes solid on scroll.
 * Desktop-only page transitions: snappy slide-up entrance.
 */

const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.38, ease: EASE_OUT },
}

export function LandingShell({ children }: LandingShellProps) {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-surface flex flex-col font-sans text-text-primary">
      <LandingNavbar />

      <main className="flex-1 w-full flex flex-col">
        {/* Desktop-only AnimatePresence page transitions */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            className="flex-1 w-full flex-col hidden lg:flex"
            {...PAGE_TRANSITION}
          >
            {children}
          </motion.div>
        </AnimatePresence>

        {/* Mobile: no transition wrapper for performance */}
        <div className="flex-1 w-full flex flex-col lg:hidden">
          {children}
        </div>
      </main>

      <Footer />
    </div>
  )
}
