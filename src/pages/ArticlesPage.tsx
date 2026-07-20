import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchArticles } from '@/lib/api/articles'
import { Link } from 'react-router-dom'
import { ArticleFeedCard } from '@/features/articles/ArticleFeedCard'
import { motion, AnimatePresence } from 'framer-motion'
import { EASE_OUT } from '@/lib/motion'

// ── Filter Types ────────────────────────────────────────────────────────────

type FeedFilter = 'new' | 'top' | 'hot'

interface FilterTab {
  id: FeedFilter
  label: string
  icon: string
  description: string
}

const FILTERS: FilterTab[] = [
  {
    id: 'new',
    label: 'Terbaru',
    icon: 'schedule',
    description: 'Postingan paling baru',
  },
  {
    id: 'top',
    label: 'Teratas',
    icon: 'trending_up',
    description: 'Paling disukai bulan ini',
  },
  {
    id: 'hot',
    label: 'Populer',
    icon: 'local_fire_department',
    description: 'Sedang viral sekarang',
  },
]

// ── Sorting Logic ────────────────────────────────────────────────────────────

function hoursSince(isoString: string | null): number {
  if (!isoString) return 999999
  return Math.max(1, (Date.now() - new Date(isoString).getTime()) / (1000 * 60 * 60))
}

function isSameMonth(isoString: string | null): boolean {
  if (!isoString) return false
  const d = new Date(isoString)
  const now = new Date()
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
}

function sortArticles(articles: any[], filter: FeedFilter): any[] {
  const sorted = [...articles]

  switch (filter) {
    case 'new':
      return sorted.sort((a, b) =>
        new Date(b.published_at ?? 0).getTime() - new Date(a.published_at ?? 0).getTime()
      )

    case 'top': {
      // Current month articles sorted by like_count, falling back to all articles if none in current month
      const thisMonth = sorted.filter(a => isSameMonth(a.published_at))
      const list = thisMonth.length > 0 ? thisMonth : sorted
      return list.sort((a, b) => (b.like_count || 0) - (a.like_count || 0))
    }

    case 'hot': {
      const score = (a: any) =>
        (a.like_count * 2 + a.comment_count * 3 + a.view_count) / hoursSince(a.published_at)
      return sorted.sort((a, b) => score(b) - score(a))
    }
  }
}


