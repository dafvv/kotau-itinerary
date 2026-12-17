import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Camera,
  Coffee,
  Compass,
  Landmark,
  MapPin,
  Sparkles,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react'
import type { POIMarker } from '@/types/poi'
import { handleImageError } from '@/lib/imageFallback'
import { EASE_CREST } from '@/lib/motion'
import borobudurImg from '@/assets/images/borobudur.webp'

type ShowcaseCityId = 'yogyakarta' | 'bandung' | 'bali'

interface ShowcaseStop {
  step: string
  time: string
  title: string
  area: string
  transit: string
  badgeBg: string
  icon: typeof Landmark
}

interface CityShowcaseData {
  id: ShowcaseCityId
  name: string
  tagline: string
  budget: string
  routeDuration: string
  stops: readonly [ShowcaseStop, ShowcaseStop, ShowcaseStop]
}

const SHOWCASE_CITIES: readonly CityShowcaseData[] = [
  {
    id: 'yogyakarta',
    name: 'Yogyakarta',
    tagline: 'Warisan candi, kopi pagi Prawirotaman, dan senja di jantung budaya.',
    budget: 'Rp 285rb / hari',
    routeDuration: '1 Hari · 3 Titik',
    stops: [
      {
        step: '01',
        time: '07:30',
        title: 'Pelataran Candi Borobudur',
        area: 'Magelang · Warisan Dunia',
        transit: '25 mnt · Skuter',
        badgeBg: 'bg-crest-sky',
        icon: Landmark,
      },
      {
        step: '02',
        time: '12:00',
        title: 'Gudeg & Kopi Prawirotaman',
        area: 'Mergangsan · Kuliner Lokal',
        transit: '15 mnt · TransJogja',
        badgeBg: 'bg-crest-butter',
        icon: Coffee,
      },
      {
        step: '03',
        time: '16:30',
        title: 'Taman Sari & Keraton',
        area: 'Kraton · Jalan Kaki',
        transit: '12 mnt · Jalan Kaki',
        badgeBg: 'bg-crest-coral',
        icon: Camera,
      },
    ],
  },
  {
    id: 'bandung',
    name: 'Bandung',
    tagline: 'Udara sejuk dataran tinggi, ruang seni Braga, dan jajanan legendaris.',
    budget: 'Rp 340rb / hari',
    routeDuration: '1 Hari · 3 Titik',
    stops: [
      {
        step: '01',
        time: '08:00',
        title: 'Kopi Pagi Jalan Braga',
        area: 'Sumur Bandung · Heritage',
        transit: '10 mnt · Jalan Kaki',
        badgeBg: 'bg-crest-sky',
        icon: Coffee,
      },
      {
        step: '02',
        time: '11:30',
        title: 'Tebing Keraton Dago Pakar',
        area: 'Cimenyan · Alam Kota',
        transit: '25 mnt · Skuter',
        badgeBg: 'bg-crest-butter',
        icon: Compass,
      },
      {
        step: '03',
        time: '17:00',
        title: 'Kuliner Malam Cibadak',
        area: 'Astanaanyar · Jajanan',
        transit: '18 mnt · Angkot',
        badgeBg: 'bg-crest-coral',
        icon: UtensilsCrossed,
      },
    ],
  },
  {
    id: 'bali',
    name: 'Bali',
    tagline: 'Pematang sawah Ubud yang tenang, pasar seni lokal, hingga tebing pesisir.',
    budget: 'Rp 420rb / hari',
    routeDuration: '1 Hari · 3 Titik',
    stops: [
      {
        step: '01',
        time: '07:00',
        title: 'Campuhan Ridge Walk',
        area: 'Ubud · Jalur Pagi',
        transit: '12 mnt · Jalan Kaki',
        badgeBg: 'bg-crest-sky',
        icon: Sparkles,
      },
      {
        step: '02',
        time: '12:30',
        title: 'Warung Nasi Campur Gianyar',
        area: 'Ubud Tengah · Kuliner',
        transit: '15 mnt · Skuter',
        badgeBg: 'bg-crest-butter',
        icon: UtensilsCrossed,
      },
      {
        step: '03',
        time: '17:15',
        title: 'Pura & Tebing Uluwatu',
        area: 'Pecatu · Senja Pesisir',
        transit: '35 mnt · Trans Dewata',
        badgeBg: 'bg-crest-coral',
        icon: Camera,
      },
    ],
  },
] as const

