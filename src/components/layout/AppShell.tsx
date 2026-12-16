import type { ReactNode } from 'react'
import { TopNavbar } from './TopNavbar'
import { MobileBottomNav } from './MobileBottomNav'
import { Footer } from './Footer'

interface AppShellProps {
  children: ReactNode
  showFooter?: boolean
}

/**
 * Standard Crest application shell.
 * Naturally scrolling page layout with sticky desktop top navbar and mobile bottom nav.
 */
export function AppShell({ children, showFooter = true }: AppShellProps) {
  return (
    <div className="min-h-dvh bg-surface text-ink-900 flex flex-col font-sans">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:px-4 focus:py-2 focus:rounded-full focus:bg-primary-600 focus:text-white focus:text-sm focus:font-semibold focus:shadow-md"
      >
        Lewati ke konten utama
      </a>

      <TopNavbar />

      <main
        className="flex-1 min-h-[calc(100dvh-4rem)] pb-24 md:pb-12"
        id="main-content"
      >
        {children}
      </main>

      {showFooter && <Footer />}
      <MobileBottomNav />
    </div>
  )
}
