import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_OUT, EASE_IN } from '@/lib/motion';
import { useQuery } from '@tanstack/react-query';
import { fetchPOIs } from '@/lib/api/poi';
import type { POIMarker, POICategory } from '@/types/poi';
import { POI_CATEGORY_LABELS } from '@/types/poi';
import { useDebounce } from '@/hooks/useDebounce';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { handleImageError } from '@/lib/imageFallback';
import { Image as ImageIcon, Plus, Search, Star, X } from 'lucide-react'


interface POISearchSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPOI: (poi: POIMarker) => void;
}

const CATEGORIES: POICategory[] = ['destination', 'culinary', 'accommodation', 'transport', 'activity', 'shopping', 'rental'];

/**
 * Sidebar animation:
 * Desktop: slides in from the left (x: -32 → 0) with a snappy expo out.
 * Mobile: slides up from the bottom (y: 80 → 0).
 */
const sidebarVariants = {
  hidden: {
    opacity: 0,
    x: -24,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.32, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    x: -16,
    transition: { duration: 0.22, ease: EASE_IN },
  },
}

export function POISearchSidebar({ isOpen, onClose, onSelectPOI }: POISearchSidebarProps) {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<POICategory | null>(null)
  const debouncedSearch = useDebounce(search, 400)

  const { data: pois, isLoading } = useQuery({
    queryKey: ['pois', debouncedSearch, selectedCategory],
    queryFn: () => fetchPOIs(debouncedSearch, selectedCategory),
    enabled: isOpen,
  })

  return (
    <div className="absolute inset-0 z-20 pointer-events-none flex items-stretch">
      <div className="hidden lg:block shrink-0" style={{ width: 'calc(480px + 10vw + 16px)' }} />

      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={sidebarVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`
              pointer-events-auto flex flex-col
              bg-white border-4 border-neutral-900 shadow-hard-8
              rounded-none overflow-hidden
              w-full mx-2 mt-[20%] mb-[80px]
              lg:w-[380px] lg:mx-0 lg:mt-[24px] lg:mb-6 lg:self-start lg:max-h-[calc(100%-48px)]
              p-5
            `}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4 shrink-0 pb-3 border-b-2 border-neutral-900">
              <h2 className="font-display font-black text-sm text-neutral-900 uppercase tracking-tight">
                Tambah Destinasi
              </h2>
              <button
                onClick={onClose}
                className="w-7 h-7 bg-bauhaus-red border-2 border-neutral-900 shadow-hard-sm text-white flex items-center justify-center hover:bg-bauhaus-red/90 active:translate-x-[1px] active:translate-y-[1px] cursor-pointer"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>

            {/* Search Input */}
            <div className="relative mb-3 shrink-0">
              <Search size={16} strokeWidth={2.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
              <input
                type="search"
                placeholder="Cari destinasi, kuliner..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-none border-2 border-neutral-900 bg-neutral-50 text-xs font-bold text-neutral-900 focus:outline-none focus:bg-white shadow-hard-sm"
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-1.5 mb-3.5 overflow-x-auto pb-1 scrollbar-none shrink-0">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`shrink-0 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border-2 shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] ${
                  !selectedCategory
                    ? 'bg-bauhaus-yellow text-neutral-900 border-neutral-900'
                    : 'bg-white text-neutral-700 border-neutral-900 hover:bg-neutral-100'
                }`}
              >
                Semua
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
                  className={`shrink-0 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border-2 shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] ${
                    selectedCategory === cat
                      ? 'bg-bauhaus-yellow text-neutral-900 border-neutral-900'
                      : 'bg-white text-neutral-700 border-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  {POI_CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            {/* POI List */}
            <div className="flex-1 overflow-y-auto space-y-2.5 scrollbar-thin">
              {isLoading ? (
                <>
                  <CardSkeleton />
                  <CardSkeleton />
                </>
              ) : pois?.length === 0 ? (
                <div className="text-center py-8 text-neutral-600 text-xs font-bold uppercase tracking-wider">
                  Tidak ditemukan.
                </div>
              ) : (
                pois?.map((poi, index) => (
                  <motion.div
                    key={poi.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04, duration: 0.24, ease: EASE_OUT }}
                    className="bg-neutral-50 rounded-none border-2 border-neutral-900 p-2.5 shadow-hard-sm hover:border-bauhaus-blue transition-colors flex gap-3 cursor-pointer group"
                    onClick={() => onSelectPOI(poi)}
                  >
                    {poi.cover_image_url ? (
                      <img
                        src={poi.cover_image_url}
                        alt={poi.name}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-14 h-14 object-cover rounded-none shrink-0 border-2 border-neutral-900 grayscale group-hover:grayscale-0 transition-all"
                      />
                    ) : (
                      <div className="w-14 h-14 bg-neutral-200 rounded-none flex items-center justify-center shrink-0 border-2 border-neutral-900">
                        <ImageIcon size={22} className="text-neutral-500" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-display font-black text-xs uppercase tracking-tight text-neutral-900 leading-snug truncate group-hover:text-bauhaus-blue">
                        {poi.name}
                      </h4>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-600 mt-0.5">
                        {POI_CATEGORY_LABELS[poi.category]}
                      </p>
                      <div className="flex items-center gap-1 mt-1 font-black text-neutral-900 text-xs">
                        <Star size={12} strokeWidth={2} className="text-neutral-900 fill-bauhaus-yellow" />
                        {poi.rating ?? 0}
                      </div>
                    </div>
                    <button className="w-7 h-7 rounded-none border-2 border-neutral-900 bg-bauhaus-yellow text-neutral-900 flex items-center justify-center self-center shrink-0 cursor-pointer shadow-hard-sm hover:bg-bauhaus-yellow/90 active:translate-x-[1px] active:translate-y-[1px] transition-all">
                      <Plus size={16} strokeWidth={2.5} />
                    </button>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
