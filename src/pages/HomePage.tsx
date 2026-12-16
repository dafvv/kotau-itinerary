import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Clock,
  Compass,
  MapPin,
  Route,
  Search,
  Star,
  Users,
} from 'lucide-react'
import { fetchPOIs } from '@/lib/api/poi'
import { fetchArticles } from '@/lib/api/articles'
import { POI_CATEGORY_LABELS, type POICategory } from '@/types/poi'
import { handleImageError } from '@/lib/imageFallback'
import { SPRING_SOFT } from '@/lib/motion'
import { Badge, CardSkeleton, type BadgeVariant } from '@/components/ui'
import borobudurImg from '@/assets/images/borobudur.webp'

const POPULAR_CITIES = ['Yogyakarta', 'Bandung', 'Bali', 'Solo', 'Malang'] as const

const TIMELINE_PREVIEW = [
  {
    time: '08:30',
    title: 'Kopi & sarapan pagi',
    detail: 'Area Prawirotaman',
    dotClass: 'bg-pastel-butter-ink',
  },
  {
    time: '11:00',
    title: 'Eksplorasi warisan kota',
    detail: '15 menit perjalanan',
    dotClass: 'bg-primary-600',
  },
  {
    time: '15:00',
    title: 'Santai sore & kuliner lokal',
    detail: 'Rute searah pulang',
    dotClass: 'bg-pastel-sage-ink',
  },
] as const

