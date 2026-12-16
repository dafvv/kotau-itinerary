import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Bus,
  CheckCircle2,
  Eye,
  EyeOff,
  FileEdit,
  FileText,
  Landmark,
  Lock,
  MapPin,
  Pencil,
  Plus,
  Route,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import {
  deleteTransportRoute,
  fetchAllListingsForModeration,
  fetchFilteredTransportRoutes,
  updateTransportRoute,
} from '@/lib/api/listings'
import { deletePOI, fetchPOIsForModeration, setPOIVerified } from '@/lib/api/poi'
import { fetchArticlesByAuthor } from '@/lib/api/articles'
import { fetchRoleRequestsQueue } from '@/lib/api/auth'
import { TRANSPORT_TYPE_LABELS, type TransportRoute } from '@/types/listing'
import { POI_CATEGORY_LABELS, type POIMarker } from '@/types/poi'
import { TransportRouteFormModal } from '@/features/ecosystem/TransportRouteFormModal'
import { OfficialPOIFormModal } from '@/features/ecosystem/OfficialPOIFormModal'
import { ModerationQueuePanel } from '@/features/ecosystem/ModerationQueuePanel'
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  FilterChip,
  Modal,
  Tabs,
  type TabOption,
  useToast,
} from '@/components/ui'

type DashboardTab = 'transit' | 'landmarks' | 'moderation' | 'articles'
type VerifyFilter = 'all' | 'unverified' | 'verified'

