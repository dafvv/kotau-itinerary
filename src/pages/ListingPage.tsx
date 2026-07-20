import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchPOIById } from '@/lib/api/poi'
import { checkIsPOISaved, toggleSavePOI } from '@/lib/api/saved'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { parsePostGISPoint } from '@/types/geo'
import { useMapContext } from '@/contexts/MapContext'
import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { EASE_OUT } from '@/lib/motion'

/**
 * Listing page (POI Detail) — Full Screen Map with Floating Detail Card
 */
export function ListingPage() {
  const [searchParams] = useSearchParams()
  const id = searchParams.get('id') || '10100000-0000-0000-0000-000000000001'
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { setPois, setCenter, setZoom } = useMapContext()

  const { data: poi, isLoading, isError } = useQuery({
    queryKey: ['poi', id],
    queryFn: () => fetchPOIById(id),
  })

  const { data: isSaved = false } = useQuery({
    queryKey: ['saved-poi', id],
    queryFn: () => checkIsPOISaved(id),
    enabled: !!id
  })

  const saveMutation = useMutation({
    mutationFn: () => toggleSavePOI(id),
    onSuccess: (newSavedState) => {
      queryClient.invalidateQueries({ queryKey: ['saved-poi', id] })
      queryClient.invalidateQueries({ queryKey: ['saved-pois'] })
      alert(newSavedState ? 'Destinasi berhasil disimpan ke akun Anda!' : 'Destinasi dihapus dari simpanan.')
    }
  })

  useEffect(() => {
    if (poi) {
      const latLng = parsePostGISPoint(poi.location)
      setCenter(latLng)
      setZoom(15)
      setPois([poi])
    }
  }, [poi, setCenter, setZoom, setPois])

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-brand-blue border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  if (isError || !poi) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-text-primary">Destinasi tidak ditemukan</h2>
        <Link to="/explore" className="mt-4 text-brand-blue font-bold hover:underline">Kembali ke Explore</Link>
      </div>
    )
  }

  const coverImage = poi.cover_image_url || 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&q=80&w=1000'

  return (
    <div className="relative w-full h-full overflow-hidden">
      
      {}
      <div className="absolute z-10 pointer-events-none flex flex-col left-2 right-2 bottom-[72px] top-[40%] lg:top-[120px] lg:bottom-6 lg:left-6 lg:right-auto lg:w-[480px]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="pointer-events-auto flex-1 w-full bg-surface-card/95 backdrop-blur-xl border border-border shadow-2xl rounded-3xl lg:rounded-2xl flex flex-col overflow-hidden"
        >
          
          {}
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            
            {}
            <div className="relative h-64 w-full shrink-0">
              <img
                src={coverImage}
                alt={poi.name}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.currentTarget
                  target.onerror = null
                  target.src = 'https://klncaeynmhvbiolugbft.supabase.co/storage/v1/object/public/pois/10100000-0000-0000-0000-000000000001.jpg'
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              
              <button 
                onClick={() => navigate(-1)}
                className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/20 backdrop-blur hover:bg-black/40 text-white flex items-center justify-center transition-colors cursor-pointer shadow-sm"
                aria-label="Kembali"
              >
                <span className="material-symbols-outlined text-[20px]">arrow_back</span>
              </button>
              
              <div className="absolute top-4 right-4 flex gap-2">
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href)
                    alert('Link disalin!')
                  }}
                  className="w-10 h-10 rounded-full bg-black/20 backdrop-blur hover:bg-black/40 text-white flex items-center justify-center transition-colors cursor-pointer shadow-sm" 
                  aria-label="Bagikan"
                >
                  <span className="material-symbols-outlined text-[20px]">share</span>
                </button>
                <button 
                  onClick={() => saveMutation.mutate()}
                  disabled={saveMutation.isPending}
                  className={`w-10 h-10 rounded-full ${isSaved ? 'bg-brand-blue/90' : 'bg-black/20'} backdrop-blur hover:bg-brand-blue text-white flex items-center justify-center transition-colors cursor-pointer shadow-sm disabled:opacity-50`} 
                  aria-label="Simpan"
                >
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}>bookmark</span>
                </button>
              </div>

              <div className="absolute bottom-4 left-4 right-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-1 bg-brand-blue text-white rounded text-[10px] font-bold uppercase tracking-widest shadow-sm">
                    {POI_CATEGORY_LABELS[poi.category]}
                  </span>
                  <div className="flex items-center gap-1 bg-black/50 backdrop-blur px-2.5 py-1 rounded text-white text-[10px] font-bold shadow-sm">
                    <span className="material-symbols-outlined text-[14px] text-accent-yellow fill-current" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    {poi.rating ?? 'Belum ada rating'}
                  </div>
                </div>
                <h1 className="font-display font-black text-3xl text-white leading-tight drop-shadow-md">
                  {poi.name}
                </h1>
                <div className="flex items-center gap-1 mt-1 text-white/90 text-xs font-medium">
                  <span className="material-symbols-outlined text-[14px]">location_on</span>
                  Yogyakarta, Indonesia
                </div>
              </div>
            </div>

            {}
            <div className="p-5 flex flex-col gap-6">
              
              {}
              <div className="flex gap-2">
                <button className="flex-1 py-3 bg-brand-blue text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-brand-blue/90 shadow-md transition-transform active:scale-95 cursor-pointer">
                  <span className="material-symbols-outlined text-[18px]">directions</span>
                  Rute
                </button>
                <button className="flex-1 py-3 bg-surface border border-border text-text-primary rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-surface-secondary shadow-sm transition-transform active:scale-95 cursor-pointer">
                  <span className="material-symbols-outlined text-[18px]">add</span>
                  Ke Itinerary
                </button>
              </div>

              {}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-surface-secondary rounded-xl p-4 border border-border/50 flex flex-col">
                  <span className="material-symbols-outlined text-accent-orange mb-2">schedule</span>
                  <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider mb-1">Jam Buka</span>
                  <span className="font-bold text-sm text-text-primary">08:00 - 16:00</span>
                </div>
                <div className="bg-surface-secondary rounded-xl p-4 border border-border/50 flex flex-col">
                  <span className="material-symbols-outlined text-brand-blue mb-2">payments</span>
                  <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider mb-1">Tiket Masuk</span>
                  <span className="font-bold text-sm text-text-primary">Rp 25.000</span>
                </div>
              </div>

              {}
              <div>
                <h3 className="font-display font-black text-lg text-text-primary mb-3">Tentang</h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {poi.description || 'Menjelajahi keindahan dan keragaman destinasi di wilayah ini memberikan pengalaman yang tak terlupakan. Sangat direkomendasikan untuk Anda yang ingin merasakan suasana autentik.'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[POI_CATEGORY_LABELS[poi.category], 'Wisata', 'Populer', 'Instagramable'].map((tag) => (
                    <span key={tag} className="px-3 py-1 bg-surface-secondary text-text-primary text-[10px] font-bold uppercase tracking-widest rounded-full border border-border">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
