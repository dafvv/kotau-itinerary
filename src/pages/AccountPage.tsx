import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Bookmark,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Store,
  Trash2,
  User,
} from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import {
  fetchMyRoleRequests,
  requestRoleUpgrade,
  updateProfile,
} from '@/lib/api/auth'
import {
  fetchSavedListings,
  fetchSavedPOIs,
  toggleSaveListing,
  toggleSavePOI,
} from '@/lib/api/saved'
import { uploadImageToSupabase } from '@/lib/api/storage'
import { LISTING_TYPE_LABELS, type ListingType } from '@/types/listing'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { USER_CATEGORY_LABELS } from '@/types/user'
import { handleImageError, DEFAULT_IMAGE_FALLBACK } from '@/lib/imageFallback'
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Input,
  Select,
  Tabs,
  type TabOption,
  useToast,
} from '@/components/ui'

type AccountTab = 'profile' | 'saved' | 'role'

const ACCOUNT_TABS: readonly TabOption<AccountTab>[] = [
  { id: 'profile', label: 'Profil', icon: <User size={15} strokeWidth={1.75} /> },
  { id: 'saved', label: 'Tersimpan', icon: <Bookmark size={15} strokeWidth={1.75} /> },
  { id: 'role', label: 'Peran & Ekosistem', icon: <ShieldCheck size={15} strokeWidth={1.75} /> },
]

