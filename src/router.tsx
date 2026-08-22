import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { LandingShell } from '@/components/layout/LandingShell'
import { MapLayout } from '@/components/layout/MapLayout'
import { AuthGuard } from '@/features/auth/AuthGuard'
import { PageLoading } from '@/components/ui/PageLoading'
import { AlertTriangle } from 'lucide-react'

// Lazy-loaded page components for bundle size optimization
const HomePage = lazy(() => import('@/pages/HomePage').then(m => ({ default: m.HomePage })))
const ItineraryPage = lazy(() => import('@/pages/ItineraryPage').then(m => ({ default: m.ItineraryPage })))
const ListingPage = lazy(() => import('@/pages/ListingPage').then(m => ({ default: m.ListingPage })))
const AuthPage = lazy(() => import('@/pages/AuthPage').then(m => ({ default: m.AuthPage })))
const ArticlesPage = lazy(() => import('@/pages/ArticlesPage').then(m => ({ default: m.ArticlesPage })))
const WriteArticlePage = lazy(() => import('@/pages/WriteArticlePage').then(m => ({ default: m.WriteArticlePage })))
const DashboardLC = lazy(() => import('@/pages/DashboardLC').then(m => ({ default: m.DashboardLC })))
const DashboardLG = lazy(() => import('@/pages/DashboardLG').then(m => ({ default: m.DashboardLG })))
const AccountPage = lazy(() => import('@/pages/AccountPage').then(m => ({ default: m.AccountPage })))
const DashboardPage = lazy(() => import('@/pages/DashboardPage').then(m => ({ default: m.DashboardPage })))
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then(m => ({ default: m.ProfilePage })))

function DashboardLayout() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Outlet />
    </Suspense>
  )
}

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
        <div className="mx-auto mb-4 h-8 w-8 animate-spin border-4 border-neutral-900 border-t-bauhaus-yellow shadow-hard-sm" />
        <p className="text-xs font-black text-neutral-900 uppercase tracking-wider">Memproses autentikasi...</p>
      </div>
    </div>
  )
}

function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <span className="font-display text-8xl font-black text-primary-700/20">404</span>
      <h1 className="font-display text-2xl font-bold text-neutral-900 mt-4 mb-2 uppercase tracking-tight">
        Halaman Tidak Ditemukan
      </h1>
      <p className="text-neutral-600 text-xs mb-6">
        Maaf, halaman yang kamu cari tidak ada atau telah dipindahkan.
      </p>
      <a
        href="/"
        className="inline-flex items-center gap-2 px-6 h-[40px] rounded-none bg-primary-700 hover:bg-primary-600 text-neutral-0 font-bold text-xs uppercase tracking-wider border border-neutral-900 shadow-hard-sm transition-colors"
      >
        Kembali ke Beranda
      </a>
    </div>
  )
}

function RootErrorBoundary() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="max-w-md w-full p-6 bg-neutral-0 border-2 border-neutral-900 shadow-hard-4 rounded-none">
        <AlertTriangle className="text-5xl text-error mb-3" strokeWidth={2} />
        <h1 className="font-display text-xl font-bold text-neutral-900 mb-2 uppercase tracking-tight">Terjadi Kesalahan Aplikasi</h1>
        <p className="text-neutral-600 mb-6 text-xs leading-relaxed">
          Maaf, terjadi kesalahan saat memuat komponen ini. Silakan muat ulang halaman.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 h-[40px] rounded-none bg-primary-700 hover:bg-primary-600 text-neutral-0 font-bold text-xs uppercase tracking-wider border border-neutral-900 shadow-hard-sm cursor-pointer"
        >
          Muat Ulang Halaman
        </button>
      </div>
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
    element: <DashboardLayout />,
    errorElement: <RootErrorBoundary />,
    children: [
      {
        path: 'dashboard',
        element: (
          <AuthGuard>
            <DashboardPage />
          </AuthGuard>
        ),
      },
      {
        path: 'feed',
        element: <DashboardPage defaultTab="komunitas" />,
      },
      {
        path: 'articles',
        element: <ArticlesPage />,
      },
      {
        path: 'account',
        element: (
          <AuthGuard>
            <AccountPage />
          </AuthGuard>
        ),
      },
    ],
  },
  {
    element: <AppLayout />,
    errorElement: <RootErrorBoundary />,
    children: [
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
        path: 'profile/:username',
        element: <ProfilePage />,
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