const CATEGORY_BADGE_VARIANT: Record<POICategory, BadgeVariant> = {
  destination: 'sky',
  culinary: 'peach',
  accommodation: 'lavender',
  transport: 'default',
  activity: 'butter',
  shopping: 'blush',
  rental: 'sage',
  other: 'default',
}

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
    <div className="w-full bg-surface text-ink-900">
      {/* ── Hero Section ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 w-[420px] h-[420px] rounded-full bg-pastel-sky/70 blur-3xl opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-32 -left-24 w-[320px] h-[320px] rounded-full bg-pastel-butter/80 blur-3xl opacity-70"
        />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING_SOFT}
          className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy, Pill Search & City Chips */}
            <div className="lg:col-span-6 space-y-6">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] font-bold tracking-[-0.03em] leading-[1.06] text-ink-900">
                Rancang perjalanan yang tenang, terarah, dan penuh cerita.
              </h1>

              <p className="max-w-xl text-ink-600 text-base sm:text-lg leading-relaxed">
                Temukan destinasi lokal terkurasi di Indonesia, susun itinerary harian di atas
                peta interaktif, dan jelajahi panduan autentik dari komunitas traveler.
              </p>

              {/* Inline Pill Destination Search */}
              <form onSubmit={handleSearch} className="max-w-xl">
                <div className="rounded-full bg-surface-card border border-ink-200 shadow-sm p-1.5 pl-4 flex items-center gap-2 focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/12 transition-all">
                  <Search
                    size={18}
                    strokeWidth={1.75}
                    className="text-ink-400 shrink-0"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari kota, candi, atau kuliner..."
                    aria-label="Cari destinasi atau kota"
                    className="w-full min-w-0 bg-transparent text-sm text-ink-900 placeholder:text-ink-400 outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 h-9 sm:h-10 px-4 sm:px-5 rounded-full bg-primary-600 hover:bg-primary-700 active:scale-[0.98] text-white text-xs sm:text-sm font-semibold font-ui-round shadow-xs transition-all cursor-pointer"
                  >
                    Cari
                  </button>
                </div>
              </form>

              {/* Quick Popular City Chips */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-ink-500 mr-0.5">Populer:</span>
                {POPULAR_CITIES.map((city) => (
                  <Link
                    key={city}
                    to={`/explore?q=${encodeURIComponent(city)}`}
                    className="inline-flex items-center px-3 py-1 rounded-full bg-surface-card hover:bg-pastel-sky/75 text-ink-700 hover:text-pastel-sky-ink border border-ink-200/90 hover:border-pastel-sky-border text-xs font-medium font-ui-round transition-colors"
                  >
                    {city}
                  </Link>
                ))}
              </div>

              {/* Tactile Pill CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/trips"
                  className="inline-flex items-center justify-center gap-2 h-11.5 px-6 rounded-full bg-primary-600 hover:bg-primary-700 active:scale-[0.98] text-white text-sm font-semibold font-ui-round shadow-sm transition-all"
                >
                  <span>Mulai Rencanakan</span>
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </Link>
                <Link
                  to="/explore"
                  className="inline-flex items-center justify-center gap-2 h-11.5 px-6 rounded-full bg-surface-card hover:bg-surface-subtle active:scale-[0.98] text-ink-900 border border-ink-200 text-sm font-semibold font-ui-round shadow-xs transition-all"
                >
                  <Compass size={16} strokeWidth={1.75} className="text-primary-600" aria-hidden="true" />
                  <span>Jelajahi Peta</span>
                </Link>
              </div>
            </div>

            {/* Right Crest Pastel Showcase Frame */}
            <div className="lg:col-span-6">
              <div className="relative rounded-[32px] bg-pastel-sky/60 border border-pastel-sky-border/80 p-3 sm:p-4 shadow-md">
                {hasCollagePhotos ? (
                  <div className="grid grid-cols-12 gap-3 items-stretch">
                    <div className="col-span-7 aspect-[4/5] rounded-2xl overflow-hidden border border-white/70 bg-surface-subtle">
                      <img
                        src={borobudurImg}
                        alt="Suasana destinasi dan kuliner Nusantara di KotaU"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="col-span-5 flex flex-col gap-3">
                      <div className="flex-1 rounded-2xl overflow-hidden border border-white/70 bg-surface-subtle">
                        <img
                          src={distinctPoiCovers[0]}
                          alt="Destinasi wisata lokal Indonesia"
                          referrerPolicy="no-referrer"
                          onError={handleImageError}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 rounded-2xl overflow-hidden border border-white/70 bg-surface-subtle">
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
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-white/70 bg-surface-subtle">
                    <img
                      src={borobudurImg}
                      alt="Suasana destinasi dan kuliner Nusantara di KotaU"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Subtle Floating Mini-Itinerary Preview Chip */}
                <div className="mt-3 sm:mt-0 sm:absolute sm:bottom-7 sm:left-7 sm:right-auto rounded-2xl bg-surface-cream/95 backdrop-blur-md border border-ink-200/85 shadow-float px-4 py-3 flex items-center gap-3 max-w-xs">
                  <span className="w-9 h-9 rounded-xl bg-pastel-butter border border-pastel-butter-border text-pastel-butter-ink flex items-center justify-center shrink-0">
                    <Route size={17} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold font-ui-round text-ink-900 truncate">
                      Hari 1 · Yogyakarta
                    </p>
                    <p className="text-[11px] text-ink-500 tabular-nums">
                      08:30 Borobudur → 13:00 Kuliner Kota
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Workflow Story Bento Section ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 tracking-tight">
            Semua yang dibutuhkan dalam satu alur perjalanan
          </h2>
          <p className="text-sm sm:text-base text-ink-500 mt-2">
            Dirancang agar perencanaan trip terasa ringan, jelas, dan menyenangkan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Large Feature Surface */}
          <div className="lg:col-span-7 bg-pastel-butter/75 border border-pastel-butter-border rounded-[28px] p-7 sm:p-8 flex flex-col justify-between gap-7">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-surface-cream/90 border border-pastel-butter-border text-pastel-butter-ink flex items-center justify-center">
                <Route size={20} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-ink-900">
                Susun Rute Harian
              </h3>
              <p className="text-sm sm:text-base text-ink-700 leading-relaxed max-w-lg">
                Atur urutan destinasi per hari secara visual lengkap dengan estimasi waktu
                tempuh, jam kunjung, dan anggaran tiket tanpa perlu spreadsheet rumit.
              </p>
            </div>

            {/* Clean Visual Day-Timeline Strip Mockup (no nested cards) */}
            <div className="pt-5 border-t border-pastel-butter-border/80">
              <div className="flex items-center justify-between text-xs font-medium text-pastel-butter-ink mb-3.5">
                <span className="inline-flex items-center gap-1.5 font-ui-round">
                  <Clock size={13} strokeWidth={2} aria-hidden="true" />
                  Ritme Hari Pertama
                </span>
                <span className="tabular-nums">3 pemberhentian</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-3">
                {TIMELINE_PREVIEW.map((stop) => (
                  <div key={stop.time} className="flex sm:flex-col items-start gap-2.5 sm:gap-1.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-cream/90 border border-pastel-butter-border text-xs font-semibold text-ink-900 tabular-nums shrink-0">
                      <span className={`w-1.5 h-1.5 rounded-full ${stop.dotClass}`} aria-hidden="true" />
                      {stop.time}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink-900 leading-snug">
                        {stop.title}
                      </p>
                      <p className="text-[11px] text-ink-600 mt-0.5">{stop.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stacked Right Surfaces */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="flex-1 bg-pastel-sage/75 border border-pastel-sage-border rounded-[28px] p-6 sm:p-7 flex flex-col justify-between gap-4">
              <div className="w-10 h-10 rounded-2xl bg-surface-cream/90 border border-pastel-sage-border text-pastel-sage-ink flex items-center justify-center">
                <Compass size={19} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-ink-900">
                  Temukan Destinasi Lokal
                </h3>
                <p className="text-sm text-ink-700 mt-1.5 leading-relaxed">
                  Jelajahi tempat wisata terkurasi, kuliner legendaris, dan titik lokal
                  terverifikasi langsung di peta interaktif.
                </p>
              </div>
            </div>

            <div className="flex-1 bg-pastel-blush/70 border border-pastel-blush-border rounded-[28px] p-6 sm:p-7 flex flex-col justify-between gap-4">
              <div className="w-10 h-10 rounded-2xl bg-surface-cream/90 border border-pastel-blush-border text-pastel-blush-ink flex items-center justify-center">
                <Users size={19} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-ink-900">
                  Bagikan Cerita Perjalanan
                </h3>
                <p className="text-sm text-ink-700 mt-1.5 leading-relaxed">
                  Ikuti traveler lain, simpan panduan kota yang autentik, dan bagikan rute
                  perjalananmu untuk menginspirasi komunitas.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Curated Destinations Preview ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 tracking-tight">
              Destinasi pilihan minggu ini
            </h2>
            <p className="text-sm text-ink-500 mt-1">
              Titik wisata, kuliner, dan penginapan populer untuk rute pertamamu.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-card hover:bg-surface-subtle border border-ink-200 text-xs sm:text-sm font-semibold font-ui-round text-ink-800 shadow-xs transition-colors shrink-0"
          >
            <span>Lihat semua</span>
            <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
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
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
            {featuredPois.map((poi) => (
              <Link
                key={poi.id}
                to={`/explore?poi=${poi.id}`}
                className="group block min-w-[268px] snap-start sm:min-w-0"
              >
                <article className="rounded-3xl bg-surface-card border border-ink-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden h-full flex flex-col">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-surface-subtle">
                    <img
                      src={poi.cover_image_url || borobudurImg}
                      alt={poi.name}
                      referrerPolicy="no-referrer"
                      onError={handleImageError}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <Badge variant={CATEGORY_BADGE_VARIANT[poi.category]}>
                          {POI_CATEGORY_LABELS[poi.category]}
                        </Badge>
                        {poi.rating !== null && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pastel-butter/75 border border-pastel-butter-border text-xs font-semibold text-pastel-butter-ink tabular-nums">
                            <Star size={11} className="fill-current" aria-hidden="true" />
                            {poi.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-base font-semibold text-ink-900 line-clamp-1 group-hover:text-primary-700 transition-colors">
                        {poi.name}
                      </h3>
                    </div>
                    <p className="inline-flex items-center gap-1 text-xs text-ink-500">
                      <MapPin size={13} strokeWidth={1.75} aria-hidden="true" />
                      <span>{poi.city || 'Indonesia'}</span>
                    </p>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-surface-card border border-ink-200/80 p-8 text-center text-sm text-ink-500 shadow-xs">
            Jelajahi peta interaktif KotaU untuk menemukan destinasi menarik di berbagai kota.
          </div>
        )}
      </section>

      {/* ── Curated Guides Preview ───────────────────────────────────── */}
      <section className="bg-surface-cream border-y border-ink-200/70 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 tracking-tight">
                Panduan perjalanan terbaru
              </h2>
              <p className="text-sm text-ink-500 mt-1">
                Bacaan ringan tentang rute kota, kuliner setempat, dan tips transportasi.
              </p>
            </div>
            <Link
              to="/guides"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-card hover:bg-surface-subtle border border-ink-200 text-xs sm:text-sm font-semibold font-ui-round text-ink-800 shadow-xs transition-colors shrink-0"
            >
              <span>Semua panduan</span>
              <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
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
                  <article className="rounded-3xl bg-surface-card border border-ink-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden h-full flex flex-col">
                    <div className="aspect-[16/10] w-full overflow-hidden bg-surface-subtle">
                      <img
                        src={article.cover_image_url || borobudurImg}
                        alt={article.title}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <Badge variant="lavender" className="mb-2.5">
                          {article.city || 'Indonesia'}
                        </Badge>
                        <h3 className="font-display text-lg font-semibold text-ink-900 leading-snug line-clamp-2 group-hover:text-primary-700 transition-colors">
                          {article.title}
                        </h3>
                        {article.excerpt && (
                          <p className="text-sm text-ink-600 mt-2 line-clamp-2 leading-relaxed">
                            {article.excerpt}
                          </p>
                        )}
                      </div>
                      <p className="text-xs font-medium text-ink-500 tabular-nums">
                        {article.read_time_minutes ?? 4} menit baca
                      </p>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-surface-card border border-ink-200/80 p-8 text-center text-sm text-ink-500 shadow-xs">
              Panduan perjalanan terbaru akan segera hadir untuk menemani rencana liburanmu.
            </div>
          )}
        </div>
      </section>

      {/* ── Closing Soft Pastel CTA Band ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="rounded-[32px] bg-pastel-sky/75 border border-pastel-sky-border px-6 py-10 sm:px-12 sm:py-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 tracking-tight">
              Siap menyusun perjalanan kotamu berikutnya?
            </h2>
            <p className="text-sm sm:text-base text-ink-700 leading-relaxed">
              Mulai dari satu destinasi favorit atau telusuri peta Nusantara untuk merangkai
              hari perjalanan yang paling pas untukmu.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/trips"
              className="inline-flex items-center justify-center gap-2 h-11.5 px-6 rounded-full bg-primary-600 hover:bg-primary-700 active:scale-[0.98] text-white text-sm font-semibold font-ui-round shadow-sm transition-all"
            >
              <span>Buat Rencana Trip</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center justify-center gap-2 h-11.5 px-6 rounded-full bg-surface-card hover:bg-surface-cream active:scale-[0.98] text-ink-900 border border-pastel-sky-border text-sm font-semibold font-ui-round shadow-xs transition-all"
            >
              <span>Eksplorasi Peta</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
