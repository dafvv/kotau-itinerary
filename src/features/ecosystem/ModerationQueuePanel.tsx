import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Eye, EyeOff, MapPin, ShieldCheck, Store, XCircle } from 'lucide-react'
import { fetchRoleRequestsQueue, reviewRoleRequest } from '@/lib/api/auth'
import {
  fetchAllListingsForModeration,
  setListingVerified,
  toggleListingActive,
} from '@/lib/api/listings'
import { LISTING_TYPE_LABELS } from '@/types/listing'
import type { RoleRequestStatus } from '@/types/user'
import { handleImageError, DEFAULT_IMAGE_FALLBACK } from '@/lib/imageFallback'
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  useToast,
} from '@/components/ui'

type ModerationSubTab = 'roles' | 'listings'
type ListingVerifyFilter = 'unverified' | 'verified' | 'all'

export function ModerationQueuePanel() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [subTab, setSubTab] = useState<ModerationSubTab>('roles')
  const [roleStatusFilter, setRoleStatusFilter] = useState<RoleRequestStatus | 'all'>('pending')
  const [listingFilter, setListingFilter] = useState<ListingVerifyFilter>('unverified')
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({})

  const {
    data: roleRequests = [],
    isLoading: rolesLoading,
    isError: rolesError,
    refetch: refetchRoles,
  } = useQuery({
    queryKey: ['lg-role-requests', roleStatusFilter],
    queryFn: () => fetchRoleRequestsQueue(roleStatusFilter),
  })

  const {
    data: allListings = [],
    isLoading: listingsLoading,
    isError: listingsError,
    refetch: refetchListings,
  } = useQuery({
    queryKey: ['lg-moderation-listings'],
    queryFn: fetchAllListingsForModeration,
  })

  const reviewMutation = useMutation({
    mutationFn: ({
      requestId,
      decision,
      note,
    }: {
      requestId: string
      decision: 'approved' | 'rejected'
      note?: string
    }) => reviewRoleRequest(requestId, decision, note),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['lg-role-requests'] })
      toast.success(
        updated.status === 'approved'
          ? 'Pengajuan peran disetujui.'
          : 'Pengajuan peran ditolak.'
      )
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memproses pengajuan peran.')
    },
  })

  const verifyListingMutation = useMutation({
    mutationFn: ({ id, isVerified }: { id: string; isVerified: boolean }) =>
      setListingVerified(id, isVerified),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['lg-moderation-listings'] })
      queryClient.invalidateQueries({ queryKey: ['listings'] })
      queryClient.invalidateQueries({ queryKey: ['nearby-listings'] })
      toast.success(
        updated.is_verified
          ? `"${updated.name}" telah diverifikasi.`
          : `Verifikasi "${updated.name}" dicabut.`
      )
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui verifikasi usaha.')
    },
  })

  const toggleListingMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      toggleListingActive(id, isActive),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['lg-moderation-listings'] })
      queryClient.invalidateQueries({ queryKey: ['listings'] })
      queryClient.invalidateQueries({ queryKey: ['nearby-listings'] })
      toast.success(
        updated.is_active ? `"${updated.name}" diaktifkan.` : `"${updated.name}" dinonaktifkan.`
      )
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal mengubah status aktif usaha.')
    },
  })

  const filteredListings = useMemo(() => {
    if (listingFilter === 'unverified') return allListings.filter((l) => !l.is_verified)
    if (listingFilter === 'verified') return allListings.filter((l) => l.is_verified)
    return allListings
  }, [allListings, listingFilter])

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab('roles')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
            subTab === 'roles'
              ? 'bg-primary-600 text-white border-primary-600'
              : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
          }`}
        >
          <ShieldCheck size={14} strokeWidth={1.75} />
          <span>Pengajuan Peran</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('listings')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
            subTab === 'listings'
              ? 'bg-primary-600 text-white border-primary-600'
              : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
          }`}
        >
          <Store size={14} strokeWidth={1.75} />
          <span>Moderasi Usaha Mitra</span>
        </button>
      </div>

      {/* Sub-tab 1: Role Requests */}
      {subTab === 'roles' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'pending', label: 'Menunggu' },
                { id: 'approved', label: 'Disetujui' },
                { id: 'rejected', label: 'Ditolak' },
                { id: 'all', label: 'Semua' },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setRoleStatusFilter(pill.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  roleStatusFilter === pill.id
                    ? 'bg-primary-50 text-primary-800 border-primary-200 font-semibold'
                    : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {rolesLoading ? (
            <div className="space-y-3">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : rolesError ? (
            <ErrorState
              title="Gagal memuat antrean pengajuan"
              message="Terjadi kendala saat mengambil daftar permohonan peran."
              onRetry={() => refetchRoles()}
            />
          ) : roleRequests.length === 0 ? (
            <EmptyState
              icon={<ShieldCheck size={22} strokeWidth={1.75} />}
              title="Antrean pengajuan kosong"
              description="Belum ada permohonan peningkatan peran pada status ini."
            />
          ) : (
            <div className="space-y-3">
              {roleRequests.map((req) => {
                const details = req.details ?? {}
                const city = typeof details.city === 'string' ? details.city : null
                const contact =
                  typeof details.contact === 'string'
                    ? details.contact
                    : typeof details.official_contact === 'string'
                      ? details.official_contact
                      : null
                const catatan = typeof details.catatan === 'string' ? details.catatan : null
                const reviewNote =
                  typeof details.review_note === 'string' ? details.review_note : null

                return (
                  <Card key={req.id} padding="md" className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="primary">
                            {req.requested_category === 'lc' ? 'Mitra Lokal (LC)' : 'Pemda (LG)'}
                          </Badge>
                          <Badge
                            variant={
                              req.status === 'approved'
                                ? 'success'
                                : req.status === 'rejected'
                                  ? 'error'
                                  : 'warning'
                            }
                          >
                            {req.status === 'approved'
                              ? 'Disetujui'
                              : req.status === 'rejected'
                                ? 'Ditolak'
                                : 'Menunggu'}
                          </Badge>
                        </div>

                        <h3 className="text-base font-semibold text-stone-900">
                          {req.requested_category === 'lc'
                            ? req.business_name || '-'
                            : req.organization || '-'}
                        </h3>

                        <p className="text-xs text-stone-500">
                          Pemohon:{' '}
                          <span className="font-medium text-stone-800">
                            {req.applicant?.full_name || req.applicant?.username || 'Pengguna'}
                          </span>{' '}
                          {req.applicant?.username ? `(@${req.applicant.username})` : ''} •{' '}
                          {new Date(req.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>

                        {(city || contact || catatan) && (
                          <div className="text-xs text-stone-600 bg-surface-subtle rounded-xl border border-stone-200 p-2.5 space-y-1 mt-2">
                            {city && (
                              <p>
                                <strong>Kota:</strong> {city}
                              </p>
                            )}
                            {contact && (
                              <p>
                                <strong>Kontak:</strong> {contact}
                              </p>
                            )}
                            {catatan && (
                              <p>
                                <strong>Catatan:</strong> {catatan}
                              </p>
                            )}
                          </div>
                        )}

                        {reviewNote && (
                          <p className="text-xs text-stone-700 pt-1">
                            <strong>Catatan tinjauan:</strong> {reviewNote}
                          </p>
                        )}
                      </div>

                      {req.status === 'pending' && (
                        <div className="sm:w-72 space-y-2 shrink-0">
                          <input
                            type="text"
                            value={reviewNotes[req.id] ?? ''}
                            onChange={(e) =>
                              setReviewNotes((prev) => ({
                                ...prev,
                                [req.id]: e.target.value,
                              }))
                            }
                            placeholder="Catatan peninjau (opsional)..."
                            className="w-full h-9 rounded-xl bg-white border border-stone-300 px-3 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary-600"
                          />
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              className="flex-1"
                              leftIcon={<CheckCircle2 size={14} strokeWidth={1.75} />}
                              isLoading={reviewMutation.isPending}
                              onClick={() =>
                                reviewMutation.mutate({
                                  requestId: req.id,
                                  decision: 'approved',
                                  note: reviewNotes[req.id],
                                })
                              }
                            >
                              Setujui
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="flex-1 text-error border-error/30 hover:bg-error-bg"
                              leftIcon={<XCircle size={14} strokeWidth={1.75} />}
                              isLoading={reviewMutation.isPending}
                              onClick={() =>
                                reviewMutation.mutate({
                                  requestId: req.id,
                                  decision: 'rejected',
                                  note: reviewNotes[req.id],
                                })
                              }
                            >
                              Tolak
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 2: Listings Moderation */}
      {subTab === 'listings' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'unverified', label: 'Menunggu Verifikasi' },
                { id: 'verified', label: 'Terverifikasi' },
                { id: 'all', label: 'Semua' },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setListingFilter(pill.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  listingFilter === pill.id
                    ? 'bg-primary-50 text-primary-800 border-primary-200 font-semibold'
                    : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {listingsLoading ? (
            <div className="space-y-3">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : listingsError ? (
            <ErrorState
              title="Gagal memuat daftar usaha"
              message="Terjadi kendala saat mengambil data usaha untuk moderasi."
              onRetry={() => refetchListings()}
            />
          ) : filteredListings.length === 0 ? (
            <EmptyState
              icon={<Store size={22} strokeWidth={1.75} />}
              title="Tidak ada usaha pada filter ini"
              description="Semua usaha mitra telah ditinjau atau belum ada yang terdaftar."
            />
          ) : (
            <div className="space-y-3">
              {filteredListings.map((listing) => (
                <Card
                  key={listing.id}
                  padding="md"
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-16 h-16 rounded-xl bg-stone-100 overflow-hidden shrink-0">
                      <img
                        src={listing.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                        alt={listing.name}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Badge variant="primary">{LISTING_TYPE_LABELS[listing.type]}</Badge>
                        <Badge variant={listing.is_verified ? 'success' : 'warning'}>
                          {listing.is_verified ? 'Terverifikasi' : 'Belum Verifikasi'}
                        </Badge>
                        {!listing.is_active && <Badge variant="default">Non-aktif</Badge>}
                      </div>
                      <h3 className="text-sm font-semibold text-stone-900 truncate">
                        {listing.name}
                      </h3>
                      <p className="inline-flex items-center gap-1 text-xs text-stone-500">
                        <MapPin size={12} strokeWidth={1.75} />
                        <span>
                          {listing.address}, {listing.city}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant={listing.is_verified ? 'outline' : 'primary'}
                      size="sm"
                      isLoading={verifyListingMutation.isPending}
                      leftIcon={<CheckCircle2 size={14} strokeWidth={1.75} />}
                      onClick={() =>
                        verifyListingMutation.mutate({
                          id: listing.id,
                          isVerified: !listing.is_verified,
                        })
                      }
                    >
                      {listing.is_verified ? 'Batalkan Verifikasi' : 'Verifikasi'}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      isLoading={toggleListingMutation.isPending}
                      leftIcon={
                        listing.is_active ? (
                          <EyeOff size={14} strokeWidth={1.75} />
                        ) : (
                          <Eye size={14} strokeWidth={1.75} />
                        )
                      }
                      onClick={() =>
                        toggleListingMutation.mutate({
                          id: listing.id,
                          isActive: !listing.is_active,
                        })
                      }
                    >
                      {listing.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
