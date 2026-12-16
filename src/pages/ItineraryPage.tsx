import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { List, Map as MapIcon, Route } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { useMapContext } from '@/contexts/useMapContext'
import {
  fetchItineraryById,
  getMidpointPosition,
  isValidUuid,
  needsRebalance,
  rebalanceDayItems,
  rebalancePositions,
  reorderItineraryItem,
  saveItinerary,
} from '@/lib/api/itinerary'
import { cacheDayRouteLine, fetchOSRMRoute } from '@/lib/api/geo'
import { fetchTransportRoutes } from '@/lib/api/listings'
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel'
import { useItinerary } from '@/features/itinerary/useItinerary'
import { parsePostGISLineString, parsePostGISPoint, type LatLng } from '@/types/geo'
import type { Itinerary, ItineraryDay } from '@/types/itinerary'
import type { POIMarker } from '@/types/poi'
import { ItineraryBuilderTopBar } from '@/features/itinerary/ItineraryBuilderTopBar'
import { ItineraryDaysSubPanel } from '@/features/itinerary/ItineraryDaysSubPanel'
import { ItineraryBudgetSubPanel } from '@/features/itinerary/ItineraryBudgetSubPanel'
import { ItinerarySettingsPopover } from '@/features/itinerary/ItinerarySettingsPopover'
import { POISearchSidebar } from '@/features/itinerary/POISearchSidebar'
import { ExportModal } from '@/features/itinerary/ExportModal'
import { Card, EmptyState, ErrorState, PageLoading, useToast } from '@/components/ui'

type WorkspaceTab = 'days' | 'budget' | 'info'

function getMaxUpdatedAt(it: Itinerary): number {
  let max = Date.parse(it.updated_at || it.created_at || '') || 0
  for (const day of it.days) {
    const dayTs = Date.parse(day.updated_at || day.created_at || '') || 0
    if (dayTs > max) max = dayTs
    for (const item of day.items) {
      const itemTs = Date.parse(item.updated_at || item.created_at || '') || 0
      if (itemTs > max) max = itemTs
    }
  }
  return max
}

function isNearCoord(a: LatLng, b: LatLng, tolerance = 0.003): boolean {
  return Math.abs(a.lat - b.lat) <= tolerance && Math.abs(a.lng - b.lng) <= tolerance
}

function isCachedRouteValid(day: ItineraryDay, waypoints: LatLng[]): boolean {
  if (!day.route_line || waypoints.length < 2) return false
  const coords = parsePostGISLineString(day.route_line)
  if (coords.length < 2) return false
  return (
    isNearCoord(coords[0], waypoints[0]) &&
    isNearCoord(coords[coords.length - 1], waypoints[waypoints.length - 1])
  )
}

