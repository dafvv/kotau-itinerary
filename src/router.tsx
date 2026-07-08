import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { LandingShell } from '@/components/layout/LandingShell'
import { AuthGuard } from '@/features/auth/AuthGuard'
import { HomePage } from '@/pages/HomePage'
import { ExplorePage } from '@/pages/ExplorePage'
import { ItineraryPage } from '@/pages/ItineraryPage'
import { ListingPage } from '@/pages/ListingPage'
import { AuthPage } from '@/pages/AuthPage'

// ─── Layout Wrappers ───────────────────────────────────────────
function AppLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}

function LandingLayout() {
  return (
    <LandingShell>
      <Outlet />
    </LandingShell>
  )
}

// ─── Utility Pages ─────────────────────────────────────────────
function AuthCallbackPage() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
        <p className="text-sm text-text-secondary">Memproses autentikasi...</p>
      </div>
    </div>
  )
}

function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <span className="font-display text-8xl font-black text-brand-blue/20">404</span>
      <h1 className="font-display text-3xl font-black text-text-primary mt-4 mb-2">
        Halaman Tidak Ditemukan
      </h1>
      <p className="text-text-secondary mb-8">
        Maaf, halaman yang kamu cari tidak ada atau telah dipindahkan.
      </p>
      <a
        href="/"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-blue text-white font-semibold text-sm hover:bg-brand-blue/80 transition-colors duration-300"
      >
        Kembali ke Beranda
      </a>
    </div>
  )
}

/**
 * KotaU application router
 */
const router = createBrowserRouter([
  {
    element: <LandingLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'auth',
        element: <AuthPage />,
      },
    ]
  },
  {
    element: <AppLayout />,
    children: [
      {
        path: 'explore',
        element: (
          <ExplorePage />
        ),
      },
      {
        path: 'itinerary',
        element: (
          <AuthGuard>
            <ItineraryPage />
          </AuthGuard>
        ),
      },
      {
        path: 'listing',
        element: <ListingPage />,
      },
      {
        path: 'auth/callback',
        element: <AuthCallbackPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
])

export function Router() {
  return <RouterProvider router={router} />
}
