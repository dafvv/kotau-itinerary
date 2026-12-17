import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  Pencil,
  Plus,
  Search,
  Store,
  Trash2,
} from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { deleteListing, fetchMyListings, toggleListingActive } from '@/lib/api/listings'
import { LISTING_TYPE_LABELS, type Listing, type ListingType } from '@/types/listing'
import { handleImageError, DEFAULT_IMAGE_FALLBACK } from '@/lib/imageFallback'
import { ListingFormModal } from '@/features/ecosystem/ListingFormModal'
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  FilterChip,
  Modal,
  Select,
  useToast,
} from '@/components/ui'

type StatusFilter = 'all' | 'active' | 'inactive'

export function DashboardLC() {
  const { isAuthenticated, profile } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [typeFilter, setTypeFilter] = useState<ListingType | 'all'>('all')
  const [editingListing, setEditingListing] = useState<Listing | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [deletingListing, setDeletingListing] = useState<Listing | null>(null)

  const isLC = isAuthenticated && profile?.category === 'lc'

  const {
    data: listings = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['my-listings'],
    queryFn: fetchMyListings,
    enabled: isLC,
  })

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      toggleListingActive(id, isActive),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['my-listings'] })
      queryClient.invalidateQueries({ queryKey: ['listings'] })
      queryClient.invalidateQueries({ queryKey: ['nearby-listings'] })
      toast.success(
        updated.is_active ? `"${updated.name}" diaktifkan kembali.` : `"${updated.name}" dinonaktifkan.`
      )
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui status usaha.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteListing(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-listings'] })
      queryClient.invalidateQueries({ queryKey: ['listings'] })
      queryClient.invalidateQueries({ queryKey: ['nearby-listings'] })
      setDeletingListing(null)
      toast.success('Usaha berhasil dihapus.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus usaha.')
    },
  })

  const filteredListings = useMemo(() => {
    const q = search.trim().toLowerCase()
    return listings.filter((item) => {
      if (statusFilter === 'active' && !item.is_active) return false
      if (statusFilter === 'inactive' && item.is_active) return false
      if (typeFilter !== 'all' && item.type !== typeFilter) return false
      if (q) {
        const hay = `${item.name} ${item.city} ${item.address}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [listings, search, statusFilter, typeFilter])

  const activeCount = useMemo(
    () => listings.filter((l) => l.is_active).length,
    [listings]
  )
  const verifiedCount = useMemo(
    () => listings.filter((l) => l.is_verified).length,
    [listings]
  )
  const totalSaves = useMemo(
    () => listings.reduce((acc, l) => acc + l.save_count, 0),
    [listings]
  )

  if (!isLC) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 py-12">
        <div className="w-12 h-12 rounded-full bg-pastel-blush text-pastel-blush-ink flex items-center justify-center mb-4">
          <Lock size={22} strokeWidth={1.75} />
        </div>
        <h2 className="font-display text-lg font-semibold text-ink-900 mb-1">Akses Terbatas</h2>
        <p className="text-ink-500 text-sm max-w-sm">
          Halaman ini khusus untuk mitra Local Community (LC) terdaftar.
        </p>
        <Link
          to="/account"
          className="mt-5 inline-flex items-center gap-2 h-11 px-5 rounded-[16px] bg-field hover:bg-surface-hover text-sm font-extrabold font-display text-ink-800 transition-colors"
        >
          <ArrowLeft size={15} strokeWidth={1.75} />
          <span>Kembali ke Akun</span>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-8">
      {/* Crest Dark Slate Hero Header Band */}
      <section className="crest-sheet-slate rounded-[32px] sm:rounded-[40px] p-7 sm:p-10 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="min-w-0">
          <Link
            to="/account"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-[14px] bg-white/12 hover:bg-white/20 text-sm font-extrabold font-display text-cream transition-colors mb-5"
          >
            <ArrowLeft size={15} strokeWidth={2} />
            <span>Kembali ke Akun</span>
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-cream tracking-tight leading-[1.02] flex items-center gap-3">
              <span className="w-11 h-11 rounded-[16px] bg-white/12 text-crest-sage flex items-center justify-center shrink-0">
                <Store size={22} strokeWidth={1.85} />
              </span>
              <span>Dashboard Mitra Lokal</span>
            </h1>
            {profile?.is_verified && (
              <Badge variant="sage">
                <CheckCircle2 size={13} />
                <span>Mitra Terverifikasi</span>
              </Badge>
            )}
          </div>
          <p className="text-crest-on-dark text-base mt-2.5 leading-relaxed">
            Kelola daftar usaha lokal Anda agar tampil di detail destinasi KotaU.
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          leftIcon={<Plus size={18} strokeWidth={2} />}
          onClick={() => {
            setEditingListing(null)
            setIsFormOpen(true)
          }}
          className="shrink-0 bg-paper hover:bg-field text-ink-900"
        >
          Tambah Usaha
        </Button>
      </section>

      {/* Bold Pigment KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <Card padding="md" tone="sky" className="rounded-[26px]">
          <p className="text-sm font-extrabold font-display uppercase tracking-wider text-ink-900/75">
            Total Usaha
          </p>
          <p className="font-display text-4xl sm:text-5xl font-black text-ink-900 mt-2 tabular-nums leading-none">
            {listings.length}
          </p>
        </Card>
        <Card padding="md" tone="sage" className="rounded-[26px]">
          <p className="text-sm font-extrabold font-display uppercase tracking-wider text-ink-900/75">
            Aktif Tayang
          </p>
          <p className="font-display text-4xl sm:text-5xl font-black text-ink-900 mt-2 tabular-nums leading-none">
            {activeCount}
          </p>
        </Card>
        <Card padding="md" tone="butter" className="rounded-[26px]">
          <p className="text-sm font-extrabold font-display uppercase tracking-wider text-ink-900/75">
            Simpanan Wisatawan
          </p>
          <p className="font-display text-4xl sm:text-5xl font-black text-ink-900 mt-2 tabular-nums leading-none">
            {totalSaves}
          </p>
        </Card>
        <Card padding="md" tone="coral" className="rounded-[26px]">
          <p className="text-sm font-extrabold font-display uppercase tracking-wider text-ink-900/75">
            Terverifikasi
          </p>
          <p className="font-display text-4xl sm:text-5xl font-black text-ink-900 mt-2 tabular-nums leading-none">
            {verifiedCount}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <Card
        padding="none"
        className="rounded-[26px] p-5 sm:p-6 flex flex-col lg:flex-row items-stretch lg:items-center gap-3.5"
      >
        <div className="flex-1 min-w-0 flex items-center h-12 rounded-[16px] bg-field px-4 focus-within:ring-2 focus-within:ring-primary-600 focus-within:bg-white transition-all duration-150">
          <Search size={16} strokeWidth={1.75} className="text-ink-400 mr-2.5 shrink-0" />
          <input
            type="search"
            aria-label="Cari nama usaha, kota, atau alamat"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama usaha, kota, atau alamat..."
            className="flex-1 min-w-0 bg-transparent text-[15px] text-ink-900 placeholder:text-ink-400 outline-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {(
              [
                { id: 'all', label: 'Semua', tone: 'ink' },
                { id: 'active', label: 'Aktif', tone: 'sage' },
                { id: 'inactive', label: 'Non-aktif', tone: 'butter' },
              ] as const
            ).map((pill) => (
              <FilterChip
                key={pill.id}
                active={statusFilter === pill.id}
                tone={pill.tone}
                onClick={() => setStatusFilter(pill.id)}
              >
                {pill.label}
              </FilterChip>
            ))}
          </div>

          <div className="w-full sm:w-52 shrink-0">
            <Select
              aria-label="Filter kategori usaha"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as ListingType | 'all')}
              className="!rounded-[16px] !text-sm !font-bold"
            >
              <option value="all">Semua Kategori</option>
              {Object.entries(LISTING_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {/* Listings Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : isError ? (
        <ErrorState
          title="Gagal memuat daftar usaha"
          message="Terjadi kendala saat mengambil data usaha milik Anda."
          onRetry={() => refetch()}
        />
      ) : filteredListings.length === 0 ? (
        <EmptyState
          icon={<Store size={22} strokeWidth={1.75} />}
          title={listings.length === 0 ? 'Belum ada usaha terdaftar' : 'Tidak ada usaha yang cocok'}
          description={
            listings.length === 0
              ? 'Daftarkan penginapan, kuliner, atau rental Anda agar tampil di rekomendasi wisata KotaU.'
              : 'Coba ubah filter pencarian atau kategori usaha.'
          }
          action={
            listings.length === 0 ? (
              <Button
                variant="primary"
                pill
                leftIcon={<Plus size={15} strokeWidth={2} />}
                onClick={() => {
                  setEditingListing(null)
                  setIsFormOpen(true)
                }}
              >
                Daftarkan Usaha Pertama
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredListings.map((listing) => (
            <Card key={listing.id} padding="none" className="overflow-hidden flex flex-col">
              <div className="relative aspect-[16/10] w-full bg-surface-subtle overflow-hidden">
                <img
                  src={listing.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                  alt={listing.name}
                  referrerPolicy="no-referrer"
                  onError={handleImageError}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                  <Badge variant={listing.is_active ? 'sage' : 'default'}>
                    {listing.is_active ? 'Aktif' : 'Non-aktif'}
                  </Badge>
                  <Badge variant={listing.is_verified ? 'sky' : 'butter'}>
                    {listing.is_verified ? 'Terverifikasi' : 'Menunggu Verifikasi'}
                  </Badge>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-extrabold font-display text-primary-700 uppercase tracking-wide">
                      {LISTING_TYPE_LABELS[listing.type]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[13px] text-ink-500 tabular-nums">
                      <Bookmark size={13} strokeWidth={1.75} />
                      <span>{listing.save_count}</span>
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-extrabold text-ink-900 line-clamp-1">
                    {listing.name}
                  </h3>

                  <p className="inline-flex items-start gap-1.5 text-[13px] text-ink-600 line-clamp-2">
                    <MapPin size={14} strokeWidth={1.75} className="shrink-0 mt-0.5" />
                    <span>
                      {listing.address}, {listing.city}
                    </span>
                  </p>
                </div>

                <div className="pt-4 border-t border-divider space-y-3.5">
                  <div className="flex items-center justify-between text-[13px] gap-2">
                    <span className="text-ink-500">Harga mulai</span>
                    <span className="font-extrabold text-ink-900 tabular-nums text-right">
                      {listing.price_from !== null
                        ? `Rp ${listing.price_from.toLocaleString('id-ID')}${
                            listing.price_unit ? ` / ${listing.price_unit}` : ''
                          }`
                        : 'Gratis / Menyesuaikan'}
                    </span>
                  </div>

                  <div className="flex items-center flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1 min-w-[84px]"
                      leftIcon={<Pencil size={13} strokeWidth={1.75} />}
                      aria-label={`Edit ${listing.name}`}
                      onClick={() => {
                        setEditingListing(listing)
                        setIsFormOpen(true)
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="pastel"
                      size="sm"
                      isLoading={toggleActiveMutation.isPending}
                      aria-label={
                        listing.is_active
                          ? `Nonaktifkan ${listing.name}`
                          : `Aktifkan ${listing.name}`
                      }
                      leftIcon={
                        listing.is_active ? (
                          <EyeOff size={13} strokeWidth={1.75} />
                        ) : (
                          <Eye size={13} strokeWidth={1.75} />
                        )
                      }
                      onClick={() =>
                        toggleActiveMutation.mutate({
                          id: listing.id,
                          isActive: !listing.is_active,
                        })
                      }
                    >
                      {listing.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </Button>
                    <button
                      type="button"
                      onClick={() => setDeletingListing(listing)}
                      className="w-10 h-10 rounded-[14px] bg-field hover:bg-pastel-blush text-ink-500 hover:text-pastel-blush-ink flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      aria-label={`Hapus ${listing.name}`}
                    >
                      <Trash2 size={15} strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <ListingFormModal
        isOpen={isFormOpen}
        initialListing={editingListing}
        onClose={() => {
          setIsFormOpen(false)
          setEditingListing(null)
        }}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingListing)}
        onClose={() => setDeletingListing(null)}
        title="Hapus Usaha?"
        description="Tindakan ini tidak dapat dibatalkan dan akan menghapus data usaha dari katalog KotaU."
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-700">
            Apakah Anda yakin ingin menghapus{' '}
            <strong className="text-ink-900">{deletingListing?.name}</strong>?
          </p>
          <div className="flex flex-col-reverse sm:flex-row gap-2.5">
            <Button
              type="button"
              variant="outline"
              pill
              className="flex-1"
              onClick={() => setDeletingListing(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              pill
              className="flex-1"
              isLoading={deleteMutation.isPending}
              onClick={() => {
                if (deletingListing) deleteMutation.mutate(deletingListing.id)
              }}
            >
              Ya, Hapus
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