export function ItineraryPage() {
  const { id } = useParams<{ id: string }>()
  const { isAuthenticated, user, profile } = useAuth()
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
    moveItemToDay,
    updateItemDetails,
  } = useItinerary(null)

  const { data: allTransportRoutes = [] } = useQuery({
    queryKey: ['transport-routes'],
    queryFn: fetchTransportRoutes,
  })

  const sortedTransportRoutes = useMemo(() => {
    const tripCity = itinerary?.city?.trim().toLowerCase() ?? ''
    if (!tripCity) return allTransportRoutes
    return [...allTransportRoutes].sort((a, b) => {
      const aMatch = a.city.trim().toLowerCase() === tripCity ? 0 : 1
      const bMatch = b.city.trim().toLowerCase() === tripCity ? 0 : 1
      return aMatch - bMatch
    })
  }, [allTransportRoutes, itinerary?.city])

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('days')
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [activeDayIdForAdding, setActiveDayIdForAdding] = useState<string | null>(null)
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  const initializedIdRef = useRef<string | null>(null)
  const itineraryRef = useRef<Itinerary | null>(null)
  const hasUnsavedChangesRef = useRef(false)
  const lastLocalWriteAtRef = useRef(0)
  const dayIdsRef = useRef<Set<string>>(new Set())
  const itemIdsRef = useRef<Set<string>>(new Set())
  const syncTimerRef = useRef<number | null>(null)
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    itineraryRef.current = itinerary
    hasUnsavedChangesRef.current = hasUnsavedChanges
    dayIdsRef.current = new Set(itinerary?.days.map((d) => d.id) ?? [])
    itemIdsRef.current = new Set(
      itinerary?.days.flatMap((d) => d.items.map((item) => item.id)) ?? []
    )
  }, [itinerary, hasUnsavedChanges])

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
    mutationFn: (payload: Itinerary) => {
      lastLocalWriteAtRef.current = Date.now()
      return saveItinerary(payload)
    },
    onSuccess: (saved) => {
      lastLocalWriteAtRef.current = Date.now()
      setItinerary(saved)
      initializedIdRef.current = saved.id
      setHasUnsavedChanges(false)
      queryClient.setQueryData(['itinerary', saved.id], saved)
      queryClient.invalidateQueries({ queryKey: ['itineraries'] })
      toast.success('Itinerary berhasil disimpan.')
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan itinerary.'
      toast.error(msg)
    },
  })

  // Collaborative Realtime LWW sync
  const scheduleRemoteSync = useCallback(() => {
    if (!id || !isValidUuid(id)) return
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current)
    }

    syncTimerRef.current = window.setTimeout(async () => {
      try {
        const remote = await fetchItineraryById(id)
        if (!remote || !isMountedRef.current) return

        const local = itineraryRef.current
        if (!local) {
          setItinerary(remote)
          queryClient.setQueryData(['itinerary', id], remote)
          return
        }

        const remoteMax = getMaxUpdatedAt(remote)
        const localMax = getMaxUpdatedAt(local)
        const localCount = local.days.reduce((sum, d) => sum + d.items.length, 0)
        const remoteCount = remote.days.reduce((sum, d) => sum + d.items.length, 0)

        if (
          !hasUnsavedChangesRef.current ||
          remoteMax > localMax ||
          remoteCount !== localCount
        ) {
          setItinerary(remote)
          setHasUnsavedChanges(false)
          queryClient.setQueryData(['itinerary', id], remote)
          if (Date.now() - lastLocalWriteAtRef.current > 2500) {
            toast.info('Perubahan kolaborator disinkronkan.')
          }
        }
      } catch {
        // Ignore transient background sync errors
      }
    }, 300)
  }, [id, queryClient, setItinerary, toast])

  const realtimeSubscriptions = useMemo(() => {
    if (!id || !isValidUuid(id)) return []
    return [
      {
        table: 'itinerary_days' as const,
        event: '*' as const,
        filter: `itinerary_id=eq.${id}`,
        callback: () => scheduleRemoteSync(),
      },
      {
        table: 'itinerary_items' as const,
        event: '*' as const,
        callback: (payload: { new?: Record<string, unknown>; old?: Record<string, unknown> }) => {
          const dayId = (payload.new?.day_id ?? payload.old?.day_id) as string | undefined
          const itemId = (payload.new?.id ?? payload.old?.id) as string | undefined
          if (
            (dayId && dayIdsRef.current.has(dayId)) ||
            (itemId && itemIdsRef.current.has(itemId))
          ) {
            scheduleRemoteSync()
          }
        },
      },
    ]
  }, [id, scheduleRemoteSync])

  useRealtimeChannel({
    channelName: id ? `itinerary-${id}` : '',
    enabled: Boolean(id && itinerary && isValidUuid(itinerary.id)),
    subscriptions: realtimeSubscriptions,
  })

  // Sync markers and fallback polyline to MapContext
  const routeSignature = useMemo(() => {
    if (!itinerary) return ''
    return itinerary.days
      .map((day) => {
        const pts = day.items
          .filter((item) => item.poi_snapshot)
          .map((item) => {
            const p = parsePostGISPoint(item.poi_snapshot!.location)
            return `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`
          })
          .join(';')
        return `${day.id}:${pts}`
      })
      .join('|')
  }, [itinerary])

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
    const cachedPolyline = itinerary.days.flatMap((day) =>
      day.route_line ? parsePostGISLineString(day.route_line) : []
    )
    setRoutePoints(cachedPolyline.length >= 2 ? cachedPolyline : pts)
    if (pts.length > 0) {
      setCenter(pts[0])
      setZoom(13)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeSignature, setPois, setRoutePoints, setCenter, setZoom])

  // Fetch & cache OSRM route geometry per day when waypoints change
  useEffect(() => {
    const current = itineraryRef.current
    if (!current || !routeSignature) return

    const controller = new AbortController()
    const canPersistRoute =
      isAuthenticated &&
      Boolean((user?.id ?? profile?.id) === current.creator_id || current.visibility === 'collaborative')

    const timer = window.setTimeout(async () => {
      const allRouteCoords: LatLng[] = []
      const updatedLines = new Map<string, ItineraryDay['route_line']>()

      for (const day of current.days) {
        const waypoints = day.items
          .filter((item) => item.poi_snapshot)
          .map((item) => parsePostGISPoint(item.poi_snapshot!.location))

        if (waypoints.length < 2) continue

        if (isCachedRouteValid(day, waypoints)) {
          allRouteCoords.push(...parsePostGISLineString(day.route_line))
          continue
        }

        try {
          const result =
            canPersistRoute && isValidUuid(day.id)
              ? await cacheDayRouteLine(day.id, waypoints, { signal: controller.signal })
              : await fetchOSRMRoute(waypoints, { signal: controller.signal })

          if (result && result.coordinates.length >= 2) {
            allRouteCoords.push(...result.coordinates)
            updatedLines.set(day.id, result.lineString)
          } else {
            allRouteCoords.push(...waypoints)
          }
        } catch {
          if (controller.signal.aborted) return
          allRouteCoords.push(...waypoints)
        }
      }

      if (controller.signal.aborted || !isMountedRef.current) return

      if (allRouteCoords.length >= 2) {
        setRoutePoints(allRouteCoords)
      }

      if (updatedLines.size > 0) {
        setItinerary((prev) => {
          if (!prev) return prev
          return {
            ...prev,
            days: prev.days.map((d) =>
              updatedLines.has(d.id) ? { ...d, route_line: updatedLines.get(d.id)! } : d
            ),
          }
        })
      }
    }, 600)

    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [routeSignature, isAuthenticated, user?.id, profile?.id, setRoutePoints, setItinerary])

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

  const currentUserId = user?.id ?? profile?.id
  const isOwner = Boolean(currentUserId && itinerary.creator_id === currentUserId)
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

  const handleDragMoveItem = async (
    itemId: string,
    fromDayId: string,
    toDayId: string,
    targetIndex: number
  ) => {
    const previousSnapshot = itinerary
    const sourceDay = itinerary.days.find((d) => d.id === fromDayId)
    const targetDay = itinerary.days.find((d) => d.id === toDayId)
    const movedItem = sourceDay?.items.find((i) => i.id === itemId)
    if (!sourceDay || !targetDay || !movedItem) return

    const baseTargetItems =
      fromDayId === toDayId
        ? targetDay.items.filter((i) => i.id !== itemId)
        : [...targetDay.items]

    const clampedIndex = Math.max(0, Math.min(targetIndex, baseTargetItems.length))
    const prevPos = clampedIndex > 0 ? baseTargetItems[clampedIndex - 1].position : null
    const nextPos =
      clampedIndex < baseTargetItems.length ? baseTargetItems[clampedIndex].position : null
    const newPosition = getMidpointPosition(prevPos, nextPos)

    const simulatedTarget = [...baseTargetItems]
    simulatedTarget.splice(clampedIndex, 0, {
      ...movedItem,
      day_id: toDayId,
      position: newPosition,
    })
    const requiresRebalance = needsRebalance(simulatedTarget)

    moveItemToDay(itemId, fromDayId, toDayId, targetIndex)

    if (isValidUuid(itemId) && isValidUuid(toDayId)) {
      try {
        lastLocalWriteAtRef.current = Date.now()
        if (requiresRebalance) {
          const rebalanced = rebalancePositions(simulatedTarget)
          await rebalanceDayItems(
            toDayId,
            rebalanced.map((item) => item.id)
          )
        } else {
          await reorderItineraryItem(itemId, toDayId, newPosition)
        }
        lastLocalWriteAtRef.current = Date.now()
        queryClient.invalidateQueries({ queryKey: ['itineraries'] })
      } catch (err: unknown) {
        setItinerary(previousSnapshot)
        toast.error(err instanceof Error ? err.message : 'Gagal memperbarui urutan destinasi.')
      }
    } else {
      markDirty()
    }
  }

  const handleArrowMoveItem = (dayId: string, itemId: string, dir: 'up' | 'down') => {
    const day = itinerary.days.find((d) => d.id === dayId)
    if (!day) return
    const currentIdx = day.items.findIndex((i) => i.id === itemId)
    if (currentIdx < 0) return
    const targetIdx =
      dir === 'up'
        ? Math.max(0, currentIdx - 1)
        : Math.min(day.items.length - 1, currentIdx + 1)
    if (targetIdx === currentIdx) return
    void handleDragMoveItem(itemId, dayId, dayId, targetIdx)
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
          isOwner={isOwner}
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
            transportRoutes={sortedTransportRoutes}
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
            onMoveItem={handleArrowMoveItem}
            onDragMoveItem={(itemId, fromDayId, toDayId, targetIndex) => {
              void handleDragMoveItem(itemId, fromDayId, toDayId, targetIndex)
            }}
            onUpdateItemDetails={(dayId, itemId, updates) => {
              updateItemDetails(dayId, itemId, updates)
              markDirty()
            }}
            onUpdateTransit={(dayId, itemId, transit) => {
              updateItemDetails(dayId, itemId, { transit_to_next: transit })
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
