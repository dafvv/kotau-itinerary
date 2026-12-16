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
  FilterChip,
  Input,
  Tabs,
  type TabOption,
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

  const unverifiedListingsCount = useMemo(
    () => allListings.filter((l) => !l.is_verified).length,
    [allListings]
  )

  const filteredListings = useMemo(() => {
    if (listingFilter === 'unverified') return allListings.filter((l) => !l.is_verified)
    if (listingFilter === 'verified') return allListings.filter((l) => l.is_verified)
    return allListings
  }, [allListings, listingFilter])

  const subTabs: readonly TabOption<ModerationSubTab>[] = [
    {
      id: 'roles',
      label: 'Pengajuan Peran',
      icon: <ShieldCheck size={14} strokeWidth={1.75} />,
      badge:
        roleStatusFilter === 'pending' && roleRequests.length > 0
          ? roleRequests.length
          : undefined,
    },
    {
      id: 'listings',
      label: 'Moderasi Usaha Mitra',
      icon: <Store size={14} strokeWidth={1.75} />,
      badge: unverifiedListingsCount > 0 ? unverifiedListingsCount : undefined,
    },
  ]

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <Tabs
        tabs={subTabs}
        value={subTab}
        onChange={setSubTab}
        variant="pill"
        ariaLabel="Antrean moderasi"
      />

      {/* Sub-tab 1: Role Requests */}
      {subTab === 'roles' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'pending', label: 'Menunggu', tone: 'butter' },
                { id: 'approved', label: 'Disetujui', tone: 'sage' },
                { id: 'rejected', label: 'Ditolak', tone: 'blush' },
                { id: 'all', label: 'Semua', tone: 'ink' },
              ] as const
            ).map((pill) => (
              <FilterChip
                key={pill.id}
                active={roleStatusFilter === pill.id}
                tone={pill.tone}
                onClick={() => setRoleStatusFilter(pill.id)}
              >
                {pill.label}
              </FilterChip>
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
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant={req.requested_category === 'lc' ? 'sage' : 'lavender'}>
                            {req.requested_category === 'lc' ? 'Mitra Lokal (LC)' : 'Pemda (LG)'}
                          </Badge>
                          <Badge
                            variant={
                              req.status === 'approved'
                                ? 'sage'
                                : req.status === 'rejected'
                                  ? 'blush'
                                  : 'butter'
                            }
                          >
                            {req.status === 'approved'
                              ? 'Disetujui'
                              : req.status === 'rejected'
                                ? 'Ditolak'
                                : 'Menunggu'}
                          </Badge>
                        </div>

                        <h3 className="font-display text-base font-semibold text-ink-900">
                          {req.requested_category === 'lc'
                            ? req.business_name || '-'
                            : req.organization || '-'}
                        </h3>

                        <p className="text-xs text-ink-500">
                          Pemohon:{' '}
                          <span className="font-medium text-ink-800">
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
                          <div className="text-xs text-ink-600 bg-surface-subtle/80 rounded-2xl border border-ink-200/75 p-3 space-y-1 mt-2">
                            {city && (
                              <p>
                                <strong className="text-ink-800">Kota:</strong> {city}
                              </p>
                            )}
                            {contact && (
                              <p>
                                <strong className="text-ink-800">Kontak:</strong> {contact}
                              </p>
                            )}
                            {catatan && (
                              <p>
                                <strong className="text-ink-800">Catatan:</strong> {catatan}
                              </p>
                            )}
                          </div>
                        )}

                        {reviewNote && (
                          <p className="text-xs text-ink-700 pt-1">
                            <strong className="text-ink-900">Catatan tinjauan:</strong> {reviewNote}
                          </p>
                        )}
                      </div>

                      {req.status === 'pending' && (
                        <div className="sm:w-72 space-y-2.5 shrink-0">
                          <Input
                            type="text"
                            aria-label={`Catatan peninjau untuk ${
                              req.requested_category === 'lc'
                                ? req.business_name || 'pengajuan'
                                : req.organization || 'pengajuan'
                            }`}
                            value={reviewNotes[req.id] ?? ''}
                            onChange={(e) =>
                              setReviewNotes((prev) => ({
                                ...prev,
                                [req.id]: e.target.value,
                              }))
                            }
                            placeholder="Catatan peninjau (opsional)..."
                          />
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              pill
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
                              pill
                              className="flex-1 text-pastel-blush-ink border-pastel-blush-border hover:bg-pastel-blush"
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
                { id: 'unverified', label: 'Menunggu Verifikasi', tone: 'butter' },
                { id: 'verified', label: 'Terverifikasi', tone: 'sage' },
                { id: 'all', label: 'Semua', tone: 'ink' },
              ] as const
            ).map((pill) => (
              <FilterChip
                key={pill.id}
                active={listingFilter === pill.id}
                tone={pill.tone}
                onClick={() => setListingFilter(pill.id)}
              >
                {pill.label}
              </FilterChip>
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
                    <div className="w-16 h-16 rounded-2xl bg-surface-subtle overflow-hidden shrink-0 border border-ink-200/70">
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
                        <Badge variant="sky">{LISTING_TYPE_LABELS[listing.type]}</Badge>
                        <Badge variant={listing.is_verified ? 'sage' : 'butter'}>
                          {listing.is_verified ? 'Terverifikasi' : 'Belum Verifikasi'}
                        </Badge>
                        {!listing.is_active && <Badge variant="default">Non-aktif</Badge>}
                      </div>
                      <h3 className="font-display text-sm font-semibold text-ink-900 truncate">
                        {listing.name}
                      </h3>
                      <p className="inline-flex items-center gap-1 text-xs text-ink-500">
                        <MapPin size={12} strokeWidth={1.75} className="shrink-0" />
                        <span className="truncate">
                          {listing.address}, {listing.city}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center flex-wrap gap-2 shrink-0">
                    <Button
                      type="button"
                      variant={listing.is_verified ? 'outline' : 'primary'}
                      size="sm"
                      pill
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
                      variant="pastel"
                      size="sm"
                      pill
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
