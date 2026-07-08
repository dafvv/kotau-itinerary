import type { ReactNode } from 'react'
import { Navbar } from './Navbar'
import { BottomNav } from './BottomNav'

interface AppShellProps {
  children: ReactNode
}

/**
 * KotaU Application Shell — responsive layout container for the core app.
 *
 * Desktop: Top-left navbar + Top-right account icon. No padding for full-screen maps.
 * Mobile:  Bottom tab nav.
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="noise-overlay h-[100dvh] bg-surface text-text-primary overflow-hidden flex flex-col">
      <Navbar />

      <main
        className="flex-1 relative w-full h-full"
        id="main-content"
      >
        {children}
      </main>

      <BottomNav />
    </div>
  )
}
