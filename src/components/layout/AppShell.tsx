import type { ReactNode } from 'react'
import { TopNavbar } from './TopNavbar'
import { MobileBottomNav } from './MobileBottomNav'
import { Footer } from './Footer'

interface AppShellProps {
  children: ReactNode
  showFooter?: boolean
}

/**
 * Standard Warm Editorial application shell.
 * Naturally scrolling page layout with sticky desktop top navbar and mobile bottom nav.
 */
export function AppShell({ children, showFooter = true }: AppShellProps) {
  return (
    <div className="min-h-dvh bg-surface text-stone-900 flex flex-col font-sans">
      <TopNavbar />

      <main
        className="flex-1 min-h-[calc(100dvh-4rem)] pb-20 md:pb-8"
        id="main-content"
      >
        {children}
      </main>

      {showFooter && <Footer />}
      <MobileBottomNav />
    </div>
  )
}
