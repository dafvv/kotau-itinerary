import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchItineraries } from '@/lib/api/itinerary'
import { VisitedCitiesMap } from '@/components/dashboard/VisitedCitiesMap'
import { Calendar, Landmark, Map, Plus, Route } from 'lucide-react'


interface TripItem {
  id: string
  title: string
  city: string
  dates: string
  duration: string
  stopsCount: number
  visibility: 'Publik' | 'Privat' | 'Kolaboratif'
  coverUrl?: string
}

const DEFAULT_ACTIVE_TRIPS: TripItem[] = [
  {
    id: 'trip-1',
    title: 'Magelang Heritage 3D2N',
    city: 'Magelang, Jateng',
    dates: '05 - 07 Sep 2026',
    duration: '3 Hari',
    stopsCount: 6,
    visibility: 'Publik',
    coverUrl:
      'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'trip-2',
    title: 'Bandung Kuliner & Art Space',
    city: 'Bandung, Jabar',
    dates: '18 - 20 Okt 2026',
    duration: '2 Hari',
    stopsCount: 8,
    visibility: 'Privat',
    coverUrl:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'trip-3',
    title: 'Island Hopping & Diving',
    city: 'Raja Ampat, Papua',
    dates: '12 - 16 Nov 2026',
    duration: '5 Hari',
    stopsCount: 11,
    visibility: 'Kolaboratif',
    coverUrl:
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=600&q=80',
  },
]

const PAST_TRIPS = [
  {
    id: 'past-1',
    title: 'Yogyakarta Heritage Walk',
    meta: 'Juli 2026 • 12 POI',
    status: 'Selesai',
  },
  {
    id: 'past-2',
    title: 'Bogor Kebun Raya & Kuliner',
    meta: 'Mei 2026 • 5 POI',
    status: 'Selesai',
  },
  {
    id: 'past-3',
    title: 'Surabaya Kota Pahlawan',
    meta: 'Maret 2026 • 8 POI',
    status: 'Diarsipkan',
  },
]

