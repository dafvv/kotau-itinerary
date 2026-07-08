import { KotaUMap } from '@/components/map/MapContainer'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { useDebounce } from '@/hooks/useDebounce'
import { useState } from 'react'
import type { POIMarker } from '@/types/poi'
import { POI_CATEGORY_LABELS, type POICategory } from '@/types/poi'
import { MOCK_POIS } from '@/data/mockData'
import { Link } from 'react-router-dom'

const CATEGORIES: POICategory[] = ['destination', 'culinary', 'accommodation', 'transport', 'activity', 'shopping', 'rental']

/**
 * Explore page — Full Screen Map with Floating Panel
 */
export function ExplorePage() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<POICategory | null>(null)
  const [selectedPOI, setSelectedPOI] = useState<POIMarker | null>(null)
  const debouncedSearch = useDebounce(search, 400)

  const filteredPOIs = MOCK_POIS.filter((poi) => {
    const matchesSearch = !debouncedSearch || poi.name.toLowerCase().includes(debouncedSearch.toLowerCase())
    const matchesCategory = !selectedCategory || poi.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="relative w-full h-full">
      
      {/* ── Background: Full Screen Map ─────────────── */}
      <div className="absolute inset-0 z-0">
        <KotaUMap
          pois={filteredPOIs}
          center={{ lat: -7.7956, lng: 110.3695 }}
          zoom={11}
          height="100%"
          onPOIClick={setSelectedPOI}
        />
      </div>

      {/* ── Left: Floating Panel ─────────────────────────────────────── */}
      <div className="absolute top-0 left-0 w-full lg:w-[480px] h-full z-10 pointer-events-none flex flex-col pt-[88px] pb-4 px-4 sm:px-6 lg:pl-6 lg:pr-0">
        <div className="pointer-events-auto flex-1 w-full bg-surface-card/95 backdrop-blur-xl border border-border shadow-2xl rounded-2xl flex flex-col overflow-hidden animate-fade-up">
          
          {/* Search + filter bar (Sticky Header in Panel) */}
          <div className="z-[--z-raised] bg-surface-card/95 backdrop-blur-md p-4 border-b border-border/50 shrink-0">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">search</span>
              <input
                id="explore-search"
                type="search"
                placeholder="Cari destinasi, kuliner, penginapan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-border bg-surface text-sm font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all duration-200 shadow-sm"
                aria-label="Cari destinasi"
              />
            </div>
            {/* Category filters */}
            <div className="flex gap-2 mt-4 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`shrink-0 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-200 cursor-pointer border ${!selectedCategory ? 'bg-text-primary text-white border-transparent' : 'bg-surface text-text-secondary hover:text-text-primary border-border hover:border-text-muted'}`}
              >
                Semua
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
                  className={`shrink-0 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-200 cursor-pointer border ${selectedCategory === cat ? 'bg-text-primary text-white border-transparent' : 'bg-surface text-text-secondary hover:text-text-primary border-border hover:border-text-muted'}`}
                >
                  {POI_CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable content inside panel */}
          <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
            {/* Selected POI Highlight */}
            {selectedPOI && (
              <div className="mb-4 bg-brand-blue text-white rounded-[--radius-card] p-5 shadow-lg flex items-center justify-between animate-fade-up shrink-0">
                <div>
                  <div className="inline-block px-2 py-1 bg-white/20 rounded text-[10px] font-bold uppercase tracking-widest mb-2">
                    Titik Terpilih
                  </div>
                  <h3 className="font-display font-black text-xl">{selectedPOI.name}</h3>
                  <p className="text-white/80 font-medium text-xs mt-1">{POI_CATEGORY_LABELS[selectedPOI.category]}</p>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <button
                    onClick={() => setSelectedPOI(null)}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Tutup"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                  <Link to={`/listing?id=${selectedPOI.id}`} className="px-4 py-1.5 bg-white text-brand-blue font-bold text-xs rounded-full hover:bg-white/90 transition-colors shadow-sm">
                    Detail
                  </Link>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between mb-4">
              <p className="text-[11px] font-bold text-text-secondary tracking-widest uppercase">
                {filteredPOIs.length} Hasil Ditemukan
              </p>
            </div>

            {/* POI List */}
            <div className="grid grid-cols-1 gap-4">
              {filteredPOIs.length === 0 ? (
                <>
                  <CardSkeleton />
                  <CardSkeleton />
                  <CardSkeleton />
                </>
              ) : (
                filteredPOIs.map((poi) => (
                  <div
                    key={poi.id}
                    className={`bg-surface rounded-xl border transition-all duration-300 cursor-pointer overflow-hidden group flex flex-col ${selectedPOI?.id === poi.id ? 'border-brand-blue shadow-md scale-[1.02] ring-1 ring-brand-blue/20' : 'border-border shadow-sm hover:border-brand-blue/50 hover:shadow-md'}`}
                    onClick={() => setSelectedPOI(poi)}
                  >
                    <div className="h-28 bg-surface-secondary relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-tr from-brand-blue/5 to-brand-red/5 mix-blend-multiply" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-20">
                         <span className="material-symbols-outlined text-[48px]">landscape</span>
                      </div>
                      <div className="absolute top-2 left-2 px-2 py-1 bg-white/90 backdrop-blur rounded text-[9px] font-bold uppercase tracking-widest text-text-primary shadow-sm">
                        {POI_CATEGORY_LABELS[poi.category]}
                      </div>
                    </div>
                    
                    <div className="p-3 flex flex-col flex-1">
                      <h3 className="font-display font-bold text-base leading-tight text-text-primary group-hover:text-brand-blue transition-colors line-clamp-2">
                        {poi.name}
                      </h3>
                      
                      <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between text-xs">
                        {poi.rating !== null ? (
                          <div className="flex items-center gap-1 font-bold text-text-primary">
                            <span className="material-symbols-outlined text-[14px] text-accent-orange fill-current" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                            {poi.rating.toFixed(1)}
                          </div>
                        ) : (
                          <div className="text-text-muted font-medium text-[10px]">Belum ada rating</div>
                        )}
                        <div className="flex items-center gap-1 text-text-muted font-medium text-[10px]">
                          <span className="material-symbols-outlined text-[14px]">routing</span>
                          {(Math.random() * 10 + 1).toFixed(1)} km
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
