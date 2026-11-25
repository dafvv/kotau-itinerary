import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Map } from 'lucide-react'
import { useMapContext } from '@/contexts/useMapContext'
import type { POIMarker } from '@/types/poi'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchItineraries, saveItinerary } from '@/lib/api/itinerary'
import { useItinerary } from '@/features/itinerary/useItinerary'
import { POISearchSidebar } from '@/features/itinerary/POISearchSidebar'
import { ExportModal } from '@/features/itinerary/ExportModal'
import { parsePostGISPoint } from '@/types/geo'

import { ItineraryBuilderNavRail, type ItineraryTab } from '@/features/itinerary/ItineraryBuilderNavRail'
import { ItineraryBuilderTopBar } from '@/features/itinerary/ItineraryBuilderTopBar'
import { ItineraryDaysSubPanel } from '@/features/itinerary/ItineraryDaysSubPanel'
import { ItineraryBudgetSubPanel } from '@/features/itinerary/ItineraryBudgetSubPanel'
import { ItineraryTitikSubPanel } from '@/features/itinerary/ItineraryTitikSubPanel'
import { ItineraryCeritaSubPanel } from '@/features/itinerary/ItineraryCeritaSubPanel'
import { ItinerarySettingsPopover } from '@/features/itinerary/ItinerarySettingsPopover'

