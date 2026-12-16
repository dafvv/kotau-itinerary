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
  Modal,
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
  const totalSaves = useMemo(
    () => listings.reduce((acc, l) => acc + l.save_count, 0),
    [listings]
  )

  if (!isLC) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 py-12">
        <div className="w-12 h-12 rounded-full bg-error-bg text-error flex items-center justify-center mb-4">
          <Lock size={22} strokeWidth={1.75} />
        </div>
        <h2 className="text-lg font-semibold text-stone-900 mb-1">Akses Terbatas</h2>
        <p className="text-stone-500 text-sm max-w-sm">
          Halaman ini khusus untuk mitra Local Community (LC) terdaftar.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <Card
        padding="lg"
        className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
      >
        <div>
          <Link
            to="/account"
            className="text-xs font-medium text-stone-500 hover:text-stone-900 inline-flex items-center gap-1 mb-2"
          >
            <ArrowLeft size={14} strokeWidth={1.75} />
            <span>Kembali ke Akun</span>
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold text-stone-900 flex items-center gap-2">
              <Store className="text-primary-600" size={22} strokeWidth={1.75} />
              <span>Dashboard Mitra Lokal</span>
            </h1>
            {profile?.is_verified && (
              <Badge variant="success">
                <CheckCircle2 size={12} />
                <span>Mitra Terverifikasi</span>
              </Badge>
            )}
          </div>
          <p className="text-stone-500 text-sm mt-1">
            Kelola daftar usaha lokal Anda agar tampil di detail destinasi KotaU.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus size={16} strokeWidth={2} />}
          onClick={() => {
            setEditingListing(null)
            setIsFormOpen(true)
          }}
        >
          Tambah Usaha
        </Button>
      </Card>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card padding="md">
          <p className="text-xs font-medium text-stone-500">Total Usaha</p>
          <p className="text-2xl font-bold text-stone-900 mt-1">{listings.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-xs font-medium text-stone-500">Aktif Tayang</p>
          <p className="text-2xl font-bold text-primary-700 mt-1">{activeCount}</p>
        </Card>
        <Card padding="md">
          <p className="text-xs font-medium text-stone-500">Total Simpanan Wisatawan</p>
          <p className="text-2xl font-bold text-accent-600 mt-1">{totalSaves}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card padding="md" className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex-1 flex items-center h-10 rounded-xl bg-white border border-stone-300 px-3 focus-within:border-primary-600">
          <Search size={15} strokeWidth={1.75} className="text-stone-400 mr-2 shrink-0" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama usaha, kota, atau alamat..."
            className="flex-1 bg-transparent text-sm text-stone-900 placeholder:text-stone-400 outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'active', label: 'Aktif' },
              { id: 'inactive', label: 'Non-aktif' },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setStatusFilter(pill.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                statusFilter === pill.id
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as ListingType | 'all')}
          className="h-10 rounded-xl bg-white border border-stone-300 px-3 text-xs font-medium text-stone-800 outline-none focus:border-primary-600 cursor-pointer"
        >
          <option value="all">Semua Kategori</option>
          {Object.entries(LISTING_TYPE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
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
              <div className="relative aspect-[16/10] w-full bg-stone-100 overflow-hidden">
                <img
                  src={listing.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                  alt={listing.name}
                  referrerPolicy="no-referrer"
                  onError={handleImageError}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                  <Badge variant={listing.is_active ? 'success' : 'default'}>
                    {listing.is_active ? 'Aktif' : 'Non-aktif'}
                  </Badge>
                  <Badge variant={listing.is_verified ? 'primary' : 'warning'}>
                    {listing.is_verified ? 'Terverifikasi' : 'Menunggu Verifikasi'}
                  </Badge>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-primary-700 uppercase tracking-wide">
                      {LISTING_TYPE_LABELS[listing.type]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-stone-500">
                      <Bookmark size={12} strokeWidth={1.75} />
                      <span>{listing.save_count}</span>
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-stone-900 line-clamp-1">
                    {listing.name}
                  </h3>

                  <p className="inline-flex items-start gap-1 text-xs text-stone-500 line-clamp-2">
                    <MapPin size={13} strokeWidth={1.75} className="shrink-0 mt-0.5" />
                    <span>
                      {listing.address}, {listing.city}
                    </span>
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-200 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-stone-500">Harga mulai</span>
                    <span className="font-semibold text-stone-900">
                      {listing.price_from !== null
                        ? `Rp ${listing.price_from.toLocaleString('id-ID')}${
                            listing.price_unit ? ` / ${listing.price_unit}` : ''
                          }`
                        : 'Gratis / Menyesuaikan'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      leftIcon={<Pencil size={13} strokeWidth={1.75} />}
                      onClick={() => {
                        setEditingListing(listing)
                        setIsFormOpen(true)
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      isLoading={toggleActiveMutation.isPending}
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
                      className="w-9 h-9 rounded-xl border border-stone-200 hover:bg-error-bg text-stone-400 hover:text-error flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      aria-label={`Hapus ${listing.name}`}
                    >
                      <Trash2 size={14} strokeWidth={1.75} />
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
          <p className="text-sm text-stone-700">
            Apakah Anda yakin ingin menghapus{' '}
            <strong className="text-stone-900">{deletingListing?.name}</strong>?
          </p>
          <div className="flex gap-2.5">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setDeletingListing(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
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
