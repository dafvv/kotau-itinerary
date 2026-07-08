import type { ReactNode } from 'react'
import { LandingNavbar } from './LandingNavbar'
import { BottomNav } from './BottomNav'

interface LandingShellProps {
  children: ReactNode
}

/**
 * KotaU Landing Shell — responsive layout container for the home page.
 *
 * Desktop: Top floating island navbar + scrollable content (80px top padding)
 * Mobile:  No top nav (hamburger button only) + bottom tab nav (80px bottom padding)
 */
export function LandingShell({ children }: LandingShellProps) {
  return (
    <div className="noise-overlay min-h-[100dvh] bg-surface text-text-primary">
      <LandingNavbar />

      <main
        className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-28 md:pt-24 md:pb-12"
        id="main-content"
      >
        {children}
      </main>

      <BottomNav />
    </div>
  )
}
