import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { BookOpen, Compass, Users } from 'lucide-react'
import { deletePost, fetchFeedPage } from '@/lib/api/feed'
import { toggleLike } from '@/lib/api/social'
import type { FeedCursor } from '@/types/feed'
import { useAuth } from '@/features/auth/useAuth'
import {
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  useToast,
} from '@/components/ui'
import { FeedComposer } from '@/features/feed/FeedComposer'
import { FeedPostCard } from '@/features/feed/FeedPostCard'

type FeedMode = 'latest' | 'following'

const FEATURED_CITIES = ['Yogyakarta', 'Magelang', 'Bandung', 'Solo', 'Bali']

export function FeedPage() {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [mode, setMode] = useState<FeedMode>('latest')
  const [cityFilter, setCityFilter] = useState('')

  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['feed', mode, cityFilter],
    queryFn: ({ pageParam }) =>
      fetchFeedPage(pageParam as FeedCursor | undefined, {
        followingOnly: mode === 'following',
        city: cityFilter || undefined,
      }),
    initialPageParam: undefined as FeedCursor | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  })

  const likeMutation = useMutation({
    mutationFn: (postId: string) => toggleLike(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui suka.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (postId: string) => deletePost(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      toast.success('Postingan dihapus.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus postingan.')
    },
  })

  const posts = data?.pages.flatMap((page) => page.items) ?? []

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col lg:flex-row items-start justify-center gap-8">
        {/* Main Feed Column */}
        <div className="w-full max-w-[600px] mx-auto lg:mx-0 space-y-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              Komunitas Traveler
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Cerita perjalanan terbaru, ulasan destinasi, dan rute pilihan sesama pengguna.
            </p>
          </div>

          {isAuthenticated ? (
            <FeedComposer />
          ) : (
            <Card padding="md" className="bg-primary-50/60 border-primary-200 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-stone-900">
                  Bagikan cerita perjalananmu
                </p>
                <p className="text-xs text-stone-600 mt-0.5">
                  Masuk ke akun KotaU untuk membuat postingan, menyukai, dan berkomentar.
                </p>
              </div>
              <Link
                to="/auth?redirect=/feed"
                className="shrink-0 inline-flex items-center justify-center h-9 px-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold transition-colors"
              >
                Masuk
              </Link>
            </Card>
          )}

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMode('latest')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  mode === 'latest'
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                }`}
              >
                Terbaru
              </button>
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => setMode('following')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    mode === 'following'
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  Mengikuti
                </button>
              )}
            </div>

            <select
              aria-label="Filter kota"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="h-9 leading-normal rounded-full bg-white border border-stone-200 px-3.5 text-xs font-medium text-stone-700 outline-none focus:border-primary-600 cursor-pointer"
            >
              <option value="">Semua Kota</option>
              {FEATURED_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          {/* Stream */}
          {isLoading ? (
            <div className="space-y-4">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : isError ? (
            <ErrorState
              title="Gagal memuat feed"
              message="Terjadi kendala saat mengambil cerita komunitas."
              onRetry={() => refetch()}
            />
          ) : posts.length === 0 ? (
            <EmptyState
              icon={<Users size={22} strokeWidth={1.75} />}
              title="Belum ada postingan"
              description={
                mode === 'following'
                  ? 'Belum ada postingan dari pengguna yang Anda ikuti.'
                  : 'Jadilah yang pertama membagikan momen perjalanan di kota ini.'
              }
            />
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <FeedPostCard
                  key={post.id}
                  post={post}
                  onToggleLike={(id) => likeMutation.mutate(id)}
                  onDeletePost={(id) => deleteMutation.mutate(id)}
                />
              ))}

              {hasNextPage && (
                <div className="pt-2 flex justify-center">
                  <Button
                    variant="outline"
                    isLoading={isFetchingNextPage}
                    onClick={() => fetchNextPage()}
                  >
                    Muat Lebih Banyak
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sticky Rail (Desktop only) */}
        <aside className="hidden lg:block w-[280px] shrink-0 sticky top-24 space-y-5">
          <Card padding="md" className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-900">
              <Compass size={16} strokeWidth={1.75} className="text-primary-600" />
              <span>Pelajari Kota</span>
            </div>
            <p className="text-xs text-stone-500">
              Lihat titik wisata dan kuliner pilihan di kota-kota favorit traveler.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {FEATURED_CITIES.map((city) => (
                <Link
                  key={city}
                  to={`/explore?city=${encodeURIComponent(city)}`}
                  className="px-3 py-1 rounded-full bg-surface-subtle hover:bg-primary-50 hover:text-primary-800 border border-stone-200 text-xs font-medium text-stone-700 transition-colors"
                >
                  {city}
                </Link>
              ))}
            </div>
          </Card>

          <Card padding="md" className="space-y-3 bg-surface-card">
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-900">
              <BookOpen size={16} strokeWidth={1.75} className="text-accent-500" />
              <span>Panduan Lengkap</span>
            </div>
            <p className="text-xs text-stone-500 leading-relaxed">
              Butuh inspirasi rute harian yang terstruktur? Baca panduan perjalanan yang
              ditulis komunitas.
            </p>
            <Link
              to="/guides"
              className="inline-flex items-center justify-center w-full h-9 rounded-xl bg-primary-50 hover:bg-primary-100 text-primary-900 border border-primary-200 text-xs font-semibold transition-colors"
            >
              Baca Panduan Travel
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  )
}
