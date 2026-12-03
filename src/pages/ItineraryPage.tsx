import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { List, Map as MapIcon, Route } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { useMapContext } from '@/contexts/useMapContext'
import { fetchItineraryById, saveItinerary } from '@/lib/api/itinerary'
import { useItinerary } from '@/features/itinerary/useItinerary'
import { parsePostGISPoint } from '@/types/geo'
import type { POIMarker } from '@/types/poi'
import { ItineraryBuilderTopBar } from '@/features/itinerary/ItineraryBuilderTopBar'
import { ItineraryDaysSubPanel } from '@/features/itinerary/ItineraryDaysSubPanel'
import { ItineraryBudgetSubPanel } from '@/features/itinerary/ItineraryBudgetSubPanel'
import { ItinerarySettingsPopover } from '@/features/itinerary/ItinerarySettingsPopover'
import { POISearchSidebar } from '@/features/itinerary/POISearchSidebar'
import { ExportModal } from '@/features/itinerary/ExportModal'
import { Card, EmptyState, ErrorState, PageLoading, useToast } from '@/components/ui'

type WorkspaceTab = 'days' | 'budget' | 'info'

export function ItineraryPage() {
  const { id } = useParams<{ id: string }>()
  const { isAuthenticated, profile } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const {
    setPois,
    setCenter,
    setZoom,
    setRoutePoints,
    setLayoutMode,
    setNumberedMarkers,
    mobileView,
    setMobileView,
  } = useMapContext()

  const {
    data: fetchedItinerary,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['itinerary', id],
    queryFn: () => fetchItineraryById(id!),
    enabled: !!id,
  })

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
    cycleTransitMode,
  } = useItinerary(null)

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('days')
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [activeDayIdForAdding, setActiveDayIdForAdding] = useState<string | null>(null)
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  const initializedIdRef = useRef<string | null>(null)

  useEffect(() => {
    setLayoutMode('sidebar')
    setNumberedMarkers(true)
    return () => {
      setLayoutMode('fullscreen')
      setNumberedMarkers(false)
      setRoutePoints([])
    }
  }, [setLayoutMode, setNumberedMarkers, setRoutePoints])

  useEffect(() => {
    if (!fetchedItinerary) return
    if (initializedIdRef.current !== fetchedItinerary.id) {
      setItinerary(fetchedItinerary)
      initializedIdRef.current = fetchedItinerary.id
      setHasUnsavedChanges(false)
    }
  }, [fetchedItinerary, setItinerary])

  const saveMutation = useMutation({
    mutationFn: saveItinerary,
    onSuccess: (saved) => {
      setItinerary(saved)
      initializedIdRef.current = saved.id
      setHasUnsavedChanges(false)
      queryClient.invalidateQueries({ queryKey: ['itinerary', saved.id] })
      queryClient.invalidateQueries({ queryKey: ['itineraries'] })
      toast.success('Itinerary berhasil disimpan.')
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan itinerary.'
      toast.error(msg)
    },
  })

  // Sync markers and route polyline to MapContext
  useEffect(() => {
    if (!itinerary) {
      setPois([])
      setRoutePoints([])
      return
    }

    const markers: POIMarker[] = itinerary.days.flatMap((day) =>
      day.items
        .filter((item) => item.poi_snapshot)
        .map((item) => ({
          id: item.id,
          name: item.poi_snapshot!.name,
          category: item.poi_snapshot!.category,
          location: item.poi_snapshot!.location,
          rating: null,
          cover_image_url: item.poi_snapshot!.cover_image_url ?? null,
          entrance_fee: item.poi_snapshot!.entrance_fee ?? null,
          description: item.poi_snapshot!.description ?? item.description ?? null,
          city: itinerary.city,
        }))
    )

    setPois(markers)
    const pts = markers.map((poi) => parsePostGISPoint(poi.location))
    setRoutePoints(pts)
    if (pts.length > 0) {
      setCenter(pts[0])
      setZoom(13)
    }
  }, [itinerary, setPois, setRoutePoints, setCenter, setZoom])

  if (isLoading) {
    return (
      <div className="w-full h-full bg-surface pointer-events-auto flex items-center justify-center">
        <PageLoading label="Memuat itinerary..." />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="w-full h-full bg-surface pointer-events-auto flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          <ErrorState
            title="Gagal memuat itinerary"
            message="Terjadi kesalahan saat mengambil rencana perjalanan ini."
            onRetry={() => refetch()}
          />
        </div>
      </div>
    )
  }

  if (!itinerary) {
    return (
      <div className="w-full h-full bg-surface pointer-events-auto flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          <EmptyState
            icon={<Route size={22} strokeWidth={1.75} />}
            title="Itinerary tidak ditemukan"
            description="Rencana perjalanan ini mungkin bersifat privat atau sudah dihapus."
            action={
              <Link
                to="/trips"
                className="inline-flex items-center justify-center h-10 px-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
              >
                Kembali ke Rencana Saya
              </Link>
            }
          />
        </div>
      </div>
    )
  }

  const isOwner = Boolean(profile && itinerary.creator_id === profile.id)
  const isReadOnly =
    !isAuthenticated || (!isOwner && itinerary.visibility === 'view_only')

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Tautan itinerary disalin.')
    } catch {
      toast.info('Salin tautan dari bilah alamat browser.')
    }
  }

  const markDirty = () => {
    if (!isReadOnly) setHasUnsavedChanges(true)
  }

  return (
    <div className="relative w-full h-full flex pointer-events-none">
      {/* Left Workspace Panel */}
      <section
        className={`pointer-events-auto w-full lg:w-[54%] lg:max-w-[760px] h-full bg-surface-card border-r border-stone-200 flex flex-col shrink-0 z-20 ${
          mobileView === 'map' ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <ItineraryBuilderTopBar
          title={itinerary.title}
          visibility={itinerary.visibility}
          isReadOnly={isReadOnly}
          isSaving={saveMutation.isPending}
          hasUnsavedChanges={hasUnsavedChanges}
          onUpdateTitle={(t) => {
            updateTitle(t)
            markDirty()
          }}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onShare={handleShare}
          onOpenExport={() => setIsExportModalOpen(true)}
          onSave={() => saveMutation.mutate(itinerary)}
        />

        {/* Workspace Horizontal Tabs */}
        <div className="px-4 sm:px-5 border-b border-stone-200 bg-surface-card flex items-center gap-1 shrink-0">
          {(
            [
              { id: 'days', label: 'Rute Harian' },
              { id: 'budget', label: 'Anggaran' },
              { id: 'info', label: 'Info & Catatan' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-primary-600 text-primary-700'
                    : 'border-transparent text-stone-500 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Active Sub-Panel */}
        {activeTab === 'days' && (
          <ItineraryDaysSubPanel
            itinerary={itinerary}
            isReadOnly={isReadOnly}
            onAddDay={() => {
              addDay()
              markDirty()
            }}
            onOpenAddPOIModal={(dayId) => setActiveDayIdForAdding(dayId)}
            onRemoveItem={(dayId, itemId) => {
              removeItemFromDay(dayId, itemId)
              markDirty()
            }}
            onMoveItem={(dayId, itemId, dir) => {
              moveItem(dayId, itemId, dir)
              markDirty()
            }}
            onReorderItem={(dayId, activeId, overId) => {
              reorderItem(dayId, activeId, overId)
              markDirty()
            }}
            onUpdateItemDetails={(dayId, itemId, updates) => {
              updateItemDetails(dayId, itemId, updates)
              markDirty()
            }}
            onCycleTransitMode={(dayId, itemId) => {
              cycleTransitMode(dayId, itemId)
              markDirty()
            }}
          />
        )}

        {activeTab === 'budget' && <ItineraryBudgetSubPanel itinerary={itinerary} />}

        {activeTab === 'info' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-surface">
            <Card padding="md" className="space-y-4">
              <div>
                <label
                  htmlFor="info-city"
                  className="text-xs font-medium text-stone-700 mb-1.5 block"
                >
                  Kota Tujuan
                </label>
                <input
                  id="info-city"
                  type="text"
                  disabled={isReadOnly}
                  value={itinerary.city}
                  onChange={(e) => {
                    setItinerary({
                      ...itinerary,
                      city: e.target.value,
                      cities: e.target.value ? [e.target.value] : [],
                    })
                    markDirty()
                  }}
                  className="w-full h-10 rounded-xl bg-white border border-stone-300 px-3.5 text-sm text-stone-900 disabled:bg-stone-100 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15"
                />
              </div>

              <div>
                <label
                  htmlFor="info-description"
                  className="text-xs font-medium text-stone-700 mb-1.5 block"
                >
                  Catatan & Deskripsi Perjalanan
                </label>
                <textarea
                  id="info-description"
                  rows={5}
                  disabled={isReadOnly}
                  value={itinerary.description ?? ''}
                  onChange={(e) => {
                    setItinerary({ ...itinerary, description: e.target.value })
                    markDirty()
                  }}
                  placeholder="Tulis catatan logistik, barang bawaan, atau ringkasan perjalanan..."
                  className="w-full rounded-xl bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 disabled:bg-stone-100 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15 resize-none"
                />
              </div>
            </Card>
          </div>
        )}
      </section>

      {/* Mobile View Switcher (Rute | Peta) */}
      <div className="lg:hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
        <div className="inline-flex items-center bg-white/95 backdrop-blur-md border border-stone-200 rounded-full p-1 shadow-md">
          <button
            type="button"
            onClick={() => setMobileView('panel')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              mobileView === 'panel'
                ? 'bg-primary-600 text-white'
                : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            <List size={14} strokeWidth={1.75} />
            <span>Rute</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('map')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              mobileView === 'map'
                ? 'bg-primary-600 text-white'
                : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            <MapIcon size={14} strokeWidth={1.75} />
            <span>Peta</span>
          </button>
        </div>
      </div>

      {/* Settings Modal */}
      <ItinerarySettingsPopover
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        city={itinerary.city}
        description={itinerary.description ?? ''}
        visibility={itinerary.visibility}
        onChangeCity={(city) => {
          setItinerary({ ...itinerary, city, cities: city ? [city] : [] })
          markDirty()
        }}
        onChangeDescription={(description) => {
          setItinerary({ ...itinerary, description })
          markDirty()
        }}
        onChangeVisibility={(vis) => {
          setItinerary({ ...itinerary, visibility: vis })
          markDirty()
        }}
      />

      {/* Add POI Modal */}
      <POISearchSidebar
        isOpen={!!activeDayIdForAdding}
        onClose={() => setActiveDayIdForAdding(null)}
        onSelectPOI={(poi) => {
          if (activeDayIdForAdding) {
            addItemToDay(activeDayIdForAdding, poi)
            markDirty()
            setActiveDayIdForAdding(null)
            toast.success(`"${poi.name}" ditambahkan ke rute.`)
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
