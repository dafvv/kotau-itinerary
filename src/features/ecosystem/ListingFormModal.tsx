import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Upload, X } from 'lucide-react'
import { z } from 'zod'
import { createListing, updateListing } from '@/lib/api/listings'
import { fetchPOIs } from '@/lib/api/poi'
import { uploadImageToSupabase } from '@/lib/api/storage'
import { parsePostGISPoint, toPostGISPoint } from '@/types/geo'
import {
  LISTING_TYPE_LABELS,
  type Listing,
  type ListingType,
  type PriceRange,
} from '@/types/listing'
import { CoordinatePickerMap } from '@/components/map/CoordinatePickerMap'
import { Button, Input, Modal, Select, useToast } from '@/components/ui'

interface ListingFormModalProps {
  isOpen: boolean
  initialListing: Listing | null
  onClose: () => void
}

const listingFormSchema = z.object({
  name: z.string().trim().min(2, 'Nama usaha minimal 2 karakter.'),
  type: z.enum(['accommodation', 'culinary', 'rental', 'guide', 'activity', 'shopping']),
  city: z.string().trim().min(2, 'Kota minimal 2 karakter.'),
  address: z.string().trim().min(4, 'Alamat lengkap minimal 4 karakter.'),
  priceFrom: z
    .number()
    .int('Harga harus berupa bilangan bulat.')
    .min(0, 'Harga tidak boleh negatif.')
    .nullable(),
  lat: z.number().min(-90, 'Latitude tidak valid.').max(90, 'Latitude tidak valid.'),
  lng: z.number().min(-180, 'Longitude tidak valid.').max(180, 'Longitude tidak valid.'),
})

const PRICE_RANGE_OPTIONS: { value: PriceRange; label: string }[] = [
  { value: 'budget', label: 'Terjangkau (Budget)' },
  { value: 'mid', label: 'Menengah (Mid)' },
  { value: 'upscale', label: 'Premium (Upscale)' },
]

const PRICE_UNIT_OPTIONS = ['malam', 'porsi', 'hari', 'orang', 'paket']

export function ListingFormModal({
  isOpen,
  initialListing,
  onClose,
}: ListingFormModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialListing ? 'Ubah Data Usaha' : 'Daftarkan Usaha Baru'}
      description="Lengkapi detail layanan lokal, titik lokasi peta, dan kontak agar mudah ditemukan wisatawan."
      maxWidthClass="max-w-2xl"
    >
      <ListingFormInner
        key={initialListing?.id ?? 'new'}
        initialListing={initialListing}
        onClose={onClose}
      />
    </Modal>
  )
}

