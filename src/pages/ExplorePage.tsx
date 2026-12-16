import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Compass, Globe, MapPin, Plus, Search, Star, X } from 'lucide-react'
import { fetchPOIById, fetchPOIs } from '@/lib/api/poi'
import { searchPhotonPOIs, type PhotonPOICandidate } from '@/lib/api/geo'
import { isValidUuid } from '@/lib/api/itinerary'
import type { POICategory, POIMarker } from '@/types/poi'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { parsePostGISPoint } from '@/types/geo'
import { useDebounce } from '@/hooks/useDebounce'
import { useMapContext } from '@/contexts/useMapContext'
import { useAuth } from '@/features/auth/useAuth'
import { handleImageError, DEFAULT_IMAGE_FALLBACK } from '@/lib/imageFallback'
import {
  Badge,
  Button,
  CardSkeleton,
  EmptyState,
  ErrorState,
  FilterChip,
  Select,
  useToast,
  type BadgeVariant,
} from '@/components/ui'
import { POIDetailDrawer } from '@/features/explore/POIDetailDrawer'
import { AddCustomPOIModal } from '@/features/explore/AddCustomPOIModal'

const EMPTY_POIS: POIMarker[] = []

const CATEGORIES: POICategory[] = [
  'destination',
  'culinary',
  'accommodation',
  'activity',
  'shopping',
  'transport',
  'rental',
]