export function ArticlesPage() {
  const [activeFilter, setActiveFilter] = useState<FeedFilter>('new')
  const [searchQuery, setSearchQuery] = useState('')

  const { data: articles, isLoading, isError } = useQuery({
    queryKey: ['articles'],
    queryFn: fetchArticles,
  })

  const filteredArticles = useMemo(() => {
    if (!articles) return []
    let result = [...articles]
    
    // 1. Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      if (q.startsWith('#')) {
        const tagQuery = q.substring(1)
        result = result.filter(art => 
          art.tags?.some((t: any) => t.name.toLowerCase().includes(tagQuery) || t.slug.toLowerCase().includes(tagQuery))
        )
      } else {
        result = result.filter(art => 
          art.title.toLowerCase().includes(q) ||
          (art.excerpt && art.excerpt.toLowerCase().includes(q)) ||
          (art.city && art.city.toLowerCase().includes(q)) ||
          (art.author_name && art.author_name.toLowerCase().includes(q)) ||
          art.tags?.some((t: any) => t.name.toLowerCase().includes(q))
        )
      }
    }

    // 2. Sort by Active Filter
    return sortArticles(result, activeFilter)
  }, [articles, activeFilter, searchQuery])

  const activeFilterMeta = FILTERS.find(f => f.id === activeFilter)!

  return (
    <div className="w-full h-[100dvh] overflow-y-auto bg-surface">
      {}
      <div className="sticky top-0 z-30 bg-surface-card/95 backdrop-blur-xl border-b border-border">
        {}
        <div className="max-w-2xl mx-auto flex items-center justify-between px-4 pt-20 pb-3 gap-3">
          <div>
            <h1 className="font-display font-black text-2xl text-text-primary leading-tight">
              Cerita Komunitas
            </h1>
            <p className="text-text-secondary text-xs mt-0.5">
              Inspirasi perjalanan dari sesama traveler
            </p>
          </div>
          <Link
            to="/write-article"
            state={{ returnTo: '/articles' }}
            className="shrink-0 flex items-center gap-1.5 px-4 py-2.5 bg-brand-blue text-white rounded-full font-bold text-sm hover:bg-brand-blue/90 transition-all active:scale-95 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
            Tulis
          </Link>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto px-4 pb-3">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted text-[18px]">search</span>
            <input
              type="text"
              placeholder="Cari cerita, kota, atau #tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border bg-surface text-text-primary placeholder:text-text-muted text-xs font-medium focus:outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/10 transition-all shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary cursor-pointer flex items-center justify-center border-none bg-transparent"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="max-w-2xl mx-auto px-4 pb-3">
          <div className="flex gap-2">
            {FILTERS.map(filter => {
              const isActive = activeFilter === filter.id
              return (
                <button
                  key={filter.id}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`
                    flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-all duration-200 cursor-pointer border
                    ${isActive
                      ? 'bg-text-primary text-surface border-text-primary shadow-sm'
                      : 'bg-surface text-text-secondary border-border hover:border-text-primary hover:text-text-primary'
                    }
                  `}
                >
                  <span className="material-symbols-outlined text-[16px]">{filter.icon}</span>
                  {filter.label}
                </button>
              )
            })}
          </div>

          {/* Active filter description */}
          <p className="text-[11px] text-text-muted mt-2 ml-1 flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">{activeFilterMeta.icon}</span>
            {activeFilterMeta.description}
            {activeFilter === 'top' && (
              <span className="ml-1 text-text-muted">
                ({new Date().toLocaleString('id-ID', { month: 'long', year: 'numeric' })})
              </span>
            )}
          </p>
        </div>
      </div>

      {}
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        {isLoading ? (
          <>
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-surface-card border border-border rounded-2xl overflow-hidden animate-pulse">
                <div className="flex items-center gap-3 px-4 pt-4 pb-3">
                  <div className="w-9 h-9 rounded-full bg-surface-secondary" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-32 bg-surface-secondary rounded-full" />
                    <div className="h-2.5 w-20 bg-surface-secondary rounded-full" />
                  </div>
                </div>
                <div className="h-48 bg-surface-secondary" />
                <div className="px-4 py-4 space-y-2">
                  <div className="h-4 bg-surface-secondary rounded-full w-3/4" />
                  <div className="h-3 bg-surface-secondary rounded-full w-full" />
                  <div className="h-3 bg-surface-secondary rounded-full w-2/3" />
                </div>
              </div>
            ))}
          </>
        ) : isError ? (
          <div className="text-center py-16 text-text-secondary">
            <span className="material-symbols-outlined text-[48px] text-text-muted block mb-3">error_outline</span>
            <p className="font-bold">Gagal memuat cerita.</p>
            <p className="text-sm mt-1">Periksa koneksi internetmu dan coba lagi.</p>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="text-center py-16 text-text-secondary">
            <span className="material-symbols-outlined text-[48px] text-text-muted block mb-3">
              {activeFilter === 'top' ? 'emoji_events' : 'article'}
            </span>
            <p className="font-bold">
              {activeFilter === 'top'
                ? 'Belum ada artikel populer bulan ini.'
                : 'Belum ada artikel yang diterbitkan.'}
            </p>
            <p className="text-sm mt-1">
              {activeFilter === 'top'
                ? 'Coba filter lain atau tulis ceritamu sendiri!'
                : 'Jadilah yang pertama berbagi cerita perjalanan!'}
            </p>
            <Link
              to="/write-article"
              state={{ returnTo: '/articles' }}
              className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-brand-blue text-white rounded-full font-bold text-sm hover:bg-brand-blue/90 transition-transform active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">edit</span>
              Tulis Cerita
            </Link>
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={activeFilter} className="space-y-5">
              {filteredArticles.map((article, index) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.3, ease: EASE_OUT }}
                >
                  <ArticleFeedCard article={article} />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}
