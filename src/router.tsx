import { lazy, Suspense } from 'react'
import {
  createBrowserRouter,
  Link,
  Navigate,
  Outlet,
  RouterProvider,
  useSearchParams,
} from 'react-router-dom'
import { AlertTriangle, Compass } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { MapLayout } from '@/components/layout/MapLayout'
import { AuthGuard } from '@/features/auth/AuthGuard'
import { PageLoading } from '@/components/ui/PageLoading'
import { HomePage } from '@/pages/HomePage'

// Lazy-loaded page components
const ExplorePage = lazy(() =>
  import('@/pages/ExplorePage').then((m) => ({ default: m.ExplorePage }))
)
const TripsPage = lazy(() =>
  import('@/pages/TripsPage').then((m) => ({ default: m.TripsPage }))
)
const ItineraryPage = lazy(() =>
  import('@/pages/ItineraryPage').then((m) => ({ default: m.ItineraryPage }))
)
const FeedPage = lazy(() =>
  import('@/pages/FeedPage').then((m) => ({ default: m.FeedPage }))
)
const PostDetailPage = lazy(() =>
  import('@/pages/PostDetailPage').then((m) => ({ default: m.PostDetailPage }))
)
const ArticlesPage = lazy(() =>
  import('@/pages/ArticlesPage').then((m) => ({ default: m.ArticlesPage }))
)
const ArticleDetailPage = lazy(() =>
  import('@/pages/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage }))
)
const WriteArticlePage = lazy(() =>
  import('@/pages/WriteArticlePage').then((m) => ({ default: m.WriteArticlePage }))
)
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
)
const AccountPage = lazy(() =>
  import('@/pages/AccountPage').then((m) => ({ default: m.AccountPage }))
)
const AuthPage = lazy(() =>
  import('@/pages/AuthPage').then((m) => ({ default: m.AuthPage }))
)
const AuthCallbackPage = lazy(() =>
  import('@/pages/AuthCallbackPage').then((m) => ({ default: m.AuthCallbackPage }))
)
const DashboardLC = lazy(() =>
  import('@/pages/DashboardLC').then((m) => ({ default: m.DashboardLC }))
)
const DashboardLG = lazy(() =>
  import('@/pages/DashboardLG').then((m) => ({ default: m.DashboardLG }))
)

function StandardAppLayout() {
  return (
    <AppShell>
      <Suspense fallback={<PageLoading />}>
        <Outlet />
      </Suspense>
    </AppShell>
  )
}

function MinimalAuthLayout() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Outlet />
    </Suspense>
  )
}

function LegacyListingRedirect() {
  const [searchParams] = useSearchParams()
  const poiId = searchParams.get('id')
  return <Navigate to={poiId ? `/explore?poi=${encodeURIComponent(poiId)}` : '/explore'} replace />
}

function LegacyDashboardRedirect() {
  const [searchParams] = useSearchParams()
  const tab = searchParams.get('tab')
  if (tab === 'panduan') return <Navigate to="/guides" replace />
  if (tab === 'komunitas') return <Navigate to="/feed" replace />
  if (tab === 'akun') return <Navigate to="/account" replace />
  return <Navigate to="/trips" replace />
}

function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-12">
      <div className="max-w-md w-full bg-paper crest-hairline rounded-[32px] p-9 shadow-md flex flex-col items-center">
        <div className="w-16 h-16 rounded-[20px] bg-crest-sky/25 text-ink-900 flex items-center justify-center mb-5">
          <Compass size={28} strokeWidth={1.75} aria-hidden="true" />
        </div>
        <h1 className="font-display round-display text-3xl sm:text-4xl font-black text-ink-900 tracking-tight">
          Halaman tidak ditemukan
        </h1>
        <p className="text-base text-ink-600 mt-3 mb-7 leading-relaxed">
          Maaf, halaman yang kamu cari tidak tersedia atau telah dipindahkan.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center h-12 px-7 rounded-[16px] bg-primary-600 hover:bg-primary-700 active:translate-y-[1px] text-white text-base font-display round-display font-extrabold transition-all"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  )
}

function RootErrorBoundary() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-12 bg-cream">
      <div className="max-w-md w-full p-9 bg-paper crest-hairline rounded-[32px] shadow-md space-y-5">
        <div className="w-14 h-14 rounded-[18px] bg-pastel-blush text-pastel-blush-ink flex items-center justify-center mx-auto">
          <AlertTriangle size={24} strokeWidth={1.75} aria-hidden="true" />
        </div>
        <h1 className="font-display round-display text-2xl sm:text-3xl font-black text-ink-900 tracking-tight">
          Terjadi kesalahan aplikasi
        </h1>
        <p className="text-base text-ink-600 leading-relaxed">
          Maaf, terjadi kendala saat memuat halaman ini. Silakan muat ulang.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex items-center justify-center h-12 px-7 rounded-[16px] bg-primary-600 hover:bg-primary-700 active:translate-y-[1px] text-white text-base font-display round-display font-extrabold transition-all cursor-pointer"
        >
          Muat Ulang Halaman
        </button>
      </div>
    </div>
  )
}

const router = createBrowserRouter([
  {
    element: <MinimalAuthLayout />,
    errorElement: <RootErrorBoundary />,
    children: [
      { path: 'auth', element: <AuthPage /> },
      { path: 'auth/callback', element: <AuthCallbackPage /> },
    ],
  },
  {
    element: <MapLayout />,
    errorElement: <RootErrorBoundary />,
    children: [
      { path: 'explore', element: <ExplorePage /> },
      { path: 'itinerary/:id', element: <ItineraryPage /> },
    ],
  },
  {
    element: <StandardAppLayout />,
    errorElement: <RootErrorBoundary />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'trips',
        element: (
          <AuthGuard>
            <TripsPage />
          </AuthGuard>
        ),
      },
      { path: 'feed', element: <FeedPage /> },
      { path: 'feed/:postId', element: <PostDetailPage /> },
      { path: 'guides', element: <ArticlesPage /> },
      { path: 'guides/:slug', element: <ArticleDetailPage /> },
      {
        path: 'write-guide',
        element: (
          <AuthGuard>
            <WriteArticlePage />
          </AuthGuard>
        ),
      },
      { path: 'profile/:username', element: <ProfilePage /> },
      {
        path: 'account',
        element: (
          <AuthGuard>
            <AccountPage />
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
      // Legacy route compatibility redirects
      { path: 'itinerary', element: <Navigate to="/trips" replace /> },
      { path: 'listing', element: <LegacyListingRedirect /> },
      { path: 'articles', element: <Navigate to="/guides" replace /> },
      { path: 'write-article', element: <Navigate to="/write-guide" replace /> },
      { path: 'dashboard', element: <LegacyDashboardRedirect /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export function Router() {
  return <RouterProvider router={router} />
}