const CATEGORY_BADGE_VARIANTS: Record<POICategory, BadgeVariant> = {
  destination: 'sky',
  culinary: 'peach',
  accommodation: 'lavender',
  activity: 'butter',
  shopping: 'blush',
  transport: 'default',
  rental: 'sage',
  other: 'default',
}

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { toast } = useToast()

  const initialQuery = searchParams.get('q') ?? ''
  const initialCity = searchParams.get('city') ?? 'all'
  const poiParam = searchParams.get('poi')

  const [search, setSearch] = useState(initialQuery)
  const [selectedCategory, setSelectedCategory] = useState<POICategory | null>(null)
  const [selectedCity, setSelectedCity] = useState<string>(initialCity)
  const [selectedPhotonCandidate, setSelectedPhotonCandidate] =
    useState<PhotonPOICandidate | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const debouncedSearch = useDebounce(search, 300)

  const {
    center,
    setPois,
    setCenter,
    setZoom,
    selectedPOI,
    setSelectedPOI,
    setRoutePoints,
    setLayoutMode,
    setNumberedMarkers,
    setSheetSnap,
    setSheetTitle,
  } = useMapContext()

  const {
    data: pois = EMPTY_POIS,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['explore-pois', debouncedSearch, selectedCategory],
    queryFn: () => fetchPOIs(debouncedSearch, selectedCategory),
  })

  const { data: photonCandidates = [], isFetching: isPhotonSearching } = useQuery({
    queryKey: ['explore-photon', debouncedSearch],
    queryFn: ({ signal }) =>
      searchPhotonPOIs(debouncedSearch, {
        limit: 6,
        lat: center.lat,
        lon: center.lng,
        signal,
      }),
    enabled: debouncedSearch.trim().length >= 2,
    staleTime: 1000 * 60 * 5,
    retry: false,
  })

  const hasLocalPoiParam = Boolean(poiParam && pois.some((p) => p.id === poiParam))
  const { data: directPoi } = useQuery({
    queryKey: ['explore-poi-direct', poiParam],
    queryFn: () => fetchPOIById(poiParam!),
    enabled: Boolean(poiParam && isValidUuid(poiParam) && !hasLocalPoiParam),
  })

  const prevPoiKeyRef = useRef<string | null>(null)
  const prevSelectedPoiIdRef = useRef<string | null>(null)

  // Configure split sidebar map layout while Explore is mounted
  useEffect(() => {
    setLayoutMode('sidebar')
    setNumberedMarkers(false)
    setRoutePoints([])
    return () => {
      setSelectedPOI(null)
      setSheetTitle('Daftar & Rute')
    }
  }, [setLayoutMode, setNumberedMarkers, setRoutePoints, setSelectedPOI, setSheetTitle])

  const cities = useMemo(() => {
    const set = new Set<string>()
    pois.forEach((p) => {
      if (p.city) set.add(p.city)
    })
    return Array.from(set).sort()
  }, [pois])

  const filteredPois = useMemo(() => {
    if (selectedCity === 'all') return pois
    return pois.filter((p) => (p.city ?? '').toLowerCase() === selectedCity.toLowerCase())
  }, [pois, selectedCity])

  const dedupedPhoton = useMemo(() => {
    const existingKeys = new Set(
      filteredPois.map((p) => `${p.name.toLowerCase()}::${(p.city ?? '').toLowerCase()}`)
    )
    return photonCandidates.filter(
      (c) => !existingKeys.has(`${c.name.toLowerCase()}::${c.city.toLowerCase()}`)
    )
  }, [filteredPois, photonCandidates])

  // Sync filtered POIs to Leaflet map only when POI IDs change
  useEffect(() => {
    const nextKey = filteredPois.map((p) => p.id).join(',')
    if (prevPoiKeyRef.current === nextKey) return
    prevPoiKeyRef.current = nextKey

    setPois(filteredPois)
    if (filteredPois.length > 0 && !poiParam && !selectedPOI) {
      const firstCoord = parsePostGISPoint(filteredPois[0].location)
      setCenter(firstCoord)
      setZoom(12)
    }
  }, [filteredPois, poiParam, selectedPOI, setPois, setCenter, setZoom])

  // Open POI drawer when ?poi=<id> is in URL
  useEffect(() => {
    if (!poiParam) return
    const match = pois.find((p) => p.id === poiParam) ?? directPoi ?? null
    if (match) {
      setSelectedPOI(match)
      setCenter(parsePostGISPoint(match.location))
      setZoom(15)
    }
  }, [poiParam, pois, directPoi, setSelectedPOI, setCenter, setZoom])

  // Keep mobile bottom sheet peek title synced with current selection or result count
  useEffect(() => {
    if (selectedPOI) {
      setSheetTitle(selectedPOI.name)
    } else {
      setSheetTitle(`${filteredPois.length} Destinasi`)
    }
  }, [selectedPOI, filteredPois.length, setSheetTitle])

  // Snap mobile sheet to half when a new POI is selected (from list or map pin)
  useEffect(() => {
    const nextId = selectedPOI?.id ?? null
    if (nextId && nextId !== prevSelectedPoiIdRef.current) {
      setSheetSnap('half')
    }
    prevSelectedPoiIdRef.current = nextId
  }, [selectedPOI?.id, setSheetSnap])

  const activePhotonCandidate = selectedPOI?.id.startsWith('photon:')
    ? selectedPhotonCandidate
    : null

  const handleSelectPoi = (poi: POIMarker) => {
    setSelectedPhotonCandidate(null)
    setSelectedPOI(poi)
    setCenter(parsePostGISPoint(poi.location))
    setZoom(15)
    setSheetSnap('half')
    const next = new URLSearchParams(searchParams)
    next.set('poi', poi.id)
    setSearchParams(next, { replace: true })
  }

  const handleSelectPhotonCandidate = (candidate: PhotonPOICandidate) => {
    const previewPoi: POIMarker = {
      id: `photon:${candidate.osm_id}`,
      name: candidate.name,
      category: candidate.category,
      location: candidate.location,
      rating: null,
      cover_image_url: null,
      description: null,
      address: candidate.address,
      city: candidate.city,
      entrance_fee: null,
    }
    setSelectedPhotonCandidate(candidate)
    setSelectedPOI(previewPoi)
    setCenter(candidate.latLng)
    setZoom(15)
    setSheetSnap('half')
  }

  const handleCloseDrawer = () => {
    setSelectedPOI(null)
    setSelectedPhotonCandidate(null)
    const next = new URLSearchParams(searchParams)
    next.delete('poi')
    setSearchParams(next, { replace: true })
  }

  const handleOpenAddCustomPoi = () => {
    if (!isAuthenticated) {
      toast.info('Masuk terlebih dahulu untuk menambahkan tempat baru.')
      navigate('/auth?redirect=/explore')
      return
    }
    setIsAddModalOpen(true)
  }

  return (
    <div className="relative w-full h-full flex">
      {/* Discovery Panel (renders inside MapLayout's bottom sheet on <lg and left sidebar on lg+) */}
      <aside className="w-full lg:w-[430px] xl:w-[450px] h-full bg-surface-card lg:border-r lg:border-ink-200/80 flex flex-col shrink-0 z-20">
        {selectedPOI ? (
          <POIDetailDrawer
            poi={selectedPOI}
            photonCandidate={activePhotonCandidate}
            onPoiCached={(cached) => handleSelectPoi(cached)}
            onClose={handleCloseDrawer}
          />
        ) : (
          <>
            {/* Compact Crest Search & Filters Header */}
            <div className="px-4 pt-3 pb-3 border-b border-ink-200/75 space-y-2.5 shrink-0 bg-surface-card">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <h1 className="font-display text-lg font-bold text-ink-900 tracking-tight truncate">
                    Eksplorasi
                  </h1>
                  <Badge variant="sky" className="tabular-nums shrink-0">
                    {filteredPois.length}
                  </Badge>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  pill
                  leftIcon={<Plus size={14} strokeWidth={2.2} />}
                  onClick={handleOpenAddCustomPoi}
                  className="shrink-0 !h-8 !px-3"
                >
                  Tambah
                </Button>
              </div>

              {/* Search Input */}
              <div className="flex items-center h-10 rounded-full bg-surface-subtle/90 border border-ink-200/80 px-3.5 focus-within:bg-surface-card focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/12 transition-all">
                <Search size={15} strokeWidth={1.9} className="text-ink-400 mr-2 shrink-0" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama tempat atau destinasi..."
                  className="flex-1 bg-transparent text-sm text-ink-900 placeholder:text-ink-400 outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="text-ink-400 hover:text-ink-700 p-1 rounded-full cursor-pointer transition-colors"
                    aria-label="Hapus pencarian"
                  >
                    <X size={14} strokeWidth={1.9} />
                  </button>
                )}
              </div>

              {/* Category Filter Strip + Compact City Select */}
              <div className="flex items-center gap-2">
                <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <FilterChip
                    active={selectedCategory === null}
                    tone="sky"
                    onClick={() => setSelectedCategory(null)}
                    className="shrink-0 whitespace-nowrap !py-1 !px-3"
                  >
                    Semua
                  </FilterChip>
                  {CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat
                    return (
                      <FilterChip
                        key={cat}
                        active={active}
                        tone="sky"
                        onClick={() => setSelectedCategory(active ? null : cat)}
                        className="shrink-0 whitespace-nowrap !py-1 !px-3"
                      >
                        {POI_CATEGORY_LABELS[cat]}
                      </FilterChip>
                    )
                  })}
                </div>

                {cities.length > 0 && (
                  <div className="shrink-0 w-[124px]">
                    <Select
                      id="explore-city"
                      aria-label="Filter kota"
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="!h-8 !rounded-full !bg-surface-subtle/90 !border-ink-200/80 !pl-3 !pr-7 !text-xs font-ui-round font-medium text-ink-800"
                    >
                      <option value="all">Semua Kota</option>
                      {cities.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </Select>
                  </div>
                )}
              </div>
            </div>

            {/* POI List */}
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3 bg-surface">
              {isLoading ? (
                <>
                  <CardSkeleton />
                  <CardSkeleton />
                  <CardSkeleton />
                </>
              ) : isError ? (
                <ErrorState
                  title="Gagal memuat destinasi"
                  message="Tidak dapat terhubung ke katalog tempat. Coba muat ulang."
                  onRetry={() => refetch()}
                />
              ) : filteredPois.length === 0 && dedupedPhoton.length === 0 && !isPhotonSearching ? (
                <EmptyState
                  icon={<Compass size={22} strokeWidth={1.75} />}
                  title="Destinasi tidak ditemukan"
                  description="Coba ubah kata kunci pencarian, kategori lain, atau tambahkan tempat baru."
                  action={
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      pill
                      leftIcon={<Plus size={14} strokeWidth={2} />}
                      onClick={handleOpenAddCustomPoi}
                    >
                      Tambah Tempat Baru
                    </Button>
                  }
                />
              ) : (
                <>
                  {filteredPois.map((poi) => (
                    <button
                      key={poi.id}
                      type="button"
                      onClick={() => handleSelectPoi(poi)}
                      className="w-full text-left rounded-3xl bg-surface-card border border-ink-200/80 p-3 shadow-xs hover:shadow-md hover:border-primary-200 transition-all duration-200 flex gap-3.5 cursor-pointer group"
                    >
                      <div className="w-22 h-22 sm:w-24 sm:h-24 rounded-2xl bg-surface-subtle overflow-hidden shrink-0">
                        <img
                          src={poi.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                          alt={poi.name}
                          referrerPolicy="no-referrer"
                          onError={handleImageError}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          loading="lazy"
                        />
                      </div>

                      <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <Badge variant={CATEGORY_BADGE_VARIANTS[poi.category]} className="text-[11px]">
                              {POI_CATEGORY_LABELS[poi.category]}
                            </Badge>
                            {poi.rating !== null && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-ink-800 shrink-0">
                                <Star size={12} className="text-amber-500 fill-amber-400" aria-hidden="true" />
                                {poi.rating.toFixed(1)}
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-sm font-bold text-ink-900 line-clamp-1 group-hover:text-primary-700 transition-colors">
                            {poi.name}
                          </h3>
                          {poi.description && (
                            <p className="text-xs text-ink-500 line-clamp-2 mt-0.5 leading-relaxed">
                              {poi.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs text-ink-500 pt-1.5">
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin size={12} strokeWidth={1.85} className="shrink-0 text-primary-600" />
                            <span className="truncate">{poi.address || poi.city || 'Indonesia'}</span>
                          </span>
                          {poi.category === 'destination' && (
                            <span className="font-semibold tabular-nums text-primary-700 shrink-0">
                              {poi.entrance_fee && poi.entrance_fee > 0
                                ? `Rp ${poi.entrance_fee.toLocaleString('id-ID')}`
                                : 'Gratis'}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}

                  {/* Photon Global Geocoding Fallback */}
                  {(dedupedPhoton.length > 0 || isPhotonSearching) && (
                    <div className="pt-3 border-t border-ink-200/70 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pastel-sky/45 border border-pastel-sky-border/70 text-xs font-ui-round font-semibold text-pastel-sky-ink">
                          <Globe size={13} strokeWidth={1.85} className="text-primary-600" />
                          <span>Hasil Peta Global (OSM)</span>
                        </span>
                        {isPhotonSearching && (
                          <span className="text-[11px] font-medium text-ink-400">
                            Mencari...
                          </span>
                        )}
                      </div>

                      {dedupedPhoton.map((candidate) => (
                        <button
                          key={candidate.osm_id}
                          type="button"
                          onClick={() => handleSelectPhotonCandidate(candidate)}
                          className="w-full text-left bg-surface-card border border-ink-200/80 hover:border-primary-200 hover:shadow-sm rounded-2xl p-3 transition-all flex items-start justify-between gap-3 cursor-pointer group"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-1.5">
                              <Badge variant={CATEGORY_BADGE_VARIANTS[candidate.category]} className="text-[11px]">
                                {POI_CATEGORY_LABELS[candidate.category]}
                              </Badge>
                              <span className="text-[11px] font-ui-round text-ink-400">OSM</span>
                            </div>
                            <h4 className="font-display text-sm font-bold text-ink-900 truncate group-hover:text-primary-700 transition-colors">
                              {candidate.name}
                            </h4>
                            <p className="text-xs text-ink-500 truncate">
                              {candidate.address || candidate.city}
                            </p>
                          </div>
                          <span className="w-8 h-8 rounded-full bg-pastel-sky/60 text-primary-600 flex items-center justify-center shrink-0 mt-0.5">
                            <MapPin size={15} strokeWidth={1.85} />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </aside>

      <AddCustomPOIModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreated={(created) => handleSelectPoi(created)}
      />
    </div>
  )
}
