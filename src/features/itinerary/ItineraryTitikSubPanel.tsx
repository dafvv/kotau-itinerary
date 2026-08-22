import { useState } from 'react'
import type { POIMarker } from '@/types/poi'
import { Banknote, Clock, Landmark, Search, ShoppingBag, Star, TreePine, UtensilsCrossed } from 'lucide-react'


interface ItineraryTitikSubPanelProps {
  onAddPOIToTrip: (poi: POIMarker) => void
}

const CHIPS = [
  { id: 'all', label: 'Semua', icon: null },
  { id: 'destination', label: 'Budaya', icon: Landmark },
  { id: 'nature', label: 'Alam', icon: TreePine },
  { id: 'culinary', label: 'Kuliner', icon: UtensilsCrossed },
  { id: 'shopping', label: 'Belanja', icon: ShoppingBag }
]

const MOCK_POIS: (POIMarker & { hours: string; reviewCount: number })[] = [
  {
    id: 'poi-borobudur',
    name: 'Candi Borobudur',
    category: 'destination',
    city: 'Magelang',
    rating: 4.9,
    reviewCount: 1200,
    entrance_fee: 50000,
    hours: '07:00 - 17:00',
    cover_image_url: 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?w=400&q=80',
    location: { type: 'Point', coordinates: [110.2038, -7.6079] },
    description: 'Candi Buddha terbesar di dunia dan salah satu keajaiban warisan budaya UNESCO.'
  },
  {
    id: 'poi-punthuk-setumbu',
    name: 'Punthuk Setumbu',
    category: 'destination',
    city: 'Magelang',
    rating: 4.8,
    reviewCount: 850,
    entrance_fee: 20000,
    hours: '04:30 - 18:00',
    cover_image_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&q=80',
    location: { type: 'Point', coordinates: [110.1873, -7.6042] },
    description: 'Bukit pemandangan sunrise terbaik dengan latar Candi Borobudur dan kabut pagi.'
  },
  {
    id: 'poi-kupat-tahu',
    name: 'Kupat Tahu Pak Slamet',
    category: 'culinary',
    city: 'Magelang',
    rating: 4.7,
    reviewCount: 620,
    entrance_fee: 18000,
    hours: '08:00 - 21:00',
    cover_image_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&q=80',
    location: { type: 'Point', coordinates: [110.2185, -7.4728] },
    description: 'Kuliner legendaris Magelang dengan bumbu kacang gurih dan tahu goreng segar.'
  },
  {
    id: 'poi-svargabumi',
    name: 'Svargabumi Borobudur',
    category: 'destination',
    city: 'Magelang',
    rating: 4.6,
    reviewCount: 410,
    entrance_fee: 30000,
    hours: '08:00 - 17:30',
    cover_image_url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&q=80',
    location: { type: 'Point', coordinates: [110.2112, -7.6145] },
    description: 'Spot foto instagramable di tengah persawahan hijau asri berlatar Borobudur.'
  }
]

export function ItineraryTitikSubPanel({ onAddPOIToTrip }: ItineraryTitikSubPanelProps) {
  const [selectedChip, setSelectedChip] = useState('all')
  const [search, setSearch] = useState('')
  const [addedPOIs, setAddedPOIs] = useState<Record<string, boolean>>({})

  const filtered = MOCK_POIS.filter((poi) => {
    const matchesSearch = poi.name.toLowerCase().includes(search.toLowerCase())
    if (selectedChip === 'all') return matchesSearch
    if (selectedChip === 'culinary') return matchesSearch && poi.category === 'culinary'
    return matchesSearch && poi.category === 'destination'
  })

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-100">
      <h2 className="font-display text-base font-black uppercase tracking-tight text-neutral-900 pb-3 border-b-2 border-neutral-900">
        Titik Terkenal & Destinasi
      </h2>

      {/* POI Search Input (Figma 37:420) */}
      <div className="h-[42px] bg-white border-2 border-neutral-900 px-3 flex items-center shadow-hard-sm">
        <Search size={16} strokeWidth={2.5} className="mr-2 text-neutral-500 shrink-0" />
        <input
          type="text"
          placeholder="Cari nama POI atau kategori..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-xs font-bold text-neutral-900 placeholder:text-neutral-500 outline-none"
        />
      </div>

      {/* Category Filter Chips (Figma 37:422-431) */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CHIPS.map((chip) => {
          const isActive = selectedChip === chip.id
          const ChipIcon = chip.icon
          return (
            <button
              key={chip.id}
              onClick={() => setSelectedChip(chip.id)}
              className={`h-[30px] px-3 text-[11px] font-black uppercase tracking-wider shrink-0 transition-all cursor-pointer border-2 flex items-center gap-1.5 rounded-none shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] ${
                isActive
                  ? 'bg-bauhaus-yellow text-neutral-900 border-neutral-900'
                  : 'bg-white text-neutral-700 border-neutral-900 hover:bg-neutral-100'
              }`}
            >
              {ChipIcon && <ChipIcon size={14} strokeWidth={2.5} />}
              <span>{chip.label}</span>
            </button>
          )
        })}
      </div>

      {/* POI Full Cards List (Figma 37:432-453) */}
      <div className="space-y-3">
        {filtered.map((poi) => (
          <div
            key={poi.id}
            className="bg-white border-2 border-neutral-900 p-3.5 flex gap-3.5 shadow-hard-sm group"
          >
            {/* Thumb */}
            <div className="size-[88px] bg-neutral-200 border-2 border-neutral-900 shrink-0 overflow-hidden shadow-hard-sm">
              <img
                src={poi.cover_image_url || ''}
                alt={poi.name}
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
              />
            </div>

            {/* Details */}
            <div className="min-w-0 flex-1 flex flex-col justify-between">
              <div>
                <h4 className="font-display font-black text-xs uppercase tracking-tight text-neutral-900 truncate mb-1">
                  {poi.name}
                </h4>
                <p className="text-[10px] font-bold text-neutral-600 mb-1 flex items-center gap-1.5 uppercase tracking-wider">
                  <span>{poi.category === 'culinary' ? 'Kuliner' : 'Wisata Budaya'}</span>
                  <span>•</span>
                  <Star fill='currentColor' size={12} strokeWidth={2} className="fill-bauhaus-yellow text-neutral-900" />
                  <span>{poi.rating} ({poi.reviewCount})</span>
                </p>
                <p className="text-[10px] font-bold text-neutral-600 flex items-center gap-2 uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <Banknote size={12} strokeWidth={2.5} className="text-neutral-900" />
                    <span>Rp{(poi.entrance_fee || 0).toLocaleString('id-ID')}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} strokeWidth={2.5} className="text-neutral-900" />
                    <span>{poi.hours}</span>
                  </span>
                </p>
              </div>

              {/* Add CTA */}
              <button
                onClick={() => {
                  onAddPOIToTrip(poi)
                  setAddedPOIs((prev) => ({ ...prev, [poi.id]: true }))
                  setTimeout(() => {
                    setAddedPOIs((prev) => ({ ...prev, [poi.id]: false }))
                  }, 2000)
                }}
                className={`h-[30px] px-3.5 text-white border-2 border-neutral-900 font-black text-[10px] uppercase tracking-wider flex items-center justify-center self-start mt-2 shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer rounded-none ${addedPOIs[poi.id] ? 'bg-bauhaus-red' : 'bg-bauhaus-blue hover:bg-bauhaus-blue/90'}`}
              >
                {addedPOIs[poi.id] ? '✓ Berhasil' : '+ Tambah ke Trip'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
