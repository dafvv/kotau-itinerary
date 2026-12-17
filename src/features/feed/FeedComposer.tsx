import { useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Image, MapPin, Route, Send, X } from 'lucide-react'
import { createPost } from '@/lib/api/feed'
import { fetchUserItineraries } from '@/lib/api/itinerary'
import { fetchPOIs } from '@/lib/api/poi'
import { uploadImageToSupabase } from '@/lib/api/storage'
import { useAuth } from '@/features/auth/useAuth'
import { Button, Card, useToast } from '@/components/ui'

interface FeedComposerProps {
  onPostCreated?: () => void
}

export function FeedComposer({ onPostCreated }: FeedComposerProps) {
  const { profile, user } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [content, setContent] = useState('')
  const [city, setCity] = useState(profile?.location ?? '')
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [selectedItineraryId, setSelectedItineraryId] = useState<string>('')
  const [selectedPoiId, setSelectedPoiId] = useState<string>('')
  const [showItinPicker, setShowItinPicker] = useState(false)
  const [showPoiPicker, setShowPoiPicker] = useState(false)
  const [poiSearch, setPoiSearch] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data: userItineraries = [] } = useQuery({
    queryKey: ['itineraries'],
    queryFn: fetchUserItineraries,
    enabled: showItinPicker,
  })

  const { data: pois = [] } = useQuery({
    queryKey: ['composer-pois'],
    queryFn: () => fetchPOIs(),
    enabled: showPoiPicker,
  })

  const createMutation = useMutation({
    mutationFn: () =>
      createPost({
        content,
        image_urls: imageUrls,
        itinerary_id: selectedItineraryId || null,
        poi_id: selectedPoiId || null,
        city: city.trim() || null,
      }),
    onSuccess: () => {
      setContent('')
      setImageUrls([])
      setSelectedItineraryId('')
      setSelectedPoiId('')
      setShowItinPicker(false)
      setShowPoiPicker(false)
      queryClient.invalidateQueries({ queryKey: ['feed'] })
      toast.success('Cerita perjalanan Anda berhasil dibagikan.')
      onPostCreated?.()
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal membagikan postingan.')
    },
  })

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploading(true)
    try {
      const url = await uploadImageToSupabase(file, 'post-images')
      setImageUrls((prev) => [...prev.slice(0, 3), url])
      toast.success('Foto diunggah.')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah foto.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const displayName =
    profile?.full_name ||
    profile?.username ||
    user?.email?.split('@')[0] ||
    'Traveler'

  const selectedItinerary = userItineraries.find((it) => it.id === selectedItineraryId)
  const selectedPoi = pois.find((p) => p.id === selectedPoiId)
  const filteredPois = useMemo(() => {
    const q = poiSearch.trim().toLowerCase()
    if (!q) return pois.slice(0, 15)
    return pois
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) || (p.city ?? '').toLowerCase().includes(q)
      )
      .slice(0, 20)
  }, [pois, poiSearch])

  return (
    <Card padding="none" className="rounded-[28px] p-6 sm:p-7 shadow-sm">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!content.trim()) return
          createMutation.mutate()
        }}
        className="space-y-4"
      >
        <div className="flex gap-3.5 items-start">
          <div className="w-11 h-11 rounded-full bg-pastel-sky text-pastel-sky-ink font-display font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Bagikan cerita perjalanan, foto kota, atau rute favoritmu..."
            rows={3}
            className="flex-1 rounded-[18px] bg-field crest-hairline p-4 text-[16px] text-ink-900 placeholder:text-ink-400 transition-all duration-150 focus:outline-none focus:bg-paper focus:ring-2 focus:ring-primary-600 resize-none leading-relaxed"
          />
        </div>

        {/* Uploaded Image Previews */}
        {imageUrls.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:pl-14">
            {imageUrls.map((url, idx) => (
              <div
                key={url}
                className="relative aspect-square rounded-[18px] overflow-hidden crest-hairline bg-field"
              >
                <img src={url} alt={`Lampiran ${idx + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrls((prev) => prev.filter((u) => u !== url))}
                  className="absolute top-2 right-2 w-7 h-7 rounded-[10px] bg-ink-900/80 hover:bg-ink-900 text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Hapus foto"
                >
                  <X size={13} strokeWidth={2.2} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Attached Tags */}
        {(selectedItinerary || selectedPoi) && (
          <div className="flex flex-wrap gap-2 sm:pl-14">
            {selectedItinerary && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[12px] bg-pastel-sky text-[13px] font-bold font-display text-pastel-sky-ink">
                <Route size={13} strokeWidth={1.9} />
                <span>{selectedItinerary.title}</span>
                <button
                  type="button"
                  onClick={() => setSelectedItineraryId('')}
                  className="hover:opacity-75 cursor-pointer"
                  aria-label="Hapus tautan rute"
                >
                  <X size={13} />
                </button>
              </span>
            )}
            {selectedPoi && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[12px] bg-pastel-peach text-[13px] font-bold font-display text-pastel-peach-ink">
                <MapPin size={13} strokeWidth={1.9} />
                <span>{selectedPoi.name}</span>
                <button
                  type="button"
                  onClick={() => setSelectedPoiId('')}
                  className="hover:opacity-75 cursor-pointer"
                  aria-label="Hapus lokasi"
                >
                  <X size={13} />
                </button>
              </span>
            )}
          </div>
        )}

        {/* Pickers */}
        {showItinPicker && (
          <div className="sm:ml-14 p-4 rounded-[20px] bg-field crest-hairline space-y-2.5">
            <p className="text-[13px] font-extrabold font-display text-ink-800">Pilih Itinerary:</p>
            {userItineraries.length === 0 ? (
              <p className="text-[13px] text-ink-500">Belum ada itinerary tersimpan.</p>
            ) : (
              <div className="max-h-36 overflow-y-auto space-y-1">
                {userItineraries.map((trip) => (
                  <button
                    key={trip.id}
                    type="button"
                    onClick={() => {
                      setSelectedItineraryId(trip.id)
                      setShowItinPicker(false)
                    }}
                    className="w-full text-left px-3.5 py-2 rounded-[12px] text-[13px] font-medium text-ink-800 hover:bg-pastel-sky hover:text-pastel-sky-ink transition-colors cursor-pointer"
                  >
                    {trip.title} ({trip.city})
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {showPoiPicker && (
          <div className="sm:ml-14 p-4 rounded-[20px] bg-field crest-hairline space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-extrabold font-display text-ink-800">Tandai Lokasi:</p>
              <input
                type="search"
                value={poiSearch}
                onChange={(e) => setPoiSearch(e.target.value)}
                placeholder="Cari tempat..."
                className="h-9 w-48 rounded-[12px] bg-paper crest-hairline px-3 text-[13px] text-ink-800 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-primary-600"
              />
            </div>
            <div className="max-h-36 overflow-y-auto space-y-1">
              {filteredPois.length === 0 ? (
                <p className="text-[13px] text-ink-500 py-1">Lokasi tidak ditemukan.</p>
              ) : (
                filteredPois.map((poi) => (
                  <button
                    key={poi.id}
                    type="button"
                    onClick={() => {
                      setSelectedPoiId(poi.id)
                      if (!city && poi.city) setCity(poi.city)
                      setShowPoiPicker(false)
                    }}
                    className="w-full text-left px-3.5 py-2 rounded-[12px] text-[13px] font-medium text-ink-800 hover:bg-pastel-peach hover:text-pastel-peach-ink transition-colors cursor-pointer"
                  >
                    {poi.name} {poi.city ? `• ${poi.city}` : ''}
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-divider sm:pl-14">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="h-9 px-3.5 rounded-[14px] bg-field hover:bg-surface-hover text-ink-800 text-[13px] font-extrabold font-display inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Image size={14} strokeWidth={1.85} />
              <span>{isUploading ? 'Mengunggah...' : 'Foto'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowItinPicker((v) => !v)
                setShowPoiPicker(false)
              }}
              className={`h-9 px-3.5 rounded-[14px] text-[13px] font-extrabold font-display inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                showItinPicker
                  ? 'bg-pastel-sky text-pastel-sky-ink'
                  : 'bg-field hover:bg-surface-hover text-ink-800'
              }`}
            >
              <Route size={14} strokeWidth={1.85} />
              <span>Tautkan Rute</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPoiPicker((v) => !v)
                setShowItinPicker(false)
              }}
              className={`h-9 px-3.5 rounded-[14px] text-[13px] font-extrabold font-display inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                showPoiPicker
                  ? 'bg-pastel-peach text-pastel-peach-ink'
                  : 'bg-field hover:bg-surface-hover text-ink-800'
              }`}
            >
              <MapPin size={14} strokeWidth={1.85} />
              <span>Lokasi</span>
            </button>

            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Kota..."
              aria-label="Kota perjalanan"
              className="h-9 w-28 rounded-[14px] bg-field crest-hairline px-3 text-[13px] font-medium text-ink-800 placeholder:text-ink-400 transition-colors focus:outline-none focus:bg-paper focus:ring-2 focus:ring-primary-600"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={createMutation.isPending}
            disabled={!content.trim()}
            leftIcon={<Send size={13} strokeWidth={1.85} />}
          >
            Posting
          </Button>
        </div>
      </form>
    </Card>
  )
}
