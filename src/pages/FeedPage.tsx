import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useWindowVirtualizer } from '@tanstack/react-virtual'
import { BookOpen, ChevronDown, Compass, Loader2, Users } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { useFeed } from '@/features/feed/useFeed'
import {
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  FilterChip,
} from '@/components/ui'
import { FeedComposer } from '@/features/feed/FeedComposer'
import { FeedPostCard } from '@/features/feed/FeedPostCard'

type FeedMode = 'latest' | 'following'

const FEATURED_CITIES = ['Yogyakarta', 'Magelang', 'Bandung', 'Solo', 'Bali']

export function FeedPage() {
  const { isAuthenticated } = useAuth()

  const [mode, setMode] = useState<FeedMode>('latest')
  const [cityFilter, setCityFilter] = useState('')

  const {
    posts,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    toggleLike,
    deletePost,
  } = useFeed({
    followingOnly: mode === 'following',
    city: cityFilter || undefined,
  })

  const [scrollMargin, setScrollMargin] = useState(0)
  const listRef = useCallback((el: HTMLDivElement | null) => {
    if (el) setScrollMargin(el.offsetTop)
  }, [])
  const { ref: sentinelRef, isIntersecting } = useIntersectionObserver({
    rootMargin: '240px 0px',
    threshold: 0,
  })

  useEffect(() => {
    if (isIntersecting && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage()
    }
  }, [isIntersecting, hasNextPage, isFetchingNextPage, fetchNextPage])

  const virtualizer = useWindowVirtualizer({
    count: posts.length,
    estimateSize: () => 340,
    overscan: 5,
    scrollMargin,
  })

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-col lg:flex-row items-start justify-center gap-8">
        {/* Main Feed Column */}
        <div className="w-full max-w-[600px] mx-auto lg:mx-0 space-y-5">
          <div>
            <h1 className="font-display text-3xl font-bold text-ink-900 tracking-tight">
              Komunitas Traveler
            </h1>
            <p className="text-sm text-ink-500 mt-1.5">
              Cerita perjalanan terbaru, ulasan destinasi, dan rute pilihan sesama pengguna.
            </p>
          </div>

          {isAuthenticated ? (
            <FeedComposer />
          ) : (
            <Card
              tone="sky"
              padding="md"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-semibold text-ink-900">
                  Bagikan cerita perjalananmu
                </p>
                <p className="text-xs text-ink-600 mt-0.5 leading-relaxed">
                  Masuk ke akun KotaU untuk membuat postingan, menyukai, dan berkomentar.
                </p>
              </div>
              <Link
                to="/auth?redirect=/feed"
                className="shrink-0 inline-flex items-center justify-center h-9 px-4.5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold font-ui-round shadow-xs transition-colors self-start sm:self-auto"
              >
                Masuk
              </Link>
            </Card>
          )}

          {/* Filter Pills & City Select */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FilterChip
                tone="ink"
                active={mode === 'latest'}
                onClick={() => setMode('latest')}
              >
                Terbaru
              </FilterChip>
              {isAuthenticated && (
                <FilterChip
                  tone="ink"
                  active={mode === 'following'}
                  onClick={() => setMode('following')}
                >
                  Mengikuti
                </FilterChip>
              )}
            </div>

            <div className="relative shrink-0">
              <select
                aria-label="Filter kota"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="h-9 appearance-none rounded-full bg-surface-card border border-ink-200/80 pl-3.5 pr-9 text-xs font-medium font-ui-round text-ink-700 shadow-xs outline-none transition-colors hover:border-ink-300 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12 cursor-pointer"
              >
                <option value="">Semua Kota</option>
                {FEATURED_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                strokeWidth={1.9}
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-500"
              />
            </div>
          </div>

          {/* Virtualized Infinite Stream */}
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
            <div>
              <div
                ref={listRef}
                style={{
                  height: `${virtualizer.getTotalSize()}px`,
                  width: '100%',
                  position: 'relative',
                }}
              >
                {virtualizer.getVirtualItems().map((virtualRow) => {
                  const post = posts[virtualRow.index]
                  if (!post) return null
                  return (
                    <div
                      key={post.id}
                      data-index={virtualRow.index}
                      ref={virtualizer.measureElement}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        transform: `translateY(${virtualRow.start - virtualizer.options.scrollMargin}px)`,
                        paddingBottom: '16px',
                      }}
                    >
                      <FeedPostCard
                        post={post}
                        onToggleLike={toggleLike}
                        onDeletePost={deletePost}
                      />
                    </div>
                  )
                })}
              </div>

              <div ref={sentinelRef} className="h-4" />

              {isFetchingNextPage && (
                <div className="py-4 flex items-center justify-center gap-2 text-xs text-ink-500">
                  <Loader2 size={16} className="animate-spin text-primary-600" />
                  <span>Memuat cerita lainnya...</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sticky Rail (Desktop only) */}
        <aside className="hidden lg:block w-[280px] shrink-0 sticky top-24 space-y-5">
          <Card tone="cream" padding="md" className="space-y-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink-900">
              <Compass size={16} strokeWidth={1.85} className="text-primary-600" />
              <span>Pelajari Kota</span>
            </div>
            <p className="text-xs text-ink-500 leading-relaxed">
              Lihat titik wisata dan kuliner pilihan di kota-kota favorit traveler.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {FEATURED_CITIES.map((city) => (
                <Link
                  key={city}
                  to={`/explore?city=${encodeURIComponent(city)}`}
                  className="px-3 py-1 rounded-full bg-surface-card hover:bg-pastel-sky hover:text-pastel-sky-ink hover:border-pastel-sky-border border border-ink-200/80 text-xs font-medium font-ui-round text-ink-700 transition-colors"
                >
                  {city}
                </Link>
              ))}
            </div>
          </Card>

          <Card tone="butter" padding="md" className="space-y-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink-900">
              <BookOpen size={16} strokeWidth={1.85} className="text-pastel-butter-ink" />
              <span>Panduan Lengkap</span>
            </div>
            <p className="text-xs text-ink-600 leading-relaxed">
              Butuh inspirasi rute harian yang terstruktur? Baca panduan perjalanan yang
              ditulis komunitas.
            </p>
            <Link
              to="/guides"
              className="inline-flex items-center justify-center w-full h-9 rounded-full bg-surface-card hover:bg-surface-cream text-pastel-butter-ink border border-pastel-butter-border text-xs font-semibold font-ui-round shadow-xs transition-colors"
            >
              Baca Panduan Travel
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  )
}
