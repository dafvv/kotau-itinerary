import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Image as ImageIcon, MapPin, Plus, Search, Star } from 'lucide-react'
import { fetchPOIs } from '@/lib/api/poi'
import type { POICategory, POIMarker } from '@/types/poi'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { useDebounce } from '@/hooks/useDebounce'
import { handleImageError } from '@/lib/imageFallback'
import { Badge, CardSkeleton, EmptyState, ErrorState, Modal } from '@/components/ui'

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
  const debouncedSearch = useDebounce(search, 300)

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
          ) : pois.length === 0 ? (
            <EmptyState
              icon={<MapPin size={20} strokeWidth={1.75} />}
              title="Tidak ada hasil"
              description="Coba kata kunci atau kategori lain."
            />
          ) : (
            pois.map((poi) => (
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
            ))
          )}
        </div>
      </div>
    </Modal>
  )
}
