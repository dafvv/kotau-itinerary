import { Clock, MapPin, Route } from 'lucide-react'

const DAY_CARDS = [
  {
    day: 'Hari 1',
    city: 'Yogyakarta',
    tilt: 'sm:-rotate-2',
    stripColor: 'bg-crest-sky',
    slot: '08:00 · Candi & Kopi',
    places: 'Borobudur → Prawirotaman',
  },
  {
    day: 'Hari 2',
    city: 'Kota Tua',
    tilt: 'sm:rotate-1 sm:-translate-y-2',
    stripColor: 'bg-crest-butter',
    slot: '11:30 · Pasar & Seni',
    places: 'Beringharjo → Taman Sari',
  },
  {
    day: 'Hari 3',
    city: 'Pesisir Selatan',
    tilt: 'sm:rotate-2',
    stripColor: 'bg-crest-coral',
    slot: '15:00 · Senja & Kuliner',
    places: 'Parangtritis → Alun-alun',
  },
] as const

const FEATURE_CHIPS = [
  'Peta OSRM',
  'Estimasi Biaya',
  'Transportasi Lokal',
  'Ekspor PDF',
  'Kolaborasi',
] as const

export function ItineraryStackVisual() {
  return (
    <div className="w-full max-w-[540px] mx-auto">
      {/* Three Tilted Paper Day Cards Overlapping Onto the Ink Foundation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 px-2 sm:px-3 -mb-7 relative z-10">
        {DAY_CARDS.map((card) => (
          <div
            key={card.day}
            className={`rounded-[26px] bg-paper crest-hairline shadow-lg p-5 flex flex-col justify-between gap-3.5 transition-transform duration-300 ease-[var(--ease-crest)] hover:rotate-0 hover:-translate-y-1 ${card.tilt}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[17px] font-black text-ink-900">
                {card.day}
              </span>
              <span
                className={`w-3 h-3 rounded-full ${card.stripColor} shrink-0`}
                aria-hidden="true"
              />
            </div>

            <div className={`h-2 w-full rounded-full ${card.stripColor}`} aria-hidden="true" />

            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-[12px] font-bold text-ink-600 tabular-nums">
                <Clock size={12} strokeWidth={2.2} aria-hidden="true" />
                <span>{card.slot}</span>
              </p>
              <p className="font-display text-[14px] font-extrabold text-ink-900 leading-snug">
                {card.places}
              </p>
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500">
                <MapPin size={11} strokeWidth={2} aria-hidden="true" />
                <span>{card.city}</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Dark Ink Foundation Block */}
      <div className="rounded-[28px] bg-ink-900 text-cream pt-12 px-6 sm:px-7 pb-7 shadow-lg relative z-0">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-[12px] bg-crest-butter text-ink-900 flex items-center justify-center shrink-0">
              <Route size={18} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <p className="font-display text-[20px] sm:text-[22px] font-black text-cream leading-tight">
              Satu rencana, semua tertata
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {FEATURE_CHIPS.map((chip) => (
            <span
              key={chip}
              className="px-3.5 py-1.5 rounded-[12px] bg-white/12 text-cream text-[13px] font-display font-bold"
            >
              {chip}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
