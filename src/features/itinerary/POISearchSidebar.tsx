import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Globe, Image as ImageIcon, Loader2, MapPin, Plus, Search, Star } from 'lucide-react'
import { fetchPOIs } from '@/lib/api/poi'
import { cachePhotonPOI, searchPhotonPOIs, type PhotonPOICandidate } from '@/lib/api/geo'
import type { POICategory, POIMarker } from '@/types/poi'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { useDebounce } from '@/hooks/useDebounce'
import { handleImageError } from '@/lib/imageFallback'
import { Badge, CardSkeleton, EmptyState, ErrorState, Modal, useToast } from '@/components/ui'

interface POISearchSidebarProps {
  isOpen: boolean
  onClose: () => void
  onSelectPOI: (poi: POIMarker) => void
}

const CATEGORIES: POICategory[] = [
  'destination',
  'culinary',
  'accommodation',
  'transport',
  'activity',
  'shopping',
  'rental',
]

export function POISearchSidebar({
  isOpen,
  onClose,
  onSelectPOI,
}: POISearchSidebarProps) {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<POICategory | null>(null)
  const [cachingOsmId, setCachingOsmId] = useState<string | null>(null)
  const debouncedSearch = useDebounce(search, 300)
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const {
    data: pois = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['pois', debouncedSearch, selectedCategory],
    queryFn: () => fetchPOIs(debouncedSearch, selectedCategory),
    enabled: isOpen,
  })

  const { data: photonCandidates = [], isFetching: isPhotonSearching } = useQuery({
    queryKey: ['sidebar-photon', debouncedSearch],
    queryFn: ({ signal }) => searchPhotonPOIs(debouncedSearch, { limit: 5, signal }),
    enabled: isOpen && debouncedSearch.trim().length >= 2,
    staleTime: 1000 * 60 * 5,
    retry: false,
  })

  const dedupedPhoton = useMemo(() => {
    const existing = new Set(
      pois.map((p) => `${p.name.toLowerCase()}::${(p.city ?? '').toLowerCase()}`)
    )
    return photonCandidates.filter(
      (c) => !existing.has(`${c.name.toLowerCase()}::${c.city.toLowerCase()}`)
    )
  }, [pois, photonCandidates])

  const handleSelectPhoton = async (candidate: PhotonPOICandidate) => {
    setCachingOsmId(candidate.osm_id)
    try {
      const cached = await cachePhotonPOI(candidate)
      queryClient.invalidateQueries({ queryKey: ['pois'] })
      queryClient.invalidateQueries({ queryKey: ['explore-pois'] })
      onSelectPOI(cached)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan lokasi dari peta global.')
    } finally {
      setCachingOsmId(null)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tambah Tempat ke Rute"
      description="Cari destinasi, kuliner, atau penginapan untuk ditambahkan ke hari ini."
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-3.5">
        {/* Search Input */}
        <div className="flex items-center h-10 rounded-xl bg-white border border-stone-300 px-3 focus-within:border-primary-600 focus-within:ring-2 focus-within:ring-primary-600/15">
          <Search size={16} strokeWidth={1.75} className="text-stone-400 mr-2 shrink-0" />
          <input
            type="search"
            placeholder="Cari destinasi, kuliner..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-stone-900 placeholder:text-stone-400 outline-none"
            autoFocus
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              !selectedCategory
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
            }`}
          >
            Semua
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              {POI_CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[50vh] overflow-y-auto space-y-2.5 pr-1">
          {isLoading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : isError ? (
            <ErrorState
              title="Gagal memuat tempat"
              message="Tidak dapat mengambil daftar destinasi."
              onRetry={() => refetch()}
            />
          ) : pois.length === 0 && dedupedPhoton.length === 0 && !isPhotonSearching ? (
            <EmptyState
              icon={<MapPin size={20} strokeWidth={1.75} />}
              title="Tidak ada hasil"
              description="Coba kata kunci atau kategori lain."
            />
          ) : (
            <>
              {pois.map((poi) => (
                <div
                  key={poi.id}
                  onClick={() => onSelectPOI(poi)}
                  className="bg-surface border border-stone-200 hover:border-primary-300 rounded-xl p-2.5 transition-colors flex items-center gap-3 cursor-pointer group"
                >
                  {poi.cover_image_url ? (
                    <img
                      src={poi.cover_image_url}
                      alt={poi.name}
                      referrerPolicy="no-referrer"
                      onError={handleImageError}
                      className="w-14 h-14 object-cover rounded-lg shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 bg-stone-100 rounded-lg flex items-center justify-center shrink-0 text-stone-400">
                      <ImageIcon size={20} strokeWidth={1.75} />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <Badge variant="default" className="text-[11px]">
                        {POI_CATEGORY_LABELS[poi.category]}
                      </Badge>
                      {poi.rating !== null && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-700">
                          <Star size={12} className="text-accent-500 fill-accent-500" />
                          {poi.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-semibold text-stone-900 truncate group-hover:text-primary-700">
                      {poi.name}
                    </h4>
                    {poi.city && (
                      <p className="text-xs text-stone-500 truncate">{poi.city}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onSelectPOI(poi)
                    }}
                    className="w-8 h-8 rounded-full bg-primary-50 hover:bg-primary-600 text-primary-700 hover:text-white border border-primary-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    aria-label={`Tambahkan ${poi.name}`}
                  >
                    <Plus size={16} strokeWidth={2} />
                  </button>
                </div>
              ))}

              {(dedupedPhoton.length > 0 || isPhotonSearching) && (
                <div className="pt-2 border-t border-stone-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-stone-500">
                    <span className="inline-flex items-center gap-1">
                      <Globe size={12} className="text-primary-600" />
                      <span>Peta Global (OpenStreetMap)</span>
                    </span>
                    {isPhotonSearching && <span>Mencari...</span>}
                  </div>
                  {dedupedPhoton.map((candidate) => {
                    const isBusy = cachingOsmId === candidate.osm_id
                    return (
                      <button
                        key={candidate.osm_id}
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleSelectPhoton(candidate)}
                        className="w-full text-left bg-surface border border-stone-200 hover:border-primary-300 rounded-xl p-2.5 transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:opacity-60"
                      >
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-stone-900 truncate">
                            {candidate.name}
                          </h4>
                          <p className="text-xs text-stone-500 truncate">
                            {candidate.address || candidate.city}
                          </p>
                        </div>
                        <span className="w-8 h-8 rounded-full bg-primary-50 text-primary-700 border border-primary-200 flex items-center justify-center shrink-0">
                          {isBusy ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Plus size={16} strokeWidth={2} />
                          )}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Modal>
  )
}
