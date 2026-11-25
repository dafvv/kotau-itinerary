import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchPOIById } from '@/lib/api/poi'
import { checkIsPOISaved, toggleSavePOI } from '@/lib/api/saved'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { parsePostGISPoint } from '@/types/geo'
import { useMapContext } from '@/contexts/useMapContext'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { EASE_OUT } from '@/lib/motion'
import { handleImageError, DEFAULT_IMAGE_FALLBACK } from '@/lib/imageFallback'
import { ArrowLeft, Bookmark, CheckCircle, Clock, Compass, LayoutGrid, MapPin, MapPinPlus, Plus, Share2, Star, Ticket, X } from 'lucide-react'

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

  const [showItinModal, setShowItinModal] = useState(false)
  const [selectedDayNumber, setSelectedDayNumber] = useState(1)

  useEffect(() => {
    if (poi) {
      const latLng = parsePostGISPoint(poi.location)
      setCenter(latLng)
      setZoom(15)
      setPois([poi])
    }
  }, [poi, setCenter, setZoom, setPois])

  const handleOpenDirections = () => {
    if (!poi) return
    const dest = poi.address
      ? `${poi.name}, ${poi.address}`
      : `${poi.name}, ${poi.city || 'Yogyakarta'}`
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`, '_blank', 'noopener,noreferrer')
  }

  const handleConfirmAddToItinerary = () => {
    if (!poi) return
    setShowItinModal(false)
    alert(`Berhasil menambahkan "${poi.name}" ke Hari ${selectedDayNumber}!`)
    navigate('/itinerary', {
      state: {
        addPoi: poi,
        targetDayIndex: selectedDayNumber - 1,
        timestamp: Date.now()
      }
    })
  }

  if (isLoading) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-[1000]">
        <div className="w-8 h-8 border-4 border-neutral-900 border-t-bauhaus-yellow shadow-hard-sm animate-spin"></div>
      </div>
    )
  }

  if (isError || !poi) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-text-primary">Destinasi tidak ditemukan</h2>
        <Link to="/" className="mt-4 text-bauhaus-blue font-bold hover:underline">Kembali ke Beranda</Link>
      </div>
    )
  }

  const coverImage = poi.cover_image_url || DEFAULT_IMAGE_FALLBACK

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Floating Detail Card */}
      <div className="absolute z-10 pointer-events-none flex flex-col left-2 right-2 bottom-[72px] top-[40%] lg:top-[96px] lg:bottom-6 lg:left-6 lg:right-auto lg:w-[480px]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="pointer-events-auto flex-1 w-full bg-neutral-0 border-2 border-neutral-900 shadow-hard-4 rounded-none flex flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            
            {/* Hero Cover Image */}
            <div className="relative h-60 w-full shrink-0 border-b-2 border-neutral-900">
              <img
                src={coverImage}
                alt={poi.name}
                referrerPolicy="no-referrer"
                onError={handleImageError}
                className="w-full h-full object-cover rounded-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 via-neutral-900/20 to-transparent" />
              
              <button 
                onClick={() => navigate(-1)}
                className="absolute top-3 left-3 w-8 h-8 rounded-none border border-neutral-900 bg-neutral-0/90 text-neutral-900 flex items-center justify-center hover:bg-neutral-100 transition-colors cursor-pointer shadow-hard-sm"
                aria-label="Kembali"
              >
                <ArrowLeft className="text-[18px]" strokeWidth={2} />
              </button>
              
              <div className="absolute top-3 right-3 flex gap-2">
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href)
                    alert('Link disalin!')
                  }}
                  className="w-8 h-8 rounded-none border border-neutral-900 bg-neutral-0/90 text-neutral-900 flex items-center justify-center hover:bg-neutral-100 transition-colors cursor-pointer shadow-hard-sm" 
                  aria-label="Bagikan"
                >
                  <Share2 className="text-[18px]" strokeWidth={2} />
                </button>
                <button 
                  onClick={() => saveMutation.mutate()}
                  disabled={saveMutation.isPending}
                  className={`w-8 h-8 rounded-none border border-neutral-900 ${isSaved ? 'bg-primary-700 text-neutral-0' : 'bg-neutral-0/90 text-neutral-900'} hover:bg-primary-700 hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-hard-sm disabled:opacity-50`} 
                  aria-label="Simpan"
                >
                  <Bookmark className="text-[18px]" strokeWidth={2} fill="currentColor" />
                </button>
              </div>

              <div className="absolute bottom-3 left-3 right-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 bg-neutral-0 border border-neutral-900 text-neutral-900 rounded-none text-[10px] font-bold uppercase tracking-wider shadow-hard-sm">
                    {POI_CATEGORY_LABELS[poi.category]}
                  </span>
                  <div className="flex items-center gap-1 bg-neutral-900/80 border border-neutral-700 px-2 py-0.5 rounded-none text-neutral-0 text-[10px] font-bold shadow-sm">
                    <Star className="text-[13px] text-accent-500 fill-current" strokeWidth={2} fill="currentColor" />
                    {poi.rating ?? 'Belum ada rating'}
                  </div>
                </div>
                <h1 className="font-display font-bold text-2xl text-white leading-tight">
                  {poi.name}
                </h1>
                <div className="flex items-center gap-1 mt-1 text-white/90 text-xs font-medium">
                  <MapPin className="text-[14px]" strokeWidth={2} />
                  {poi.address ? `${poi.address}, ${poi.city || 'Yogyakarta'}` : `${poi.city || 'Yogyakarta'}, Indonesia`}
                </div>
              </div>
            </div>

            <div className="p-4 flex flex-col gap-4">
              
              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={handleOpenDirections}
                  className="flex-1 h-[40px] bg-accent-500 hover:bg-accent-400 active:bg-accent-600 text-neutral-900 border-2 border-neutral-900 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-hard-sm transition-colors cursor-pointer rounded-none"
                >
                  <Compass className="text-[18px]" strokeWidth={2} />
                  Rute
                </button>
                <button
                  onClick={() => setShowItinModal(true)}
                  className="flex-1 h-[40px] bg-neutral-0 border-2 border-neutral-900 text-neutral-900 hover:bg-neutral-100:bg-neutral-700 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-hard-sm transition-colors cursor-pointer rounded-none"
                >
                  <Plus className="text-[18px]" strokeWidth={2} />
                  Ke Itinerary
                </button>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-neutral-50 rounded-none p-3 border border-neutral-200 flex flex-col">
                  <Clock className="text-accent-500 mb-1 text-[20px]" strokeWidth={2} />
                  <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-0.5">Jam Operasional</span>
                  <span className="font-bold text-xs text-neutral-900">08:00 - 17:00 WIB</span>
                </div>
                {poi.category === 'destination' ? (
                  <div className="bg-neutral-50 rounded-none p-3 border border-neutral-200 flex flex-col">
                    <Ticket className="text-primary-700 mb-1 text-[20px]" strokeWidth={2} />
                    <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-0.5">Tiket Masuk</span>
                    <span className="font-bold text-xs text-primary-700">
                      {poi.entrance_fee && poi.entrance_fee > 0
                        ? `Rp ${poi.entrance_fee.toLocaleString('id-ID')}`
                        : 'Gratis / Bebas'}
                    </span>
                  </div>
                ) : (
                  <div className="bg-neutral-50 rounded-none p-3 border border-neutral-200 flex flex-col">
                    <LayoutGrid className="text-primary-700 mb-1 text-[20px]" strokeWidth={2} />
                    <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-0.5">Kategori</span>
                    <span className="font-bold text-xs text-neutral-900">{POI_CATEGORY_LABELS[poi.category]}</span>
                  </div>
                )}
              </div>

              {/* About Section */}
              <div>
                <h3 className="font-display font-bold text-sm text-neutral-900 uppercase tracking-wide mb-2">Tentang Destinasi</h3>
                <p className="text-neutral-600 text-xs leading-relaxed">
                  {poi.description || 'Menjelajahi keindahan dan keragaman destinasi di wilayah ini memberikan pengalaman yang autentik dan bermakna.'}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[POI_CATEGORY_LABELS[poi.category], 'Wisata', 'Populer', 'Nusantara'].map((tag) => (
                    <span key={tag} className="px-2.5 py-0.5 bg-neutral-100 text-neutral-800 text-[10px] font-bold uppercase tracking-wider rounded-none border border-neutral-200">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </motion.div>
      </div>

      {/* Add to Itinerary Modal */}
      {showItinModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 pointer-events-auto">
          <div className="absolute inset-0 bg-neutral-900/60" onClick={() => setShowItinModal(false)} />
          <div className="relative w-full max-w-sm bg-neutral-0 border-2 border-neutral-900 shadow-hard-4 rounded-none overflow-hidden p-5">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-neutral-200">
              <h3 className="font-display font-bold text-sm text-neutral-900 uppercase tracking-wide flex items-center gap-1.5">
                <MapPinPlus className="text-primary-700" strokeWidth={2} />
                Tambah ke Itinerary
              </h3>
              <button onClick={() => setShowItinModal(false)} className="w-7 h-7 rounded-none border border-neutral-900 bg-neutral-50 flex items-center justify-center hover:bg-neutral-200 transition-colors cursor-pointer shadow-hard-sm">
                <X className="text-[16px]" strokeWidth={2} />
              </button>
            </div>

            <p className="text-xs text-neutral-600 mb-3">
              Pilih hari untuk menambahkan <strong>{poi.name}</strong>:
            </p>

            <div className="space-y-2 mb-4">
              {[1, 2, 3].map((dayNum) => (
                <button
                  key={dayNum}
                  onClick={() => setSelectedDayNumber(dayNum)}
                  className={`w-full p-2.5 rounded-none border-2 text-left flex items-center justify-between transition-all cursor-pointer ${
                    selectedDayNumber === dayNum
                      ? 'border-neutral-900 bg-primary-50 text-primary-700 font-bold shadow-hard-sm'
                      : 'border-neutral-200 bg-neutral-0 text-neutral-900 hover:border-neutral-900'
                  }`}
                >
                  <span className="text-xs font-bold uppercase tracking-wide">Hari {dayNum}</span>
                  {selectedDayNumber === dayNum && (
                    <CheckCircle className="text-[18px] text-primary-700" strokeWidth={2} />
                  )}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowItinModal(false)}
                className="flex-1 h-[36px] border-2 border-neutral-900 bg-transparent rounded-none font-bold text-xs uppercase tracking-wider text-neutral-900 hover:bg-neutral-100:bg-neutral-800 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmAddToItinerary}
                className="flex-1 h-[36px] bg-primary-700 hover:bg-primary-600 active:bg-primary-800 text-neutral-0 border border-neutral-900 rounded-none font-bold text-xs uppercase tracking-wider shadow-hard-sm cursor-pointer"
              >
                Tambahkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
