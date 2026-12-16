import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Calendar,
  MapPin,
  Pencil,
  Plus,
  Route,
  Share2,
  Trash2,
} from 'lucide-react'
import {
  createItinerary,
  deleteItinerary,
  fetchUserItineraries,
  saveItinerary,
} from '@/lib/api/itinerary'
import type { Itinerary, ItineraryVisibility } from '@/types/itinerary'
import { handleImageError, DEFAULT_IMAGE_FALLBACK } from '@/lib/imageFallback'
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  useToast,
} from '@/components/ui'

const VISIBILITY_LABELS: Record<ItineraryVisibility, { label: string; variant: 'default' | 'primary' | 'accent' }> = {
  private: { label: 'Privat', variant: 'default' },
  view_only: { label: 'Publik', variant: 'primary' },
  collaborative: { label: 'Kolaboratif', variant: 'accent' },
}

export function TripsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [city, setCity] = useState('Yogyakarta')
  const [daysCount, setDaysCount] = useState(2)
  const [visibility, setVisibility] = useState<ItineraryVisibility>('private')
  const [tripToDelete, setTripToDelete] = useState<Itinerary | null>(null)
  const [tripToRename, setTripToRename] = useState<Itinerary | null>(null)
  const [renameTitle, setRenameTitle] = useState('')

  const {
    data: itineraries = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['itineraries'],
    queryFn: fetchUserItineraries,
  })

  const createMutation = useMutation({
    mutationFn: async () => {
      const created = await createItinerary({
        title: title.trim() || `Perjalanan ke ${city.trim() || 'Indonesia'}`,
        description: null,
        city: city.trim() || 'Yogyakarta',
        cities: [city.trim() || 'Yogyakarta'],
        cover_image_url: null,
        visibility,
        tags: [],
      })

      if (daysCount > 1) {
        const now = new Date().toISOString()
        const extraDays = Array.from({ length: daysCount - 1 }, (_, i) => ({
          id: `day-${Date.now()}-${i + 2}`,
          itinerary_id: created.id,
          day_number: i + 2,
          title: `Hari ke-${i + 2}`,
          date: null,
          items: [],
          route_line: null,
          created_at: now,
          updated_at: now,
        }))
        return saveItinerary({
          ...created,
          duration_days: daysCount,
          days: [...created.days, ...extraDays],
        })
      }
      return created
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['itineraries'] })
      setIsCreateOpen(false)
      setTitle('')
      setCity('Yogyakarta')
      setDaysCount(2)
      setVisibility('private')
      toast.success(`Itinerary "${created.title}" berhasil dibuat.`)
      navigate(`/itinerary/${created.id}`)
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Gagal membuat itinerary.'
      toast.error(msg)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteItinerary(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['itineraries'] })
      setTripToDelete(null)
      toast.success('Itinerary berhasil dihapus.')
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Gagal menghapus itinerary.'
      toast.error(msg)
    },
  })

  const renameMutation = useMutation({
    mutationFn: async () => {
      if (!tripToRename) throw new Error('Itinerary tidak ditemukan.')
      const clean = renameTitle.trim()
      if (!clean) throw new Error('Judul itinerary tidak boleh kosong.')
      return saveItinerary({ ...tripToRename, title: clean })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['itineraries'] })
      setTripToRename(null)
      setRenameTitle('')
      toast.success('Judul itinerary berhasil diperbarui.')
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Gagal mengubah judul itinerary.'
      toast.error(msg)
    },
  })

  const handleCopyShareLink = async (trip: Itinerary) => {
    const shareUrl = `${window.location.origin}/itinerary/${trip.id}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      toast.success('Tautan itinerary disalin ke papan klip.')
    } catch {
      toast.info('Salin tautan dari bilah alamat setelah membuka itinerary.')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
            Rencana Perjalanan Saya
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Kelola semua jadwal perjalanan, rute harian, dan estimasi anggaranmu.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus size={16} strokeWidth={2} />}
          onClick={() => setIsCreateOpen(true)}
          className="self-start sm:self-auto"
        >
          Buat Itinerary Baru
        </Button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : isError ? (
        <ErrorState
          title="Gagal memuat rencana perjalanan"
          message="Terjadi kesalahan saat mengambil daftar itinerary Anda."
          onRetry={() => refetch()}
        />
      ) : itineraries.length === 0 ? (
        <EmptyState
          icon={<Route size={22} strokeWidth={1.75} />}
          title="Belum ada rencana perjalanan"
          description="Mulai susun itinerary pertamamu dengan memilih kota tujuan dan destinasi favorit."
          action={
            <Button
              variant="primary"
              leftIcon={<Plus size={16} strokeWidth={2} />}
              onClick={() => setIsCreateOpen(true)}
            >
              Buat Itinerary Pertama
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {itineraries.map((trip) => {
            const stopsCount =
              trip.days?.reduce((acc, day) => acc + (day.items?.length ?? 0), 0) ?? 0
            const daysTotal = trip.duration_days || trip.days?.length || 1
            const vis = VISIBILITY_LABELS[trip.visibility] ?? VISIBILITY_LABELS.private
            const editedDate = trip.last_edited_at || trip.updated_at || trip.created_at

            return (
              <Card
                key={trip.id}
                padding="none"
                hoverable
                className="overflow-hidden flex flex-col justify-between"
              >
                <Link to={`/itinerary/${trip.id}`} className="block group">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100 relative">
                    <img
                      src={trip.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                      alt={trip.title}
                      referrerPolicy="no-referrer"
                      onError={handleImageError}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge variant={vis.variant} className="shadow-xs">
                        {vis.label}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-5 pb-3 space-y-2">
                    <h2 className="text-base font-semibold text-stone-900 line-clamp-1 group-hover:text-primary-700 transition-colors">
                      {trip.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} strokeWidth={1.75} className="text-primary-600" />
                        <span>{trip.city || 'Indonesia'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={13} strokeWidth={1.75} />
                        <span>
                          {daysTotal} Hari • {stopsCount} Titik
                        </span>
                      </span>
                    </div>
                    {editedDate && (
                      <p className="text-xs text-stone-400">
                        Diperbarui{' '}
                        {new Date(editedDate).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    )}
                  </div>
                </Link>

                <div className="px-5 py-3 border-t border-stone-200 bg-surface flex items-center justify-between gap-2">
                  <Link
                    to={`/itinerary/${trip.id}`}
                    className="inline-flex items-center justify-center h-9 px-3.5 rounded-xl bg-primary-50 hover:bg-primary-100 text-primary-900 border border-primary-200 text-xs font-semibold transition-colors"
                  >
                    Buka Rencana
                  </Link>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setTripToRename(trip)
                        setRenameTitle(trip.title)
                      }}
                      className="w-9 h-9 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-600 flex items-center justify-center transition-colors cursor-pointer"
                      title="Ubah judul itinerary"
                      aria-label="Ubah judul itinerary"
                    >
                      <Pencil size={15} strokeWidth={1.75} />
                    </button>
                    {trip.visibility !== 'private' && (
                      <button
                        type="button"
                        onClick={() => handleCopyShareLink(trip)}
                        className="w-9 h-9 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-600 flex items-center justify-center transition-colors cursor-pointer"
                        title="Salin tautan berbagi"
                        aria-label="Salin tautan berbagi"
                      >
                        <Share2 size={15} strokeWidth={1.75} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setTripToDelete(trip)}
                      className="w-9 h-9 rounded-xl border border-stone-200 bg-white hover:bg-error-bg hover:border-error/30 text-stone-500 hover:text-error flex items-center justify-center transition-colors cursor-pointer"
                      title="Hapus itinerary"
                      aria-label="Hapus itinerary"
                    >
                      <Trash2 size={15} strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Create Itinerary Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Buat Itinerary Baru"
        description="Siapkan kerangka perjalanan sebelum menyusun titik destinasi."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            createMutation.mutate()
          }}
          className="space-y-4"
        >
          <Input
            id="create-trip-title"
            label="Judul perjalanan"
            placeholder="cth: Akhir Pekan Santai di Yogyakarta"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              id="create-trip-city"
              label="Kota tujuan"
              placeholder="cth: Yogyakarta"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />

            <div>
              <label
                htmlFor="create-trip-days"
                className="text-xs font-medium text-stone-700 mb-1.5 block"
              >
                Durasi (hari)
              </label>
              <input
                id="create-trip-days"
                type="number"
                min={1}
                max={14}
                value={daysCount}
                onChange={(e) =>
                  setDaysCount(Math.max(1, Math.min(14, Number(e.target.value) || 1)))
                }
                className="w-full h-10 rounded-xl bg-white border border-stone-300 px-3.5 text-sm text-stone-900 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="create-trip-visibility"
              className="text-xs font-medium text-stone-700 mb-1.5 block"
            >
              Visibilitas
            </label>
            <select
              id="create-trip-visibility"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as ItineraryVisibility)}
              className="w-full h-10 rounded-xl bg-white border border-stone-300 px-3.5 text-sm text-stone-900 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15 cursor-pointer"
            >
              <option value="private">Privat (hanya saya)</option>
              <option value="view_only">Publik (dapat dilihat semua orang)</option>
              <option value="collaborative">Kolaboratif (dapat diedit bersama)</option>
            </select>
          </div>

          <div className="flex gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setIsCreateOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              isLoading={createMutation.isPending}
              disabled={!title.trim()}
            >
              Buat & Buka
            </Button>
          </div>
        </form>
      </Modal>

      {/* Rename Itinerary Modal */}
      <Modal
        isOpen={!!tripToRename}
        onClose={() => setTripToRename(null)}
        title="Ubah Judul Itinerary"
        description="Perbarui nama rencana perjalananmu."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            renameMutation.mutate()
          }}
          className="space-y-4"
        >
          <Input
            id="rename-trip-title"
            label="Judul baru"
            value={renameTitle}
            onChange={(e) => setRenameTitle(e.target.value)}
            placeholder="cth: Jelajah Kuliner Yogyakarta"
            required
          />
          <div className="flex gap-2.5">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setTripToRename(null)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              isLoading={renameMutation.isPending}
              disabled={!renameTitle.trim()}
            >
              Simpan Judul
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!tripToDelete}
        onClose={() => setTripToDelete(null)}
        title="Hapus Itinerary?"
        description="Tindakan ini tidak dapat dibatalkan. Semua hari dan destinasi di dalam itinerary ini akan dihapus."
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-surface-subtle border border-stone-200">
            <p className="text-sm font-semibold text-stone-900">{tripToDelete?.title}</p>
            <p className="text-xs text-stone-500 mt-0.5">{tripToDelete?.city}</p>
          </div>

          <div className="flex gap-2.5">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setTripToDelete(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="flex-1"
              isLoading={deleteMutation.isPending}
              onClick={() => tripToDelete && deleteMutation.mutate(tripToDelete.id)}
            >
              Ya, Hapus
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
