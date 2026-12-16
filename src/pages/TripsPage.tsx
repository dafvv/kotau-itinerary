import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowUpRight,
  Calendar,
  Eye,
  Lock,
  MapPin,
  Pencil,
  Plus,
  Route,
  Share2,
  Trash2,
  Users,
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
  Select,
  useToast,
} from '@/components/ui'

const VISIBILITY_LABELS: Record<
  ItineraryVisibility,
  { label: string; variant: 'default' | 'sky' | 'sage' }
> = {
  private: { label: 'Privat', variant: 'default' },
  view_only: { label: 'Publik', variant: 'sky' },
  collaborative: { label: 'Kolaboratif', variant: 'sage' },
}

const VISIBILITY_OPTIONS: Array<{
  value: ItineraryVisibility
  title: string
  description: string
  icon: typeof Lock
  activeClass: string
}> = [
  {
    value: 'private',
    title: 'Privat',
    description: 'Hanya kamu yang bisa melihat dan mengubah.',
    icon: Lock,
    activeClass: 'bg-surface-subtle border-ink-400 text-ink-900 ring-2 ring-ink-900/10',
  },
  {
    value: 'view_only',
    title: 'Publik',
    description: 'Siapa saja dengan tautan dapat melihat.',
    icon: Eye,
    activeClass:
      'bg-pastel-sky/75 border-pastel-sky-border text-pastel-sky-ink ring-2 ring-primary-500/15',
  },
  {
    value: 'collaborative',
    title: 'Kolaboratif',
    description: 'Teman seperjalanan bisa ikut mengedit rute.',
    icon: Users,
    activeClass:
      'bg-pastel-sage/75 border-pastel-sage-border text-pastel-sage-ink ring-2 ring-success/15',
  },
]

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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-ink-200/75">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink-900">
            Rencana Perjalanan Saya
          </h1>
          <p className="text-sm sm:text-base text-ink-500 mt-1.5">
            Kelola jadwal perjalanan, rute harian, dan estimasi anggaranmu dalam satu tempat.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          pill
          leftIcon={<Plus size={16} strokeWidth={2.2} />}
          onClick={() => setIsCreateOpen(true)}
          className="self-start sm:self-auto shrink-0"
        >
          Buat Itinerary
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
              pill
              leftIcon={<Plus size={16} strokeWidth={2.2} />}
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
                className="rounded-3xl bg-surface-card border border-ink-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col justify-between"
              >
                <Link to={`/itinerary/${trip.id}`} className="block group">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-surface-subtle relative">
                    <img
                      src={trip.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                      alt={trip.title}
                      referrerPolicy="no-referrer"
                      onError={handleImageError}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge variant={vis.variant} className="shadow-xs backdrop-blur-xs">
                        {vis.label}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-5 pb-3.5 space-y-2">
                    <h2 className="font-display text-base sm:text-lg font-semibold text-ink-900 line-clamp-1 group-hover:text-primary-700 transition-colors">
                      {trip.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} strokeWidth={1.85} className="text-primary-600 shrink-0" />
                        <span>{trip.city || 'Indonesia'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar size={13} strokeWidth={1.85} className="shrink-0" />
                        <span>
                          {daysTotal} Hari • {stopsCount} Titik
                        </span>
                      </span>
                    </div>
                    {editedDate && (
                      <p className="text-xs text-ink-400 tabular-nums">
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

                <div className="px-5 py-3.5 border-t border-ink-200/75 bg-surface-cream flex items-center justify-between gap-2">
                  <Link
                    to={`/itinerary/${trip.id}`}
                    aria-label={`Buka itinerary ${trip.title}`}
                    className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full bg-pastel-sky hover:bg-primary-100 text-pastel-sky-ink border border-pastel-sky-border text-xs font-ui-round font-semibold transition-colors"
                  >
                    <span>Buka</span>
                    <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                  </Link>

                  <div className="flex items-center gap-1.5">
                    {trip.visibility !== 'private' && (
                      <button
                        type="button"
                        onClick={() => handleCopyShareLink(trip)}
                        className="w-9 h-9 rounded-full border border-ink-200/80 bg-surface-card hover:bg-surface-subtle text-ink-600 hover:text-ink-900 flex items-center justify-center transition-colors cursor-pointer"
                        title={`Bagikan tautan ${trip.title}`}
                        aria-label={`Bagikan tautan ${trip.title}`}
                      >
                        <Share2 size={15} strokeWidth={1.85} aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setTripToRename(trip)
                        setRenameTitle(trip.title)
                      }}
                      className="w-9 h-9 rounded-full border border-ink-200/80 bg-surface-card hover:bg-surface-subtle text-ink-600 hover:text-ink-900 flex items-center justify-center transition-colors cursor-pointer"
                      title={`Ubah judul ${trip.title}`}
                      aria-label={`Ubah judul ${trip.title}`}
                    >
                      <Pencil size={15} strokeWidth={1.85} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setTripToDelete(trip)}
                      className="w-9 h-9 rounded-full border border-ink-200/80 bg-surface-card hover:bg-pastel-blush hover:border-pastel-blush-border text-ink-500 hover:text-error flex items-center justify-center transition-colors cursor-pointer"
                      title={`Hapus ${trip.title}`}
                      aria-label={`Hapus ${trip.title}`}
                    >
                      <Trash2 size={15} strokeWidth={1.85} aria-hidden="true" />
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

            <Select
              id="create-trip-days"
              label="Durasi perjalanan"
              value={String(daysCount)}
              onChange={(e) =>
                setDaysCount(Math.max(1, Math.min(14, Number(e.target.value) || 1)))
              }
            >
              {Array.from({ length: 14 }, (_, idx) => idx + 1).map((dayNum) => (
                <option key={dayNum} value={dayNum}>
                  {dayNum} Hari
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium font-ui-round text-ink-700 block">
              Visibilitas
            </span>
            <div
              role="radiogroup"
              aria-label="Pilih visibilitas itinerary"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2"
            >
              {VISIBILITY_OPTIONS.map((opt) => {
                const Icon = opt.icon
                const selected = visibility === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setVisibility(opt.value)}
                    className={`rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                      selected
                        ? opt.activeClass
                        : 'bg-surface-card border-ink-200/80 text-ink-700 hover:bg-surface-subtle/60'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-ui-round font-semibold">
                      <Icon size={14} strokeWidth={1.9} aria-hidden="true" />
                      <span>{opt.title}</span>
                    </div>
                    <p className="text-[11px] opacity-80 mt-1 leading-snug">{opt.description}</p>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              pill
              className="flex-1"
              onClick={() => setIsCreateOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              pill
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
          <div className="flex gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              pill
              className="flex-1"
              onClick={() => setTripToRename(null)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              pill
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
          <div className="p-3.5 rounded-2xl bg-pastel-blush/60 border border-pastel-blush-border">
            <p className="font-display text-sm font-semibold text-ink-900">
              {tripToDelete?.title}
            </p>
            <p className="text-xs text-ink-600 mt-0.5">{tripToDelete?.city}</p>
          </div>

          <div className="flex gap-2.5">
            <Button
              type="button"
              variant="outline"
              pill
              className="flex-1"
              onClick={() => setTripToDelete(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              pill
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