function ListingFormInner({
  initialListing,
  onClose,
}: {
  initialListing: Listing | null
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const initialPoint = initialListing
    ? parsePostGISPoint(initialListing.location)
    : { lat: -7.7956, lng: 110.3695 }

  const [name, setName] = useState(initialListing?.name ?? '')
  const [type, setType] = useState<ListingType>(initialListing?.type ?? 'accommodation')
  const [city, setCity] = useState(initialListing?.city ?? 'Yogyakarta')
  const [address, setAddress] = useState(initialListing?.address ?? '')
  const [description, setDescription] = useState(initialListing?.description ?? '')
  const [priceRange, setPriceRange] = useState<PriceRange>(
    initialListing?.price_range ?? 'budget'
  )
  const [priceFrom, setPriceFrom] = useState(
    initialListing?.price_from !== null && initialListing?.price_from !== undefined
      ? String(initialListing.price_from)
      : ''
  )
  const [priceUnit, setPriceUnit] = useState(initialListing?.price_unit ?? 'hari')
  const [contactWhatsapp, setContactWhatsapp] = useState(
    initialListing?.contact_whatsapp ?? ''
  )
  const [contactPhone, setContactPhone] = useState(initialListing?.contact_phone ?? '')
  const [contactInstagram, setContactInstagram] = useState(
    initialListing?.contact_instagram ?? ''
  )
  const [contactEmail, setContactEmail] = useState(initialListing?.contact_email ?? '')
  const [amenitiesText, setAmenitiesText] = useState(
    initialListing?.amenities.join(', ') ?? ''
  )
  const [poiId, setPoiId] = useState(initialListing?.poi_id ?? '')
  const [coverImageUrl, setCoverImageUrl] = useState(
    initialListing?.cover_image_url ?? ''
  )
  const [lat, setLat] = useState(initialPoint.lat.toFixed(6))
  const [lng, setLng] = useState(initialPoint.lng.toFixed(6))
  const [isUploading, setIsUploading] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)

  const { data: pois = [] } = useQuery({
    queryKey: ['pois-for-listing-link'],
    queryFn: () => fetchPOIs(),
  })

  const mutation = useMutation({
    mutationFn: async () => {
      setFieldError(null)
      const parsedLat = Number.parseFloat(lat)
      const parsedLng = Number.parseFloat(lng)
      const parsedPrice = priceFrom.trim() ? Number(priceFrom.trim()) : null

      const parsed = listingFormSchema.safeParse({
        name,
        type,
        city,
        address,
        priceFrom: parsedPrice,
        lat: parsedLat,
        lng: parsedLng,
      })

      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? 'Data usaha tidak valid.')
      }

      const amenities = amenitiesText
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item.length > 0)

      const payload = {
        poi_id: poiId || null,
        name: parsed.data.name,
        type: parsed.data.type,
        description: description.trim() || null,
        address: parsed.data.address,
        city: parsed.data.city,
        location: toPostGISPoint({ lat: parsed.data.lat, lng: parsed.data.lng }),
        cover_image_url: coverImageUrl.trim() || null,
        images: coverImageUrl.trim() ? [coverImageUrl.trim()] : [],
        price_range: priceRange,
        price_from: parsed.data.priceFrom,
        price_unit: priceUnit.trim() || null,
        contact_phone: contactPhone.trim() || null,
        contact_whatsapp: contactWhatsapp.trim() || null,
        contact_email: contactEmail.trim() || null,
        contact_instagram: contactInstagram.trim() || null,
        operating_hours: initialListing?.operating_hours ?? null,
        amenities,
        is_active: initialListing ? initialListing.is_active : true,
        metadata: initialListing?.metadata ?? {},
      }

      if (initialListing) {
        return updateListing(initialListing.id, payload)
      }
      return createListing(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-listings'] })
      queryClient.invalidateQueries({ queryKey: ['listings'] })
      queryClient.invalidateQueries({ queryKey: ['nearby-listings'] })
      toast.success(
        initialListing ? 'Data usaha berhasil diperbarui.' : 'Usaha baru berhasil didaftarkan.'
      )
      onClose()
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan data usaha.'
      setFieldError(msg)
      toast.error(msg)
    },
  })

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const cdnUrl = await uploadImageToSupabase(file, 'listing-images')
      setCoverImageUrl(cdnUrl)
      toast.success('Foto usaha berhasil diunggah.')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah foto.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const parsedLatNum = Number.parseFloat(lat)
  const parsedLngNum = Number.parseFloat(lng)
  const mapCoord = {
    lat: Number.isFinite(parsedLatNum) ? parsedLatNum : -7.7956,
    lng: Number.isFinite(parsedLngNum) ? parsedLngNum : 110.3695,
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        mutation.mutate()
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <Input
          id="listing-name"
          label="Nama usaha"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="cth: Homestay Taman Sari"
        />

        <Select
          id="listing-type"
          label="Kategori usaha"
          value={type}
          onChange={(e) => setType(e.target.value as ListingType)}
        >
          {Object.entries(LISTING_TYPE_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>

        <Input
          id="listing-city"
          label="Kota"
          required
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="cth: Yogyakarta"
        />

        <Select
          id="listing-poi-link"
          label="Tautkan ke Destinasi Terdekat (opsional)"
          value={poiId}
          onChange={(e) => setPoiId(e.target.value)}
        >
          <option value="">Tidak ditautkan (gunakan jarak peta)</option>
          {pois.map((poi) => (
            <option key={poi.id} value={poi.id}>
              {poi.name} ({poi.city})
            </option>
          ))}
        </Select>
      </div>

      <Input
        id="listing-address"
        label="Alamat lengkap"
        required
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        placeholder="Jalan, nomor, kecamatan"
      />

      <div>
        <label
          htmlFor="listing-desc"
          className="text-xs font-medium font-ui-round text-ink-700 mb-1.5 block"
        >
          Deskripsi layanan
        </label>
        <textarea
          id="listing-desc"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Jelaskan keunggulan layanan, jam operasional, atau paket yang tersedia..."
          className="w-full rounded-2xl bg-surface-card border border-ink-200 hover:border-ink-300 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12 resize-none transition-all duration-150"
        />
      </div>

      {/* Pricing */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="sm:col-span-2">
          <Select
            id="listing-price-range"
            label="Rentang harga"
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value as PriceRange)}
          >
            {PRICE_RANGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>

        <Input
          id="listing-price-from"
          label="Harga mulai (Rp)"
          type="number"
          min={0}
          value={priceFrom}
          onChange={(e) => setPriceFrom(e.target.value)}
          placeholder="cth: 150000"
        />

        <Select
          id="listing-price-unit"
          label="Satuan harga"
          value={priceUnit}
          onChange={(e) => setPriceUnit(e.target.value)}
        >
          {PRICE_UNIT_OPTIONS.map((unit) => (
            <option key={unit} value={unit}>
              per {unit}
            </option>
          ))}
        </Select>
      </div>

      {/* Contacts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <Input
          id="listing-wa"
          label="Nomor WhatsApp (opsional)"
          value={contactWhatsapp}
          onChange={(e) => setContactWhatsapp(e.target.value)}
          placeholder="cth: 6281234567890"
        />
        <Input
          id="listing-phone"
          label="Telepon (opsional)"
          value={contactPhone}
          onChange={(e) => setContactPhone(e.target.value)}
          placeholder="cth: 0274-123456"
        />
        <Input
          id="listing-ig"
          label="Instagram (opsional)"
          value={contactInstagram}
          onChange={(e) => setContactInstagram(e.target.value)}
          placeholder="cth: @homestaytamansari"
        />
        <Input
          id="listing-email"
          label="Email (opsional)"
          type="email"
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          placeholder="cth: info@usaha.id"
        />
      </div>

      <Input
        id="listing-amenities"
        label="Fasilitas (pisahkan dengan koma)"
        value={amenitiesText}
        onChange={(e) => setAmenitiesText(e.target.value)}
        placeholder="cth: WiFi Gratis, Parkir Luas, Sarapan"
      />

      {/* Cover Photo */}
      <div className="space-y-2">
        <span className="text-xs font-medium font-ui-round text-ink-700 block">
          Foto sampul usaha
        </span>
        <div className="flex items-center gap-3 flex-wrap">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <Button
            type="button"
            variant="pastel"
            size="sm"
            pill
            isLoading={isUploading}
            leftIcon={<Upload size={14} strokeWidth={1.75} />}
            onClick={() => fileInputRef.current?.click()}
          >
            Unggah Foto Usaha
          </Button>
          {coverImageUrl && (
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-ink-200/80 shadow-xs">
              <img
                src={coverImageUrl}
                alt="Pratinjau usaha"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setCoverImageUrl('')}
                className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-ink-900/75 text-white flex items-center justify-center cursor-pointer hover:bg-ink-900 transition-colors"
                aria-label="Hapus foto"
              >
                <X size={10} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Location Picker */}
      <div className="space-y-2.5 pt-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            id="listing-lat"
            label="Latitude"
            type="number"
            step="any"
            required
            value={lat}
            onChange={(e) => setLat(e.target.value)}
          />
          <Input
            id="listing-lng"
            label="Longitude"
            type="number"
            step="any"
            required
            value={lng}
            onChange={(e) => setLng(e.target.value)}
          />
        </div>
        <CoordinatePickerMap
          value={mapCoord}
          onChange={(next) => {
            setLat(next.lat.toFixed(6))
            setLng(next.lng.toFixed(6))
          }}
        />
      </div>

      {fieldError && (
        <div
          role="alert"
          className="rounded-2xl bg-pastel-blush border border-pastel-blush-border px-3.5 py-2.5 text-xs font-medium text-pastel-blush-ink"
        >
          {fieldError}
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-3 border-t border-ink-200/75">
        <Button type="button" variant="outline" pill className="flex-1" onClick={onClose}>
          Batal
        </Button>
        <Button
          type="submit"
          variant="primary"
          pill
          className="flex-1"
          isLoading={mutation.isPending}
        >
          {initialListing ? 'Simpan Perubahan' : 'Daftarkan Usaha'}
        </Button>
      </div>
    </form>
  )
}
