import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Compass, Globe, List, Map as MapIcon, MapPin, Plus, Search, Star, X } from 'lucide-react'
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
import { Badge, Button, CardSkeleton, EmptyState, ErrorState, useToast } from '@/components/ui'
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
    mobileView,
    setMobileView,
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

  // Configure split sidebar map layout while Explore is mounted
  useEffect(() => {
    setLayoutMode('sidebar')
    setNumberedMarkers(false)
    setRoutePoints([])
    return () => {
      setSelectedPOI(null)
    }
  }, [setLayoutMode, setNumberedMarkers, setRoutePoints, setSelectedPOI])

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

  const activePhotonCandidate = selectedPOI?.id.startsWith('photon:')
    ? selectedPhotonCandidate
    : null

  const handleSelectPoi = (poi: POIMarker) => {
    setSelectedPhotonCandidate(null)
    setSelectedPOI(poi)
    setCenter(parsePostGISPoint(poi.location))
    setZoom(15)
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
    <div className="relative w-full h-full flex pointer-events-none">
      {/* Left Discovery Panel */}
      <aside
        className={`pointer-events-auto w-full lg:w-[440px] xl:w-[460px] h-full bg-surface-card border-r border-stone-200 flex flex-col shrink-0 z-20 ${
          mobileView === 'map' ? 'hidden lg:flex' : 'flex'
        }`}
      >
        {selectedPOI ? (
          <POIDetailDrawer
            poi={selectedPOI}
            photonCandidate={activePhotonCandidate}
            onPoiCached={(cached) => handleSelectPoi(cached)}
            onClose={handleCloseDrawer}
          />
        ) : (
          <>
            {/* Search & Filters Header */}
            <div className="p-4 border-b border-stone-200 space-y-3 shrink-0 bg-surface-card">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-lg font-bold text-stone-900 tracking-tight">
                    Eksplorasi Destinasi
                  </h1>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Temukan tempat menarik untuk disusun ke dalam itinerary.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leftIcon={<Plus size={14} strokeWidth={2} />}
                  onClick={handleOpenAddCustomPoi}
                  className="shrink-0"
                >
                  Tambah
                </Button>
              </div>

              {/* Search Input */}
              <div className="flex items-center h-10 rounded-xl bg-white border border-stone-300 px-3 focus-within:border-primary-600 focus-within:ring-2 focus-within:ring-primary-600/15 transition-all">
                <Search size={16} strokeWidth={1.75} className="text-stone-400 mr-2 shrink-0" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama tempat atau destinasi..."
                  className="flex-1 bg-transparent text-sm text-stone-900 placeholder:text-stone-400 outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
                    aria-label="Hapus pencarian"
                  >
                    <X size={14} strokeWidth={1.75} />
                  </button>
                )}
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    selectedCategory === null
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  Semua
                </button>
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(active ? null : cat)}
                      className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {POI_CATEGORY_LABELS[cat]}
                    </button>
                  )
                })}
              </div>

              {/* City Filter */}
              {cities.length > 0 && (
                <div className="flex items-center gap-2">
                  <label htmlFor="explore-city" className="text-xs font-medium text-stone-500 shrink-0">
                    Kota:
                  </label>
                  <select
                    id="explore-city"
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="h-8 rounded-lg bg-surface-subtle border border-stone-200 px-2.5 text-xs font-medium text-stone-800 outline-none focus:border-primary-600 cursor-pointer"
                  >
                    <option value="all">Semua Kota</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                  <span className="ml-auto text-xs text-stone-500">
                    {filteredPois.length} lokasi
                  </span>
                </div>
              )}
            </div>

            {/* POI List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-surface">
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
                      className="w-full text-left bg-surface-card border border-stone-200 hover:border-stone-300 hover:shadow-md rounded-2xl p-3 shadow-xs transition-all duration-200 flex gap-3.5 cursor-pointer group"
                    >
                      <div className="w-24 h-24 rounded-xl bg-stone-100 overflow-hidden shrink-0">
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
                            <Badge variant="primary" className="text-[11px]">
                              {POI_CATEGORY_LABELS[poi.category]}
                            </Badge>
                            {poi.rating !== null && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-700">
                                <Star size={12} className="text-accent-500 fill-accent-500" />
                                {poi.rating.toFixed(1)}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-semibold text-stone-900 line-clamp-1 group-hover:text-primary-700 transition-colors">
                            {poi.name}
                          </h3>
                          {poi.description && (
                            <p className="text-xs text-stone-500 line-clamp-2 mt-0.5">
                              {poi.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs text-stone-500 pt-1">
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin size={12} strokeWidth={1.75} className="shrink-0" />
                            <span className="truncate">{poi.city || 'Indonesia'}</span>
                          </span>
                          {poi.category === 'destination' && (
                            <span className="font-medium text-primary-700 shrink-0">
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
                    <div className="pt-3 border-t border-stone-200 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-stone-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Globe size={13} strokeWidth={1.75} className="text-primary-600" />
                          <span>Hasil Peta Global (OpenStreetMap)</span>
                        </span>
                        {isPhotonSearching && (
                          <span className="text-[11px] font-normal text-stone-400">
                            Mencari...
                          </span>
                        )}
                      </div>

                      {dedupedPhoton.map((candidate) => (
                        <button
                          key={candidate.osm_id}
                          type="button"
                          onClick={() => handleSelectPhotonCandidate(candidate)}
                          className="w-full text-left bg-surface-card border border-stone-200 hover:border-primary-300 rounded-xl p-3 transition-colors flex items-start justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-1.5">
                              <Badge variant="default" className="text-[11px]">
                                {POI_CATEGORY_LABELS[candidate.category]}
                              </Badge>
                              <span className="text-[11px] text-stone-400">OSM</span>
                            </div>
                            <h4 className="text-sm font-semibold text-stone-900 truncate">
                              {candidate.name}
                            </h4>
                            <p className="text-xs text-stone-500 truncate">
                              {candidate.address || candidate.city}
                            </p>
                          </div>
                          <MapPin size={15} strokeWidth={1.75} className="text-primary-600 shrink-0 mt-1" />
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

      {/* Mobile View Switcher (Daftar | Peta) */}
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
            <span>Daftar</span>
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

      <AddCustomPOIModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreated={(created) => handleSelectPoi(created)}
      />
    </div>
  )
}
