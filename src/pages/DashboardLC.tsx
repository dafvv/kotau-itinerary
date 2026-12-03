import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchListings,
  createListing,
  fetchTransportRoutes,
  createTransportRoute,
} from '@/lib/api/listings'
import { addCustomPOI } from '@/lib/api/poi'
import type { CreateListingPayload, ListingType } from '@/types/listing'
import { LISTING_TYPE_LABELS } from '@/types/listing'
import { POI_CATEGORY_LABELS } from '@/types/poi'
import { parsePostGISPoint } from '@/types/geo'
import {
  ArrowLeft,
  Box,
  Bus,
  Image,
  Lock,
  MapPin,
  Route,
  Store,
  Ticket,
} from 'lucide-react'
import { Badge, Button, Card, useToast } from '@/components/ui'

type DashboardTab = 'listings' | 'transit' | 'landmarks'

export function DashboardLC() {
  const { isAuthenticated, profile } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [activeTab, setActiveTab] = useState<DashboardTab>('listings')
  const [showForm, setShowForm] = useState(false)

  // Listing Form
  const [name, setName] = useState('')
  const [type, setType] = useState<ListingType>('accommodation')
  const [address, setAddress] = useState('')
  const [priceFrom, setPriceFrom] = useState('')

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
  const [landmarkLat, setLandmarkLat] = useState('-7.7956')
  const [landmarkLng, setLandmarkLng] = useState('110.3695')
  const [landmarkCover, setLandmarkCover] = useState('')

  const { data: listings, isLoading: listingsLoading } = useQuery({
    queryKey: ['listings'],
    queryFn: fetchListings,
    enabled: isAuthenticated && profile?.category === 'lc',
  })

  const { data: routes, isLoading: routesLoading } = useQuery({
    queryKey: ['transport-routes'],
    queryFn: fetchTransportRoutes,
    enabled: isAuthenticated && profile?.category === 'lc',
  })

  const listingMutation = useMutation({
    mutationFn: (payload: CreateListingPayload) => createListing(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] })
      setShowForm(false)
      setName('')
      setAddress('')
      setPriceFrom('')
      toast.success('Layanan berhasil didaftarkan.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal mendaftarkan layanan.')
    },
  })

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
      toast.success('Rute transportasi berhasil ditambahkan.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menambahkan rute.')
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
      toast.success('Landmark / POI baru berhasil didaftarkan.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal mendaftarkan landmark.')
    },
  })

  if (!isAuthenticated || profile?.category !== 'lc') {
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

  const handleListingSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload: CreateListingPayload = {
      owner_id: profile.id,
      name,
      type,
      description: 'Layanan mitra lokal di KotaU.',
      address,
      city: 'Yogyakarta',
      location: { type: 'Point', coordinates: [110.365839, -7.792784] },
      cover_image_url: null,
      images: [],
      price_range: 'budget',
      price_from: parseInt(priceFrom, 10) || 0,
      price_unit: 'hari',
      contact_phone: null,
      contact_whatsapp: null,
      contact_email: null,
      contact_instagram: null,
      operating_hours: null,
      amenities: ['Layanan Ramah', 'Terverifikasi'],
      is_active: true,
      metadata: {},
    }
    listingMutation.mutate(payload)
  }

  const handleTransitSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const stops = routeStopsText
      .split(',')
      .map((stopName, idx) => ({
        name: stopName.trim(),
        location: {
          type: 'Point' as const,
          coordinates: [110.365839 + idx * 0.005, -7.792784] as [number, number],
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
      fare_to: parseInt(routeFare, 10) ? parseInt(routeFare, 10) + 5000 : null,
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
          parseFloat(landmarkLng) || 110.365839,
          parseFloat(landmarkLat) || -7.792784,
        ],
      },
      cover_image_url: landmarkCover || null,
      description: landmarkDesc,
    })
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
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
            <Store className="text-primary-600" size={22} strokeWidth={1.75} />
            <span>Dashboard Mitra Lokal</span>
          </h1>
          <p className="text-stone-500 text-sm mt-0.5">
            Kelola layanan usaha, transportasi lokal, dan titik landmark di kota Anda.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Box size={16} strokeWidth={1.75} />}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm
            ? 'Batal'
            : activeTab === 'listings'
              ? 'Tambah Usaha'
              : activeTab === 'transit'
                ? 'Tambah Rute'
                : 'Tambah Landmark'}
        </Button>
      </Card>

      {/* Tab System */}
      <div className="flex bg-stone-100 p-1 rounded-xl gap-1">
        {(
          [
            { id: 'listings', label: 'Usaha (Listings)', icon: Store },
            { id: 'transit', label: 'Rute Transportasi', icon: Route },
            { id: 'landmarks', label: 'Landmark / POI', icon: MapPin },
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

      {/* Conditional Forms */}
      {showForm && (
        <Card padding="lg" className="animate-fade-in">
          {activeTab === 'listings' && (
            <>
              <h2 className="text-base font-semibold mb-4 text-stone-900">
                Daftarkan Usaha Baru
              </h2>
              <form
                onSubmit={handleListingSubmit}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">Nama Usaha</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Jogja Car Rental"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">Kategori</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ListingType)}
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  >
                    {Object.entries(LISTING_TYPE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-medium text-stone-700">Alamat Lengkap</label>
                  <input
                    required
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Contoh: Jl. Diponegoro No. 10, Yogyakarta"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">
                    Harga Mulai Dari (Rp)
                  </label>
                  <input
                    required
                    type="number"
                    value={priceFrom}
                    onChange={(e) => setPriceFrom(e.target.value)}
                    placeholder="Contoh: 150000"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="md:col-span-2 pt-3 flex justify-end gap-2.5 border-t border-stone-200">
                  <Button variant="outline" onClick={() => setShowForm(false)}>
                    Batal
                  </Button>
                  <Button type="submit" variant="primary" isLoading={listingMutation.isPending}>
                    Simpan Usaha
                  </Button>
                </div>
              </form>
            </>
          )}

          {activeTab === 'transit' && (
            <>
              <h2 className="text-base font-semibold mb-4 text-stone-900">
                Tambah Rute Transportasi Lokal
              </h2>
              <form
                onSubmit={handleTransitSubmit}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">Nama Rute</label>
                  <input
                    required
                    type="text"
                    value={routeName}
                    onChange={(e) => setRouteName(e.target.value)}
                    placeholder="Contoh: Shuttle Trans-Malioboro"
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
                    <option value="bus">Bus / Shuttle</option>
                    <option value="angkot">Angkot / Elf</option>
                    <option value="train">Kereta Api</option>
                    <option value="other">Lainnya</option>
                  </select>
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-medium text-stone-700">Deskripsi Rute</label>
                  <textarea
                    value={routeDescription}
                    onChange={(e) => setRouteDescription(e.target.value)}
                    rows={3}
                    placeholder="Beroperasi tiap 15 menit dari stasiun utama ke Malioboro."
                    className="w-full p-3 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">
                    Tarif Rata-rata (Rp)
                  </label>
                  <input
                    required
                    type="number"
                    value={routeFare}
                    onChange={(e) => setRouteFare(e.target.value)}
                    placeholder="5000"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-stone-700">
                    Frekuensi Kedatangan (Menit)
                  </label>
                  <input
                    required
                    type="number"
                    value={routeFrequency}
                    onChange={(e) => setRouteFrequency(e.target.value)}
                    placeholder="15"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-medium text-stone-700">
                    Daftar Halte (Pisahkan dengan koma)
                  </label>
                  <input
                    required
                    type="text"
                    value={routeStopsText}
                    onChange={(e) => setRouteStopsText(e.target.value)}
                    placeholder="Halte Stasiun Tugu, Halte Malioboro 1, Alun-Alun"
                    className="w-full h-10 px-3.5 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm focus:outline-none focus:border-primary-600"
                  />
                </div>

                <div className="md:col-span-2 pt-3 flex justify-end gap-2.5 border-t border-stone-200">
                  <Button variant="outline" onClick={() => setShowForm(false)}>
                    Batal
                  </Button>
                  <Button type="submit" variant="primary" isLoading={transitMutation.isPending}>
                    Simpan Rute
                  </Button>
                </div>
              </form>
            </>
          )}

          {activeTab === 'landmarks' && (
            <>
              <h2 className="text-base font-semibold mb-4 text-stone-900">
                Tambah Landmark / POI Baru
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
                    placeholder="Contoh: Museum Kereta Keraton"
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
                  <label className="text-xs font-medium text-stone-700">Alamat Lengkap</label>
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
                      <span>Biaya Tiket Masuk (Rp)</span>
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
                  <label className="text-xs font-medium text-stone-700">Deskripsi</label>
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
                    Simpan Landmark
                  </Button>
                </div>
              </form>
            </>
          )}
        </Card>
      )}

      {/* Data List */}
      <Card padding="lg">
        {activeTab === 'listings' && (
          <>
            <h2 className="text-base font-semibold mb-4 text-stone-900">
              Daftar Usaha Terdaftar
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {listingsLoading ? (
                <div className="col-span-full py-8 text-center text-stone-500 text-sm">
                  Memuat data...
                </div>
              ) : listings?.length === 0 ? (
                <div className="col-span-full py-10 text-center text-stone-500 text-sm bg-surface rounded-xl border border-stone-200 border-dashed">
                  Belum ada usaha yang didaftarkan.
                </div>
              ) : (
                listings?.map((listing) => (
                  <div
                    key={listing.id}
                    className="bg-surface rounded-xl border border-stone-200 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center shrink-0">
                        <Store size={18} strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm text-stone-900 truncate">
                          {listing.name}
                        </h3>
                        <p className="text-xs text-stone-500">
                          {LISTING_TYPE_LABELS[listing.type]}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-stone-600 truncate flex items-center gap-1">
                      <MapPin size={13} strokeWidth={1.75} />
                      <span>{listing.address}</span>
                    </p>
                    <div className="pt-2 border-t border-stone-200 flex justify-between items-center text-xs">
                      <Badge variant={listing.is_active ? 'success' : 'default'}>
                        {listing.is_active ? 'Aktif' : 'Non-aktif'}
                      </Badge>
                      <span className="font-semibold text-stone-800">
                        {listing.price_from
                          ? `Rp ${listing.price_from.toLocaleString('id-ID')}`
                          : 'Gratis'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {activeTab === 'transit' && (
          <>
            <h2 className="text-base font-semibold mb-4 text-stone-900">
              Daftar Rute Transportasi
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {routesLoading ? (
                <div className="col-span-full py-8 text-center text-stone-500 text-sm">
                  Memuat data...
                </div>
              ) : !routes || routes.length === 0 ? (
                <div className="col-span-full py-10 text-center text-stone-500 text-sm bg-surface rounded-xl border border-stone-200 border-dashed">
                  Belum ada rute transportasi lokal terdaftar.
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
                        <strong>Halte:</strong>{' '}
                        {route.stops.map((s) => s.name).join(' → ') || 'Belum diisi'}
                      </p>
                      <div className="flex justify-between pt-1 border-t border-stone-100">
                        <span>
                          Tarif: Rp {route.fare_from?.toLocaleString('id-ID') || '5.000'}
                        </span>
                        <span>Frekuensi: Tiap {route.frequency_minutes || 15} mnt</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {activeTab === 'landmarks' && (
          <div className="py-10 text-center text-stone-500 text-sm bg-surface rounded-xl border border-stone-200 border-dashed space-y-2">
            <div className="flex justify-center text-stone-400">
              <Image size={24} strokeWidth={1.75} />
            </div>
            <p>
              Gunakan formulir di atas untuk mendaftarkan landmark baru ke katalog peta KotaU
              ({parsePostGISPoint({ type: 'Point', coordinates: [110.3658, -7.7927] }).lat.toFixed(2)}).
            </p>
          </div>
        )}
      </Card>
    </div>
  )
}
