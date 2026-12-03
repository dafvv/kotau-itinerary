import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchTransportRoutes, createTransportRoute } from '@/lib/api/listings'
import { fetchArticles } from '@/lib/api/articles'
import { addCustomPOI } from '@/lib/api/poi'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import {
  ArrowLeft,
  Box,
  Bus,
  FileEdit,
  FileText,
  Landmark,
  Lock,
  MapPin,
  Route,
  Ticket,
} from 'lucide-react'
import { Badge, Button, Card, useToast } from '@/components/ui'

type DashboardTab = 'transit' | 'landmarks' | 'articles'

export function DashboardLG() {
  const { isAuthenticated, profile } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [activeTab, setActiveTab] = useState<DashboardTab>('transit')
  const [showForm, setShowForm] = useState(false)

  // Transit Route Form
  const [routeName, setRouteName] = useState('')
  const [transportType, setTransportType] = useState<
    'angkot' | 'bus' | 'train' | 'ferry' | 'other'
  >('bus')
  const [routeDescription, setRouteDescription] = useState('')
  const [routeFare, setRouteFare] = useState('')
  const [routeFrequency, setRouteFrequency] = useState('')
  const [routeStopsText, setRouteStopsText] = useState('')

  // Landmark Form
  const [landmarkName, setLandmarkName] = useState('')
  const [landmarkCategory, setLandmarkCategory] = useState<
    | 'destination'
    | 'culinary'
    | 'accommodation'
    | 'transport'
    | 'activity'
    | 'shopping'
    | 'rental'
  >('destination')
  const [landmarkCity, setLandmarkCity] = useState('Yogyakarta')
  const [landmarkAddress, setLandmarkAddress] = useState('')
  const [landmarkFee, setLandmarkFee] = useState('')
  const [landmarkDesc, setLandmarkDesc] = useState('')
  const [landmarkLat, setLandmarkLat] = useState('-7.8052')
  const [landmarkLng, setLandmarkLng] = useState('110.3647')
  const [landmarkCover, setLandmarkCover] = useState('')

  const { data: routes, isLoading: routesLoading } = useQuery({
    queryKey: ['transport-routes'],
    queryFn: fetchTransportRoutes,
    enabled: isAuthenticated && profile?.category === 'lg',
  })

  const { data: articles, isLoading: articlesLoading } = useQuery({
    queryKey: ['articles'],
    queryFn: fetchArticles,
    enabled: isAuthenticated && profile?.category === 'lg',
  })

  const lgArticles = articles?.filter((art) => art.author_id === profile?.id) ?? []

  const transitMutation = useMutation({
    mutationFn: (payload: Parameters<typeof createTransportRoute>[0]) =>
      createTransportRoute(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transport-routes'] })
      setShowForm(false)
      setRouteName('')
      setRouteDescription('')
      setRouteFare('')
      setRouteFrequency('')
      setRouteStopsText('')
      toast.success('Rute transportasi resmi berhasil ditambahkan.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menambahkan rute resmi.')
    },
  })

  const landmarkMutation = useMutation({
    mutationFn: (payload: Parameters<typeof addCustomPOI>[0]) => addCustomPOI(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pois'] })
      setShowForm(false)
      setLandmarkName('')
      setLandmarkCity('Yogyakarta')
      setLandmarkAddress('')
      setLandmarkFee('')
      setLandmarkDesc('')
      setLandmarkCover('')
      toast.success('Landmark resmi berhasil disimpan ke peta.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan landmark.')
    },
  })

  if (!isAuthenticated || profile?.category !== 'lg') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 py-12">
        <div className="w-12 h-12 rounded-full bg-error-bg text-error flex items-center justify-center mb-4">
          <Lock size={22} strokeWidth={1.75} />
        </div>
        <h2 className="text-lg font-semibold text-stone-900 mb-1">Akses Ditolak</h2>
        <p className="text-stone-500 text-sm max-w-sm">
          Halaman ini memerlukan otorisasi Instansi Pemerintah (Local Government).
        </p>
      </div>
    )
  }

  const handleTransitSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const stops = routeStopsText
      .split(',')
      .map((stopName, idx) => ({
        name: stopName.trim(),
        location: {
          type: 'Point' as const,
          coordinates: [110.364203 + idx * 0.005, -7.805284] as [number, number],
        },
        sequence: idx + 1,
      }))
      .filter((s) => s.name.length > 0)

    transitMutation.mutate({
      route_name: routeName,
      transport_type: transportType,
      city: 'Yogyakarta',
      description: routeDescription || null,
      stops,
      fare_from: parseInt(routeFare, 10) || null,
      fare_to: parseInt(routeFare, 10) ? parseInt(routeFare, 10) + 3000 : null,
      frequency_minutes: parseInt(routeFrequency, 10) || null,
    })
  }

  const handleLandmarkSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    landmarkMutation.mutate({
      name: landmarkName,
      category: landmarkCategory,
      city: landmarkCity || 'Yogyakarta',
      address: landmarkAddress || undefined,
      entrance_fee:
        landmarkCategory === 'destination' ? parseInt(landmarkFee, 10) || 0 : null,
      location: {
        type: 'Point' as const,
        coordinates: [
          parseFloat(landmarkLng) || 110.364203,
          parseFloat(landmarkLat) || -7.805284,
        ],
      },
      cover_image_url: landmarkCover || null,
      description: landmarkDesc,
    })
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Card padding="md" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <Link
            to="/account"
            className="text-xs font-medium text-stone-500 hover:text-stone-900 inline-flex items-center gap-1 mb-2"
          >
            <ArrowLeft size={14} strokeWidth={1.75} />
            <span>Kembali ke Akun</span>
          </Link>
          <h1 className="text-2xl font-bold text-stone-900 flex items-center gap-2">
            <Landmark className="text-primary-600" size={22} strokeWidth={1.75} />
            <span>Dashboard Pemerintah Daerah</span>
          </h1>
          <p className="text-stone-500 text-sm mt-0.5">
            Portal resmi kontributor instansi pemerintah kota.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Box size={16} strokeWidth={1.75} />}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm
            ? 'Batal'
            : activeTab === 'transit'
              ? 'Tambah Rute Resmi'
              : activeTab === 'landmarks'
                ? 'Tambah Landmark Resmi'
                : 'Tulis Pengumuman'}
        </Button>
      </Card>

      <div className="flex bg-stone-100 p-1 rounded-xl gap-1">
        {(
          [
            { id: 'transit', label: 'Transportasi Resmi', icon: Route },
            { id: 'landmarks', label: 'Landmark Resmi', icon: MapPin },
            { id: 'articles', label: 'Publikasi Kota', icon: FileText },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id)
                setShowForm(false)
              }}
              className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                active
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Icon size={15} strokeWidth={1.75} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {showForm && (
        <Card padding="lg" className="animate-fade-in">
          {activeTab === 'transit' && (
            <>
              <h2 className="text-base font-semibold mb-4 text-stone-900">
                Tambah Jalur Transportasi Umum Resmi
              </h2>
              <form
                onSubmit={handleTransitSubmit}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">Nama Jalur</label>
                  <input
                    required
                    type="text"
                    value={routeName}
                    onChange={(e) => setRouteName(e.target.value)}
                    placeholder="Contoh: Trans Jogja Jalur 1A"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">Moda Transportasi</label>
                  <select
                    value={transportType}
                    onChange={(e) =>
                      setTransportType(
                        e.target.value as 'angkot' | 'bus' | 'train' | 'ferry' | 'other'
                      )
                    }
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  >
                    <option value="bus">Bus Kota / BRT</option>
                    <option value="angkot">Angkutan Kota</option>
                    <option value="train">Kereta Commuter</option>
                    <option value="ferry">Ferry</option>
                    <option value="other">Lainnya</option>
                  </select>
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-medium text-stone-700">Keterangan Rute</label>
                  <textarea
                    value={routeDescription}
                    onChange={(e) => setRouteDescription(e.target.value)}
                    rows={3}
                    className="w-full p-3 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">Tarif Resmi (Rp)</label>
                  <input
                    required
                    type="number"
                    value={routeFare}
                    onChange={(e) => setRouteFare(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">
                    Interval Kedatangan (Menit)
                  </label>
                  <input
                    required
                    type="number"
                    value={routeFrequency}
                    onChange={(e) => setRouteFrequency(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-medium text-stone-700">
                    Daftar Halte Resmi (pisahkan koma)
                  </label>
                  <input
                    required
                    type="text"
                    value={routeStopsText}
                    onChange={(e) => setRouteStopsText(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="md:col-span-2 pt-3 flex justify-end gap-2.5 border-t border-stone-200">
                  <Button variant="outline" onClick={() => setShowForm(false)}>
                    Batal
                  </Button>
                  <Button type="submit" variant="primary" isLoading={transitMutation.isPending}>
                    Simpan Rute Resmi
                  </Button>
                </div>
              </form>
            </>
          )}

          {activeTab === 'landmarks' && (
            <>
              <h2 className="text-base font-semibold mb-4 text-stone-900">
                Tambah Landmark Cagar Budaya / Wisata Resmi
              </h2>
              <form
                onSubmit={handleLandmarkSubmit}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">Nama Landmark</label>
                  <input
                    required
                    type="text"
                    value={landmarkName}
                    onChange={(e) => setLandmarkName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">Kategori</label>
                  <select
                    value={landmarkCategory}
                    onChange={(e) =>
                      setLandmarkCategory(e.target.value as typeof landmarkCategory)
                    }
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  >
                    {Object.entries(POI_CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">Kota</label>
                  <input
                    required
                    type="text"
                    value={landmarkCity}
                    onChange={(e) => setLandmarkCity(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">Alamat</label>
                  <input
                    type="text"
                    value={landmarkAddress}
                    onChange={(e) => setLandmarkAddress(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                {landmarkCategory === 'destination' && (
                  <div className="space-y-1 md:col-span-2 bg-primary-50 p-3.5 rounded-xl border border-primary-200">
                    <label className="text-xs font-medium text-primary-800 flex items-center gap-1.5">
                      <Ticket size={14} strokeWidth={1.75} />
                      <span>Biaya Tiket Resmi (Rp)</span>
                    </label>
                    <input
                      type="number"
                      value={landmarkFee}
                      onChange={(e) => setLandmarkFee(e.target.value)}
                      min="0"
                      className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                    />
                  </div>
                )}

                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-medium text-stone-700">Deskripsi Resmi</label>
                  <textarea
                    required
                    value={landmarkDesc}
                    onChange={(e) => setLandmarkDesc(e.target.value)}
                    rows={3}
                    className="w-full p-3 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">Latitude</label>
                  <input
                    required
                    type="text"
                    value={landmarkLat}
                    onChange={(e) => setLandmarkLat(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">Longitude</label>
                  <input
                    required
                    type="text"
                    value={landmarkLng}
                    onChange={(e) => setLandmarkLng(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-medium text-stone-700">
                    URL Gambar Sampul (Opsional)
                  </label>
                  <input
                    type="url"
                    value={landmarkCover}
                    onChange={(e) => setLandmarkCover(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="md:col-span-2 pt-3 flex justify-end gap-2.5 border-t border-stone-200">
                  <Button variant="outline" onClick={() => setShowForm(false)}>
                    Batal
                  </Button>
                  <Button type="submit" variant="primary" isLoading={landmarkMutation.isPending}>
                    Simpan Landmark Resmi
                  </Button>
                </div>
              </form>
            </>
          )}

          {activeTab === 'articles' && (
            <div className="text-center py-6 space-y-3">
              <h3 className="text-base font-semibold text-stone-900">
                Tulis Informasi / Panduan Resmi Kota
              </h3>
              <p className="text-sm text-stone-500 max-w-sm mx-auto">
                Sampaikan sejarah, potensi daerah, atau informasi resmi pariwisata kota.
              </p>
              <Link
                to="/write-guide"
                className="inline-flex items-center gap-1.5 px-5 h-10 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl text-sm transition-colors"
              >
                <FileEdit size={16} strokeWidth={1.75} />
                <span>Mulai Menulis Panduan Resmi</span>
              </Link>
            </div>
          )}
        </Card>
      )}

      <Card padding="lg">
        {activeTab === 'transit' && (
          <>
            <h2 className="text-base font-semibold mb-4 text-stone-900">
              Jalur Transportasi Umum Terdaftar
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {routesLoading ? (
                <div className="col-span-full py-8 text-center text-stone-500 text-sm">
                  Memuat data...
                </div>
              ) : !routes || routes.length === 0 ? (
                <div className="col-span-full py-10 text-center text-stone-500 text-sm bg-surface rounded-xl border border-stone-200 border-dashed">
                  Belum ada jalur transportasi resmi yang terdaftar.
                </div>
              ) : (
                routes.map((route) => (
                  <div
                    key={route.id}
                    className="bg-surface rounded-xl border border-stone-200 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Bus size={17} strokeWidth={1.75} className="text-primary-600" />
                        <h3 className="font-semibold text-sm text-stone-900">
                          {route.route_name}
                        </h3>
                      </div>
                      <Badge variant="primary">{route.transport_type}</Badge>
                    </div>
                    <p className="text-xs text-stone-600">
                      {route.description || 'Tidak ada deskripsi.'}
                    </p>
                    <div className="bg-white p-2.5 rounded-lg border border-stone-200 space-y-1 text-xs text-stone-600">
                      <p>
                        <strong>Pemberhentian Resmi:</strong>{' '}
                        {route.stops.map((s) => s.name).join(' → ') || 'Belum diisi'}
                      </p>
                      <div className="flex justify-between pt-1 border-t border-stone-100">
                        <span>
                          Tarif: Rp {route.fare_from?.toLocaleString('id-ID') || '3.600'}
                        </span>
                        <span>Interval: Tiap {route.frequency_minutes || 10} mnt</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {activeTab === 'landmarks' && (
          <div className="py-10 text-center text-stone-500 text-sm bg-surface rounded-xl border border-stone-200 border-dashed">
            Gunakan tombol di atas untuk menambahkan landmark resmi langsung ke katalog peta KotaU.
          </div>
        )}

        {activeTab === 'articles' && (
          <>
            <h2 className="text-base font-semibold mb-4 text-stone-900">
              Publikasi Resmi Saya
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {articlesLoading ? (
                <div className="py-8 text-center text-stone-500 text-sm">
                  Memuat artikel...
                </div>
              ) : lgArticles.length === 0 ? (
                <div className="py-10 text-center text-stone-500 text-sm bg-surface rounded-xl border border-stone-200 border-dashed">
                  Belum ada publikasi resmi yang diterbitkan.
                </div>
              ) : (
                lgArticles.map((art) => (
                  <div
                    key={art.id}
                    className="bg-surface rounded-xl border border-stone-200 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                  >
                    <div>
                      <h3 className="font-semibold text-sm text-stone-900">{art.title}</h3>
                      <p className="text-xs text-stone-600 mt-1 line-clamp-1">
                        {art.excerpt || 'Tidak ada ringkasan.'}
                      </p>
                    </div>
                    <Link
                      to={`/guides/${art.slug}`}
                      className="inline-flex items-center justify-center px-4 h-9 border border-stone-300 bg-white hover:bg-stone-100 rounded-xl text-xs font-semibold text-stone-800"
                    >
                      Buka Panduan
                    </Link>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
