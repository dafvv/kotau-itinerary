import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { LandingShell } from '@/components/layout/LandingShell'
import { MapLayout } from '@/components/layout/MapLayout'
import { AuthGuard } from '@/features/auth/AuthGuard'
import { PageLoading } from '@/components/ui/PageLoading'

// Lazy-loaded page components for bundle size optimization
const HomePage = lazy(() => import('@/pages/HomePage').then(m => ({ default: m.HomePage })))
const ExplorePage = lazy(() => import('@/pages/ExplorePage').then(m => ({ default: m.ExplorePage })))
const ItineraryPage = lazy(() => import('@/pages/ItineraryPage').then(m => ({ default: m.ItineraryPage })))
const ListingPage = lazy(() => import('@/pages/ListingPage').then(m => ({ default: m.ListingPage })))
const AuthPage = lazy(() => import('@/pages/AuthPage').then(m => ({ default: m.AuthPage })))
const ArticlesPage = lazy(() => import('@/pages/ArticlesPage').then(m => ({ default: m.ArticlesPage })))
const WriteArticlePage = lazy(() => import('@/pages/WriteArticlePage').then(m => ({ default: m.WriteArticlePage })))
const DashboardLC = lazy(() => import('@/pages/DashboardLC').then(m => ({ default: m.DashboardLC })))
const DashboardLG = lazy(() => import('@/pages/DashboardLG').then(m => ({ default: m.DashboardLG })))
const AccountPage = lazy(() => import('@/pages/AccountPage').then(m => ({ default: m.AccountPage })))

function AppLayout() {
  return (
    <AppShell>
      <Suspense fallback={<PageLoading />}>
        <Outlet />
      </Suspense>
    </AppShell>
  )
}

function MapAppLayout() {
  return (
    <AppShell disableTransitions>
      <MapLayout />
    </AppShell>
  )
}

function LandingLayout() {
  return (
    <LandingShell>
      <Suspense fallback={<PageLoading />}>
        <Outlet />
      </Suspense>
    </LandingShell>
  )
}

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

function RootErrorBoundary() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <span className="material-symbols-outlined text-6xl text-brand-blue mb-4">warning</span>
      <h1 className="font-display text-2xl font-black text-text-primary mb-2">Terjadi Kesalahan Aplikasi</h1>
      <p className="text-text-secondary mb-6 max-w-md text-sm">
        Maaf, terjadi kesalahan saat memuat komponen ini. Silakan muat ulang halaman.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="px-6 py-3 rounded-full bg-brand-blue text-white font-bold text-sm hover:bg-brand-blue/90 transition-colors shadow-md cursor-pointer"
      >
        Muat Ulang Halaman
      </button>
    </div>
  )
}

const router = createBrowserRouter([
  {
    element: <LandingLayout />,
    errorElement: <RootErrorBoundary />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'auth',
        element: <AuthPage />,
      },
    ]
  },
  {
    element: <MapAppLayout />,
    errorElement: <RootErrorBoundary />,
    children: [
      {
        path: 'explore',
        element: <ExplorePage />,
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
    ],
  },
  {
    element: <AppLayout />,
    errorElement: <RootErrorBoundary />,
    children: [
      {
        path: 'articles',
        element: <ArticlesPage />,
      },
      {
        path: 'write-article',
        element: (
          <AuthGuard>
            <WriteArticlePage />
          </AuthGuard>
        ),
      },
      {
        path: 'dashboard-lc',
        element: (
          <AuthGuard requiredCategory="lc">
            <DashboardLC />
          </AuthGuard>
        ),
      },
      {
        path: 'dashboard-lg',
        element: (
          <AuthGuard requiredCategory="lg">
            <DashboardLG />
          </AuthGuard>
        ),
      },
      {
        path: 'account',
        element: (
          <AuthGuard>
            <AccountPage />
          </AuthGuard>
        ),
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