export function DashboardLG() {
  const { isAuthenticated, profile } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [activeTab, setActiveTab] = useState<DashboardTab>('transit')
  const [routeSearch, setRouteSearch] = useState('')
  const [poiSearch, setPoiSearch] = useState('')
  const [poiVerifyFilter, setPoiVerifyFilter] = useState<VerifyFilter>('all')

  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false)
  const [editingRoute, setEditingRoute] = useState<TransportRoute | null>(null)
  const [deletingRoute, setDeletingRoute] = useState<TransportRoute | null>(null)

  const [isPOIModalOpen, setIsPOIModalOpen] = useState(false)
  const [editingPOI, setEditingPOI] = useState<POIMarker | null>(null)
  const [deletingPOI, setDeletingPOI] = useState<POIMarker | null>(null)

  const isLG = isAuthenticated && profile?.category === 'lg'

  const {
    data: routes = [],
    isLoading: routesLoading,
    isError: routesError,
    refetch: refetchRoutes,
  } = useQuery({
    queryKey: ['lg-transport-routes'],
    queryFn: () => fetchFilteredTransportRoutes({ includeInactive: true }),
    enabled: isLG,
  })

  const {
    data: pois = [],
    isLoading: poisLoading,
    isError: poisError,
    refetch: refetchPOIs,
  } = useQuery({
    queryKey: ['lg-pois'],
    queryFn: fetchPOIsForModeration,
    enabled: isLG,
  })

  const { data: pendingRoles = [] } = useQuery({
    queryKey: ['lg-role-requests', 'pending'],
    queryFn: () => fetchRoleRequestsQueue('pending'),
    enabled: isLG,
  })

  const { data: allListings = [] } = useQuery({
    queryKey: ['lg-moderation-listings'],
    queryFn: fetchAllListingsForModeration,
    enabled: isLG,
  })

  const {
    data: lgArticles = [],
    isLoading: articlesLoading,
    isError: articlesError,
    refetch: refetchArticles,
  } = useQuery({
    queryKey: ['lg-articles', profile?.id],
    queryFn: () => fetchArticlesByAuthor(profile!.id),
    enabled: isLG && Boolean(profile?.id),
  })

  const toggleRouteActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      updateTransportRoute(id, { is_active: isActive }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['lg-transport-routes'] })
      queryClient.invalidateQueries({ queryKey: ['transport-routes'] })
      toast.success(
        updated.is_active
          ? `Rute "${updated.route_name}" diaktifkan.`
          : `Rute "${updated.route_name}" dinonaktifkan.`
      )
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui status rute.')
    },
  })

  const deleteRouteMutation = useMutation({
    mutationFn: (id: string) => deleteTransportRoute(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lg-transport-routes'] })
      queryClient.invalidateQueries({ queryKey: ['transport-routes'] })
      setDeletingRoute(null)
      toast.success('Rute transportasi berhasil dihapus.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus rute.')
    },
  })

  const verifyPOIMutation = useMutation({
    mutationFn: ({ id, isVerified }: { id: string; isVerified: boolean }) =>
      setPOIVerified(id, isVerified),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['lg-pois'] })
      queryClient.invalidateQueries({ queryKey: ['explore-pois'] })
      queryClient.invalidateQueries({ queryKey: ['pois'] })
      toast.success(
        updated.is_verified
          ? `"${updated.name}" ditandai terverifikasi.`
          : `Verifikasi "${updated.name}" dicabut.`
      )
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui verifikasi POI.')
    },
  })

  const deletePOIMutation = useMutation({
    mutationFn: (id: string) => deletePOI(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lg-pois'] })
      queryClient.invalidateQueries({ queryKey: ['explore-pois'] })
      queryClient.invalidateQueries({ queryKey: ['pois'] })
      setDeletingPOI(null)
      toast.success('Landmark berhasil dihapus.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus landmark.')
    },
  })

  const filteredRoutes = useMemo(() => {
    const q = routeSearch.trim().toLowerCase()
    if (!q) return routes
    return routes.filter((r) => `${r.route_name} ${r.city}`.toLowerCase().includes(q))
  }, [routes, routeSearch])

  const filteredPOIs = useMemo(() => {
    const q = poiSearch.trim().toLowerCase()
    return pois.filter((p) => {
      if (poiVerifyFilter === 'unverified' && p.is_verified) return false
      if (poiVerifyFilter === 'verified' && !p.is_verified) return false
      if (q && !`${p.name} ${p.city ?? ''}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [pois, poiSearch, poiVerifyFilter])

  if (!isLG) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 py-12">
        <div className="w-12 h-12 rounded-full bg-pastel-blush border border-pastel-blush-border text-pastel-blush-ink flex items-center justify-center mb-4">
          <Lock size={22} strokeWidth={1.75} />
        </div>
        <h2 className="font-display text-lg font-semibold text-ink-900 mb-1">Akses Ditolak</h2>
        <p className="text-ink-500 text-sm max-w-sm">
          Halaman ini memerlukan otorisasi Instansi Pemerintah (Local Government).
        </p>
        <Link
          to="/account"
          className="mt-4 inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-surface-card hover:bg-surface-subtle border border-ink-200/80 text-xs font-semibold font-ui-round text-ink-800 transition-colors"
        >
          <ArrowLeft size={14} strokeWidth={1.75} />
          <span>Kembali ke Akun</span>
        </Link>
      </div>
    )
  }

  const activeRouteCount = routes.filter((r) => r.is_active).length
  const verifiedPOICount = pois.filter((p) => p.is_verified).length
  const unverifiedListingCount = allListings.filter((l) => !l.is_verified).length
  const pendingModerationCount = pendingRoles.length + unverifiedListingCount

  const dashboardTabs: readonly TabOption<DashboardTab>[] = [
    { id: 'transit', label: 'Transportasi', icon: <Route size={15} strokeWidth={1.75} /> },
    { id: 'landmarks', label: 'Destinasi Resmi', icon: <MapPin size={15} strokeWidth={1.75} /> },
    {
      id: 'moderation',
      label: 'Moderasi',
      icon: <ShieldCheck size={15} strokeWidth={1.75} />,
      badge: pendingModerationCount > 0 ? pendingModerationCount : undefined,
    },
    { id: 'articles', label: 'Artikel', icon: <FileText size={15} strokeWidth={1.75} /> },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <Card
        padding="lg"
        tone="cream"
        className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
      >
        <div className="min-w-0">
          <Link
            to="/account"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-card hover:bg-surface-subtle border border-ink-200/80 text-xs font-medium font-ui-round text-ink-700 hover:text-ink-900 shadow-xs transition-colors mb-3"
          >
            <ArrowLeft size={13} strokeWidth={1.75} />
            <span>Kembali ke Akun</span>
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 tracking-tight flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-2xl bg-pastel-lavender border border-pastel-lavender-border text-pastel-lavender-ink flex items-center justify-center shrink-0">
                <Landmark size={19} strokeWidth={1.85} />
              </span>
              <span>Dashboard Pemerintah Daerah</span>
            </h1>
            {profile?.is_verified && (
              <Badge variant="sage">
                <CheckCircle2 size={12} />
                <span>Instansi Terverifikasi</span>
              </Badge>
            )}
          </div>
          <p className="text-ink-500 text-sm mt-1.5">
            Kelola koridor transportasi publik, verifikasi landmark kota, dan moderasi mitra.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {activeTab === 'transit' && (
            <Button
              variant="primary"
              pill
              leftIcon={<Plus size={16} strokeWidth={2} />}
              onClick={() => {
                setEditingRoute(null)
                setIsRouteModalOpen(true)
              }}
            >
              Tambah Rute Resmi
            </Button>
          )}
          {activeTab === 'landmarks' && (
            <Button
              variant="primary"
              pill
              leftIcon={<Plus size={16} strokeWidth={2} />}
              onClick={() => {
                setEditingPOI(null)
                setIsPOIModalOpen(true)
              }}
            >
              Tambah Landmark Resmi
            </Button>
          )}
          {activeTab === 'articles' && (
            <Link
              to="/write-guide"
              className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold font-ui-round shadow-sm transition-colors"
            >
              <FileEdit size={15} strokeWidth={1.75} />
              <span>Tulis Panduan Resmi</span>
            </Link>
          )}
        </div>
      </Card>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <Card padding="md" tone="sky">
          <p className="text-xs font-medium text-pastel-sky-ink/85">Rute Transit Aktif</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-pastel-sky-ink mt-1 tabular-nums">
            {activeRouteCount}
          </p>
        </Card>
        <Card padding="md" tone="sage">
          <p className="text-xs font-medium text-pastel-sage-ink/85">Landmark Terverifikasi</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-pastel-sage-ink mt-1 tabular-nums">
            {verifiedPOICount}
          </p>
        </Card>
        <Card padding="md" tone="butter">
          <p className="text-xs font-medium text-pastel-butter-ink/85">Pengajuan Peran Menunggu</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-pastel-butter-ink mt-1 tabular-nums">
            {pendingRoles.length}
          </p>
        </Card>
        <Card padding="md" tone="lavender">
          <p className="text-xs font-medium text-pastel-lavender-ink/85">Usaha Belum Verifikasi</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-pastel-lavender-ink mt-1 tabular-nums">
            {unverifiedListingCount}
          </p>
        </Card>
      </div>

      {/* Accessible Pill Tabs */}
      <Tabs
        tabs={dashboardTabs}
        value={activeTab}
        onChange={setActiveTab}
        variant="pill"
        ariaLabel="Menu dashboard pemda"
      />

      {/* Tab 1: Transport Routes */}
      {activeTab === 'transit' && (
        <div className="space-y-4">
          <Card padding="md" className="flex items-center gap-3">
            <div className="flex-1 min-w-0 flex items-center h-11 rounded-full bg-surface-card border border-ink-200 hover:border-ink-300 px-4 focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/12 transition-all duration-150">
              <Search size={15} strokeWidth={1.75} className="text-ink-400 mr-2.5 shrink-0" />
              <input
                type="search"
                aria-label="Cari jalur transportasi atau kota"
                value={routeSearch}
                onChange={(e) => setRouteSearch(e.target.value)}
                placeholder="Cari jalur transportasi atau kota..."
                className="flex-1 min-w-0 bg-transparent text-sm text-ink-900 placeholder:text-ink-400 outline-none"
              />
            </div>
          </Card>

          {routesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : routesError ? (
            <ErrorState
              title="Gagal memuat rute transportasi"
              message="Terjadi kendala saat mengambil daftar koridor resmi."
              onRetry={() => refetchRoutes()}
            />
          ) : filteredRoutes.length === 0 ? (
            <EmptyState
              icon={<Bus size={22} strokeWidth={1.75} />}
              title="Belum ada rute transportasi resmi"
              description="Tambahkan koridor bus kota, angkot, atau kereta agar wisatawan dapat memilihnya di itinerary."
              action={
                <Button
                  variant="primary"
                  pill
                  leftIcon={<Plus size={15} strokeWidth={2} />}
                  onClick={() => {
                    setEditingRoute(null)
                    setIsRouteModalOpen(true)
                  }}
                >
                  Tambah Rute Resmi
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRoutes.map((route) => (
                <Card key={route.id} padding="md" className="space-y-3 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-7 h-7 rounded-full bg-pastel-sky border border-pastel-sky-border text-pastel-sky-ink flex items-center justify-center shrink-0">
                          <Bus size={14} strokeWidth={1.85} />
                        </span>
                        <h3 className="font-display font-semibold text-sm text-ink-900 truncate">
                          {route.route_name}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                        <Badge variant="sky">
                          {TRANSPORT_TYPE_LABELS[route.transport_type]}
                        </Badge>
                        <Badge variant={route.is_active ? 'sage' : 'default'}>
                          {route.is_active ? 'Aktif' : 'Non-aktif'}
                        </Badge>
                      </div>
                    </div>

                    <p className="text-xs text-ink-500 font-medium">{route.city}</p>
                    {route.description && (
                      <p className="text-xs text-ink-600 line-clamp-2 leading-relaxed">
                        {route.description}
                      </p>
                    )}

                    <div className="bg-surface-subtle/80 p-3 rounded-2xl border border-ink-200/75 space-y-1.5 text-xs text-ink-600">
                      <p className="line-clamp-2">
                        <strong className="text-ink-800">Halte:</strong>{' '}
                        {route.stops.map((s) => s.name).join(' → ') || 'Belum diisi'}
                      </p>
                      <div className="flex justify-between gap-2 flex-wrap pt-1.5 border-t border-ink-200/70 tabular-nums">
                        <span>
                          Tarif:{' '}
                          {route.fare_from !== null
                            ? `Rp ${route.fare_from.toLocaleString('id-ID')}`
                            : 'Menyesuaikan'}
                        </span>
                        <span>Interval: Tiap {route.frequency_minutes || 15} mnt</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center flex-wrap gap-2 pt-2.5 border-t border-ink-200/70">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      pill
                      className="flex-1 min-w-[84px]"
                      leftIcon={<Pencil size={13} strokeWidth={1.75} />}
                      aria-label={`Edit rute ${route.route_name}`}
                      onClick={() => {
                        setEditingRoute(route)
                        setIsRouteModalOpen(true)
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="pastel"
                      size="sm"
                      pill
                      isLoading={toggleRouteActiveMutation.isPending}
                      aria-label={
                        route.is_active
                          ? `Nonaktifkan rute ${route.route_name}`
                          : `Aktifkan rute ${route.route_name}`
                      }
                      leftIcon={
                        route.is_active ? (
                          <EyeOff size={13} strokeWidth={1.75} />
                        ) : (
                          <Eye size={13} strokeWidth={1.75} />
                        )
                      }
                      onClick={() =>
                        toggleRouteActiveMutation.mutate({
                          id: route.id,
                          isActive: !route.is_active,
                        })
                      }
                    >
                      {route.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </Button>
                    <button
                      type="button"
                      onClick={() => setDeletingRoute(route)}
                      className="w-9 h-9 rounded-full border border-ink-200/80 hover:bg-pastel-blush hover:border-pastel-blush-border text-ink-400 hover:text-pastel-blush-ink flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      aria-label={`Hapus ${route.route_name}`}
                    >
                      <Trash2 size={14} strokeWidth={1.75} />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Landmarks & POIs */}
      {activeTab === 'landmarks' && (
        <div className="space-y-4">
          <Card
            padding="md"
            className="flex flex-col md:flex-row items-stretch md:items-center gap-3"
          >
            <div className="flex-1 min-w-0 flex items-center h-11 rounded-full bg-surface-card border border-ink-200 hover:border-ink-300 px-4 focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/12 transition-all duration-150">
              <Search size={15} strokeWidth={1.75} className="text-ink-400 mr-2.5 shrink-0" />
              <input
                type="search"
                aria-label="Cari landmark atau kota"
                value={poiSearch}
                onChange={(e) => setPoiSearch(e.target.value)}
                placeholder="Cari landmark atau kota..."
                className="flex-1 min-w-0 bg-transparent text-sm text-ink-900 placeholder:text-ink-400 outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'all', label: 'Semua', tone: 'ink' },
                  { id: 'unverified', label: 'Belum Verifikasi', tone: 'butter' },
                  { id: 'verified', label: 'Terverifikasi', tone: 'sage' },
                ] as const
              ).map((pill) => (
                <FilterChip
                  key={pill.id}
                  active={poiVerifyFilter === pill.id}
                  tone={pill.tone}
                  onClick={() => setPoiVerifyFilter(pill.id)}
                >
                  {pill.label}
                </FilterChip>
              ))}
            </div>
          </Card>

          {poisLoading ? (
            <div className="space-y-3">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : poisError ? (
            <ErrorState
              title="Gagal memuat daftar landmark"
              message="Terjadi kendala saat mengambil katalog POI kota."
              onRetry={() => refetchPOIs()}
            />
          ) : filteredPOIs.length === 0 ? (
            <EmptyState
              icon={<MapPin size={22} strokeWidth={1.75} />}
              title="Tidak ada landmark ditemukan"
              description="Tambahkan titik cagar budaya atau destinasi resmi agar muncul di peta."
            />
          ) : (
            <div className="space-y-3">
              {filteredPOIs.map((poi) => (
                <Card
                  key={poi.id}
                  padding="md"
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Badge variant="sky">{POI_CATEGORY_LABELS[poi.category]}</Badge>
                      <Badge variant={poi.is_verified ? 'sage' : 'butter'}>
                        {poi.is_verified ? 'Terverifikasi' : 'Belum Verifikasi'}
                      </Badge>
                    </div>
                    <h3 className="font-display text-sm font-semibold text-ink-900 truncate">
                      {poi.name}
                    </h3>
                    <p className="text-xs text-ink-500 truncate tabular-nums">
                      {poi.address ? `${poi.address}, ` : ''}
                      {poi.city || 'Indonesia'}
                      {poi.entrance_fee ? ` • Tiket Rp ${poi.entrance_fee.toLocaleString('id-ID')}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center flex-wrap gap-2 shrink-0">
                    <Button
                      type="button"
                      variant={poi.is_verified ? 'outline' : 'primary'}
                      size="sm"
                      pill
                      isLoading={verifyPOIMutation.isPending}
                      leftIcon={<CheckCircle2 size={14} strokeWidth={1.75} />}
                      aria-label={
                        poi.is_verified
                          ? `Batalkan verifikasi ${poi.name}`
                          : `Verifikasi ${poi.name}`
                      }
                      onClick={() =>
                        verifyPOIMutation.mutate({
                          id: poi.id,
                          isVerified: !poi.is_verified,
                        })
                      }
                    >
                      {poi.is_verified ? 'Batalkan' : 'Verifikasi'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      pill
                      leftIcon={<Pencil size={13} strokeWidth={1.75} />}
                      aria-label={`Edit ${poi.name}`}
                      onClick={() => {
                        setEditingPOI(poi)
                        setIsPOIModalOpen(true)
                      }}
                    >
                      Edit
                    </Button>
                    <button
                      type="button"
                      onClick={() => setDeletingPOI(poi)}
                      className="w-9 h-9 rounded-full border border-ink-200/80 hover:bg-pastel-blush hover:border-pastel-blush-border text-ink-400 hover:text-pastel-blush-ink flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      aria-label={`Hapus ${poi.name}`}
                    >
                      <Trash2 size={14} strokeWidth={1.75} />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Moderation Queue */}
      {activeTab === 'moderation' && <ModerationQueuePanel />}

      {/* Tab 4: Official Guides */}
      {activeTab === 'articles' && (
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="font-display text-base font-semibold text-ink-900">
              Publikasi Resmi Saya
            </h2>
            <Link
              to="/write-guide"
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-pastel-sky hover:bg-primary-100 border border-pastel-sky-border text-xs font-semibold font-ui-round text-pastel-sky-ink transition-colors"
            >
              + Buat Panduan Baru
            </Link>
          </div>

          {articlesLoading ? (
            <div className="space-y-3">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : articlesError ? (
            <ErrorState
              title="Gagal memuat publikasi"
              message="Terjadi kendala saat mengambil daftar panduan resmi."
              onRetry={() => refetchArticles()}
            />
          ) : lgArticles.length === 0 ? (
            <EmptyState
              icon={<FileText size={22} strokeWidth={1.75} />}
              title="Belum ada publikasi resmi"
              description="Terbitkan panduan wisata kota atau pengumuman transportasi resmi untuk wisatawan."
              action={
                <Link
                  to="/write-guide"
                  className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold font-ui-round shadow-sm transition-colors"
                >
                  <FileEdit size={15} strokeWidth={1.75} />
                  <span>Tulis Panduan Resmi</span>
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {lgArticles.map((art) => (
                <div
                  key={art.id}
                  className="bg-surface-subtle/60 rounded-2xl border border-ink-200/75 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant={art.status === 'published' ? 'sage' : 'butter'}>
                        {art.status === 'published' ? 'Terbit' : 'Draf'}
                      </Badge>
                      {art.city && <span className="text-xs text-ink-500">{art.city}</span>}
                      <span className="text-xs text-ink-400 tabular-nums">
                        • {art.read_time_minutes} mnt baca
                      </span>
                    </div>
                    <h3 className="font-display font-semibold text-sm text-ink-900 truncate">
                      {art.title}
                    </h3>
                    <p className="text-xs text-ink-600 line-clamp-1">
                      {art.excerpt || 'Tidak ada ringkasan.'}
                    </p>
                  </div>
                  <Link
                    to={`/guides/${art.slug}`}
                    className="inline-flex items-center justify-center px-4 h-9 border border-ink-200/90 bg-surface-card hover:bg-surface-subtle rounded-full text-xs font-semibold font-ui-round text-ink-800 shadow-xs transition-colors shrink-0"
                  >
                    Buka Panduan
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Modals */}
      <TransportRouteFormModal
        isOpen={isRouteModalOpen}
        initialRoute={editingRoute}
        onClose={() => {
          setIsRouteModalOpen(false)
          setEditingRoute(null)
        }}
      />

      <OfficialPOIFormModal
        isOpen={isPOIModalOpen}
        initialPOI={editingPOI}
        onClose={() => {
          setIsPOIModalOpen(false)
          setEditingPOI(null)
        }}
      />

      <Modal
        isOpen={Boolean(deletingRoute)}
        onClose={() => setDeletingRoute(null)}
        title="Hapus Rute Transportasi?"
        description="Rute yang dihapus tidak lagi tersedia untuk dipilih pada itinerary wisatawan."
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-700">
            Yakin ingin menghapus rute{' '}
            <strong className="text-ink-900">{deletingRoute?.route_name}</strong>?
          </p>
          <div className="flex flex-col-reverse sm:flex-row gap-2.5">
            <Button
              type="button"
              variant="outline"
              pill
              className="flex-1"
              onClick={() => setDeletingRoute(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              pill
              className="flex-1"
              isLoading={deleteRouteMutation.isPending}
              onClick={() => {
                if (deletingRoute) deleteRouteMutation.mutate(deletingRoute.id)
              }}
            >
              Ya, Hapus
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(deletingPOI)}
        onClose={() => setDeletingPOI(null)}
        title="Hapus Landmark?"
        description="Tindakan ini akan menghapus titik lokasi dari katalog peta KotaU."
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-700">
            Yakin ingin menghapus <strong className="text-ink-900">{deletingPOI?.name}</strong>?
          </p>
          <div className="flex flex-col-reverse sm:flex-row gap-2.5">
            <Button
              type="button"
              variant="outline"
              pill
              className="flex-1"
              onClick={() => setDeletingPOI(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              pill
              className="flex-1"
              isLoading={deletePOIMutation.isPending}
              onClick={() => {
                if (deletingPOI) deletePOIMutation.mutate(deletingPOI.id)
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
