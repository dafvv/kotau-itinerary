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
    <Card padding="md" className="shadow-sm">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!content.trim()) return
          createMutation.mutate()
        }}
        className="space-y-3.5"
      >
        <div className="flex gap-3 items-start">
          <div className="w-10 h-10 rounded-full bg-pastel-sky border border-pastel-sky-border text-pastel-sky-ink font-semibold text-sm flex items-center justify-center shrink-0 overflow-hidden">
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
            className="flex-1 rounded-2xl bg-surface-subtle/70 border border-ink-200 p-3.5 text-sm text-ink-900 placeholder:text-ink-400 transition-all duration-150 focus:outline-none focus:bg-surface-card focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12 resize-none"
          />
        </div>

        {/* Uploaded Image Previews */}
        {imageUrls.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:pl-13">
            {imageUrls.map((url, idx) => (
              <div
                key={url}
                className="relative aspect-square rounded-2xl overflow-hidden border border-ink-200/80 bg-surface-subtle"
              >
                <img src={url} alt={`Lampiran ${idx + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrls((prev) => prev.filter((u) => u !== url))}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-ink-900/75 hover:bg-ink-900 text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Hapus foto"
                >
                  <X size={12} strokeWidth={2.2} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Attached Tags */}
        {(selectedItinerary || selectedPoi) && (
          <div className="flex flex-wrap gap-2 sm:pl-13">
            {selectedItinerary && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pastel-sky border border-pastel-sky-border text-xs font-medium font-ui-round text-pastel-sky-ink">
                <Route size={12} strokeWidth={1.9} />
                <span>{selectedItinerary.title}</span>
                <button
                  type="button"
                  onClick={() => setSelectedItineraryId('')}
                  className="hover:opacity-75 cursor-pointer"
                  aria-label="Hapus tautan rute"
                >
                  <X size={12} />
                </button>
              </span>
            )}
            {selectedPoi && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pastel-peach border border-pastel-peach-border text-xs font-medium font-ui-round text-pastel-peach-ink">
                <MapPin size={12} strokeWidth={1.9} />
                <span>{selectedPoi.name}</span>
                <button
                  type="button"
                  onClick={() => setSelectedPoiId('')}
                  className="hover:opacity-75 cursor-pointer"
                  aria-label="Hapus lokasi"
                >
                  <X size={12} />
                </button>
              </span>
            )}
          </div>
        )}

        {/* Pickers */}
        {showItinPicker && (
          <div className="sm:ml-13 p-3.5 rounded-2xl bg-surface-cream border border-ink-200/80 space-y-2">
            <p className="text-xs font-semibold font-ui-round text-ink-700">Pilih Itinerary:</p>
            {userItineraries.length === 0 ? (
              <p className="text-xs text-ink-500">Belum ada itinerary tersimpan.</p>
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
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-ink-800 hover:bg-pastel-sky/50 transition-colors cursor-pointer"
                  >
                    {trip.title} ({trip.city})
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {showPoiPicker && (
          <div className="sm:ml-13 p-3.5 rounded-2xl bg-surface-cream border border-ink-200/80 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold font-ui-round text-ink-700">Tandai Lokasi:</p>
              <input
                type="search"
                value={poiSearch}
                onChange={(e) => setPoiSearch(e.target.value)}
                placeholder="Cari tempat..."
                className="h-8 w-44 rounded-full bg-surface-card border border-ink-200 px-3 text-xs text-ink-800 placeholder:text-ink-400 focus:outline-none focus:border-primary-500"
              />
            </div>
            <div className="max-h-36 overflow-y-auto space-y-1">
              {filteredPois.length === 0 ? (
                <p className="text-xs text-ink-500 py-1">Lokasi tidak ditemukan.</p>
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
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-ink-800 hover:bg-pastel-peach/45 transition-colors cursor-pointer"
                  >
                    {poi.name} {poi.city ? `• ${poi.city}` : ''}
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-ink-200/70 sm:pl-13">
          <div className="flex flex-wrap items-center gap-1.5">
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
              className="h-8 px-3 rounded-full bg-surface-subtle/80 hover:bg-surface-hover border border-ink-200/70 text-ink-700 text-xs font-medium font-ui-round inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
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
              className={`h-8 px-3 rounded-full border text-xs font-medium font-ui-round inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                showItinPicker
                  ? 'bg-pastel-sky border-pastel-sky-border text-pastel-sky-ink'
                  : 'bg-surface-subtle/80 hover:bg-surface-hover border-ink-200/70 text-ink-700'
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
              className={`h-8 px-3 rounded-full border text-xs font-medium font-ui-round inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                showPoiPicker
                  ? 'bg-pastel-peach border-pastel-peach-border text-pastel-peach-ink'
                  : 'bg-surface-subtle/80 hover:bg-surface-hover border-ink-200/70 text-ink-700'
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
              className="h-8 w-28 rounded-full bg-surface-subtle/70 border border-ink-200 px-3 text-xs text-ink-800 placeholder:text-ink-400 transition-colors focus:outline-none focus:bg-surface-card focus:border-primary-500"
            />
          </div>

          <Button
            type="submit"
            pill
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
