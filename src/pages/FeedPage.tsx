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
    <div className="max-w-[1120px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
      <div className="flex flex-col lg:flex-row items-start justify-center gap-10">
        {/* Main Feed Column */}
        <div className="w-full max-w-[640px] mx-auto lg:mx-0 space-y-6">
          <div className="space-y-2.5">
            <h1 className="font-display font-extrabold text-[clamp(38px,5.5vw,64px)] leading-[0.95] tracking-[-0.015em] text-ink-900">
              Komunitas Traveler
            </h1>
            <p className="text-[18px] text-ink-600 leading-relaxed">
              Cerita perjalanan terbaru, ulasan destinasi, dan rute pilihan sesama pengguna.
            </p>
          </div>

          {isAuthenticated ? (
            <FeedComposer />
          ) : (
            <Card
              tone="sky"
              padding="md"
              className="rounded-[28px] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="font-display text-base font-black text-ink-900">
                  Bagikan cerita perjalananmu
                </p>
                <p className="text-[14px] text-ink-800 mt-0.5 leading-relaxed">
                  Masuk ke akun KotaU untuk membuat postingan, menyukai, dan berkomentar.
                </p>
              </div>
              <Link
                to="/auth?redirect=/feed"
                className="shrink-0 inline-flex items-center justify-center h-10 px-5 rounded-[14px] bg-white hover:bg-primary-50 text-primary-600 hover:text-primary-700 text-[13px] font-extrabold font-display shadow-sm transition-colors self-start sm:self-auto"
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
                className="h-10 appearance-none rounded-[14px] bg-paper crest-hairline pl-4 pr-10 text-[13px] font-extrabold font-display text-ink-800 shadow-xs outline-none transition-all hover:bg-field focus:ring-2 focus:ring-primary-600 cursor-pointer"
              >
                <option value="">Semua Kota</option>
                {FEATURED_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                strokeWidth={2}
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-500"
              />
            </div>
          </div>

          {/* Virtualized Infinite Stream */}
          {isLoading ? (
            <div className="space-y-6">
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
                        paddingBottom: '24px',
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
                <div className="py-4 flex items-center justify-center gap-2 text-[13px] font-medium text-ink-500">
                  <Loader2 size={16} className="animate-spin text-primary-600" />
                  <span>Memuat cerita lainnya...</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sticky Rail (Desktop only) */}
        <aside className="hidden lg:block w-[300px] shrink-0 sticky top-24 space-y-6">
          <Card ribbon="sky" padding="md" className="rounded-[28px] space-y-4">
            <div className="flex items-center gap-2.5 font-display text-base font-black text-ink-900">
              <span className="w-2.5 h-2.5 rounded-full bg-crest-sky shrink-0" aria-hidden="true" />
              <Compass size={17} strokeWidth={1.85} className="text-primary-600" />
              <span>Pelajari Kota</span>
            </div>
            <p className="text-[14px] text-ink-600 leading-relaxed">
              Lihat titik wisata dan kuliner pilihan di kota-kota favorit traveler.
            </p>
            <div className="flex flex-wrap gap-2">
              {FEATURED_CITIES.map((city) => (
                <Link
                  key={city}
                  to={`/explore?city=${encodeURIComponent(city)}`}
                  className="px-3.5 py-1.5 rounded-[12px] bg-field hover:bg-pastel-sky hover:text-pastel-sky-ink text-[13px] font-bold font-display text-ink-800 transition-colors"
                >
                  {city}
                </Link>
              ))}
            </div>
          </Card>

          <Card ribbon="butter" padding="md" className="rounded-[28px] space-y-4">
            <div className="flex items-center gap-2.5 font-display text-base font-black text-ink-900">
              <span className="w-2.5 h-2.5 rounded-full bg-crest-butter shrink-0" aria-hidden="true" />
              <BookOpen size={17} strokeWidth={1.85} className="text-crest-gold" />
              <span>Panduan Lengkap</span>
            </div>
            <p className="text-[14px] text-ink-600 leading-relaxed">
              Butuh inspirasi rute harian yang terstruktur? Baca panduan perjalanan yang
              ditulis komunitas.
            </p>
            <Link
              to="/guides"
              className="inline-flex items-center justify-center w-full h-10 rounded-[14px] bg-field hover:bg-crest-butter/35 text-ink-900 text-[13px] font-extrabold font-display transition-colors"
            >
              Baca Panduan Travel
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  )
}
