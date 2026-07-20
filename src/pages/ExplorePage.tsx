import { useDebounce } from '@/hooks/useDebounce'
import { useState, useEffect, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchPOIs } from '@/lib/api/poi'
import { useMapContext } from '@/contexts/MapContext'
import type { POIMarker, POICategory } from '@/types/poi'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE_OUT } from '@/lib/motion'
import { handleImageError } from '@/lib/imageFallback'

const CATEGORIES: POICategory[] = ['destination', 'culinary', 'accommodation', 'transport', 'activity', 'shopping', 'rental']

/**
 * Explore page — Full Screen Map with Floating Panel
 */
export function ExplorePage() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<POICategory | null>(null)
  const { setPois, selectedPOI, setSelectedPOI } = useMapContext()
  const debouncedSearch = useDebounce(search, 400)

  // Use React Query to fetch POIs, applying search and category filters
  const { data: pois, isLoading } = useQuery({
    queryKey: ['pois', debouncedSearch, selectedCategory],
    queryFn: () => fetchPOIs(debouncedSearch, selectedCategory),
  })

  // Provide a safe fallback array for mapping
  const filteredPOIs: POIMarker[] = useMemo(() => pois || [], [pois])

  // Sync POIs to the global map context
  useEffect(() => {
    setPois(filteredPOIs)
    setSelectedPOI(null)
  }, [filteredPOIs, setPois, setSelectedPOI])

  return (
    <div className="relative w-full h-full">
      {}
      <div className="absolute z-10 pointer-events-none flex flex-col left-2 right-2 bottom-[72px] top-[50%] lg:top-[120px] lg:bottom-6 lg:left-6 lg:w-[480px]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="pointer-events-auto flex-1 w-full bg-surface-card/95 backdrop-blur-xl border border-border shadow-2xl rounded-3xl lg:rounded-2xl flex flex-col overflow-hidden"
        >
          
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

          {}
          <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
            <AnimatePresence mode="wait" initial={false}>
              {selectedPOI ? (
                <motion.div
                  key="poi-detail"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.28, ease: EASE_OUT }}
                  className="flex flex-col pb-4"
                >
                  <button onClick={() => setSelectedPOI(null)} className="mb-4 text-brand-blue font-bold flex items-center gap-1 text-sm hover:underline cursor-pointer self-start">
                    <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                    Kembali ke pencarian
                  </button>
                  <div className="w-full h-48 bg-surface-secondary rounded-[--radius-card] overflow-hidden relative mb-4 shadow-sm border border-border">
                    {selectedPOI.cover_image_url ? (
                      <img
                        src={selectedPOI.cover_image_url}
                        alt={selectedPOI.name}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-brand-blue/5 to-brand-red/5">
                        <span className="material-symbols-outlined text-4xl text-brand-blue/20">landscape</span>
                      </div>
                    )}
                    <div className="absolute top-3 left-3 px-2 py-1 bg-white/90 backdrop-blur rounded text-[10px] font-bold uppercase tracking-widest shadow-sm">
                      {POI_CATEGORY_LABELS[selectedPOI.category]}
                    </div>
                  </div>
                  <h2 className="font-display font-black text-2xl mb-2 text-text-primary leading-tight">{selectedPOI.name}</h2>
                  <div className="flex items-center gap-2 mb-4 text-sm font-medium text-text-secondary">
                    <span className="material-symbols-outlined text-[16px] text-accent-yellow fill-current" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    {selectedPOI.rating !== null ? selectedPOI.rating.toFixed(1) : 'Belum ada rating'}
                    <span className="text-border">•</span>
                    <span className="material-symbols-outlined text-[16px]">location_on</span>
                    {selectedPOI.city || 'Yogyakarta'}
                  </div>

                  {selectedPOI.category === 'destination' && (
                    <div className="mb-6 p-3 bg-brand-blue/5 border border-brand-blue/20 rounded-xl flex items-center justify-between text-xs">
                      <span className="font-bold text-text-secondary flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-brand-blue">confirmation_number</span>
                        Tiket Masuk:
                      </span>
                      <span className="font-bold text-brand-blue">
                        {selectedPOI.entrance_fee && selectedPOI.entrance_fee > 0
                          ? `Rp ${selectedPOI.entrance_fee.toLocaleString('id-ID')}`
                          : 'Gratis / Bebas Tiket'}
                      </span>
                    </div>
                  )}

                  <Link to={`/listing?id=${selectedPOI.id}`} className="w-full py-3.5 bg-brand-blue text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-brand-blue/90 shadow-md transition-colors">
                    <span className="material-symbols-outlined text-[18px]">info</span>
                    Lihat Detail Penuh
                  </Link>
                </motion.div>
              ) : (
                <motion.div
                  key="poi-list"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-[11px] font-bold text-text-secondary tracking-widest uppercase">
                      {!isLoading ? `${filteredPOIs.length} Hasil Ditemukan` : 'Mencari...'}
                    </p>
                  </div>
      
                  {}
                  <div className="grid grid-cols-1 gap-4">
                    {isLoading ? (
                      <div className="p-4 bg-surface rounded-xl border border-border">Mencari destinasi...</div>
                    ) : filteredPOIs.length === 0 ? (
                      <div className="text-center py-8 text-text-secondary">Tidak ada destinasi ditemukan.</div>
                    ) : (
                      filteredPOIs.map((poi: POIMarker, index: number) => (
                        <motion.div
                          key={poi.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.04, duration: 0.26, ease: EASE_OUT }}
                          className={`bg-surface rounded-xl border transition-all duration-300 cursor-pointer overflow-hidden group flex flex-col ${(selectedPOI as POIMarker | null)?.id === poi.id ? 'border-brand-blue shadow-md scale-[1.02] ring-1 ring-brand-blue/20' : 'border-border shadow-sm hover:border-brand-blue/50 hover:shadow-md'}`}
                          onClick={() => setSelectedPOI(poi)}
                        >
                          <div className="h-28 bg-surface-secondary relative overflow-hidden">
                            {poi.cover_image_url ? (
                              <img
                                src={poi.cover_image_url}
                                alt={poi.name}
                                referrerPolicy="no-referrer"
                                onError={handleImageError}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <>
                                <div className="absolute inset-0 bg-gradient-to-tr from-brand-blue/5 to-brand-red/5 mix-blend-multiply" />
                                <div className="absolute inset-0 flex items-center justify-center opacity-20">
                                  <span className="material-symbols-outlined text-[48px]">landscape</span>
                                </div>
                              </>
                            )}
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
                        </motion.div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
