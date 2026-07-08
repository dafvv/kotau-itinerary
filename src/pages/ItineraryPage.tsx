import { useAuth } from '@/features/auth/useAuth'
import { Link } from 'react-router-dom'
import { MOCK_ITINERARY } from '@/data/mockData'
import { KotaUMap } from '@/components/map/MapContainer'
import type { POIMarker } from '@/types/poi'

/**
 * Itinerary page — Full Screen Map with Right Floating Panel
 */
export function ItineraryPage() {
  const { isAuthenticated, profile } = useAuth()

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        <div className="mb-6 h-24 w-24 rounded-full bg-brand-blue/10 flex items-center justify-center">
          <span className="material-symbols-outlined text-[48px] text-brand-blue">route</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-black text-text-primary mb-4">Itinerary Builder</h1>
        <p className="text-text-secondary max-w-md mb-8 text-lg">
          Buat dan kelola itinerary perjalananmu secara visual. Login terlebih dahulu untuk mulai merencanakan!
        </p>
        <Link to="/auth" className="px-8 py-3.5 bg-brand-blue text-white rounded-full font-bold hover:bg-brand-blue/90 transition-transform active:scale-95 shadow-sm">
          Masuk / Daftar
        </Link>
      </div>
    )
  }

  // Extract all POIs from the itinerary to show on the map
  const itineraryPOIs: POIMarker[] = MOCK_ITINERARY.days.flatMap(day => 
    day.items
      .filter(item => item.poi_snapshot)
      .map(item => ({
        id: item.poi_id || item.id,
        name: item.poi_snapshot!.name,
        category: item.poi_snapshot!.category,
        location: item.poi_snapshot!.location,
        rating: (item.poi_snapshot as any).rating || 0,
        cover_image_url: item.poi_snapshot!.cover_image_url || null
      }))
  )

  return (
    <div className="relative w-full h-full">
      
      {/* ── Background: Full Screen Map ─────────────── */}
      <div className="absolute inset-0 z-0">
        <KotaUMap
          pois={itineraryPOIs}
          center={{ lat: -7.7956, lng: 110.3695 }} // Yogyakarta center
          zoom={12}
          height="100%"
        />
      </div>

      {/* ── Right: Floating Itinerary Panel ─────────────────────────────────────── */}
      <div className="absolute top-0 right-0 w-full lg:w-[480px] h-full z-10 pointer-events-none flex flex-col pt-[88px] pb-4 px-4 sm:px-6 lg:pr-6 lg:pl-0">
        <div className="pointer-events-auto flex-1 w-full bg-surface-card/95 backdrop-blur-xl border border-border shadow-2xl rounded-2xl flex flex-col overflow-hidden animate-fade-up">
          
          {/* Header */}
          <div className="p-5 border-b border-border/50 shrink-0 bg-surface-card/95 backdrop-blur-md">
            <span className="inline-block px-2 py-1 bg-brand-blue/10 text-brand-blue text-[10px] font-bold tracking-widest uppercase rounded mb-2">
              Itinerary Saya
            </span>
            <h1 className="font-display text-2xl font-black text-text-primary leading-tight">
              {MOCK_ITINERARY.title}
            </h1>
            <p className="text-text-secondary mt-1 text-xs font-medium">
              {MOCK_ITINERARY.duration_days} Hari • {profile?.username ?? 'Traveler'}
            </p>
            <div className="flex gap-2 mt-4">
              <button className="flex-1 py-2 bg-surface border border-border text-text-primary rounded-full font-bold hover:bg-surface-secondary transition-colors text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                <span className="material-symbols-outlined text-[16px]">share</span>
                Bagikan
              </button>
              <button className="flex-1 py-2 bg-brand-blue text-white rounded-full font-bold hover:bg-brand-blue/90 transition-colors text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                <span className="material-symbols-outlined text-[16px]">add</span>
                Destinasi
              </button>
            </div>
          </div>

          {/* Scrollable Itinerary Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin">
            {MOCK_ITINERARY.days.map((day) => (
              <div key={day.id} className="bg-surface rounded-xl border border-border p-4 shadow-sm relative overflow-hidden">
                
                <div className="flex items-center justify-between mb-4 border-b border-border/50 pb-3">
                  <h3 className="font-display font-black text-lg text-text-primary">
                    Hari {day.day_number}
                  </h3>
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">{day.title}</span>
                </div>
                
                <div className="space-y-3">
                  {day.items.map((item) => (
                    <div key={item.id} className="flex gap-3 group">
                      {/* Timeline Line & Badge */}
                      <div className="flex flex-col items-center shrink-0 w-10">
                        <div className="w-10 h-6 rounded bg-surface-secondary border border-border flex items-center justify-center font-bold text-[10px] text-text-primary z-10 shadow-sm group-hover:border-brand-blue transition-colors">
                          {item.start_time}
                        </div>
                        <div className="w-[2px] h-full bg-border mt-1 group-last:hidden" />
                      </div>
                      
                      {/* Content Card */}
                      <div className="flex-1 pb-4 group-last:pb-0">
                        <div className="bg-surface-card rounded-lg border border-border p-3 shadow-sm hover:border-brand-blue/50 hover:shadow-md transition-all">
                          <div className="flex flex-col sm:flex-row gap-3">
                            {item.poi_snapshot?.cover_image_url && (
                              <div className="w-full sm:w-20 h-16 shrink-0 rounded overflow-hidden border border-border relative">
                                 <img 
                                  src={item.poi_snapshot.cover_image_url} 
                                  alt={item.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                              <h4 className="font-display font-bold text-sm text-text-primary leading-tight mb-1">{item.title}</h4>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="px-1.5 py-0.5 bg-brand-blue/10 text-brand-blue rounded text-[9px] font-bold uppercase tracking-wider">
                                  {item.duration_minutes} Menit
                                </span>
                              </div>
                              <p className="text-xs text-text-secondary leading-relaxed line-clamp-2">{item.description}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Floating Action Button "Edit Trip" - Bottom right of screen or panel?
          Usually bottom right of the panel or the map. Let's put it fixed to the bottom right of the screen. */}
      <button className="fixed bottom-6 right-6 lg:bottom-10 lg:right-10 z-[--z-raised] px-5 py-3 bg-brand-red text-white font-bold text-sm rounded-full flex items-center gap-2 hover:bg-[#D40000] transition-transform active:scale-95 shadow-lg cursor-pointer">
        <span className="material-symbols-outlined text-[18px]">edit</span>
        Edit Trip
      </button>

    </div>
  )
}
