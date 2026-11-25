import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchArticles } from '@/lib/api/articles'
import { MOCK_ARTICLES } from '@/data/mockData'
import { Bus, Clock, Coins, Heart, Landmark, Pencil, Route, Search, TreePine, User, UtensilsCrossed, X } from 'lucide-react'


const CATEGORY_CHIPS = [
  { id: 'all', label: 'Semua Panduan', icon: null },
  { id: 'sejarah', label: 'Wisata Sejarah', icon: Landmark },
  { id: 'kuliner', label: 'Kuliner Khas', icon: UtensilsCrossed },
  { id: 'transport', label: 'Angkot & Transport', icon: Bus },
  { id: 'alam', label: 'Wisata Alam', icon: TreePine },
  { id: 'budget', label: 'Panduan Budget', icon: Coins },
]

export function PanduanTravelView() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const { data: dbArticles = [] } = useQuery({
    queryKey: ['articles'],
    queryFn: fetchArticles,
    staleTime: 1000 * 60 * 5,
  })

  // Combine backend articles with rich mock fallback
  const allArticles = useMemo(() => {
    const list = dbArticles.length > 0 ? dbArticles : MOCK_ARTICLES
    return list.map((art: any) => ({
      id: art.id,
      title: art.title,
      slug: art.slug || art.id,
      category:
        art.tags?.[0]?.name ||
        (art.title.toLowerCase().includes('kuliner')
          ? 'Kuliner'
          : art.title.toLowerCase().includes('sunrise') || art.title.toLowerCase().includes('alam')
          ? 'Wisata Alam'
          : art.title.toLowerCase().includes('budget') || art.title.toLowerCase().includes('hemat')
          ? 'Tips Budget'
          : art.title.toLowerCase().includes('angkot') || art.title.toLowerCase().includes('transport')
          ? 'Transport'
          : 'Wisata Sejarah'),
      excerpt:
        art.excerpt ||
        'Panduan langkah demi langkah rute terkurasi lengkap dengan estimasi ongkos dan waktu.',
      author_name: art.author_name || 'Dina R.',
      read_time_minutes: art.read_time_minutes || 4,
      like_count: art.like_count || 128,
      cover_image_url:
        art.cover_image_url ||
        'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=600&q=80',
    }))
  }, [dbArticles])

  // Filter based on active category chip & search query
  const filteredArticles = useMemo(() => {
    return allArticles.filter((art) => {
      const matchCat =
        activeCategory === 'all' ||
        art.category.toLowerCase().includes(activeCategory) ||
        art.title.toLowerCase().includes(activeCategory)

      const matchQuery =
        !searchQuery.trim() ||
        art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        art.excerpt.toLowerCase().includes(searchQuery.toLowerCase())

      return matchCat && matchQuery
    })
  }, [allArticles, activeCategory, searchQuery])

  const [currentPage, setCurrentPage] = useState(1)

  const ITEMS_PER_PAGE = 6
  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / ITEMS_PER_PAGE))
  const paginatedArticles = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE
    return filteredArticles.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredArticles, currentPage])

  return (
    <div className="w-full space-y-8">
      {/* ── Header Title & Subtitle (Figma Node 39:662) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-neutral-900">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-bauhaus-yellow border border-neutral-900" />
            <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-900">
              Panduan & Artikel Wisata Terkurasi
            </h2>
          </div>
          <p className="text-xs font-bold text-neutral-600 uppercase tracking-wider mt-1">
            Eksplor panduan perjalanan mendalam yang ditulis oleh Local Community dan traveler berpengalaman.
          </p>
        </div>

        <Link
          to="/write-article"
          className="shrink-0 self-start sm:self-auto h-[40px] px-5 bg-bauhaus-blue border-2 border-neutral-900 text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-hard hover:bg-bauhaus-blue/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all rounded-none"
        >
          <Pencil size={15} strokeWidth={2.5} />
          <span>Tulis Panduan</span>
        </Link>
      </div>

      {/* ── Category Filter Chips + Search (Figma Node 39:664 - 39:675) ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 flex-1">
          {CATEGORY_CHIPS.map((chip) => {
            const isActive = activeCategory === chip.id
            const ChipIcon = chip.icon
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  setActiveCategory(chip.id)
                  setCurrentPage(1)
                }}
                className={`h-[36px] px-3.5 text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border-2 rounded-none flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-bauhaus-yellow border-neutral-900 text-neutral-900 shadow-hard-sm'
                    : 'bg-white border-neutral-900 text-neutral-800 hover:bg-neutral-100'
                }`}
              >
                {ChipIcon && <ChipIcon size={14} strokeWidth={2.5} />}
                <span>{chip.label}</span>
              </button>
            )
          })}
        </div>

        <div className="w-full sm:w-[260px] h-[36px] bg-white border-2 border-neutral-900 shadow-hard-sm px-2.5 flex items-center shrink-0">
          <Search size={15} strokeWidth={2.5} className="text-neutral-900 mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
            placeholder="Cari topik..."
            className="w-full bg-transparent text-xs font-bold text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setCurrentPage(1)
              }}
              className="text-neutral-600 hover:text-neutral-900 p-0.5 cursor-pointer flex items-center justify-center"
            >
              <X size={13} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>

      {/* ── Featured Guide Hero Banner (Figma Node 39:676 - 39:683) ── */}
      <section className="w-full bg-bauhaus-blue border-4 border-neutral-900 shadow-hard-8 grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-none">
        {/* Cover Photo */}
        <div className="lg:col-span-5 h-[220px] lg:h-full min-h-[240px] bg-neutral-200 border-b-4 lg:border-b-0 lg:border-r-4 border-neutral-900 relative overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=800&q=80"
            alt="Solo Heritage"
            className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-300"
          />
        </div>

        {/* Info Column */}
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between text-white">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 bg-bauhaus-yellow border border-neutral-900" />
              <p className="text-[11px] font-black text-bauhaus-yellow tracking-widest uppercase">
                PANDUAN UTAMA BULAN INI
              </p>
            </div>
            <h3 className="font-display text-2xl lg:text-3xl font-black uppercase tracking-tight leading-tight text-white">
              Panduan Lengkap Naik Angkot & KRL Menjelajahi Heritage Solo
            </h3>
            <p className="text-xs sm:text-sm text-neutral-100 mt-3 font-medium leading-relaxed">
              Panduan komprehensif jalur transportasi publik, tarif resmi, rute angkot tersembunyi, dan tips singgah ke Pasar Gede tanpa ribet.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t-2 border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-200 font-bold uppercase tracking-wider">
              <span className="flex items-center gap-1">
                <Pencil size={13} strokeWidth={2} />
                <span>Komunitas Solo Heritage</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock size={13} strokeWidth={2} />
                <span>6 mnt baca</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Route size={13} strokeWidth={2} />
                <span>1 Embedded Itinerary</span>
              </span>
            </div>
            <Link
              to="/articles"
              className="shrink-0 h-[38px] px-5 bg-bauhaus-yellow border-2 border-neutral-900 text-neutral-900 text-xs font-black uppercase tracking-widest flex items-center justify-center hover:bg-bauhaus-yellow/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none shadow-hard transition-all whitespace-nowrap rounded-none"
            >
              Baca Panduan →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Articles & Recommended Routes Grid (Figma Node 39:684 - 39:711) ── */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-4 pb-2 border-b-2 border-neutral-900">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-bauhaus-red border border-neutral-900 rounded-full" />
            <h3 className="font-display text-lg font-black uppercase tracking-tight text-neutral-900">
              Artikel & Rekomendasi Rute Terbaru
            </h3>
          </div>
          <span className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
            Total {filteredArticles.length} Panduan
          </span>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="p-8 text-center bg-white border-4 border-neutral-900 shadow-hard-8">
            <p className="text-neutral-600 text-xs font-bold uppercase tracking-wider">
              Tidak ada artikel ditemukan untuk kategori ini.
            </p>
          </div>
        ) : (
          <>
            {/* Grid strictly limited to 6 cards (2 rows x 3 cols) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedArticles.map((article) => (
                <div
                  key={article.id}
                  className="bg-white border-4 border-neutral-900 shadow-hard-8 flex flex-col justify-between overflow-hidden group hover:-translate-y-1 transition-transform rounded-none"
                >
                  {/* Thumbnail + Category Badge */}
                  <div className="relative h-[180px] bg-neutral-200 border-b-2 border-neutral-900 overflow-hidden">
                    <img
                      src={article.cover_image_url}
                      alt={article.title}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-300"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-0.5 bg-bauhaus-yellow border-2 border-neutral-900 shadow-hard-sm">
                      <span className="text-[10px] font-black text-neutral-900 uppercase tracking-widest">
                        {article.category}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-display text-base font-black uppercase tracking-tight text-neutral-900 leading-snug line-clamp-2">
                        {article.title}
                      </h4>
                      <p className="text-xs text-neutral-600 mt-2 line-clamp-2 leading-relaxed font-medium">
                        {article.excerpt}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-neutral-600 mt-4 pt-3 border-t border-neutral-200 font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1">
                          <User size={13} strokeWidth={2} />
                          <span>{article.author_name}</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock size={13} strokeWidth={2} />
                          <span>{article.read_time_minutes} mnt</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Heart fill='currentColor' size={13} strokeWidth={2} className="text-bauhaus-red" />
                          <span>{article.like_count}</span>
                        </span>
                      </div>
                    </div>

                    {/* Button: Lihat Rute with Bauhaus active click animation */}
                    <div className="mt-4 pt-3 border-t-2 border-neutral-900">
                      <Link
                        to="/articles"
                        className="inline-flex h-[34px] px-4 bg-bauhaus-blue border-2 border-neutral-900 text-white text-xs font-black uppercase tracking-wider items-center justify-center shadow-hard hover:bg-bauhaus-blue/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all rounded-none"
                      >
                        Lihat Rute
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Persistent Pagination Navigation Bar */}
            <div className="mt-8 pt-4 border-t-2 border-neutral-900 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="h-[38px] px-5 bg-white border-2 border-neutral-900 text-xs font-black uppercase tracking-wider text-neutral-900 shadow-hard hover:bg-neutral-100 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer rounded-none"
              >
                ← Sebelumnya
              </button>

              <div className="px-4 py-2 bg-bauhaus-yellow border-2 border-neutral-900 shadow-hard-sm">
                <span className="text-xs font-black uppercase tracking-widest text-neutral-900">
                  Halaman {currentPage} dari {totalPages}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className="h-[38px] px-5 bg-white border-2 border-neutral-900 text-xs font-black uppercase tracking-wider text-neutral-900 shadow-hard hover:bg-neutral-100 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer rounded-none"
              >
                Selanjutnya →
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