export function ItineraryPage() {
  const { isAuthenticated, profile } = useAuth()
  const queryClient = useQueryClient()
  const location = useLocation()
  const navigate = useNavigate()

  // 1. Fetch user itineraries
  const { data: initialItineraries = [], isLoading: isFetching } = useQuery({
    queryKey: ['itineraries'],
    queryFn: fetchItineraries,
    enabled: isAuthenticated
  })

  const { setPois, setRoutePoints, setLayoutMode } = useMapContext()

  // 2. Local active itinerary state & mutations
  const {
    itinerary,
    setItinerary,
    updateTitle,
    addDay,
    addItemToDay,
    removeItemFromDay,
    moveItem,
    reorderItem,
    updateItemDetails,
    cycleTransitMode
  } = useItinerary(null)

  const saveMutation = useMutation({
    mutationFn: saveItinerary,
    onSuccess: (saved) => {
      setItinerary(saved)
      queryClient.invalidateQueries({ queryKey: ['itineraries'] })
      alert('Itinerary berhasil disimpan!')
    },
    onError: (err: any) => {
      alert(`Gagal menyimpan: ${err.message || 'Terjadi kesalahan'}`)
    }
  })

  const [activeTab, setActiveTab] = useState<ItineraryTab>('itinerary')
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [activeDayIdForAdding, setActiveDayIdForAdding] = useState<string | null>(null)
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)

  const processedPoiRef = useRef<string | null>(null)
  const isInitializedRef = useRef(false)

  // Force sidebar layout on map when builder is mounted
  useEffect(() => {
    setLayoutMode('sidebar')
    return () => {
      setLayoutMode('fullscreen')
    }
  }, [setLayoutMode])

  // Handle incoming POI added from ListingPage
  useEffect(() => {
    const state = location.state as { addPoi?: POIMarker; targetDayIndex?: number; timestamp?: number } | null
    if (!state?.addPoi || !itinerary || !itinerary.days || itinerary.days.length === 0) return

    const key = `${state.addPoi.id}-${state.targetDayIndex ?? 0}-${state.timestamp ?? ''}`
    if (processedPoiRef.current === key) return

    processedPoiRef.current = key
    const targetDayIndex = state.targetDayIndex ?? 0
    const day = itinerary.days[targetDayIndex] || itinerary.days[0]

    addItemToDay(day.id, state.addPoi)
    setActiveTab('itinerary')
    navigate('.', { replace: true, state: {} })
  }, [location.state, itinerary, addItemToDay, navigate])

  // Sync initial fetch to local state ONLY ONCE upon load
  useEffect(() => {
    if (isInitializedRef.current || isFetching) return

    if (initialItineraries?.[0]) {
      setItinerary(initialItineraries[0])
      isInitializedRef.current = true
    } else {
      setItinerary({
        id: `it-${Date.now()}`,
        creator_id: profile?.id || 'guest',
        title: 'Magelang Heritage Trip',
        description: 'Eksplorasi warisan budaya Magelang dan sekitarnya',
        city: 'Magelang',
        cities: ['Magelang'],
        cover_image_url: 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=600&q=80',
        visibility: 'view_only',
        edit_token: null,
        duration_days: 2,
        tags: ['Heritage', 'Budaya'],
        like_count: 24,
        view_count: 140,
        embedded_in_articles: [],
        last_edited_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        days: [
          {
            id: `day-1`,
            itinerary_id: `it-${Date.now()}`,
            day_number: 1,
            title: 'Candi & Heritage (05 Sep)',
            date: '2026-09-05',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            route_line: null,
            items: [
              {
                id: `item-1`,
                day_id: `day-1`,
                position: 1000,
                poi_id: `poi-borobudur`,
                title: 'Candi Borobudur',
                category: 'destination',
                description: null,
                start_time: '07:00',
                duration_minutes: 120,
                transit_to_next: { mode: 'rental', duration_minutes: 15, listing_id: null, transport_route_id: null, notes: null },
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                poi_snapshot: {
                  id: 'poi-borobudur',
                  name: 'Candi Borobudur',
                  category: 'destination',
                  location: { type: 'Point', coordinates: [110.2038, -7.6079] },
                  entrance_fee: 50000,
                  cover_image_url: 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=400&q=80'
                }
              },
              {
                id: `item-2`,
                day_id: `day-1`,
                position: 2000,
                poi_id: `poi-kupat-tahu`,
                title: 'Kupat Tahu Pak Slamet',
                category: 'culinary',
                description: null,
                start_time: '12:00',
                duration_minutes: 60,
                transit_to_next: null,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                poi_snapshot: {
                  id: 'poi-kupat-tahu',
                  name: 'Kupat Tahu Pak Slamet',
                  category: 'culinary',
                  location: { type: 'Point', coordinates: [110.2185, -7.4728] },
                  entrance_fee: 18000,
                  cover_image_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&q=80'
                }
              }
            ]
          },
          {
            id: `day-2`,
            itinerary_id: `it-${Date.now()}`,
            day_number: 2,
            title: 'Alam & Sunrise (06 Sep)',
            date: '2026-09-06',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            route_line: null,
            items: [
              {
                id: `item-3`,
                day_id: `day-2`,
                position: 1000,
                poi_id: `poi-punthuk-setumbu`,
                title: 'Sunrise Punthuk Setumbu',
                category: 'destination',
                description: null,
                start_time: '05:00',
                duration_minutes: 90,
                transit_to_next: { mode: 'rental', duration_minutes: 15, listing_id: null, transport_route_id: null, notes: null },
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                poi_snapshot: {
                  id: 'poi-punthuk-setumbu',
                  name: 'Punthuk Setumbu',
                  category: 'destination',
                  location: { type: 'Point', coordinates: [110.1873, -7.6042] },
                  entrance_fee: 20000,
                  cover_image_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&q=80'
                }
              },
              {
                id: `item-4`,
                day_id: `day-2`,
                position: 2000,
                poi_id: `poi-gereja-ayam`,
                title: 'Gereja Ayam Bukit Rhema',
                category: 'destination',
                description: null,
                start_time: '07:30',
                duration_minutes: 60,
                transit_to_next: null,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                poi_snapshot: {
                  id: 'poi-gereja-ayam',
                  name: 'Gereja Ayam Bukit Rhema',
                  category: 'destination',
                  location: { type: 'Point', coordinates: [110.1812, -7.6055] },
                  entrance_fee: 25000,
                  cover_image_url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&q=80'
                }
              }
            ]
          }
        ]
      })
      isInitializedRef.current = true
    }
  }, [initialItineraries, isFetching, profile?.id, setItinerary])

  // Sync POIs to map context
  useEffect(() => {
    if (itinerary) {
      const markers: POIMarker[] = itinerary.days.flatMap((day) =>
        day.items
          .filter((item) => item.poi_snapshot)
          .map((item) => ({
            id: item.id,
            name: item.poi_snapshot!.name,
            category: item.poi_snapshot!.category,
            location: item.poi_snapshot!.location,
            rating: (item.poi_snapshot as any).rating || 4.8,
            cover_image_url: item.poi_snapshot!.cover_image_url || null
          }))
      )
      setPois(markers)
      const routePts = markers.map((poi) => parsePostGISPoint(poi.location))
      setRoutePoints(routePts)
    } else {
      setPois([])
      setRoutePoints([])
    }
  }, [itinerary, setPois, setRoutePoints])

  const handleAddPOIToActiveDay = (poi: POIMarker) => {
    if (!itinerary || !itinerary.days || itinerary.days.length === 0) return
    const targetDayId = activeDayIdForAdding || itinerary.days[0].id
    addItemToDay(targetDayId, poi)
    setActiveDayIdForAdding(null)
    setActiveTab('itinerary')
  }

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        <div className="mb-4 size-16 bg-bauhaus-yellow border-2 border-neutral-900 shadow-hard-sm flex items-center justify-center text-neutral-900">
          <Map size={32} strokeWidth={2.5} />
        </div>
        <h1 className="font-display text-2xl font-black uppercase tracking-tight text-neutral-900 mb-2">
          Itinerary Builder
        </h1>
        <p className="text-neutral-600 max-w-md mb-6 text-xs font-bold uppercase tracking-wider">
          Buat dan kelola itinerary perjalananmu secara visual dengan Bauhaus precision.
        </p>
        <Link
          to="/auth"
          className="px-6 py-3 bg-bauhaus-red text-white font-black text-xs uppercase tracking-widest border-2 border-neutral-900 shadow-hard hover:bg-bauhaus-red/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all rounded-none"
        >
          Masuk / Daftar
        </Link>
      </div>
    )
  }

  if (isFetching || !itinerary) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="h-8 w-8 animate-spin border-4 border-neutral-900 border-t-bauhaus-yellow shadow-hard-sm" />
      </div>
    )
  }

  return (
    <div className="relative w-full h-full overflow-hidden flex flex-col pointer-events-auto">
      <div className="h-full flex overflow-hidden pointer-events-auto">
        {/* Left Modular Panel Container (Total Width: 480px + 10vw on Desktop) */}
        <div className="w-full lg:w-[calc(480px+10vw)] h-full bg-white border-r-4 border-neutral-900 flex flex-col shrink-0 z-20 shadow-hard-8 pointer-events-auto">
          {/* Top Bar for Builder */}
          <ItineraryBuilderTopBar
            title={itinerary.title}
            onUpdateTitle={updateTitle}
            onToggleSettings={() => setIsSettingsOpen(true)}
            onSave={() => saveMutation.mutate(itinerary)}
            isSaving={saveMutation.isPending}
          />

          {/* Split: Nav Rail (84px) + Sub-Panel Content */}
          <div className="flex-1 flex overflow-hidden">
            {/* 84px Vertical Nav Rail */}
            <ItineraryBuilderNavRail
              activeTab={activeTab}
              onSelectTab={setActiveTab}
            />

            {/* Sub-Panel Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden bg-neutral-100">
              {activeTab === 'itinerary' && (
                <ItineraryDaysSubPanel
                  itinerary={itinerary}
                  onAddDay={addDay}
                  onOpenAddPOIModal={(dayId) => {
                    setActiveDayIdForAdding(dayId)
                    setActiveTab('titik')
                  }}
                  onRemoveItem={removeItemFromDay}
                  onMoveItem={moveItem}
                  onReorderItem={reorderItem}
                  onUpdateItemDetails={updateItemDetails}
                  onCycleTransitMode={cycleTransitMode}
                />
              )}

              {activeTab === 'budget' && (
                <ItineraryBudgetSubPanel itinerary={itinerary} />
              )}

              {activeTab === 'titik' && (
                <ItineraryTitikSubPanel onAddPOIToTrip={handleAddPOIToActiveDay} />
              )}

              {activeTab === 'cerita' && (
                <ItineraryCeritaSubPanel
                  onApplyRoute={(routeTitle) => {
                    updateTitle(routeTitle)
                    setActiveTab('itinerary')
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Settings Popover */}
      <ItinerarySettingsPopover
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        visibility={itinerary.visibility}
        onChangeVisibility={(vis) => setItinerary({ ...itinerary, visibility: vis })}
      />

      {/* POI Search Sidebar Drawer when explicitly triggered */}
      <POISearchSidebar
        isOpen={!!activeDayIdForAdding && activeTab !== 'titik'}
        onClose={() => setActiveDayIdForAdding(null)}
        onSelectPOI={(poi) => {
          if (activeDayIdForAdding) {
            addItemToDay(activeDayIdForAdding, poi)
            setActiveDayIdForAdding(null)
          }
        }}
      />

      {/* Export Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        itineraryTitle={itinerary.title}
        itinerary={itinerary}
      />
    </div>
  )
}
