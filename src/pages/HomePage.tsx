import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Compass,
  MapPin,
  PenSquare,
  Search,
  Star,
} from 'lucide-react'
import { fetchPOIs } from '@/lib/api/poi'
import { fetchArticles } from '@/lib/api/articles'
import { POI_CATEGORY_LABELS, type POICategory } from '@/types/poi'
import { handleImageError } from '@/lib/imageFallback'
import { EASE_CREST } from '@/lib/motion'
import { Badge, Card, CardSkeleton, type BadgeVariant } from '@/components/ui'
import type { CardRibbon } from '@/components/ui/Card'
import { KotaUCrestMark } from '@/components/layout/BrandLogo'
import { HeroTripShowcase } from '@/features/home/HeroTripShowcase'
import { ItineraryStackVisual } from '@/features/home/ItineraryStackVisual'
import borobudurImg from '@/assets/images/borobudur.webp'

const POPULAR_CITIES = ['Yogyakarta', 'Bandung', 'Bali', 'Solo', 'Malang'] as const

const CHAPTER_CHIPS = [
  {
    num: '01',
    label: 'Eksplorasi',
    href: '#eksplorasi',
    style: 'bg-crest-sky text-ink-900 -rotate-2',
  },
  {
    num: '02',
    label: 'Rute Harian',
    href: '#rute',
    style: 'bg-crest-butter text-ink-900 rotate-[1.5deg]',
  },
  {
    num: '03',
    label: 'Panduan Lokal',
    href: '#panduan',
    style: 'bg-crest-coral text-ink-900 -rotate-1',
  },
  {
    num: '04',
    label: 'Ekosistem',
    href: '#ekosistem',
    style: 'bg-ink-900 text-cream rotate-[1.5deg]',
  },
] as const

const RIBBON_CYCLE: readonly CardRibbon[] = ['sky', 'butter', 'coral', 'sage']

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

const ECOSYSTEM_CARDS = [
  {
    num: '01',
    badgeClass: 'bg-crest-butter text-ink-900',
    tilt: 'sm:-rotate-1',
    title: 'Traveler & Komunitas',
    description:
      'Bagikan foto rute, ikuti penjelajah lain, dan duplikasi itinerary publik.',
  },
  {
    num: '02',
    badgeClass: 'bg-crest-coral text-ink-900',
    tilt: 'sm:rotate-[0.8deg]',
    title: 'Mitra Lokal (LC)',
    description:
      'Promosikan kuliner, penginapan, dan sewa kendaraan terverifikasi di sekitar destinasi.',
  },
  {
    num: '03',
    badgeClass: 'bg-crest-sky text-ink-900',
    tilt: 'sm:-rotate-[0.6deg]',
    title: 'Pemerintah Daerah (LG)',
    description:
      'Kelola titik wisata resmi, rute angkutan kota, dan kurasi informasi pariwisata.',
  },
] as const

