import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, Clock, Heart, MapPin, Pencil, Search, X } from 'lucide-react'
import { fetchArticleTags, fetchFilteredArticles } from '@/lib/api/articles'
import { useDebounce } from '@/hooks/useDebounce'
import { handleImageError, DEFAULT_IMAGE_FALLBACK } from '@/lib/imageFallback'
import {
  Badge,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  FilterChip,
} from '@/components/ui'

const RIBBON_CYCLE = ['sky', 'butter', 'coral', 'sage'] as const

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
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-divider">
        <div className="space-y-3">
          <h1 className="font-display font-extrabold text-[clamp(40px,6vw,72px)] leading-[0.94] tracking-[-0.015em] text-ink-900">
            Panduan Perjalanan
          </h1>
          <p className="text-[19px] text-ink-600 max-w-2xl leading-relaxed">
            Kisah rute kota, rekomendasi kuliner lokal, dan tips transportasi langsung dari
            traveler dan komunitas setempat.
          </p>
        </div>

        <Link
          to="/write-guide"
          className="inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-[16px] bg-primary-600 hover:bg-primary-700 text-white text-[15px] font-extrabold font-display shadow-sm transition-colors self-start sm:self-auto shrink-0"
        >
          <Pencil size={16} strokeWidth={2} />
          <span>Tulis Panduan</span>
        </Link>
      </div>

      {/* Signature Crest Dark Ink Search Block & Topic Filter Bar */}
      <div className="space-y-5">
        <div className="bg-ink-900 text-cream rounded-[28px] p-6 sm:p-8 shadow-md space-y-4">
          <label
            htmlFor="guides-search-input"
            className="block font-display text-2xl font-black text-cream"
          >
            Cari panduan & kota tujuan
          </label>
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex items-center flex-1 h-12 rounded-[16px] bg-white/10 px-4 transition-all focus-within:ring-2 focus-within:ring-crest-sky">
              <Search size={18} strokeWidth={2} className="text-crest-on-dark/80 mr-3 shrink-0" />
              <input
                id="guides-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul panduan, rute, atau kuliner..."
                aria-label="Cari judul panduan"
                className="flex-1 bg-transparent text-[15px] text-cream placeholder:text-crest-on-dark/70 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-crest-on-dark/70 hover:text-cream p-1.5 rounded-[10px] cursor-pointer transition-colors"
                  aria-label="Hapus pencarian"
                >
                  <X size={15} strokeWidth={2} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 sm:w-64">
              <input
                id="guides-city-filter"
                type="text"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                placeholder="Filter kota (cth: Yogyakarta)"
                aria-label="Filter kota"
                className="w-full h-12 rounded-[16px] bg-white/10 px-4 text-[15px] text-cream placeholder:text-crest-on-dark/70 transition-all focus:outline-none focus:ring-2 focus:ring-crest-sky"
              />
            </div>
          </div>
        </div>

        {tags.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <FilterChip
              tone="ink"
              active={selectedTagSlug === ''}
              onClick={() => setSelectedTagSlug('')}
              className="shrink-0"
            >
              Semua Topik
            </FilterChip>
            {tags.map((tag) => {
              const active = selectedTagSlug === tag.slug
              return (
                <FilterChip
                  key={tag.id}
                  tone="sky"
                  active={active}
                  onClick={() => setSelectedTagSlug(active ? '' : tag.slug)}
                  className="shrink-0"
                >
                  {tag.name}
                </FilterChip>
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
              className="inline-flex items-center justify-center gap-2 h-11 px-5.5 rounded-[16px] bg-primary-600 hover:bg-primary-700 text-white text-[15px] font-extrabold font-display shadow-xs transition-colors"
            >
              <Pencil size={15} strokeWidth={2} />
              <span>Tulis Panduan</span>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {articles.map((article, idx) => (
            <Link key={article.id} to={`/guides/${article.slug}`} className="group block">
              <Card
                padding="none"
                hoverable
                ribbon={RIBBON_CYCLE[idx % RIBBON_CYCLE.length]}
                className="rounded-[28px] overflow-hidden h-full flex flex-col shadow-xs"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-field">
                  <img
                    src={article.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    onError={handleImageError}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    loading="lazy"
                  />
                </div>

                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {article.city && (
                        <Badge variant="sky">
                          <MapPin size={11} strokeWidth={1.85} />
                          <span>{article.city}</span>
                        </Badge>
                      )}
                      {article.tags[0] ? (
                        <Badge variant="lavender">{article.tags[0].name}</Badge>
                      ) : null}
                    </div>

                    <h2 className="font-display text-[22px] font-black text-ink-900 leading-[1.15] line-clamp-2 group-hover:text-primary-700 transition-colors">
                      {article.title}
                    </h2>

                    {article.excerpt && (
                      <p className="text-[15px] text-ink-600 line-clamp-2 leading-relaxed">
                        {article.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-divider flex items-center justify-between text-[13px] text-ink-400">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-pastel-sky text-pastel-sky-ink flex items-center justify-center font-display font-bold text-xs shrink-0 overflow-hidden">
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
                      <span className="font-medium text-ink-700 truncate">
                        {article.author_name || 'Traveler'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={13} strokeWidth={1.85} />
                        <span>{article.read_time_minutes ?? 3} mnt</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-pastel-blush-ink font-semibold">
                        <Heart size={13} strokeWidth={1.85} className="text-accent-500" />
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
