import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, Clock, Heart, MapPin, Pencil, Search, X } from 'lucide-react'
import { fetchArticleTags, fetchFilteredArticles } from '@/lib/api/articles'
import { useDebounce } from '@/hooks/useDebounce'
import { handleImageError, DEFAULT_IMAGE_FALLBACK } from '@/lib/imageFallback'
import { Badge, Card, CardSkeleton, EmptyState, ErrorState } from '@/components/ui'

export function ArticlesPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTagSlug, setSelectedTagSlug] = useState<string>('')
  const [selectedCity, setSelectedCity] = useState<string>('')
  const debouncedSearch = useDebounce(searchQuery, 300)

  const { data: tags = [] } = useQuery({
    queryKey: ['article-tags'],
    queryFn: fetchArticleTags,
    staleTime: 1000 * 60 * 10,
  })

  const {
    data: articles = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['articles', debouncedSearch, selectedTagSlug, selectedCity],
    queryFn: () =>
      fetchFilteredArticles({
        search: debouncedSearch || undefined,
        tagSlug: selectedTagSlug || undefined,
        city: selectedCity || undefined,
      }),
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 tracking-tight">
            Panduan Perjalanan
          </h1>
          <p className="text-sm text-stone-500 mt-1.5 max-w-2xl">
            Kisah rute kota, rekomendasi kuliner lokal, dan tips transportasi langsung dari
            traveler dan komunitas setempat.
          </p>
        </div>

        <Link
          to="/write-guide"
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold shadow-xs transition-colors self-start sm:self-auto shrink-0"
        >
          <Pencil size={15} strokeWidth={1.75} />
          <span>Tulis Panduan</span>
        </Link>
      </div>

      {/* Search & Tag Filter Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex items-center h-10 rounded-xl bg-white border border-stone-300 px-3.5 flex-1 max-w-md focus-within:border-primary-600 focus-within:ring-2 focus-within:ring-primary-600/15">
            <Search size={16} strokeWidth={1.75} className="text-stone-400 mr-2 shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul panduan..."
              className="flex-1 bg-transparent text-sm text-stone-900 placeholder:text-stone-400 outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
                aria-label="Hapus pencarian"
              >
                <X size={14} strokeWidth={1.75} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="guides-city-filter" className="text-xs font-medium text-stone-500">
              Kota:
            </label>
            <input
              id="guides-city-filter"
              type="text"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              placeholder="Semua kota"
              className="h-9 w-40 rounded-xl bg-white border border-stone-300 px-3 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary-600"
            />
          </div>
        </div>

        {tags.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedTagSlug('')}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                selectedTagSlug === ''
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              Semua Topik
            </button>
            {tags.map((tag) => {
              const active = selectedTagSlug === tag.slug
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => setSelectedTagSlug(active ? '' : tag.slug)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {tag.name}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Articles Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : isError ? (
        <ErrorState
          title="Gagal memuat panduan"
          message="Terjadi kendala saat mengambil daftar panduan perjalanan."
          onRetry={() => refetch()}
        />
      ) : articles.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={22} strokeWidth={1.75} />}
          title="Belum ada panduan yang sesuai"
          description="Coba ubah filter pencarian atau jadilah yang pertama menulis panduan untuk kota ini."
          action={
            <Link
              to="/write-guide"
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
            >
              <Pencil size={15} strokeWidth={1.75} />
              <span>Tulis Panduan</span>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <Link key={article.id} to={`/guides/${article.slug}`} className="group block">
              <Card padding="none" hoverable className="overflow-hidden h-full flex flex-col">
                <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100">
                  <img
                    src={article.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    onError={handleImageError}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    loading="lazy"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {article.tags[0] ? (
                        <Badge variant="primary">{article.tags[0].name}</Badge>
                      ) : null}
                      {article.city && (
                        <Badge variant="default">
                          <MapPin size={11} strokeWidth={1.75} />
                          <span>{article.city}</span>
                        </Badge>
                      )}
                    </div>

                    <h2 className="font-display text-lg font-semibold text-stone-900 leading-snug line-clamp-2 group-hover:text-primary-700 transition-colors">
                      {article.title}
                    </h2>

                    {article.excerpt && (
                      <p className="text-sm text-stone-600 line-clamp-2 leading-relaxed">
                        {article.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 rounded-full bg-primary-50 text-primary-700 flex items-center justify-center font-semibold text-[11px] shrink-0 overflow-hidden">
                        {article.author_avatar ? (
                          <img
                            src={article.author_avatar}
                            alt={article.author_name || 'Penulis'}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          (article.author_name || 'T').charAt(0).toUpperCase()
                        )}
                      </div>
                      <span className="font-medium text-stone-700 truncate">
                        {article.author_name || 'Traveler'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={13} strokeWidth={1.75} />
                        <span>{article.read_time_minutes ?? 3} mnt</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Heart size={13} strokeWidth={1.75} className="text-accent-500" />
                        <span>{article.like_count}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