export function DashboardHomeView() {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const { data: userItineraries = [] } = useQuery({
    queryKey: ['itineraries'],
    queryFn: fetchItineraries,
    staleTime: 1000 * 60 * 5,
  })

  // Format active trips, merging backend itineraries if available
  const activeTrips: TripItem[] =
    userItineraries.length > 0
      ? userItineraries.slice(0, 3).map((it) => ({
          id: it.id,
          title: it.title,
          city: it.city || it.cities?.[0] || 'Indonesia',
          dates: it.created_at ? new Date(it.created_at).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) : '2026',
          duration: `${it.duration_days || it.days?.length || 1} Hari`,
          stopsCount: it.days?.reduce((acc, d) => acc + (d.items?.length || 0), 0) || 5,
          visibility: (it.visibility === 'collaborative'
            ? 'Kolaboratif'
            : it.visibility === 'view_only'
            ? 'Publik'
            : 'Privat') as 'Publik' | 'Privat' | 'Kolaboratif',
          coverUrl: it.cover_image_url || undefined,
        }))
      : DEFAULT_ACTIVE_TRIPS

  const handleShare = (id: string) => {
    navigator.clipboard?.writeText(`${window.location.origin}/itinerary`)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="w-full space-y-10">
      {/* ── Section 1: Rencana Perjalanan Anda (Figma Node 39:555) ── */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-2 border-b-2 border-neutral-900 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-bauhaus-blue border border-neutral-900" />
              <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-900">
                Rencana Perjalanan Anda
              </h2>
            </div>
            <p className="text-xs font-bold text-neutral-600 uppercase tracking-wider mt-1">
              Kelola dan lanjutkan itinerary yang sedang Anda susun
            </p>
          </div>

          <Link
            to="/itinerary"
            className="h-[42px] px-5 bg-bauhaus-yellow hover:bg-bauhaus-yellow/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-neutral-900 font-black text-xs uppercase tracking-widest border-2 border-neutral-900 shadow-hard transition-all flex items-center justify-center gap-2 shrink-0"
          >
            <Plus size={18} strokeWidth={2.5} />
            <span>Buat Itinerary</span>
          </Link>
        </div>

        {/* Trips Grid (Only Recent Itinerary Plans) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeTrips.map((trip) => (
            <div
              key={trip.id}
              className="bg-white border-4 border-neutral-900 shadow-hard-8 flex flex-col justify-between h-[340px] overflow-hidden group hover:-translate-y-1 transition-transform rounded-none"
            >
              {/* Top: Cover + Badges */}
              <div className="relative h-[140px] bg-neutral-200 border-b-2 border-neutral-900 overflow-hidden">
                {trip.coverUrl ? (
                  <img
                    src={trip.coverUrl}
                    alt={trip.title}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-bauhaus-blue bg-neutral-100">
                    <Map size={36} strokeWidth={2} />
                  </div>
                )}

                {/* Status Badge */}
                <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 bg-bauhaus-yellow border-2 border-neutral-900 shadow-hard-sm">
                  <span className="text-[10px] font-black text-neutral-900 uppercase tracking-widest">
                    {trip.visibility}
                  </span>
                </div>
              </div>

              {/* Middle: Content info */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-black text-bauhaus-blue uppercase tracking-widest">
                    {trip.city}
                  </p>
                  <h3 className="font-display text-base font-black uppercase tracking-tight text-neutral-900 leading-snug mt-0.5 line-clamp-1">
                    {trip.title}
                  </h3>
                  <p className="text-[11px] text-neutral-600 mt-2 flex items-center gap-1.5 font-bold uppercase tracking-wider">
                    <Calendar size={14} strokeWidth={2.5} className="text-neutral-900 shrink-0" />
                    <span>{trip.dates}</span>
                  </p>
                  <p className="text-[11px] font-black text-neutral-900 mt-1 flex items-center gap-1.5 uppercase tracking-wider">
                    <Route size={14} strokeWidth={2.5} className="text-neutral-900 shrink-0" />
                    <span>
                      {trip.duration} • {trip.stopsCount} Stops
                    </span>
                  </p>
                </div>

                {/* Bottom: Action Buttons with Bauhaus active click animations */}
                <div className="flex items-center gap-2 pt-3 border-t-2 border-neutral-900">
                  <Link
                    to="/itinerary"
                    className="flex-1 h-[34px] bg-bauhaus-blue border-2 border-neutral-900 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center hover:bg-bauhaus-blue/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none shadow-hard transition-all"
                  >
                    Buka
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleShare(trip.id)}
                    className="flex-1 h-[34px] bg-neutral-100 border-2 border-neutral-900 text-neutral-900 text-xs font-black uppercase tracking-wider hover:bg-neutral-200 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none shadow-hard transition-all cursor-pointer"
                  >
                    {copiedId === trip.id ? 'Tersalin!' : 'Bagikan'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Section 2: Sejarah Perjalanan Anda (Figma Node 39:603 - 39:633) ── */}
      <section>
        <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-neutral-900">
          <span className="w-3 h-3 bg-bauhaus-red border border-neutral-900 rounded-full" />
          <h2 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-900">
            Sejarah Perjalanan Anda
          </h2>
        </div>

        {/* Split Container: Past Trips (Left) + Visited Cities Map (Right) */}
        <div className="w-full bg-white border-4 border-neutral-900 shadow-hard-8 grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
          {/* Left Panel: Past Trips List (Figma Node 39:605) */}
          <div className="p-6 border-b-4 lg:border-b-0 lg:border-r-4 border-neutral-900 flex flex-col justify-between bg-neutral-50">
            <div>
              <p className="text-xs font-black text-neutral-900 tracking-widest uppercase mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-bauhaus-blue border border-neutral-900" />
                TRIP SELESAI (3 KOTA)
              </p>

              <div className="space-y-3">
                {PAST_TRIPS.map((trip) => (
                  <div
                    key={trip.id}
                    className="flex items-center justify-between p-3.5 bg-white border-2 border-neutral-900 shadow-hard hover:-translate-y-1 transition-transform cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-[46px] h-[46px] bg-bauhaus-blue border-2 border-neutral-900 flex items-center justify-center text-white shrink-0 shadow-hard-sm">
                        <Landmark size={22} strokeWidth={2} />
                      </div>
                      <div>
                        <h4 className="font-display text-sm font-black uppercase tracking-tight text-neutral-900 leading-tight">
                          {trip.title}
                        </h4>
                        <p className="text-[11px] text-neutral-600 mt-1 font-bold uppercase tracking-wider">
                          {trip.meta}
                        </p>
                      </div>
                    </div>

                    <div className="px-3 py-1 bg-bauhaus-yellow border-2 border-neutral-900 shadow-hard-sm">
                      <span className="text-[10px] font-black text-neutral-900 uppercase tracking-widest">
                        {trip.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t-2 border-neutral-900 flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
                Riwayat perjalanan tersimpan otomatis
              </span>
              <Link
                to="/dashboard?tab=akun"
                className="text-xs font-black uppercase tracking-wider text-bauhaus-blue hover:text-bauhaus-red transition-colors flex items-center gap-1"
              >
                Lihat Semua →
              </Link>
            </div>
          </div>

          {/* Right Panel: Visited Cities Map & Stats (Figma Node 39:628) */}
          <div className="relative p-6 bg-white flex flex-col justify-between min-h-[360px]">
            <div>
              <div className="flex items-center gap-2">
                <Map size={18} strokeWidth={2.5} className="text-bauhaus-blue" />
                <h4 className="font-display text-lg font-black uppercase tracking-tight text-neutral-900">
                  Peta Jejak Langkah Anda
                </h4>
              </div>
              <p className="text-xs font-bold text-neutral-600 mt-1 uppercase tracking-wider">
                3 Kota Dikunjungi • 25 Destinasi Tersimpan • 420 KM Rute
              </p>
            </div>

            {/* Embedded Mini-Map */}
            <div className="my-4 w-full h-[190px] border-2 border-neutral-900 shadow-hard-sm overflow-hidden">
              <VisitedCitiesMap />
            </div>

            {/* Floating Stat Badge (Figma Node 39:631) */}
            <div className="bg-bauhaus-yellow border-2 border-neutral-900 shadow-hard p-3 w-full sm:w-[240px]">
              <p className="text-[10px] font-black text-neutral-900 tracking-widest uppercase">
                TOTAL JEJAK PERJALANAN
              </p>
              <p className="font-display text-lg font-black text-neutral-900 mt-0.5">
                3 Kota / 25 POI
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
