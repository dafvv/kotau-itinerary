import { useState, useEffect } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { EASE_OUT } from '@/lib/motion'
import { useMapContext } from '@/contexts/MapContext'
import type { POIMarker } from '@/types/poi'
import { useQuery } from '@tanstack/react-query'
import { fetchItineraries } from '@/lib/api/itinerary'
import { useItinerary } from '@/features/itinerary/useItinerary'
import { POISearchSidebar } from '@/features/itinerary/POISearchSidebar'
import { ExportModal } from '@/features/itinerary/ExportModal'

/**
 * Itinerary page — Full Screen Map with Right Floating Panel
 */
export function ItineraryPage() {
  const { isAuthenticated, profile } = useAuth()
  
  // 1. Fetch data
  const { data: initialItineraries, isLoading: isFetching } = useQuery({
    queryKey: ['itineraries'],
    queryFn: fetchItineraries,
    enabled: isAuthenticated
  })

  const { setPois, setRoutePoints } = useMapContext()

  const { itinerary, setItinerary, updateTitle, addDay, addItemToDay, removeItemFromDay, moveItem, updateItemDetails, cycleTransitMode } = useItinerary(null)
  
  // Sync when fetch completes
  useEffect(() => {
    if (initialItineraries?.[0] && !itinerary) {
      setItinerary(initialItineraries[0])
    }
  }, [initialItineraries, itinerary, setItinerary])

  const [isEditMode, setIsEditMode] = useState(false)
  const [activeDayIdForAdding, setActiveDayIdForAdding] = useState<string | null>(null)
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  
  const handleAddPOI = (poi: POIMarker) => {
    if (activeDayIdForAdding) {
      addItemToDay(activeDayIdForAdding, poi)
      setActiveDayIdForAdding(null)
    }
  }

  // Sync POIs to map context
  useEffect(() => {
    if (itinerary) {
      const pois: POIMarker[] = itinerary.days.flatMap(day => 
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
      setPois(pois)
      // Extract coordinates in order to draw polylines between them
      const routePts = pois.map(poi => ({ lat: poi.location.coordinates[1], lng: poi.location.coordinates[0] }))
      setRoutePoints(routePts)
    } else {
      setPois([])
      setRoutePoints([])
    }
  }, [itinerary, setPois, setRoutePoints])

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

  if (isFetching || !itinerary) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="w-8 h-8 border-4 border-brand-blue border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      
      {}
      <POISearchSidebar
        isOpen={!!activeDayIdForAdding}
        onClose={() => setActiveDayIdForAdding(null)}
        onSelectPOI={handleAddPOI}
      />

      {}
      <ExportModal 
        isOpen={isExportModalOpen} 
        onClose={() => setIsExportModalOpen(false)} 
        itineraryTitle={itinerary.title} 
      />

      {}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
        className="absolute z-10 pointer-events-none flex flex-col left-2 right-2 bottom-[72px] top-[40%] lg:top-[120px] lg:bottom-6 lg:left-6 lg:right-auto lg:w-[480px]"
      >
        <div className="pointer-events-auto flex-1 w-full bg-surface-card/95 backdrop-blur-xl border border-border shadow-2xl rounded-3xl lg:rounded-2xl flex flex-col overflow-hidden">
          
          {}
          <div className="p-5 border-b border-border/50 shrink-0 bg-surface-card/95 backdrop-blur-md relative">
            <span className="inline-block px-2 py-1 bg-brand-blue/10 text-brand-blue text-[10px] font-bold tracking-widest uppercase rounded mb-2">
              {isEditMode ? 'Mode Edit' : 'Itinerary Saya'}
            </span>
            {isEditMode ? (
              <input 
                type="text" 
                value={itinerary.title}
                onChange={(e) => updateTitle(e.target.value)}
                className="w-full bg-surface border border-brand-blue/50 rounded-lg px-3 py-1 font-display text-2xl font-black text-text-primary leading-tight pr-12 outline-none focus:ring-2 focus:ring-brand-blue/20"
                placeholder="Judul Itinerary"
              />
            ) : (
              <h1 className="font-display text-2xl font-black text-text-primary leading-tight pr-12">
                {itinerary.title}
              </h1>
            )}
            <p className="text-text-secondary mt-1 text-xs font-medium">
              {itinerary.duration_days} Hari • {profile?.username ?? 'Traveler'}
            </p>
            <div className="flex gap-2 mt-4">
              <button 
                onClick={() => setIsExportModalOpen(true)}
                className="flex-1 py-2 bg-surface border border-border text-text-primary rounded-full font-bold hover:bg-surface-secondary transition-colors text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">share</span>
                Ekspor & Bagikan
              </button>
              <a 
                href={`https://www.google.com/maps/dir/?api=1&origin=${itinerary.days[0]?.items[0]?.poi_snapshot?.location.coordinates[1]},${itinerary.days[0]?.items[0]?.poi_snapshot?.location.coordinates[0]}&destination=${itinerary.days[0]?.items[itinerary.days[0].items.length - 1]?.poi_snapshot?.location.coordinates[1]},${itinerary.days[0]?.items[itinerary.days[0].items.length - 1]?.poi_snapshot?.location.coordinates[0]}&waypoints=${itinerary.days[0]?.items.slice(1, -1).map(i => `${i.poi_snapshot?.location.coordinates[1]},${i.poi_snapshot?.location.coordinates[0]}`).join('|')}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2 bg-surface border border-border text-text-primary rounded-full font-bold hover:bg-surface-secondary transition-colors text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">map</span>
                Buka di Maps
              </a>

            </div>
          </div>

          {}
          <div id="itinerary-content" className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin">
            {itinerary.days.map((day) => (
              <motion.div layout key={day.id} className={`bg-surface rounded-xl border ${isEditMode ? 'border-brand-blue ring-1 ring-brand-blue/20' : 'border-border'} p-4 shadow-sm relative overflow-hidden transition-colors`}>
                
                <div className="flex items-center justify-between mb-4 border-b border-border/50 pb-3">
                  <div>
                    <h3 className="font-display font-black text-lg text-text-primary">
                      Hari {day.day_number}
                    </h3>
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">{day.title}</span>
                  </div>
                  {isEditMode && (
                    <button 
                      onClick={() => setActiveDayIdForAdding(day.id)}
                      className="text-xs font-bold text-brand-blue bg-brand-blue/10 px-3 py-1.5 rounded-full hover:bg-brand-blue/20 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">add</span>
                      Destinasi
                    </button>
                  )}
                </div>
                
                <div className="space-y-3">
                  {day.items.length === 0 ? (
                    <p className="text-text-muted text-xs text-center py-4">Belum ada destinasi di hari ini.</p>
                  ) : (
                    day.items.map((item) => (
                      <motion.div layout key={item.id} className="flex gap-3 group">
                        {}
                        <div className="flex flex-col items-center shrink-0 w-14">
                          <div className="w-14 h-8 rounded-lg bg-surface-secondary border border-border flex items-center justify-center font-bold text-xs text-text-primary z-10 shadow-sm group-hover:border-brand-blue transition-colors overflow-hidden">
                            {isEditMode ? (
                              <input 
                                type="time" 
                                value={item.start_time || ''} 
                                onChange={(e) => updateItemDetails(day.id, item.id, { start_time: e.target.value })}
                                className="w-full h-full bg-transparent border-none text-center font-bold text-xs text-brand-blue outline-none cursor-pointer px-1"
                              />
                            ) : (
                              <span className="text-xs font-bold">{item.start_time}</span>
                            )}
                          </div>
                          <div className="w-[2px] min-h-[40px] flex-1 bg-border mt-1 mb-1 group-last:hidden flex items-center justify-center relative">
                            {}
                            <div onClick={() => isEditMode && cycleTransitMode(day.id, item.id)} className={`w-6 h-6 rounded-full bg-surface border border-border flex items-center justify-center absolute z-10 ${isEditMode ? 'text-text-primary hover:text-brand-blue hover:border-brand-blue hover:scale-110 cursor-pointer shadow-sm transition-all' : 'text-text-muted'} `} title={isEditMode ? "Ubah Pilihan Transportasi" : "Pilihan Transportasi"}>
                              <span className="material-symbols-outlined text-[12px]">
                                {item.transit_to_next?.mode === 'rental' ? 'directions_car' 
                                  : item.transit_to_next?.mode === 'walking' ? 'directions_walk' 
                                  : item.transit_to_next?.mode === 'bus' ? 'directions_bus'
                                  : item.transit_to_next?.mode === 'angkot' ? 'airport_shuttle'
                                  : item.transit_to_next?.mode === 'train' ? 'train'
                                  : 'two_wheeler'}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        {}
                        <div className="flex-1 pb-4 group-last:pb-0 relative">
                          <div className="bg-surface-card rounded-lg border border-border p-3 shadow-sm hover:border-brand-blue/50 hover:shadow-md transition-all relative">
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
                                  {isEditMode ? (
                                    <div className="flex items-center gap-1.5">
                                      <input 
                                        type="number" 
                                        value={item.duration_minutes || 0} 
                                        onChange={(e) => updateItemDetails(day.id, item.id, { duration_minutes: Number(e.target.value) })}
                                        className="w-16 px-2 py-1 bg-surface border border-brand-blue/50 text-brand-blue rounded-lg text-xs font-bold outline-none focus:ring-2 focus:ring-brand-blue/20"
                                        min="0"
                                        step="5"
                                      />
                                      <span className="text-xs font-bold text-brand-blue uppercase">Menit</span>
                                    </div>
                                  ) : (
                                    <span className="px-1.5 py-0.5 bg-brand-blue/10 text-brand-blue rounded text-[9px] font-bold uppercase tracking-wider">
                                      {item.duration_minutes} Menit
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-text-secondary leading-relaxed line-clamp-2">{item.description}</p>
                              </div>
                              {isEditMode && (
                                  <div className="flex items-center justify-end sm:justify-start mt-2 sm:mt-0 gap-1">
                                    <button 
                                      onClick={() => moveItem(day.id, item.id, 'up')}
                                      className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-brand-blue hover:bg-brand-blue/10 transition-colors cursor-pointer shrink-0"
                                      aria-label="Geser ke Atas"
                                      title="Geser ke Atas"
                                    >
                                      <span className="material-symbols-outlined text-[18px]">keyboard_arrow_up</span>
                                    </button>
                                    <button 
                                      onClick={() => moveItem(day.id, item.id, 'down')}
                                      className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-brand-blue hover:bg-brand-blue/10 transition-colors cursor-pointer shrink-0"
                                      aria-label="Geser ke Bawah"
                                      title="Geser ke Bawah"
                                    >
                                      <span className="material-symbols-outlined text-[18px]">keyboard_arrow_down</span>
                                    </button>
                                    <button 
                                      onClick={() => removeItemFromDay(day.id, item.id)}
                                      className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-brand-red hover:bg-brand-red/10 transition-colors cursor-pointer shrink-0"
                                      aria-label="Hapus destinasi"
                                      title="Hapus"
                                    >
                                      <span className="material-symbols-outlined text-[18px]">delete</span>
                                    </button>
                                  </div>
                              )}
                            </div>
                          </div>

                          {/* Transit Row between POI Cards */}
                          {item.transit_to_next && (
                            <div className="mt-2 pl-4 py-1.5 flex flex-wrap items-center gap-2 text-xs text-text-secondary border-l border-dashed border-border/80 ml-4 animate-in fade-in duration-300">
                              <span className="material-symbols-outlined text-[16px] text-brand-blue shrink-0">
                                {item.transit_to_next.mode === 'rental' ? 'directions_car' 
                                  : item.transit_to_next.mode === 'walking' ? 'directions_walk' 
                                  : item.transit_to_next.mode === 'bus' ? 'directions_bus'
                                  : item.transit_to_next.mode === 'angkot' ? 'airport_shuttle'
                                  : item.transit_to_next.mode === 'train' ? 'train'
                                  : 'two_wheeler'}
                              </span>
                              <span className="font-semibold uppercase tracking-wider text-[9px] px-2 py-0.5 bg-surface-secondary border border-border rounded text-text-primary">
                                {item.transit_to_next.mode === 'rental' ? 'Rental'
                                  : item.transit_to_next.mode === 'walking' ? 'Jalan Kaki'
                                  : item.transit_to_next.mode === 'bus' ? 'Bus Kota'
                                  : item.transit_to_next.mode === 'angkot' ? 'Angkot'
                                  : item.transit_to_next.mode === 'train' ? 'Kereta'
                                  : 'Motor'}
                              </span>
                              <span>•</span>
                              <span>{item.transit_to_next.duration_minutes || 15} Menit</span>

                              {/* Transit Route Selector for Bus/Angkot/Train */}
                              {['bus', 'angkot', 'train'].includes(item.transit_to_next.mode) && (
                                <>
                                  <span>•</span>
                                  <span className="font-bold text-[9px] text-brand-blue uppercase">Rute Resmi:</span>
                                  {isEditMode ? (
                                    <select
                                      value={item.transit_to_next.transport_route_id || ''}
                                      onChange={(e) => {
                                        const routeId = e.target.value;
                                        const savedRoutes = localStorage.getItem('kotau_custom_transport_routes');
                                        const customRoutes = savedRoutes ? JSON.parse(savedRoutes) : [];
                                        const matchedRoute = customRoutes.find((r: any) => r.id === routeId);
                                        
                                        if (item.transit_to_next) {
                                          updateItemDetails(day.id, item.id, {
                                            transit_to_next: {
                                              ...item.transit_to_next,
                                              transport_route_id: routeId || null,
                                              notes: matchedRoute ? `Menggunakan ${matchedRoute.route_name}` : null
                                            }
                                          });
                                        }
                                      }}
                                      className="bg-surface border border-border rounded px-1.5 py-0.5 text-[10px] focus:outline-none focus:border-brand-blue cursor-pointer max-w-[150px] truncate"
                                    >
                                      <option value="">-- Pilih Rute --</option>
                                      {(() => {
                                        const savedRoutes = localStorage.getItem('kotau_custom_transport_routes');
                                        const customRoutes = savedRoutes ? JSON.parse(savedRoutes) : [];
                                        return customRoutes
                                          .filter((r: any) => r.transport_type === (item.transit_to_next?.mode === 'angkot' ? 'angkot' : item.transit_to_next?.mode === 'train' ? 'train' : 'bus'))
                                          .map((r: any) => (
                                            <option key={r.id} value={r.id}>{r.route_name}</option>
                                          ));
                                      })()}
                                    </select>
                                  ) : (
                                    <span className="font-bold text-text-primary text-[10px]">
                                      {(() => {
                                        const savedRoutes = localStorage.getItem('kotau_custom_transport_routes');
                                        const customRoutes = savedRoutes ? JSON.parse(savedRoutes) : [];
                                        const r = customRoutes.find((r: any) => r.id === item.transit_to_next?.transport_route_id);
                                        return r ? r.route_name : 'Rute Standar';
                                      })()}
                                    </span>
                                  )}
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            ))}
            
            {isEditMode && (
              <button 
                onClick={addDay}
                className="w-full py-4 mt-2 border-2 border-dashed border-brand-blue/30 rounded-xl text-brand-blue font-bold hover:bg-brand-blue/5 hover:border-brand-blue/50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined">add_circle</span>
                Tambah Hari Baru
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {}
      {profile && itinerary.creator_id === profile.id && (
        <motion.button
          layout
          onClick={() => {
            setIsEditMode(!isEditMode)
            setActiveDayIdForAdding(null)
          }}
          className={`pointer-events-auto fixed bottom-24 right-6 lg:bottom-10 lg:right-10 z-50 px-5 py-3 ${
            isEditMode ? 'bg-text-primary' : 'bg-brand-red hover:bg-[#D40000]'
          } text-white font-bold text-sm rounded-full flex items-center gap-2 transition-colors shadow-lg cursor-pointer`}
          whileTap={{ scale: 0.95 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isEditMode ? 'check' : 'edit'}
              initial={{ opacity: 0, scale: 0.6, rotate: -15 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.6, rotate: 15 }}
              transition={{ duration: 0.2 }}
              className="material-symbols-outlined text-[18px]"
            >
              {isEditMode ? 'check' : 'edit'}
            </motion.span>
          </AnimatePresence>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isEditMode ? 'done-label' : 'edit-label'}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 6 }}
              transition={{ duration: 0.18 }}
            >
              {isEditMode ? 'Selesai Edit' : 'Edit Trip'}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      )}

    </div>
  )
}
