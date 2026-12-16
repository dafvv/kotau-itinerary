import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Bookmark,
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
import type { POICategory, POIMarker } from '@/types/poi'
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
import { Badge, Button, Input, Modal, Select, useToast, type BadgeVariant } from '@/components/ui'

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
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-ink-200/70 bg-surface-card/95 backdrop-blur-md shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-full bg-surface-subtle hover:bg-surface-hover text-xs font-ui-round font-semibold text-ink-800 transition-colors cursor-pointer"
        >
          <ArrowLeft size={15} strokeWidth={2} />
          <span>Kembali</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleShare}
            className="w-9 h-9 rounded-full border border-ink-200/80 bg-surface-card hover:bg-surface-subtle text-ink-700 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Bagikan destinasi"
          >
            <Share2 size={15} strokeWidth={1.85} />
          </button>
          <button
            type="button"
            onClick={handleBookmarkClick}
            disabled={saveMutation.isPending}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              isSaved
                ? 'bg-pastel-butter border-pastel-butter-border text-pastel-butter-ink'
                : 'border-ink-200/80 bg-surface-card hover:bg-surface-subtle text-ink-700'
            }`}
            aria-label={isSaved ? 'Hapus dari simpanan' : 'Simpan destinasi'}
          >
            <Bookmark
              size={15}
              strokeWidth={1.85}
              className={isSaved ? 'fill-amber-500 text-amber-600' : ''}
            />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 pt-4">
          <div className="aspect-[16/10] w-full rounded-3xl bg-surface-subtle overflow-hidden border border-ink-200/60 shadow-xs">
            <img
              src={poi.cover_image_url || DEFAULT_IMAGE_FALLBACK}
              alt={poi.name}
              referrerPolicy="no-referrer"
              onError={handleImageError}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Badge variant={CATEGORY_BADGE_VARIANTS[poi.category]}>
                  {POI_CATEGORY_LABELS[poi.category]}
                </Badge>
                {poi.is_verified && (
                  <Badge variant="sage">
                    <CheckCircle2 size={11} />
                    <span>Terverifikasi</span>
                  </Badge>
                )}
                {photonCandidate && <Badge variant="sky">Sumber: OpenStreetMap</Badge>}
              </div>
              {poi.rating !== null && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-ink-800 shrink-0">
                  <Star size={14} className="text-amber-500 fill-amber-400" />
                  <span>{poi.rating.toFixed(1)}</span>
                </span>
              )}
            </div>

            <h2 className="font-display text-xl font-bold text-ink-900 leading-snug">{poi.name}</h2>
            <p className="inline-flex items-start gap-1.5 text-xs text-ink-500 mt-1.5 leading-relaxed">
              <MapPin size={14} strokeWidth={1.85} className="shrink-0 mt-0.5 text-primary-600" />
              <span>
                {poi.address
                  ? `${poi.address}, ${poi.city || 'Indonesia'}`
                  : poi.city || 'Indonesia'}
              </span>
            </p>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              variant="primary"
              pill
              className="flex-1"
              leftIcon={<Plus size={16} strokeWidth={2} />}
              onClick={handleOpenAddModal}
            >
              Tambahkan ke Itinerary
            </Button>
            <Button
              variant="outline"
              pill
              leftIcon={<Compass size={15} strokeWidth={1.85} />}
              onClick={handleOpenDirections}
            >
              Buka di Google Maps
            </Button>
          </div>

          {/* Metadata Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-surface-cream border border-ink-200/75 p-3">
              <div className="flex items-center gap-1.5 text-xs text-ink-500 mb-1">
                <Clock size={14} strokeWidth={1.85} className="text-primary-600" />
                <span>Jam Kunjungan</span>
              </div>
              <p className="text-xs font-semibold text-ink-900">Sesuai jadwal lokasi</p>
            </div>

            <div className="rounded-2xl bg-surface-cream border border-ink-200/75 p-3">
              <div className="flex items-center gap-1.5 text-xs text-ink-500 mb-1">
                <Ticket size={14} strokeWidth={1.85} className="text-accent-500" />
                <span>Estimasi Tiket</span>
              </div>
              <p className="inline-flex items-center rounded-full bg-pastel-sky/75 text-pastel-sky-ink border border-pastel-sky-border/70 px-2.5 py-0.5 text-xs font-semibold tabular-nums">
                {poi.entrance_fee && poi.entrance_fee > 0
                  ? `Rp ${poi.entrance_fee.toLocaleString('id-ID')}`
                  : 'Gratis'}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5 pt-3 border-t border-ink-200/70">
            <h3 className="font-display text-sm font-bold text-ink-900">Tentang tempat ini</h3>
            <p className="text-sm text-ink-600 leading-relaxed">
              {poi.description ||
                'Destinasi pilihan lokal yang layak masuk dalam daftar rute perjalananmu di KotaU.'}
            </p>
          </div>

          {/* Nearby Verified Local Community Listings */}
          {!photonCandidate && (
            <div className="space-y-3 pt-3 border-t border-ink-200/70">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-ink-900 flex items-center gap-1.5">
                  <Store size={15} strokeWidth={1.85} className="text-primary-600" />
                  <span>Usaha Mitra Terdekat</span>
                </h3>
                <Badge variant="sage" className="text-[11px]">
                  Terverifikasi
                </Badge>
              </div>

              {nearbyLoading ? (
                <p className="text-xs text-ink-500">Memuat rekomendasi mitra sekitar...</p>
              ) : nearbyListings.length === 0 ? (
                <p className="text-xs text-ink-500 bg-surface-cream rounded-2xl border border-ink-200/75 px-3.5 py-3">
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
                        className="rounded-2xl bg-surface-cream border border-ink-200/75 p-3 flex gap-3 items-start"
                      >
                        <div className="w-14 h-14 rounded-xl bg-surface-subtle overflow-hidden shrink-0">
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
                            <span className="text-[11px] font-medium tabular-nums text-ink-500 ml-auto shrink-0">
                              {listing.distanceKm.toFixed(1)} km
                            </span>
                          </div>
                          <p className="font-display text-xs font-bold text-ink-900 truncate">
                            {listing.name}
                          </p>
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <span className="text-[11px] font-semibold tabular-nums text-primary-700">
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
                                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-pastel-sage/75 border border-pastel-sage-border hover:bg-pastel-sage text-[11px] font-ui-round font-semibold text-pastel-sage-ink transition-colors"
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
                                className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                                  isListingSaved
                                    ? 'bg-pastel-butter border-pastel-butter-border text-pastel-butter-ink'
                                    : 'bg-surface-card border-ink-200/80 text-ink-500 hover:bg-surface-subtle'
                                }`}
                                aria-label={`Simpan ${listing.name}`}
                              >
                                <Bookmark
                                  size={12}
                                  className={isListingSaved ? 'fill-amber-500 text-amber-600' : ''}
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
          <p className="text-sm text-ink-500 py-4">Memuat daftar itinerary...</p>
        ) : userItineraries.length > 0 ? (
          <div className="space-y-4">
            <Select
              id="select-itinerary-trip"
              label="Pilih Itinerary"
              value={activeTrip?.id ?? ''}
              onChange={(e) => {
                const nextTrip = userItineraries.find((it) => it.id === e.target.value)
                setSelectedItineraryId(e.target.value)
                setSelectedDayId(nextTrip?.days[0]?.id ?? '')
              }}
            >
              {userItineraries.map((trip) => (
                <option key={trip.id} value={trip.id}>
                  {trip.title} ({trip.city} • {trip.days.length} Hari)
                </option>
              ))}
            </Select>

            {activeTrip && activeTrip.days.length > 0 && (
              <Select
                id="select-itinerary-day"
                label="Pilih Hari"
                value={activeDay?.id ?? ''}
                onChange={(e) => setSelectedDayId(e.target.value)}
              >
                {activeTrip.days.map((day) => (
                  <option key={day.id} value={day.id}>
                    Hari {day.day_number}
                  </option>
                ))}
              </Select>
            )}

            <div className="flex gap-2.5 pt-2">
              <Button
                variant="outline"
                pill
                className="flex-1"
                onClick={() => setShowAddModal(false)}
              >
                Batal
              </Button>
              <Button
                variant="primary"
                pill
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
            <p className="text-sm text-ink-600 leading-relaxed">
              Kamu belum memiliki itinerary. Buat rencana perjalanan baru sekarang dan langsung
              masukkan destinasi ini.
            </p>
            <Input
              id="new-trip-title"
              label="Judul Itinerary Baru"
              type="text"
              value={newTripTitle}
              onChange={(e) => setNewTripTitle(e.target.value)}
              placeholder={`Perjalanan ke ${poi.city || 'Yogyakarta'}`}
            />
            <div className="flex gap-2.5 pt-1">
              <Button
                variant="outline"
                pill
                className="flex-1"
                onClick={() => setShowAddModal(false)}
              >
                Batal
              </Button>
              <Button
                variant="primary"
                pill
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