interface HeroTripShowcaseProps {
  pois?: POIMarker[]
}

export function HeroTripShowcase({ pois = [] }: HeroTripShowcaseProps) {
  const [activeCityId, setActiveCityId] = useState<ShowcaseCityId>('yogyakarta')
  const prefersReducedMotion = useReducedMotion()

  const activeCity =
    SHOWCASE_CITIES.find((c) => c.id === activeCityId) ?? SHOWCASE_CITIES[0]

  const cityCoverMap = useMemo(() => {
    const findCoverFor = (keyword: string, fallbackIdx: number) => {
      const matched = pois.find(
        (poi) =>
          poi.cover_image_url &&
          poi.city?.toLowerCase().includes(keyword.toLowerCase())
      )
      if (matched?.cover_image_url) return matched.cover_image_url

      const withCover = pois.filter((p) => Boolean(p.cover_image_url))
      if (withCover[fallbackIdx]?.cover_image_url) {
        return withCover[fallbackIdx].cover_image_url as string
      }
      return borobudurImg
    }

    return {
      yogyakarta: borobudurImg,
      bandung: findCoverFor('bandung', 0),
      bali: findCoverFor('bali', 1),
    } satisfies Record<ShowcaseCityId, string>
  }, [pois])

  const activeCover = cityCoverMap[activeCity.id]

  return (
    <div className="max-w-[1160px] w-full mx-auto mt-10 sm:mt-14 px-0 sm:px-4">
      <div className="rounded-[28px] sm:rounded-[34px] overflow-hidden shadow-[var(--shadow-window)] bg-ink-900 text-left grid grid-cols-1 lg:grid-cols-[360px_1fr]">
        {/* Left Dark Rail: City Tabs, Curated Stops & Daily Budget */}
        <aside className="bg-gradient-to-b from-[#172238] to-[#233252] p-5 sm:p-6 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[12px] font-extrabold tracking-[0.14em] uppercase text-crest-butter">
                Rencana Hari Ini
              </span>
              <span className="text-[12px] font-semibold text-crest-on-dark tabular-nums">
                {activeCity.routeDuration}
              </span>
            </div>

            {/* Interactive City Tabs */}
            <div
              role="tablist"
              aria-label="Pilih kota contoh itinerary"
              className="flex items-center gap-1.5"
            >
              {SHOWCASE_CITIES.map((city) => {
                const isSelected = city.id === activeCity.id
                return (
                  <button
                    key={city.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCityId(city.id)}
                    className={`h-10 whitespace-nowrap px-3 py-2 rounded-[12px] font-display font-extrabold text-[13px] transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-crest-butter text-ink-900 shadow-sm'
                        : 'bg-white/10 text-cream/85 hover:bg-white/18 hover:text-cream'
                    }`}
                  >
                    {city.name}
                  </button>
                )
              })}
            </div>

            {/* 3 Curated Stops */}
            <div className="space-y-3 pt-1">
              {activeCity.stops.map((stop) => {
                const Icon = stop.icon
                return (
                  <div
                    key={`${activeCity.id}-${stop.step}`}
                    className="rounded-[18px] bg-white/[0.07] p-3.5 flex items-start gap-3.5"
                  >
                    <span
                      className={`w-10 h-10 rounded-[12px] ${stop.badgeBg} text-ink-900 flex items-center justify-center shrink-0 shadow-xs`}
                    >
                      <Icon size={18} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-display font-extrabold text-crest-butter tabular-nums">
                          {stop.time}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-[8px] bg-white/10 text-crest-on-dark truncate">
                          {stop.transit}
                        </span>
                      </div>
                      <p className="font-display text-[15px] font-black text-cream leading-snug mt-0.5 truncate">
                        {stop.title}
                      </p>
                      <p className="text-[12px] text-crest-on-dark/80 truncate mt-0.5">
                        {stop.area}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Estimated Daily Budget Pill */}
          <div className="rounded-[16px] bg-white/10 px-4 py-3 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-crest-on-dark">
              <Wallet size={15} strokeWidth={2} className="text-crest-butter" aria-hidden="true" />
              Estimasi Anggaran
            </span>
            <span className="font-display text-[15px] font-black text-cream tabular-nums whitespace-nowrap shrink-0">
              {activeCity.budget}
            </span>
          </div>
        </aside>

        {/* Right Warm-Cream Canvas Panel */}
        <div className="bg-cream text-ink-900 rounded-[20px] sm:rounded-[24px] m-2.5 sm:m-3 p-5 sm:p-8 flex flex-col justify-between gap-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCity.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: EASE_CREST }}
              className="flex flex-col justify-between gap-6 h-full"
            >
              {/* City Heading & CTA */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-display text-[12px] font-extrabold tracking-[0.14em] uppercase text-crest-gold">
                    <MapPin size={13} strokeWidth={2.4} aria-hidden="true" />
                    Rute Kurasi KotaU
                  </span>
                  <h2 className="font-display font-black text-3xl sm:text-5xl leading-[0.95] tracking-[-0.02em] text-ink-900 mt-1.5">
                    {activeCity.name}
                  </h2>
                  <p className="text-[15px] sm:text-[16px] text-ink-600 font-medium mt-2 max-w-lg leading-relaxed">
                    {activeCity.tagline}
                  </p>
                </div>

                <Link
                  to={`/explore?q=${encodeURIComponent(activeCity.name)}`}
                  className="inline-flex items-center gap-2 self-start sm:self-auto h-11 px-5 rounded-[14px] bg-white hover:bg-primary-50 text-primary-600 shadow-sm crest-hairline font-display font-extrabold text-[14px] sm:text-[15px] transition-all shrink-0"
                >
                  <span>Jelajahi {activeCity.name}</span>
                  <ArrowRight size={15} strokeWidth={2.4} aria-hidden="true" />
                </Link>
              </div>

              {/* Curated Highlight Photo */}
              <div className="relative rounded-[22px] overflow-hidden bg-field aspect-[16/9] sm:aspect-[21/9]">
                <img
                  src={activeCover}
                  alt={`Suasana perjalanan di ${activeCity.name}`}
                  referrerPolicy="no-referrer"
                  onError={handleImageError}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Stylized SVG Route Path Connecting 3 Numbered Stops */}
              <div className="rounded-[22px] bg-paper crest-hairline p-4 sm:p-5">
                <div className="relative">
                  {/* Decorative Desktop Route Line */}
                  <svg
                    viewBox="0 0 600 32"
                    fill="none"
                    aria-hidden="true"
                    className="hidden sm:block w-full h-7 mb-2 text-primary-600"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M 48 16 C 145 2, 205 30, 300 16 C 395 2, 455 30, 552 16"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeDasharray="6 6"
                      strokeLinecap="round"
                      opacity="0.45"
                    />
                    <circle cx="48" cy="16" r="5" fill="#62A9D8" />
                    <circle cx="300" cy="16" r="5" fill="#F2C14E" />
                    <circle cx="552" cy="16" r="5" fill="#E9604B" />
                  </svg>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
                    {activeCity.stops.map((stop) => (
                      <div key={stop.step} className="flex items-start gap-3">
                        <span
                          className={`w-8 h-8 rounded-[10px] ${stop.badgeBg} text-ink-900 font-display font-black text-[13px] flex items-center justify-center shrink-0 tabular-nums`}
                        >
                          {stop.step}
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-[14px] font-black text-ink-900 leading-tight truncate">
                            {stop.title}
                          </p>
                          <p className="text-[12px] font-semibold text-ink-500 mt-0.5 tabular-nums">
                            {stop.time} · {stop.transit}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
