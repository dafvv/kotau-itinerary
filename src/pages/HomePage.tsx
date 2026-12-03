import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  Compass,
  MapPin,
  Route,
  Search,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import { fetchPOIs } from '@/lib/api/poi'
import { fetchArticles } from '@/lib/api/articles'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { handleImageError } from '@/lib/imageFallback'
import { Badge, Button, Card, CardSkeleton } from '@/components/ui'
import borobudurImg from '@/assets/images/borobudur.webp'

const FEATURE_PILLARS = [
  {
    icon: Route,
    title: 'Susun Rute Harian',
    description:
      'Atur urutan destinasi per hari secara visual lengkap dengan estimasi waktu tempuh, jam kunjung, dan anggaran tiket.',
  },
  {
    icon: Compass,
    title: 'Temukan Destinasi Lokal',
    description:
      'Jelajahi tempat wisata terkurasi, kuliner legendaris, dan titik lokal terverifikasi langsung di peta interaktif.',
  },
  {
    icon: Users,
    title: 'Bagikan Cerita Perjalanan',
    description:
      'Ikuti traveler lain, simpan panduan kota yang autentik, dan bagikan rute perjalananmu untuk menginspirasi komunitas.',
  },
] as const

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  const { data: pois = [], isLoading: poisLoading } = useQuery({
    queryKey: ['home-pois'],
    queryFn: () => fetchPOIs(),
    staleTime: 1000 * 60 * 5,
  })

  const { data: articles = [], isLoading: articlesLoading } = useQuery({
    queryKey: ['home-articles'],
    queryFn: fetchArticles,
    staleTime: 1000 * 60 * 5,
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore')
  }

  const featuredPois = pois.slice(0, 4)
  const featuredGuides = articles.slice(0, 3)
  const distinctPoiCovers = Array.from(
    new Set(
      pois
        .map((p) => p.cover_image_url)
        .filter((url): url is string => Boolean(url))
    )
  )
  const hasCollagePhotos = distinctPoiCovers.length >= 2

  return (
    <div className="w-full bg-surface text-stone-900">
      {/* ── Hero Section ─────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy & Search */}
          <div className="lg:col-span-6 space-y-6">
            <Badge variant="primary" className="px-3 py-1">
              <Sparkles size={13} strokeWidth={1.75} />
              <span>Eksplorasi Kota Nusantara</span>
            </Badge>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold text-stone-900 tracking-tight leading-[1.12]">
              Rancang perjalanan yang tenang, terarah, dan penuh cerita.
            </h1>

            <p className="text-base text-stone-600 leading-relaxed max-w-xl">
              Temukan destinasi lokal terkurasi di Indonesia, susun itinerary harian di atas
              peta interaktif, dan jelajahi panduan autentik dari komunitas traveler.
            </p>

            {/* Inline Destination Search */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-2.5 max-w-xl"
            >
              <div className="flex-1 flex items-center h-11 rounded-xl bg-white border border-stone-300 px-3.5 shadow-xs focus-within:border-primary-600 focus-within:ring-2 focus-within:ring-primary-600/15 transition-all">
                <Search size={18} strokeWidth={1.75} className="text-stone-400 mr-2.5 shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kota, candi, atau kuliner..."
                  className="w-full bg-transparent text-sm text-stone-900 placeholder:text-stone-400 outline-none"
                />
              </div>
              <Button type="submit" variant="primary" size="lg" className="shrink-0">
                Cari Destinasi
              </Button>
            </form>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/trips"
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-sm font-semibold shadow-xs transition-colors"
              >
                <span>Mulai Rencanakan</span>
                <ArrowRight size={16} strokeWidth={1.75} />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-white hover:bg-stone-100 text-stone-900 border border-stone-300 text-sm font-semibold shadow-xs transition-colors"
              >
                <Compass size={16} strokeWidth={1.75} className="text-primary-600" />
                <span>Jelajahi Peta</span>
              </Link>
            </div>
          </div>

          {/* Right Editorial Photo Showcase (3-photo collage when distinct photos exist, otherwise single focal image) */}
          <div className="lg:col-span-6">
            {hasCollagePhotos ? (
              <div className="grid grid-cols-12 gap-3.5 items-stretch">
                <div className="col-span-7 aspect-[4/5] rounded-2xl overflow-hidden border border-stone-200 shadow-sm bg-stone-100">
                  <img
                    src={borobudurImg}
                    alt="Suasana destinasi dan kuliner Nusantara di KotaU"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="col-span-5 flex flex-col gap-3.5">
                  <div className="flex-1 rounded-2xl overflow-hidden border border-stone-200 shadow-sm bg-stone-100">
                    <img
                      src={distinctPoiCovers[0]}
                      alt="Destinasi wisata lokal Indonesia"
                      referrerPolicy="no-referrer"
                      onError={handleImageError}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 rounded-2xl overflow-hidden border border-stone-200 shadow-sm bg-stone-100">
                    <img
                      src={distinctPoiCovers[1]}
                      alt="Rekomendasi tempat pilihan KotaU"
                      referrerPolicy="no-referrer"
                      onError={handleImageError}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-stone-200 shadow-sm bg-stone-100">
                <img
                  src={borobudurImg}
                  alt="Suasana destinasi dan kuliner Nusantara di KotaU"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── 3 Feature Pillars ────────────────────────────────────────── */}
      <section className="border-y border-stone-200 bg-surface-card py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              Semua yang dibutuhkan dalam satu alur perjalanan
            </h2>
            <p className="text-sm text-stone-500 mt-1.5">
              Dirancang agar perencanaan trip terasa ringan, jelas, dan menyenangkan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURE_PILLARS.map((pillar) => {
              const Icon = pillar.icon
              return (
                <Card key={pillar.title} padding="lg" className="bg-surface">
                  <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-700 border border-primary-200 flex items-center justify-center mb-4">
                    <Icon size={20} strokeWidth={1.75} />
                  </div>
                  <h3 className="text-base font-semibold text-stone-900">{pillar.title}</h3>
                  <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
                    {pillar.description}
                  </p>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Curated Destinations Preview ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
              Destinasi pilihan minggu ini
            </h2>
            <p className="text-sm text-stone-500 mt-1">
              Titik wisata, kuliner, dan penginapan populer untuk rute pertamamu.
            </p>
          </div>
          <Link
            to="/explore"
            className="text-sm font-semibold text-primary-600 hover:text-primary-700 inline-flex items-center gap-1 shrink-0"
          >
            <span>Lihat semua</span>
            <ArrowRight size={15} strokeWidth={1.75} />
          </Link>
        </div>

        {poisLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : featuredPois.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredPois.map((poi) => (
              <Link key={poi.id} to={`/explore?poi=${poi.id}`} className="group block">
                <Card padding="none" hoverable className="overflow-hidden h-full flex flex-col">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100">
                    <img
                      src={poi.cover_image_url || borobudurImg}
                      alt={poi.name}
                      referrerPolicy="no-referrer"
                      onError={handleImageError}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <Badge variant="primary">{POI_CATEGORY_LABELS[poi.category]}</Badge>
                        {poi.rating !== null && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-700">
                            <Star size={12} className="text-accent-500 fill-accent-500" />
                            {poi.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-stone-900 line-clamp-1 group-hover:text-primary-700 transition-colors">
                        {poi.name}
                      </h3>
                    </div>
                    <p className="inline-flex items-center gap-1 text-xs text-stone-500">
                      <MapPin size={13} strokeWidth={1.75} />
                      <span>{poi.city || 'Indonesia'}</span>
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card padding="lg" className="text-center text-sm text-stone-500">
            Jelajahi peta interaktif KotaU untuk menemukan destinasi menarik di berbagai kota.
          </Card>
        )}
      </section>

      {/* ── Curated Guides Preview ───────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
              Panduan perjalanan terbaru
            </h2>
            <p className="text-sm text-stone-500 mt-1">
              Bacaan ringan tentang rute kota, kuliner setempat, dan tips transportasi.
            </p>
          </div>
          <Link
            to="/guides"
            className="text-sm font-semibold text-primary-600 hover:text-primary-700 inline-flex items-center gap-1 shrink-0"
          >
            <span>Semua panduan</span>
            <ArrowRight size={15} strokeWidth={1.75} />
          </Link>
        </div>

        {articlesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : featuredGuides.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredGuides.map((article) => (
              <Link key={article.id} to={`/guides/${article.slug}`} className="group block">
                <Card padding="none" hoverable className="overflow-hidden h-full flex flex-col">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100">
                    <img
                      src={article.cover_image_url || borobudurImg}
                      alt={article.title}
                      referrerPolicy="no-referrer"
                      onError={handleImageError}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <Badge variant="accent" className="mb-2">
                        {article.city || 'Indonesia'}
                      </Badge>
                      <h3 className="font-display text-lg font-semibold text-stone-900 leading-snug line-clamp-2 group-hover:text-primary-700 transition-colors">
                        {article.title}
                      </h3>
                      {article.excerpt && (
                        <p className="text-sm text-stone-600 mt-2 line-clamp-2">
                          {article.excerpt}
                        </p>
                      )}
                    </div>
                    <p className="text-xs text-stone-500">
                      {article.read_time_minutes ?? 4} menit baca
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  )
}
