import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  Plus,
  Share2,
  Star,
  Store,
  Ticket,
} from 'lucide-react'
import type { POIMarker } from '@/types/poi'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { LISTING_TYPE_LABELS } from '@/types/listing'
import {
  checkIsPOISaved,
  fetchSavedListings,
  toggleSaveListing,
  toggleSavePOI,
} from '@/lib/api/saved'
import { fetchVerifiedListingsNearPOI } from '@/lib/api/listings'
import { cachePhotonPOI, type PhotonPOICandidate } from '@/lib/api/geo'
import { createItinerary, fetchUserItineraries, getMidpointPosition, saveItinerary } from '@/lib/api/itinerary'
import { useAuth } from '@/features/auth/useAuth'
import { handleImageError, DEFAULT_IMAGE_FALLBACK } from '@/lib/imageFallback'
import { Badge, Button, Modal, useToast } from '@/components/ui'

interface POIDetailDrawerProps {
  poi: POIMarker
  photonCandidate?: PhotonPOICandidate | null
  onPoiCached?: (cached: POIMarker) => void
  onClose: () => void
}

export function POIDetailDrawer({
  poi,
  photonCandidate,
  onPoiCached,
  onClose,
}: POIDetailDrawerProps) {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedItineraryId, setSelectedItineraryId] = useState<string>('')
  const [selectedDayId, setSelectedDayId] = useState<string>('')
  const [newTripTitle, setNewTripTitle] = useState('')
  const [isAddingToTrip, setIsAddingToTrip] = useState(false)

  const { data: isSaved = false } = useQuery({
    queryKey: ['saved-poi', poi.id],
    queryFn: () => checkIsPOISaved(poi.id),
    enabled: isAuthenticated && !!poi.id && !photonCandidate,
  })

  const { data: nearbyListings = [], isLoading: nearbyLoading } = useQuery({
    queryKey: ['nearby-listings', poi.id, poi.city],
    queryFn: () => fetchVerifiedListingsNearPOI(poi, { limit: 5, radiusKm: 15 }),
    enabled: Boolean(poi.id) && !photonCandidate,
  })

  const { data: savedListings = [] } = useQuery({
    queryKey: ['saved-listings'],
    queryFn: fetchSavedListings,
    enabled: isAuthenticated,
  })

  const savedListingIds = new Set(savedListings.map((s) => s.listing_id))

  const toggleListingMutation = useMutation({
    mutationFn: (listingId: string) => toggleSaveListing(listingId),
    onSuccess: (nowSaved) => {
      queryClient.invalidateQueries({ queryKey: ['saved-listings'] })
      queryClient.invalidateQueries({ queryKey: ['nearby-listings'] })
      toast.success(
        nowSaved
          ? 'Usaha mitra disimpan ke daftar simpanan.'
          : 'Usaha mitra dihapus dari daftar simpanan.'
      )
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui simpanan usaha.')
    },
  })

  const ensurePersistedPoi = async (): Promise<POIMarker> => {
    if (!photonCandidate) return poi
    const cached = await cachePhotonPOI(photonCandidate)
    queryClient.invalidateQueries({ queryKey: ['explore-pois'] })
    queryClient.invalidateQueries({ queryKey: ['pois'] })
    onPoiCached?.(cached)
    return cached
  }

  const { data: userItineraries = [], isLoading: tripsLoading } = useQuery({
    queryKey: ['itineraries'],
    queryFn: fetchUserItineraries,
    enabled: isAuthenticated && showAddModal,
  })

  const saveMutation = useMutation({
    mutationFn: async () => {
      const persisted = await ensurePersistedPoi()
      const nextSaved = await toggleSavePOI(persisted.id)
      return { nextSaved, persistedId: persisted.id }
    },
    onSuccess: ({ nextSaved, persistedId }) => {
      queryClient.invalidateQueries({ queryKey: ['saved-poi', persistedId] })
      queryClient.invalidateQueries({ queryKey: ['saved-pois'] })
      toast.success(
        nextSaved
          ? 'Destinasi disimpan ke daftar simpanan.'
          : 'Destinasi dihapus dari daftar simpanan.'
      )
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Gagal memperbarui simpanan.'
      toast.error(msg)
    },
  })

  const handleBookmarkClick = () => {
    if (!isAuthenticated) {
      toast.info('Masuk terlebih dahulu untuk menyimpan destinasi.')
      navigate(`/auth?redirect=${encodeURIComponent(`/explore?poi=${poi.id}`)}`)
      return
    }
    saveMutation.mutate()
  }

  const handleOpenDirections = () => {
    const dest = poi.address
      ? `${poi.name}, ${poi.address}`
      : `${poi.name}, ${poi.city || 'Indonesia'}`
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`,
      '_blank',
      'noopener,noreferrer'
    )
  }

  const handleShare = async () => {
    const shareUrl = photonCandidate
      ? `${window.location.origin}/explore?q=${encodeURIComponent(poi.name)}`
      : `${window.location.origin}/explore?poi=${poi.id}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      toast.success('Tautan destinasi disalin.')
    } catch {
      toast.info('Salin tautan dari bilah alamat browser.')
    }
  }

  const handleOpenAddModal = () => {
    if (!isAuthenticated) {
      toast.info('Masuk terlebih dahulu untuk menambahkan destinasi ke itinerary.')
      navigate(`/auth?redirect=${encodeURIComponent(`/explore?poi=${poi.id}`)}`)
      return
    }
    setShowAddModal(true)
  }

  const activeTrip =
    userItineraries.find((it) => it.id === selectedItineraryId) ?? userItineraries[0] ?? null
  const activeDay =
    activeTrip?.days.find((d) => d.id === selectedDayId) ?? activeTrip?.days[0] ?? null

  const handleConfirmAddToTrip = async () => {
    setIsAddingToTrip(true)
    try {
      const persistedPoi = await ensurePersistedPoi()
      let targetTrip = activeTrip
      if (!targetTrip) {
        const title = newTripTitle.trim() || `Perjalanan ke ${persistedPoi.city || 'Kota Pilihan'}`
        targetTrip = await createItinerary({
          title,
          description: null,
          city: persistedPoi.city || 'Yogyakarta',
          cities: [persistedPoi.city || 'Yogyakarta'],
          cover_image_url: persistedPoi.cover_image_url,
          visibility: 'private',
          tags: [],
        })
      }

      const targetDay =
        targetTrip.days.find((d) => d.id === activeDay?.id) ?? targetTrip.days[0]
      if (!targetDay) {
        throw new Error('Hari perjalanan tidak ditemukan.')
      }

      const lastItem = targetDay.items[targetDay.items.length - 1]
      const nextPos = getMidpointPosition(lastItem?.position ?? null, null)
      const now = new Date().toISOString()

      const updatedTrip = {
        ...targetTrip,
        days: targetTrip.days.map((day) =>
          day.id === targetDay.id
            ? {
                ...day,
                items: [
                  ...day.items,
                  {
                    id: `new-item-${Date.now()}`,
                    day_id: day.id,
                    position: nextPos,
                    poi_id: persistedPoi.id,
                    poi_snapshot: persistedPoi,
                    title: persistedPoi.name,
                    category: persistedPoi.category,
                    description: persistedPoi.description ?? null,
                    duration_minutes: 60,
                    start_time: '09:00',
                    transit_to_next: null,
                    created_at: now,
                    updated_at: now,
                  },
                ],
              }
            : day
        ),
      }

      const saved = await saveItinerary(updatedTrip)
      await queryClient.invalidateQueries({ queryKey: ['itineraries'] })
      setShowAddModal(false)
      toast.success(`"${persistedPoi.name}" ditambahkan ke ${saved.title}.`)
      navigate(`/itinerary/${saved.id}`)
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Gagal menambahkan destinasi ke itinerary.'
      toast.error(msg)
    } finally {
      setIsAddingToTrip(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-surface-card">
      {/* Sticky Drawer Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-stone-200 bg-surface-card shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 hover:text-stone-900 cursor-pointer"
        >
          <ArrowLeft size={16} strokeWidth={1.75} />
          <span>Kembali ke daftar</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleShare}
            className="w-9 h-9 rounded-full border border-stone-200 hover:bg-stone-100 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Bagikan destinasi"
          >
            <Share2 size={16} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={handleBookmarkClick}
            disabled={saveMutation.isPending}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              isSaved
                ? 'bg-primary-50 border-primary-200 text-primary-700'
                : 'border-stone-200 hover:bg-stone-100 text-stone-700'
            }`}
            aria-label={isSaved ? 'Hapus dari simpanan' : 'Simpan destinasi'}
          >
            <Bookmark
              size={16}
              strokeWidth={1.75}
              className={isSaved ? 'fill-primary-600 text-primary-600' : ''}
            />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto">
        <div className="aspect-[16/10] w-full bg-stone-100 overflow-hidden">
          <img
            src={poi.cover_image_url || DEFAULT_IMAGE_FALLBACK}
            alt={poi.name}
            referrerPolicy="no-referrer"
            onError={handleImageError}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-5 space-y-5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Badge variant="primary">{POI_CATEGORY_LABELS[poi.category]}</Badge>
                {poi.is_verified && (
                  <Badge variant="success">
                    <CheckCircle2 size={11} />
                    <span>Terverifikasi</span>
                  </Badge>
                )}
                {photonCandidate && <Badge variant="default">Sumber: OpenStreetMap</Badge>}
              </div>
              {poi.rating !== null && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-700">
                  <Star size={14} className="text-accent-500 fill-accent-500" />
                  <span>{poi.rating.toFixed(1)}</span>
                </span>
              )}
            </div>

            <h2 className="text-xl font-bold text-stone-900 leading-snug">{poi.name}</h2>
            <p className="inline-flex items-start gap-1.5 text-xs text-stone-500 mt-1.5">
              <MapPin size={14} strokeWidth={1.75} className="shrink-0 mt-0.5 text-primary-600" />
              <span>
                {poi.address
                  ? `${poi.address}, ${poi.city || 'Indonesia'}`
                  : poi.city || 'Indonesia'}
              </span>
            </p>
          </div>

          {/* Primary Actions */}
          <div className="flex gap-2.5">
            <Button
              variant="primary"
              className="flex-1"
              leftIcon={<Plus size={16} strokeWidth={1.75} />}
              onClick={handleOpenAddModal}
            >
              Tambah ke Itinerary
            </Button>
            <Button
              variant="outline"
              leftIcon={<Compass size={16} strokeWidth={1.75} />}
              onClick={handleOpenDirections}
            >
              Rute
            </Button>
          </div>

          {/* Metadata Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-surface-subtle border border-stone-200 p-3">
              <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-1">
                <Clock size={14} strokeWidth={1.75} className="text-primary-600" />
                <span>Jam Kunjungan</span>
              </div>
              <p className="text-xs font-semibold text-stone-900">Sesuai jadwal lokasi</p>
            </div>

            <div className="rounded-xl bg-surface-subtle border border-stone-200 p-3">
              <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-1">
                <Ticket size={14} strokeWidth={1.75} className="text-accent-500" />
                <span>Estimasi Tiket</span>
              </div>
              <p className="text-xs font-semibold text-stone-900">
                {poi.entrance_fee && poi.entrance_fee > 0
                  ? `Rp ${poi.entrance_fee.toLocaleString('id-ID')}`
                  : 'Gratis / Menyesuaikan'}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5 pt-2 border-t border-stone-200">
            <h3 className="text-sm font-semibold text-stone-900">Tentang tempat ini</h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              {poi.description ||
                'Destinasi pilihan lokal yang layak masuk dalam daftar rute perjalananmu di KotaU.'}
            </p>
          </div>

          {/* Nearby Verified Local Community Listings */}
          {!photonCandidate && (
            <div className="space-y-3 pt-3 border-t border-stone-200">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-stone-900 flex items-center gap-1.5">
                  <Store size={15} strokeWidth={1.75} className="text-primary-600" />
                  <span>Rekomendasi Mitra Terdekat</span>
                </h3>
                <span className="text-[11px] text-stone-500">Terverifikasi</span>
              </div>

              {nearbyLoading ? (
                <p className="text-xs text-stone-500">Memuat rekomendasi mitra sekitar...</p>
              ) : nearbyListings.length === 0 ? (
                <p className="text-xs text-stone-500 bg-surface-subtle rounded-xl border border-stone-200 px-3 py-2.5">
                  Belum ada usaha mitra terverifikasi di sekitar lokasi ini.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {nearbyListings.map((listing) => {
                    const isListingSaved = savedListingIds.has(listing.id)
                    const waDigits = listing.contact_whatsapp?.replace(/\D/g, '') || ''
                    return (
                      <div
                        key={listing.id}
                        className="rounded-xl border border-stone-200 bg-surface-subtle p-2.5 flex gap-3 items-start"
                      >
                        <div className="w-14 h-14 rounded-lg bg-stone-100 overflow-hidden shrink-0">
                          <img
                            src={listing.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                            alt={listing.name}
                            referrerPolicy="no-referrer"
                            onError={handleImageError}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <Badge variant="default" className="text-[10px]">
                              {LISTING_TYPE_LABELS[listing.type]}
                            </Badge>
                            <CheckCircle2 size={12} className="text-success shrink-0" />
                            <span className="text-[11px] text-stone-500 ml-auto shrink-0">
                              {listing.distanceKm.toFixed(1)} km
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-stone-900 truncate">
                            {listing.name}
                          </p>
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <span className="text-[11px] font-semibold text-primary-700">
                              {listing.price_from !== null
                                ? `Rp ${listing.price_from.toLocaleString('id-ID')}${
                                    listing.price_unit ? `/${listing.price_unit}` : ''
                                  }`
                                : 'Menyesuaikan'}
                            </span>

                            <div className="flex items-center gap-1.5">
                              {waDigits && (
                                <a
                                  href={`https://wa.me/${waDigits}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 h-7 px-2 rounded-lg bg-white border border-stone-200 hover:bg-stone-100 text-[11px] font-medium text-stone-700"
                                >
                                  <MessageCircle size={11} />
                                  <span>WA</span>
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isAuthenticated) {
                                    toast.info('Masuk terlebih dahulu untuk menyimpan usaha.')
                                    navigate(`/auth?redirect=${encodeURIComponent(`/explore?poi=${poi.id}`)}`)
                                    return
                                  }
                                  toggleListingMutation.mutate(listing.id)
                                }}
                                disabled={toggleListingMutation.isPending}
                                className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                                  isListingSaved
                                    ? 'bg-primary-50 border-primary-200 text-primary-700'
                                    : 'bg-white border-stone-200 text-stone-500 hover:bg-stone-100'
                                }`}
                                aria-label={`Simpan ${listing.name}`}
                              >
                                <Bookmark
                                  size={12}
                                  className={isListingSaved ? 'fill-primary-600 text-primary-600' : ''}
                                />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add to Itinerary Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Tambahkan ke Itinerary"
        description={`Pilih rencana perjalanan untuk ${poi.name}`}
      >
        {tripsLoading ? (
          <p className="text-sm text-stone-500 py-4">Memuat daftar itinerary...</p>
        ) : userItineraries.length > 0 ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-stone-700 block">
                Pilih Itinerary
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {userItineraries.map((trip) => {
                  const selected = activeTrip?.id === trip.id
                  return (
                    <button
                      key={trip.id}
                      type="button"
                      onClick={() => {
                        setSelectedItineraryId(trip.id)
                        setSelectedDayId(trip.days[0]?.id ?? '')
                      }}
                      className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-colors cursor-pointer ${
                        selected
                          ? 'bg-primary-50 border-primary-300 text-primary-900'
                          : 'bg-white border-stone-200 hover:bg-stone-50 text-stone-900'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{trip.title}</p>
                        <p className="text-xs text-stone-500">
                          {trip.city} • {trip.days.length} Hari
                        </p>
                      </div>
                      {selected && <Check size={16} className="text-primary-600 shrink-0" />}
                    </button>
                  )
                })}
              </div>
            </div>

            {activeTrip && activeTrip.days.length > 0 && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-stone-700 block">Pilih Hari</label>
                <div className="flex flex-wrap gap-2">
                  {activeTrip.days.map((day) => {
                    const selected = activeDay?.id === day.id
                    return (
                      <button
                        key={day.id}
                        type="button"
                        onClick={() => setSelectedDayId(day.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-primary-600 text-white border-primary-600'
                            : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                        }`}
                      >
                        Hari {day.day_number}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="flex gap-2.5 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowAddModal(false)}
              >
                Batal
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                isLoading={isAddingToTrip}
                onClick={handleConfirmAddToTrip}
              >
                Tambahkan
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-stone-600">
              Kamu belum memiliki itinerary. Buat rencana perjalanan baru sekarang dan langsung
              masukkan destinasi ini.
            </p>
            <div>
              <label
                htmlFor="new-trip-title"
                className="text-xs font-medium text-stone-700 mb-1.5 block"
              >
                Judul Itinerary Baru
              </label>
              <input
                id="new-trip-title"
                type="text"
                value={newTripTitle}
                onChange={(e) => setNewTripTitle(e.target.value)}
                placeholder={`Perjalanan ke ${poi.city || 'Yogyakarta'}`}
                className="w-full h-10 rounded-xl bg-white border border-stone-300 px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15"
              />
            </div>
            <div className="flex gap-2.5">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowAddModal(false)}
              >
                Batal
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                isLoading={isAddingToTrip}
                onClick={handleConfirmAddToTrip}
              >
                Buat & Tambahkan
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
