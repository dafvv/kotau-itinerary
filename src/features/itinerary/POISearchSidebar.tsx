import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_OUT, EASE_IN } from '@/lib/motion';
import { useQuery } from '@tanstack/react-query';
import { fetchPOIs } from '@/lib/api/poi';
import type { POIMarker, POICategory } from '@/types/poi';
import { POI_CATEGORY_LABELS } from '@/types/poi';
import { useDebounce } from '@/hooks/useDebounce';
import { CardSkeleton } from '@/components/ui/Skeleton';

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
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<POICategory | null>(null);
  const debouncedSearch = useDebounce(search, 400);

  const { data: pois, isLoading } = useQuery({
    queryKey: ['pois', debouncedSearch, selectedCategory],
    queryFn: () => fetchPOIs(debouncedSearch, selectedCategory),
    enabled: isOpen,
  });

  return (
    <div className="absolute inset-0 z-20 pointer-events-none flex items-stretch">
      {}
      <div className="hidden lg:block shrink-0" style={{ width: 'calc(24px + 480px + 8px)' }} />

      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={sidebarVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`
              pointer-events-auto flex flex-col
              bg-surface-card/95 backdrop-blur-xl border border-border shadow-2xl
              rounded-3xl lg:rounded-2xl overflow-hidden
              w-full mx-2 mt-[40%] mb-[80px]
              lg:w-[380px] lg:mx-0 lg:mt-[120px] lg:mb-6 lg:self-start lg:max-h-[calc(100%-126px)]
              p-5
            `}
          >
            {}
            <div className="flex items-center justify-between mb-4 shrink-0">
              <h2 className="font-display font-black text-xl text-text-primary">Tambah Destinasi</h2>
              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="w-8 h-8 rounded-full bg-surface-secondary flex items-center justify-center hover:bg-border transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </motion.button>
            </div>

            {}
            <div className="relative mb-4 shrink-0">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-[18px]">search</span>
              <input
                type="search"
                placeholder="Cari destinasi, kuliner..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface text-sm font-medium focus:outline-none focus:border-brand-blue"
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 mb-4 overflow-x-auto pb-1 scrollbar-none shrink-0">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-200 cursor-pointer border ${!selectedCategory ? 'bg-text-primary text-white border-transparent' : 'bg-surface text-text-secondary border-border'}`}
              >
                Semua
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-200 cursor-pointer border ${selectedCategory === cat ? 'bg-text-primary text-white border-transparent' : 'bg-surface text-text-secondary border-border'}`}
                >
                  {POI_CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            {}
            <div className="flex-1 overflow-y-auto space-y-3 scrollbar-thin">
              {isLoading ? (
                <>
                  <CardSkeleton />
                  <CardSkeleton />
                </>
              ) : pois?.length === 0 ? (
                <div className="text-center py-8 text-text-secondary text-sm">Tidak ditemukan.</div>
              ) : (
                pois?.map((poi, index) => (
                  <motion.div
                    key={poi.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04, duration: 0.24, ease: EASE_OUT }}
                    className="bg-surface-card rounded-xl border border-border p-3 shadow-sm hover:border-brand-blue transition-colors flex gap-3 cursor-pointer group"
                    onClick={() => onSelectPOI(poi)}
                  >
                    {poi.cover_image_url ? (
                      <img
                        src={poi.cover_image_url}
                        alt={poi.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.currentTarget
                          target.onerror = null
                          target.src = 'https://klncaeynmhvbiolugbft.supabase.co/storage/v1/object/public/pois/10100000-0000-0000-0000-000000000001.jpg'
                        }}
                        className="w-16 h-16 object-cover rounded-lg shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-surface-secondary rounded-lg flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-text-muted">landscape</span>
                      </div>
                    )}
                    <div className="flex-1">
                      <h4 className="font-display font-bold text-sm text-text-primary leading-tight group-hover:text-brand-blue">{poi.name}</h4>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-text-secondary mt-1">{POI_CATEGORY_LABELS[poi.category]}</p>
                      <div className="flex items-center gap-1 mt-1 font-bold text-text-primary text-xs">
                        <span className="material-symbols-outlined text-[12px] text-accent-orange fill-current" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                        {poi.rating ?? 0}
                      </div>
                    </div>
                    <button className="w-8 h-8 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center self-center shrink-0 cursor-pointer">
                      <span className="material-symbols-outlined text-[16px]">add</span>
                    </button>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