export function AccountPage() {
  const { profile, user, refreshProfile } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [activeTab, setActiveTab] = useState<AccountTab>('profile')
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const avatarInputRef = useRef<HTMLInputElement>(null)

  const [requestedCategory, setRequestedCategory] = useState<'lc' | 'lg'>('lc')
  const [businessName, setBusinessName] = useState('')
  const [businessType, setBusinessType] = useState<ListingType>('accommodation')
  const [organization, setOrganization] = useState('')
  const [roleCity, setRoleCity] = useState('')
  const [roleContact, setRoleContact] = useState('')
  const [roleNotes, setRoleNotes] = useState('')
  const [roleFormError, setRoleFormError] = useState<string | null>(null)

  const {
    data: savedPOIs = [],
    isLoading: savedLoading,
    isError: savedError,
    refetch: refetchSaved,
  } = useQuery({
    queryKey: ['saved-pois'],
    queryFn: fetchSavedPOIs,
    enabled: activeTab === 'saved',
  })

  const {
    data: savedListings = [],
    isLoading: savedListingsLoading,
    isError: savedListingsError,
    refetch: refetchSavedListings,
  } = useQuery({
    queryKey: ['saved-listings'],
    queryFn: fetchSavedListings,
    enabled: activeTab === 'saved',
  })

  const {
    data: roleRequests = [],
    isLoading: roleRequestsLoading,
    isError: roleRequestsError,
    refetch: refetchRoleRequests,
  } = useQuery({
    queryKey: ['my-role-requests'],
    queryFn: fetchMyRoleRequests,
    enabled: activeTab === 'role',
  })

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !profile?.id) return

    setIsUploadingAvatar(true)
    try {
      const avatarUrl = await uploadImageToSupabase(file, 'avatars')
      await updateProfile(profile.id, { avatar_url: avatarUrl })
      await refreshProfile()
      toast.success('Foto profil diperbarui.')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah foto profil.')
    } finally {
      setIsUploadingAvatar(false)
      if (avatarInputRef.current) avatarInputRef.current.value = ''
    }
  }

  const unsaveMutation = useMutation({
    mutationFn: (poiId: string) => toggleSavePOI(poiId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-pois'] })
      toast.success('Destinasi dihapus dari daftar simpanan.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus simpanan.')
    },
  })

  const unsaveListingMutation = useMutation({
    mutationFn: (listingId: string) => toggleSaveListing(listingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-listings'] })
      toast.success('Usaha mitra dihapus dari daftar simpanan.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus simpanan usaha.')
    },
  })

  const roleRequestMutation = useMutation({
    mutationFn: async () => {
      setRoleFormError(null)
      if (requestedCategory === 'lc') {
        if (businessName.trim().length < 2) {
          throw new Error('Nama usaha atau komunitas lokal minimal 2 karakter.')
        }
        if (roleCity.trim().length < 2) {
          throw new Error('Kota operasional wajib diisi.')
        }
        if (roleContact.trim().length < 6) {
          throw new Error('Nomor WhatsApp atau telepon resmi wajib diisi.')
        }
      } else {
        if (organization.trim().length < 2) {
          throw new Error('Nama instansi atau dinas minimal 2 karakter.')
        }
        if (roleCity.trim().length < 2) {
          throw new Error('Kota atau kabupaten wajib diisi.')
        }
        if (roleContact.trim().length < 4) {
          throw new Error('Email atau kontak resmi instansi wajib diisi.')
        }
      }

      const details: Record<string, unknown> =
        requestedCategory === 'lc'
          ? {
              business_type: businessType,
              city: roleCity.trim(),
              contact: roleContact.trim(),
              ...(roleNotes.trim() ? { catatan: roleNotes.trim() } : {}),
            }
          : {
              city: roleCity.trim(),
              official_contact: roleContact.trim(),
              ...(roleNotes.trim() ? { catatan: roleNotes.trim() } : {}),
            }

      return requestRoleUpgrade({
        requestedCategory,
        businessName: requestedCategory === 'lc' ? businessName.trim() : undefined,
        organization: requestedCategory === 'lg' ? organization.trim() : undefined,
        details,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-role-requests'] })
      setBusinessName('')
      setOrganization('')
      setRoleCity('')
      setRoleContact('')
      setRoleNotes('')
      setRoleFormError(null)
      toast.success('Pengajuan verifikasi peran berhasil dikirim.')
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Gagal mengirim pengajuan.'
      setRoleFormError(msg)
      toast.error(msg)
    },
  })

  const hasPendingRequest = roleRequests.some((r) => r.status === 'pending')

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Pengguna'
  const username = profile?.username || 'pengguna'

  const roleBadgeVariant =
    profile?.category === 'lc' ? 'sage' : profile?.category === 'lg' ? 'lavender' : 'sky'

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-ink-200/80">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 tracking-tight">
            Pengaturan Akun
          </h1>
          <p className="text-sm text-ink-500 mt-1">
            Kelola informasi profil, destinasi tersimpan, dan verifikasi peran ekosistem.
          </p>
        </div>

        <Link
          to={`/profile/${username}`}
          className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-surface-card hover:bg-surface-subtle border border-ink-200/90 text-xs font-semibold font-ui-round text-ink-800 shadow-xs transition-colors self-start sm:self-auto"
        >
          Lihat Profil Publik
        </Link>
      </div>

      {/* Navigation Tabs */}
      <Tabs
        tabs={ACCOUNT_TABS}
        value={activeTab}
        onChange={setActiveTab}
        variant="pill"
        ariaLabel="Menu pengaturan akun"
      />

      {/* Tab 1: Profil */}
      {activeTab === 'profile' && (
        <Card padding="lg" className="space-y-6">
          {/* Avatar Section */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-ink-200/75">
            <div className="w-20 h-20 rounded-full bg-pastel-sky border border-pastel-sky-border ring-4 ring-surface-cream flex items-center justify-center text-pastel-sky-ink font-display text-2xl font-bold overflow-hidden shrink-0 shadow-xs">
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

            <div className="space-y-2.5 min-w-0">
              <div>
                <h2 className="font-display text-base font-semibold text-ink-900 truncate">
                  {displayName}
                </h2>
                <p className="text-xs text-ink-500 truncate">
                  @{username} • {user?.email}
                </p>
              </div>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="pastel"
                size="sm"
                pill
                isLoading={isUploadingAvatar}
                leftIcon={<Camera size={14} strokeWidth={1.75} />}
                onClick={() => avatarInputRef.current?.click()}
              >
                Ganti Foto Profil
              </Button>
            </div>
          </div>

          {/* Form keyed on profile version so async profile loads sync cleanly */}
          <ProfileSettingsForm
            key={`${profile?.id ?? 'anon'}-${profile?.updated_at ?? ''}`}
            profileId={profile?.id ?? null}
            initialFullName={profile?.full_name ?? ''}
            initialBio={profile?.bio ?? ''}
            initialLocation={profile?.location ?? ''}
            initialWebsite={profile?.website ?? ''}
            onSaved={refreshProfile}
          />
        </Card>
      )}

      {/* Tab 2: Tersimpan */}
      {activeTab === 'saved' && (
        <div className="space-y-6">
          {savedLoading || savedListingsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : savedError || savedListingsError ? (
            <ErrorState
              title="Gagal memuat simpanan"
              message="Terjadi kendala saat mengambil daftar simpanan Anda."
              onRetry={() => {
                void refetchSaved()
                void refetchSavedListings()
              }}
            />
          ) : savedPOIs.length === 0 && savedListings.length === 0 ? (
            <EmptyState
              icon={<Bookmark size={22} strokeWidth={1.75} />}
              title="Belum ada destinasi atau usaha tersimpan"
              description="Simpan tempat wisata, kuliner, atau usaha mitra lokal favoritmu saat menjelajahi peta."
              action={
                <Link
                  to="/explore"
                  className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold font-ui-round shadow-sm transition-colors"
                >
                  Eksplorasi Destinasi
                </Link>
              }
            />
          ) : (
            <>
              {savedPOIs.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-base font-semibold text-ink-900">
                      Destinasi Tersimpan
                    </h2>
                    <Badge variant="sky" className="tabular-nums">
                      {savedPOIs.length}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {savedPOIs.map((poi) => (
                      <Card
                        key={poi.id}
                        padding="none"
                        className="overflow-hidden flex flex-col rounded-3xl bg-surface-card border-ink-200/80"
                      >
                        <Link to={`/explore?poi=${poi.id}`} className="block group">
                          <div className="aspect-[16/10] w-full bg-surface-subtle overflow-hidden">
                            <img
                              src={poi.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                              alt={poi.name}
                              referrerPolicy="no-referrer"
                              onError={handleImageError}
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            />
                          </div>
                        </Link>
                        <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Badge variant="sky" className="mb-1.5">
                              {POI_CATEGORY_LABELS[poi.category]}
                            </Badge>
                            <Link
                              to={`/explore?poi=${poi.id}`}
                              className="block text-sm font-semibold text-ink-900 hover:text-primary-700 truncate"
                            >
                              {poi.name}
                            </Link>
                            {poi.city && (
                              <p className="inline-flex items-center gap-1 text-xs text-ink-500 mt-0.5">
                                <MapPin size={12} strokeWidth={1.75} />
                                <span>{poi.city}</span>
                              </p>
                            )}
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            pill
                            disabled={unsaveMutation.isPending}
                            onClick={() => unsaveMutation.mutate(poi.id)}
                            leftIcon={<Trash2 size={13} strokeWidth={1.75} />}
                            className="shrink-0 hover:bg-pastel-blush hover:border-pastel-blush-border hover:text-pastel-blush-ink"
                            aria-label={`Hapus ${poi.name} dari simpanan`}
                          >
                            Hapus
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </section>
              )}

              {savedListings.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-base font-semibold text-ink-900">
                      Usaha Mitra Tersimpan
                    </h2>
                    <Badge variant="sage" className="tabular-nums">
                      {savedListings.length}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {savedListings.map((entry) => {
                      const listing = entry.listing
                      if (!listing) return null
                      return (
                        <Card
                          key={entry.id}
                          padding="none"
                          className="overflow-hidden flex flex-col rounded-3xl bg-surface-card border-ink-200/80"
                        >
                          <div className="aspect-[16/10] w-full bg-surface-subtle overflow-hidden">
                            <img
                              src={listing.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                              alt={listing.name}
                              referrerPolicy="no-referrer"
                              onError={handleImageError}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center flex-wrap gap-1.5 mb-1.5">
                                <Badge variant="sky">
                                  {LISTING_TYPE_LABELS[listing.type]}
                                </Badge>
                                {listing.is_verified && (
                                  <Badge variant="sage">Terverifikasi</Badge>
                                )}
                              </div>
                              <p className="text-sm font-semibold text-ink-900 truncate">
                                {listing.name}
                              </p>
                              <p className="inline-flex items-center gap-1 text-xs text-ink-500 mt-0.5">
                                <MapPin size={12} strokeWidth={1.75} />
                                <span>{listing.city}</span>
                              </p>
                              {listing.price_from !== null && (
                                <p className="text-xs font-semibold text-primary-700 mt-1 tabular-nums">
                                  Mulai Rp {listing.price_from.toLocaleString('id-ID')}
                                  {listing.price_unit ? ` / ${listing.price_unit}` : ''}
                                </p>
                              )}
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              pill
                              disabled={unsaveListingMutation.isPending}
                              onClick={() => unsaveListingMutation.mutate(listing.id)}
                              leftIcon={<Trash2 size={13} strokeWidth={1.75} />}
                              className="shrink-0 hover:bg-pastel-blush hover:border-pastel-blush-border hover:text-pastel-blush-ink"
                              aria-label={`Hapus ${listing.name} dari simpanan`}
                            >
                              Hapus
                            </Button>
                          </div>
                        </Card>
                      )
                    })}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      {/* Tab 3: Peran & Ekosistem */}
      {activeTab === 'role' && (
        <div className="space-y-6">
          <Card padding="lg" tone="cream" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-ink-500">Peran Akun Saat Ini</p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-ink-900 mt-0.5">
                  {USER_CATEGORY_LABELS[profile?.category ?? 'traveler']}
                </h2>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={roleBadgeVariant}>
                  {profile?.category === 'lc'
                    ? 'Mitra Lokal'
                    : profile?.category === 'lg'
                      ? 'Pemerintah Daerah'
                      : 'Traveler'}
                </Badge>
                <Badge variant={profile?.is_verified ? 'sage' : 'sky'}>
                  {profile?.is_verified ? (
                    <>
                      <CheckCircle2 size={12} />
                      <span>Terverifikasi</span>
                    </>
                  ) : (
                    <span>Aktif</span>
                  )}
                </Badge>
              </div>
            </div>

            {profile?.category === 'lc' && (
              <Link
                to="/dashboard-lc"
                className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-pastel-sage hover:bg-pastel-sage/80 border border-pastel-sage-border text-pastel-sage-ink text-xs sm:text-sm font-semibold font-ui-round transition-colors"
              >
                <Store size={15} strokeWidth={1.75} />
                <span>Buka Dashboard Mitra Lokal</span>
              </Link>
            )}

            {profile?.category === 'lg' && (
              <Link
                to="/dashboard-lg"
                className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-pastel-lavender hover:bg-pastel-lavender/80 border border-pastel-lavender-border text-pastel-lavender-ink text-xs sm:text-sm font-semibold font-ui-round transition-colors"
              >
                <Building2 size={15} strokeWidth={1.75} />
                <span>Buka Dashboard Pemerintah Daerah</span>
              </Link>
            )}
          </Card>

          {profile?.category === 'traveler' && (
            hasPendingRequest ? (
              <Card padding="lg" tone="butter" className="space-y-2">
                <div className="flex items-center gap-2 text-pastel-butter-ink">
                  <Clock size={18} strokeWidth={1.75} />
                  <h3 className="font-display text-sm font-semibold text-ink-900">
                    Pengajuan Sedang Ditinjau
                  </h3>
                </div>
                <p className="text-xs text-ink-700 leading-relaxed">
                  Anda sudah memiliki pengajuan peningkatan peran yang sedang menunggu verifikasi
                  oleh tim Pemerintah Daerah / Admin KotaU. Status terbaru akan muncul pada riwayat
                  di bawah.
                </p>
              </Card>
            ) : (
              <Card padding="lg" className="space-y-5">
                <div>
                  <h3 className="font-display text-base sm:text-lg font-semibold text-ink-900">
                    Ajukan Verifikasi Mitra Lokal / Pemda
                  </h3>
                  <p className="text-xs text-ink-500 mt-1">
                    Lengkapi data usaha atau instansi untuk ditinjau sebelum peran akun Anda
                    ditingkatkan.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    roleRequestMutation.mutate()
                  }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      aria-pressed={requestedCategory === 'lc'}
                      onClick={() => {
                        setRequestedCategory('lc')
                        setRoleFormError(null)
                      }}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        requestedCategory === 'lc'
                          ? 'bg-pastel-sage/85 border-pastel-sage-border text-pastel-sage-ink shadow-xs'
                          : 'bg-surface-card border-ink-200/80 text-ink-700 hover:bg-surface-subtle'
                      }`}
                    >
                      <Store
                        size={18}
                        strokeWidth={1.75}
                        className={`mb-2 ${
                          requestedCategory === 'lc' ? 'text-pastel-sage-ink' : 'text-ink-500'
                        }`}
                      />
                      <p className="text-sm font-semibold font-ui-round">Mitra Lokal (LC)</p>
                      <p className="text-xs opacity-80 mt-0.5">Penginapan, kuliner, rental</p>
                    </button>
                    <button
                      type="button"
                      aria-pressed={requestedCategory === 'lg'}
                      onClick={() => {
                        setRequestedCategory('lg')
                        setRoleFormError(null)
                      }}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        requestedCategory === 'lg'
                          ? 'bg-pastel-lavender/85 border-pastel-lavender-border text-pastel-lavender-ink shadow-xs'
                          : 'bg-surface-card border-ink-200/80 text-ink-700 hover:bg-surface-subtle'
                      }`}
                    >
                      <Building2
                        size={18}
                        strokeWidth={1.75}
                        className={`mb-2 ${
                          requestedCategory === 'lg' ? 'text-pastel-lavender-ink' : 'text-ink-500'
                        }`}
                      />
                      <p className="text-sm font-semibold font-ui-round">Pemerintah Daerah (LG)</p>
                      <p className="text-xs opacity-80 mt-0.5">Rute transit &amp; titik resmi</p>
                    </button>
                  </div>

                  {requestedCategory === 'lc' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <Input
                        id="role-business-name"
                        label="Nama usaha / komunitas lokal"
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="cth: Homestay Taman Sari"
                      />
                      <Select
                        id="role-business-type"
                        label="Jenis usaha"
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value as ListingType)}
                      >
                        {Object.entries(LISTING_TYPE_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </Select>
                      <Input
                        id="role-city-lc"
                        label="Kota operasional"
                        required
                        value={roleCity}
                        onChange={(e) => setRoleCity(e.target.value)}
                        placeholder="cth: Yogyakarta"
                      />
                      <Input
                        id="role-contact-lc"
                        label="Nomor WhatsApp / telepon"
                        required
                        value={roleContact}
                        onChange={(e) => setRoleContact(e.target.value)}
                        placeholder="cth: 081234567890"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="sm:col-span-2">
                        <Input
                          id="role-org-name"
                          label="Nama instansi / dinas"
                          required
                          value={organization}
                          onChange={(e) => setOrganization(e.target.value)}
                          placeholder="cth: Dinas Pariwisata Kota Yogyakarta"
                        />
                      </div>
                      <Input
                        id="role-city-lg"
                        label="Kota / Kabupaten"
                        required
                        value={roleCity}
                        onChange={(e) => setRoleCity(e.target.value)}
                        placeholder="cth: Kota Yogyakarta"
                      />
                      <Input
                        id="role-contact-lg"
                        label="Email / kontak resmi instansi"
                        required
                        value={roleContact}
                        onChange={(e) => setRoleContact(e.target.value)}
                        placeholder="cth: pariwisata@jogjakota.go.id"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="role-notes"
                      className="text-xs font-medium font-ui-round text-ink-700 mb-1.5 block"
                    >
                      {requestedCategory === 'lc'
                        ? 'Tautan profil usaha atau catatan pendukung (opsional)'
                        : 'Jabatan atau catatan pendukung (opsional)'}
                    </label>
                    <textarea
                      id="role-notes"
                      rows={2}
                      value={roleNotes}
                      onChange={(e) => setRoleNotes(e.target.value)}
                      placeholder={
                        requestedCategory === 'lc'
                          ? 'Instagram, Google Maps, atau deskripsi singkat usaha...'
                          : 'Jabatan pelapor atau tautan portal resmi instansi...'
                      }
                      className="w-full rounded-2xl bg-surface-card border border-ink-200 hover:border-ink-300 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12 resize-none transition-all duration-150"
                    />
                  </div>

                  {roleFormError && (
                    <div
                      role="alert"
                      className="rounded-2xl bg-pastel-blush border border-pastel-blush-border px-3.5 py-2.5 text-xs font-medium text-pastel-blush-ink"
                    >
                      {roleFormError}
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    pill
                    isLoading={roleRequestMutation.isPending}
                  >
                    Kirim Pengajuan Verifikasi
                  </Button>
                </form>
              </Card>
            )
          )}

          {roleRequestsLoading ? (
            <CardSkeleton />
          ) : roleRequestsError ? (
            <ErrorState
              title="Gagal memuat riwayat pengajuan"
              message="Terjadi kendala saat mengambil status verifikasi peran."
              onRetry={() => refetchRoleRequests()}
            />
          ) : roleRequests.length > 0 ? (
            <Card padding="lg" className="space-y-3.5">
              <h3 className="font-display text-sm font-semibold text-ink-900">
                Riwayat Pengajuan
              </h3>
              <div className="space-y-2.5">
                {roleRequests.map((req) => {
                  const details = req.details ?? {}
                  const city = typeof details.city === 'string' ? details.city : null
                  const contact =
                    typeof details.contact === 'string'
                      ? details.contact
                      : typeof details.official_contact === 'string'
                        ? details.official_contact
                        : null
                  const reviewNote =
                    typeof details.review_note === 'string' ? details.review_note : null

                  return (
                    <div
                      key={req.id}
                      className="p-4 rounded-2xl bg-surface-subtle/70 border border-ink-200/75 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink-900">
                            {req.requested_category === 'lc'
                              ? `Mitra Lokal — ${req.business_name || '-'}`
                              : `Pemerintah Daerah — ${req.organization || '-'}`}
                          </p>
                          <p className="text-xs text-ink-500 mt-0.5">
                            Diajukan{' '}
                            {new Date(req.created_at).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                            {city ? ` • ${city}` : ''}
                            {contact ? ` • ${contact}` : ''}
                          </p>
                        </div>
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

                      {reviewNote && (
                        <p className="text-xs text-ink-700 bg-surface-card rounded-xl border border-ink-200/75 px-3 py-2">
                          <span className="font-semibold">Catatan peninjau:</span> {reviewNote}
                        </p>
                      )}

                      {req.reviewed_at && (
                        <p className="text-[11px] text-ink-400">
                          Ditinjau{' '}
                          {new Date(req.reviewed_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </Card>
          ) : null}
        </div>
      )}
    </div>
  )
}

function ProfileSettingsForm({
  profileId,
  initialFullName,
  initialBio,
  initialLocation,
  initialWebsite,
  onSaved,
}: {
  profileId: string | null
  initialFullName: string
  initialBio: string
  initialLocation: string
  initialWebsite: string
  onSaved: () => Promise<void>
}) {
  const { toast } = useToast()
  const [fullName, setFullName] = useState(initialFullName)
  const [bio, setBio] = useState(initialBio)
  const [location, setLocation] = useState(initialLocation)
  const [website, setWebsite] = useState(initialWebsite)

  const updateProfileMutation = useMutation({
    mutationFn: async () => {
      if (!profileId) throw new Error('Profil tidak ditemukan.')
      return updateProfile(profileId, {
        full_name: fullName.trim() || null,
        bio: bio.trim() || null,
        location: location.trim() || null,
        website: website.trim() || null,
      })
    },
    onSuccess: async () => {
      await onSaved()
      toast.success('Profil berhasil diperbarui.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan profil.')
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        updateProfileMutation.mutate()
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          id="acc-fullname"
          label="Nama lengkap"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Nama tampilan Anda"
        />
        <Input
          id="acc-location"
          label="Kota domisili"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="cth: Yogyakarta"
        />
      </div>

      <Input
        id="acc-website"
        label="Tautan situs atau media sosial"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        placeholder="https://..."
      />

      <div>
        <label
          htmlFor="acc-bio"
          className="text-xs font-medium font-ui-round text-ink-700 mb-1.5 block"
        >
          Bio singkat
        </label>
        <textarea
          id="acc-bio"
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Ceritakan sedikit tentang gaya perjalanan Anda..."
          className="w-full rounded-2xl bg-surface-card border border-ink-200 hover:border-ink-300 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12 resize-none transition-all duration-150"
        />
      </div>

      <div className="pt-2 flex justify-end">
        <Button
          type="submit"
          variant="primary"
          pill
          isLoading={updateProfileMutation.isPending}
        >
          Simpan Perubahan
        </Button>
      </div>
    </form>
  )
}
