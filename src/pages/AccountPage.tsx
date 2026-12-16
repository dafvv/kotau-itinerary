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
  useToast,
} from '@/components/ui'

type AccountTab = 'profile' | 'saved' | 'role'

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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
            Pengaturan Akun
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Kelola informasi profil, destinasi tersimpan, dan verifikasi peran ekosistem.
          </p>
        </div>

        <Link
          to={`/profile/${username}`}
          className="inline-flex items-center justify-center h-9 px-3.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-300 text-xs font-semibold text-stone-800 transition-colors self-start sm:self-auto"
        >
          Lihat Profil Publik
        </Link>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'profile', label: 'Profil & Bio', icon: User },
            { id: 'saved', label: 'Simpanan Saya', icon: Bookmark },
            { id: 'role', label: 'Status Peran', icon: ShieldCheck },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Icon size={15} strokeWidth={1.75} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Tab 1: Profil & Bio */}
      {activeTab === 'profile' && (
        <Card padding="lg" className="space-y-6">
          {/* Avatar Section */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-stone-200">
            <div className="w-20 h-20 rounded-full bg-primary-50 border border-primary-200 flex items-center justify-center text-primary-700 text-2xl font-semibold overflow-hidden shrink-0">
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

            <div className="space-y-2">
              <div>
                <h2 className="text-base font-semibold text-stone-900">{displayName}</h2>
                <p className="text-xs text-stone-500">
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
                variant="outline"
                size="sm"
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

      {/* Tab 2: Simpanan Saya */}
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
                  className="inline-flex items-center justify-center h-10 px-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
                >
                  Eksplorasi Destinasi
                </Link>
              }
            />
          ) : (
            <>
              {savedPOIs.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-stone-800">
                    Destinasi Tersimpan ({savedPOIs.length})
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {savedPOIs.map((poi) => (
                      <Card key={poi.id} padding="none" className="overflow-hidden flex flex-col">
                        <Link to={`/explore?poi=${poi.id}`} className="block group">
                          <div className="aspect-[16/10] w-full bg-stone-100 overflow-hidden">
                            <img
                              src={poi.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                              alt={poi.name}
                              referrerPolicy="no-referrer"
                              onError={handleImageError}
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            />
                          </div>
                        </Link>
                        <div className="p-4 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Badge variant="primary" className="mb-1.5">
                              {POI_CATEGORY_LABELS[poi.category]}
                            </Badge>
                            <Link
                              to={`/explore?poi=${poi.id}`}
                              className="block text-sm font-semibold text-stone-900 hover:text-primary-700 truncate"
                            >
                              {poi.name}
                            </Link>
                            {poi.city && (
                              <p className="inline-flex items-center gap-1 text-xs text-stone-500 mt-0.5">
                                <MapPin size={12} strokeWidth={1.75} />
                                <span>{poi.city}</span>
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => unsaveMutation.mutate(poi.id)}
                            disabled={unsaveMutation.isPending}
                            className="w-8 h-8 rounded-xl border border-stone-200 hover:bg-error-bg text-stone-400 hover:text-error flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                            aria-label={`Hapus ${poi.name} dari simpanan`}
                          >
                            <Trash2 size={14} strokeWidth={1.75} />
                          </button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </section>
              )}

              {savedListings.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-stone-800">
                    Usaha Mitra Tersimpan ({savedListings.length})
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {savedListings.map((entry) => {
                      const listing = entry.listing
                      if (!listing) return null
                      return (
                        <Card
                          key={entry.id}
                          padding="none"
                          className="overflow-hidden flex flex-col"
                        >
                          <div className="aspect-[16/10] w-full bg-stone-100 overflow-hidden">
                            <img
                              src={listing.cover_image_url || DEFAULT_IMAGE_FALLBACK}
                              alt={listing.name}
                              referrerPolicy="no-referrer"
                              onError={handleImageError}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-4 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 mb-1.5">
                                <Badge variant="primary">
                                  {LISTING_TYPE_LABELS[listing.type]}
                                </Badge>
                                {listing.is_verified && (
                                  <Badge variant="success">Terverifikasi</Badge>
                                )}
                              </div>
                              <p className="text-sm font-semibold text-stone-900 truncate">
                                {listing.name}
                              </p>
                              <p className="inline-flex items-center gap-1 text-xs text-stone-500 mt-0.5">
                                <MapPin size={12} strokeWidth={1.75} />
                                <span>{listing.city}</span>
                              </p>
                              {listing.price_from !== null && (
                                <p className="text-xs font-semibold text-primary-700 mt-1">
                                  Mulai Rp {listing.price_from.toLocaleString('id-ID')}
                                  {listing.price_unit ? ` / ${listing.price_unit}` : ''}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => unsaveListingMutation.mutate(listing.id)}
                              disabled={unsaveListingMutation.isPending}
                              className="w-8 h-8 rounded-xl border border-stone-200 hover:bg-error-bg text-stone-400 hover:text-error flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                              aria-label={`Hapus ${listing.name} dari simpanan`}
                            >
                              <Trash2 size={14} strokeWidth={1.75} />
                            </button>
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

      {/* Tab 3: Status Peran */}
      {activeTab === 'role' && (
        <div className="space-y-6">
          <Card padding="lg" className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-stone-500">Peran Akun Saat Ini</p>
                <h2 className="text-lg font-semibold text-stone-900 mt-0.5">
                  {USER_CATEGORY_LABELS[profile?.category ?? 'traveler']}
                </h2>
              </div>
              <Badge variant={profile?.is_verified ? 'success' : 'primary'}>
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

            {profile?.category === 'lc' && (
              <Link
                to="/dashboard-lc"
                className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-primary-50 border border-primary-200 text-primary-800 text-xs font-semibold"
              >
                <Store size={14} strokeWidth={1.75} />
                <span>Buka Dashboard Mitra Lokal</span>
              </Link>
            )}

            {profile?.category === 'lg' && (
              <Link
                to="/dashboard-lg"
                className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-primary-50 border border-primary-200 text-primary-800 text-xs font-semibold"
              >
                <Building2 size={14} strokeWidth={1.75} />
                <span>Buka Dashboard Pemerintah Daerah</span>
              </Link>
            )}
          </Card>

          {profile?.category === 'traveler' && (
            hasPendingRequest ? (
              <Card padding="lg" className="border-warning/30 bg-warning-bg/60 space-y-2">
                <div className="flex items-center gap-2 text-warning">
                  <Clock size={18} strokeWidth={1.75} />
                  <h3 className="text-sm font-semibold text-stone-900">
                    Pengajuan Sedang Ditinjau
                  </h3>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Anda sudah memiliki pengajuan peningkatan peran yang sedang menunggu verifikasi
                  oleh tim Pemerintah Daerah / Admin KotaU. Status terbaru akan muncul pada riwayat
                  di bawah.
                </p>
              </Card>
            ) : (
              <Card padding="lg" className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-stone-900">
                    Ajukan Verifikasi Mitra Lokal / Pemda
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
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
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setRequestedCategory('lc')
                        setRoleFormError(null)
                      }}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        requestedCategory === 'lc'
                          ? 'bg-primary-50 border-primary-300 text-primary-900'
                          : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      <Store size={16} className="mb-1 text-primary-600" />
                      <p className="text-xs font-semibold">Mitra Lokal (LC)</p>
                      <p className="text-[11px] text-stone-500">Penginapan, kuliner, rental</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRequestedCategory('lg')
                        setRoleFormError(null)
                      }}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        requestedCategory === 'lg'
                          ? 'bg-primary-50 border-primary-300 text-primary-900'
                          : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      <Building2 size={16} className="mb-1 text-primary-600" />
                      <p className="text-xs font-semibold">Pemda / Dinas (LG)</p>
                      <p className="text-[11px] text-stone-500">Rute transit & titik resmi</p>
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
                      <div>
                        <label
                          htmlFor="role-business-type"
                          className="text-xs font-medium text-stone-700 mb-1.5 block"
                        >
                          Jenis usaha
                        </label>
                        <select
                          id="role-business-type"
                          value={businessType}
                          onChange={(e) => setBusinessType(e.target.value as ListingType)}
                          className="w-full h-10 rounded-xl bg-white border border-stone-300 px-3.5 text-sm text-stone-900 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15 cursor-pointer"
                        >
                          {Object.entries(LISTING_TYPE_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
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
                      className="text-xs font-medium text-stone-700 mb-1.5 block"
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
                      className="w-full rounded-xl bg-white border border-stone-300 px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary-600 resize-none"
                    />
                  </div>

                  {roleFormError && (
                    <p className="text-xs text-error font-medium">{roleFormError}</p>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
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
            <Card padding="lg" className="space-y-3">
              <h3 className="text-sm font-semibold text-stone-900">Riwayat Pengajuan</h3>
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
                      className="p-3.5 rounded-xl bg-surface-subtle border border-stone-200 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-stone-900">
                            {req.requested_category === 'lc'
                              ? `Mitra Lokal — ${req.business_name || '-'}`
                              : `Pemda — ${req.organization || '-'}`}
                          </p>
                          <p className="text-xs text-stone-500 mt-0.5">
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

                      {reviewNote && (
                        <p className="text-xs text-stone-700 bg-white rounded-lg border border-stone-200 px-3 py-2">
                          <span className="font-semibold">Catatan peninjau:</span> {reviewNote}
                        </p>
                      )}

                      {req.reviewed_at && (
                        <p className="text-[11px] text-stone-400">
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
          className="text-xs font-medium text-stone-700 mb-1.5 block"
        >
          Bio singkat
        </label>
        <textarea
          id="acc-bio"
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Ceritakan sedikit tentang gaya perjalanan Anda..."
          className="w-full rounded-xl bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15 resize-none"
        />
      </div>

      <div className="pt-2 flex justify-end">
        <Button
          type="submit"
          variant="primary"
          isLoading={updateProfileMutation.isPending}
        >
          Simpan Perubahan
        </Button>
      </div>
    </form>
  )
}