function ChapterMarker({
  label,
  tone = 'ink',
}: {
  label: string
  tone?: 'ink' | 'butter'
}) {
  return (
    <div
      className={`inline-flex items-center gap-2.5 mb-5 sm:mb-6 ${
        tone === 'butter' ? 'text-crest-butter' : 'text-ink-900'
      }`}
    >
      <svg
        viewBox="0 0 18 22"
        fill="currentColor"
        aria-hidden="true"
        className="w-4 h-5 shrink-0"
      >
        <path d="M0 0h18v22l-9-5.5L0 22V0z" />
      </svg>
      <span className="font-display text-[13px] font-extrabold tracking-[0.14em] uppercase">
        {label}
      </span>
    </div>
  )
}

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()
  const prefersReducedMotion = useReducedMotion()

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

  return (
    <div className="w-full bg-cream text-ink-900">
      {/* ── Hero Band ───────────────────────────────────────────────── */}
      <section className="bg-cream pt-10 sm:pt-16 pb-24 sm:pb-36">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_CREST }}
          className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col items-center text-center gap-7 sm:gap-8"
        >
          {/* 4 Tilted Numbered Chapter Chips */}
          <nav
            aria-label="Bagian halaman"
            className="flex flex-wrap justify-center gap-2.5 sm:gap-3"
          >
            {CHAPTER_CHIPS.map((chip) => (
              <a
                key={chip.num}
                href={chip.href}
                className={`h-[42px] sm:h-[46px] px-4 sm:px-[18px] rounded-[14px] sm:rounded-[16px] font-display font-extrabold text-[15px] sm:text-[16px] inline-flex items-center gap-2.5 transition-all duration-300 ease-[var(--ease-crest)] hover:rotate-0 hover:-translate-y-[3px] hover:shadow-md ${chip.style}`}
              >
                <span className="text-xs opacity-70 tabular-nums">{chip.num}</span>
                <span>{chip.label}</span>
              </a>
            ))}
          </nav>

          {/* Hero H1 & Lede */}
          <h1 className="font-display text-[clamp(48px,9vw,132px)] leading-[0.89] tracking-[-0.015em] font-extrabold text-ink-900 max-w-[1120px]">
            Jelajahi kota, susun ceritamu.
          </h1>

          <p className="max-w-2xl text-[19px] sm:text-[22px] leading-[1.5] font-medium text-ink-600">
            Temukan destinasi lokal terkurasi, rangkai itinerary harian di atas peta interaktif,
            dan baca panduan autentik dari traveler Indonesia.
          </p>

          {/* Inline Search Squircle */}
          <form onSubmit={handleSearch} className="max-w-[580px] w-full">
            <div className="rounded-[20px] bg-paper crest-hairline shadow-sm p-2 pl-5 flex items-center gap-3 focus-within:ring-2 focus-within:ring-primary-600 transition-all">
              <Search
                size={20}
                strokeWidth={2}
                className="text-ink-400 shrink-0"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kota, candi, atau kuliner..."
                aria-label="Cari destinasi atau kota"
                className="text-base text-ink-900 placeholder:text-ink-400 bg-transparent outline-none flex-1 min-w-0"
              />
              <button
                type="submit"
                className="h-11 px-6 rounded-[14px] bg-primary-600 hover:bg-primary-700 active:translate-y-[1px] text-white font-display font-extrabold text-[16px] transition-all cursor-pointer shrink-0"
              >
                Cari
              </button>
            </div>
          </form>

          {/* Quick City Shortcuts Row */}
          <div className="flex flex-wrap justify-center items-center gap-2">
            {POPULAR_CITIES.map((city) => (
              <Link
                key={city}
                to={`/explore?q=${encodeURIComponent(city)}`}
                className="bg-field hover:bg-crest-butter text-ink-900 px-3.5 py-1.5 rounded-[12px] font-display font-extrabold text-sm transition-colors"
              >
                {city}
              </Link>
            ))}
          </div>

          {/* Primary / Secondary CTA Pair */}
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link
              to="/trips"
              className="h-14 px-8 rounded-[18px] bg-primary-600 hover:bg-primary-700 active:translate-y-[1px] text-white font-display font-extrabold text-[18px] inline-flex items-center gap-2.5 shadow-sm transition-all"
            >
              <span>Mulai Rencanakan</span>
              <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
            </Link>
            <Link
              to="/explore"
              className="h-14 px-8 rounded-[18px] bg-white hover:bg-primary-50 active:translate-y-[1px] text-primary-600 shadow-[inset_0_0_0_2px_var(--color-primary-600)] font-display font-extrabold text-[18px] inline-flex items-center gap-2.5 transition-all"
            >
              <Compass size={18} strokeWidth={2.2} aria-hidden="true" />
              <span>Jelajahi Peta</span>
            </Link>
          </div>

          {/* Interactive Hero Centerpiece */}
          <HeroTripShowcase pois={pois} />
        </motion.div>
      </section>

      {/* ── Sheet 1 — Sky: Eksplorasi ───────────────────────────────── */}
      <section
        id="eksplorasi"
        className="crest-sheet crest-sheet-sky -mt-10 sm:-mt-12 mx-2 sm:mx-4 px-5 sm:px-10 lg:px-12 pt-20 sm:pt-28 pb-24 sm:pb-32 z-[2]"
      >
        <div className="max-w-[1200px] mx-auto">
          <ChapterMarker label="01 · EKSPLORASI" />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display text-[clamp(42px,6vw,88px)] leading-[0.94] font-extrabold text-ink-900">
                Setiap sudut kota, punya cerita.
              </h2>
              <p className="text-[18px] sm:text-[20px] leading-[1.55] font-semibold text-ink-900/85">
                Destinasi lokal, kuliner legendaris, dan ruang budaya pilihan yang siap masuk ke
                peta perjalananmu.
              </p>
            </div>

            <Link
              to="/explore"
              className="self-start lg:self-auto h-13 px-6 rounded-[16px] bg-white text-primary-600 hover:bg-primary-50 shadow-md font-display font-extrabold text-[16px] inline-flex items-center gap-2.5 transition-all shrink-0"
            >
              <span>Lihat Semua Destinasi</span>
              <ArrowRight size={17} strokeWidth={2.4} aria-hidden="true" />
            </Link>
          </div>

          {poisLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : featuredPois.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {featuredPois.map((poi, idx) => (
                <Link
                  key={poi.id}
                  to={`/explore?poi=${poi.id}`}
                  className="group block h-full"
                >
                  <Card
                    padding="none"
                    hoverable
                    ribbon={RIBBON_CYCLE[idx % RIBBON_CYCLE.length]}
                    className="bg-paper shadow-md rounded-[26px] overflow-hidden h-full flex flex-col [&>svg]:z-10"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-field">
                      <img
                        src={poi.cover_image_url || borobudurImg}
                        alt={poi.name}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant={CATEGORY_BADGE_VARIANT[poi.category]}>
                            {POI_CATEGORY_LABELS[poi.category]}
                          </Badge>
                          {poi.rating !== null && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[10px] bg-pastel-butter text-xs font-display font-extrabold text-pastel-butter-ink tabular-nums">
                              <Star size={12} className="fill-current" aria-hidden="true" />
                              {poi.rating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-[20px] font-black text-ink-900 leading-snug line-clamp-1 group-hover:text-primary-600 transition-colors">
                          {poi.name}
                        </h3>
                      </div>

                      <p className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500">
                        <MapPin size={14} strokeWidth={2} aria-hidden="true" />
                        <span className="truncate">{poi.city || 'Indonesia'}</span>
                      </p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-[26px] bg-paper shadow-md p-8 sm:p-10 text-center flex flex-col items-center gap-4">
              <p className="font-display text-[20px] font-black text-ink-900">
                Jelajahi titik wisata Nusantara di peta interaktif KotaU.
              </p>
              <Link
                to="/explore"
                className="h-12 px-6 rounded-[16px] bg-primary-600 hover:bg-primary-700 text-white font-display font-extrabold text-[15px] inline-flex items-center gap-2 transition-all"
              >
                <span>Buka Peta Eksplorasi</span>
                <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Sheet 2 — Butter: Rute Harian ───────────────────────────── */}
      <section
        id="rute"
        className="crest-sheet crest-sheet-butter -mt-10 sm:-mt-12 mx-2 sm:mx-4 px-5 sm:px-10 lg:px-12 pt-20 sm:pt-28 pb-24 sm:pb-32 z-[3]"
      >
        <div className="max-w-[1200px] mx-auto">
          <ChapterMarker label="02 · RUTE HARIAN" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <ItineraryStackVisual />
            </div>

            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-[clamp(42px,6vw,88px)] leading-[0.94] font-extrabold text-ink-900">
                Rangkai hari tanpa ribet.
              </h2>
              <p className="text-[18px] sm:text-[20px] leading-[1.55] font-semibold text-ink-900/85">
                Susun urutan destinasi per hari secara visual lengkap dengan estimasi waktu tempuh,
                moda transportasi lokal, dan rincian anggaran dalam satu layar.
              </p>
              <div className="pt-1">
                <Link
                  to="/trips"
                  className="h-14 px-8 rounded-[18px] bg-white text-primary-600 hover:bg-primary-50 shadow-md font-display font-extrabold text-[18px] inline-flex items-center gap-2.5 transition-all"
                >
                  <span>Susun Itinerary</span>
                  <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Sheet 3 — Coral: Panduan Lokal ──────────────────────────── */}
      <section
        id="panduan"
        className="crest-sheet crest-sheet-coral -mt-10 sm:-mt-12 mx-2 sm:mx-4 px-5 sm:px-10 lg:px-12 pt-20 sm:pt-28 pb-24 sm:pb-32 z-[4]"
      >
        <div className="max-w-[1200px] mx-auto">
          <ChapterMarker label="03 · PANDUAN LOKAL" />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display text-[clamp(42px,6vw,88px)] leading-[0.94] font-extrabold text-ink-900">
                Catatan asli dari yang melangkah.
              </h2>
              <p className="text-[18px] sm:text-[20px] leading-[1.55] font-semibold text-ink-900/85">
                Baca panduan kota, rute jalan kaki, dan rekomendasi kuliner setempat langsung dari
                komunitas traveler.
              </p>
            </div>

            <Link
              to="/guides"
              className="self-start lg:self-auto h-13 px-6 rounded-[16px] bg-white text-primary-600 hover:bg-primary-50 shadow-md font-display font-extrabold text-[16px] inline-flex items-center gap-2.5 transition-all shrink-0"
            >
              <span>Semua Panduan</span>
              <ArrowRight size={17} strokeWidth={2.4} aria-hidden="true" />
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
              {featuredGuides.map((article, idx) => (
                <Link
                  key={article.id}
                  to={`/guides/${article.slug}`}
                  className="group block h-full"
                >
                  <Card
                    padding="none"
                    hoverable
                    ribbon={RIBBON_CYCLE[idx % RIBBON_CYCLE.length]}
                    className="bg-paper shadow-md rounded-[28px] overflow-hidden h-full flex flex-col [&>svg]:z-10"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-field">
                      <img
                        src={article.cover_image_url || borobudurImg}
                        alt={article.title}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <Badge variant="lavender">
                          {article.city || 'Indonesia'}
                        </Badge>
                        <h3 className="font-display text-[22px] font-black text-ink-900 leading-[1.15] line-clamp-2 group-hover:text-primary-600 transition-colors">
                          {article.title}
                        </h3>
                        {article.excerpt && (
                          <p className="text-[15px] text-ink-600 leading-relaxed line-clamp-2">
                            {article.excerpt}
                          </p>
                        )}
                      </div>

                      <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 tabular-nums">
                        <BookOpen size={14} strokeWidth={2} aria-hidden="true" />
                        <span>{article.read_time_minutes ?? 4} menit baca</span>
                      </p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-[28px] bg-paper shadow-md p-8 sm:p-10 text-center flex flex-col items-center gap-4">
              <p className="font-display text-[20px] font-black text-ink-900">
                Belum ada panduan terbit. Jadilah traveler pertama yang berbagi cerita kota!
              </p>
              <Link
                to="/write-guide"
                className="h-12 px-6 rounded-[16px] bg-primary-600 hover:bg-primary-700 text-white font-display font-extrabold text-[15px] inline-flex items-center gap-2 transition-all"
              >
                <PenSquare size={16} strokeWidth={2.2} aria-hidden="true" />
                <span>Tulis Panduan</span>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Sheet 4 — Dark Ink: Ekosistem Kota ──────────────────────── */}
      <section
        id="ekosistem"
        className="crest-sheet crest-sheet-ink -mt-10 sm:-mt-12 mx-2 sm:mx-4 px-5 sm:px-10 lg:px-12 pt-20 sm:pt-28 pb-24 sm:pb-32 z-[5]"
      >
        <div className="max-w-[1200px] mx-auto">
          <ChapterMarker label="04 · EKOSISTEM KOTA" tone="butter" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-[clamp(42px,6vw,88px)] leading-[0.94] font-extrabold text-cream">
                Satu ruang untuk seluruh{' '}
                <span className="text-crest-butter">ekosistem kota.</span>
              </h2>
              <p className="text-crest-on-dark text-[19px] sm:text-[21px] font-semibold leading-[1.55]">
                KotaU menghubungkan traveler yang berbagi cerita, pelaku usaha lokal yang menyambut
                kunjungan, hingga pemerintah daerah yang menjaga data resmi kota.
              </p>
              <div className="pt-1">
                <Link
                  to="/feed"
                  className="h-14 px-8 rounded-[18px] bg-white text-primary-600 hover:bg-primary-50 shadow-md font-display font-extrabold text-[18px] inline-flex items-center gap-2.5 transition-all"
                >
                  <span>Jelajahi Komunitas</span>
                  <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-4">
              {ECOSYSTEM_CARDS.map((card) => (
                <div
                  key={card.num}
                  className={`rounded-[26px] bg-paper text-ink-900 p-6 shadow-lg flex items-start gap-4 transition-transform duration-300 ease-[var(--ease-crest)] hover:rotate-0 ${card.tilt}`}
                >
                  <span
                    className={`w-10 h-10 rounded-[12px] ${card.badgeClass} font-display font-black text-[15px] flex items-center justify-center shrink-0 tabular-nums`}
                  >
                    {card.num}
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display text-[20px] font-black text-ink-900 leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-[15px] sm:text-[16px] text-ink-600 font-medium leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Closing Cream CTA Sheet ─────────────────────────────────── */}
      <section className="crest-sheet crest-sheet-cream -mt-10 sm:-mt-12 mx-2 sm:mx-4 px-5 sm:px-10 pt-24 sm:pt-32 pb-10 sm:pb-16 z-[6]">
        <div className="max-w-[960px] mx-auto flex flex-col items-center text-center gap-7">
          <KotaUCrestMark className="w-28 h-28 sm:w-36 sm:h-36" />

          <h2 className="font-display text-[clamp(46px,7.5vw,108px)] leading-[0.93] font-extrabold text-ink-900">
            Mulai perjalananmu.
          </h2>

          <p className="text-[19px] sm:text-[20px] text-ink-600 font-medium max-w-xl leading-relaxed">
            Gratis untuk semua traveler. Pilih satu kota, rangkai destinasi favorit, dan berangkat
            lebih tenang.
          </p>

          <div className="w-full flex flex-col gap-3.5 pt-2">
            {/* Strip 1: Rencana Perjalanan */}
            <div className="rounded-[26px] bg-paper crest-hairline px-6 py-5 sm:px-8 sm:py-6 grid grid-cols-1 md:grid-cols-[220px_1fr_auto] items-center gap-4 text-left shadow-xs">
              <div>
                <h3 className="font-display text-2xl font-black text-ink-900 leading-tight">
                  Rencana Perjalanan
                </h3>
                <p className="text-sm text-ink-500 font-medium mt-1">
                  Gratis · Web &amp; Mobile
                </p>
              </div>
              <p className="text-[15px] sm:text-[16px] text-ink-600 font-medium leading-relaxed">
                Susun jadwal multi-hari, jalur OSRM, dan anggaran perjalanan secara visual.
              </p>
              <Link
                to="/trips"
                className="h-12 px-6 rounded-[16px] bg-primary-600 hover:bg-primary-700 active:translate-y-[1px] text-white font-display font-extrabold text-[15px] inline-flex items-center justify-center gap-2 transition-all shrink-0"
              >
                <span>Buat Rencana Trip</span>
                <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
              </Link>
            </div>

            {/* Strip 2: Eksplorasi Peta */}
            <div className="rounded-[26px] bg-paper crest-hairline px-6 py-5 sm:px-8 sm:py-6 grid grid-cols-1 md:grid-cols-[220px_1fr_auto] items-center gap-4 text-left shadow-xs">
              <div>
                <h3 className="font-display text-2xl font-black text-ink-900 leading-tight">
                  Eksplorasi Peta
                </h3>
                <p className="text-sm text-ink-500 font-medium mt-1">
                  Seluruh Indonesia
                </p>
              </div>
              <p className="text-[15px] sm:text-[16px] text-ink-600 font-medium leading-relaxed">
                Telusuri ribuan titik wisata, kuliner setempat, dan ulasan komunitas di peta
                interaktif.
              </p>
              <Link
                to="/explore"
                className="h-12 px-6 rounded-[16px] bg-white hover:bg-primary-50 active:translate-y-[1px] text-primary-600 shadow-[inset_0_0_0_2px_var(--color-primary-600)] font-display font-extrabold text-[15px] inline-flex items-center justify-center gap-2 transition-all shrink-0"
              >
                <span>Buka Peta</span>
                <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
