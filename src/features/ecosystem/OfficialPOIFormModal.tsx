import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Upload, X } from 'lucide-react'
import { addCustomPOI, updatePOI } from '@/lib/api/poi'
import { uploadImageToSupabase } from '@/lib/api/storage'
import { parsePostGISPoint, toPostGISPoint } from '@/types/geo'
import { POI_CATEGORY_LABELS, type POICategory, type POIMarker } from '@/types/poi'
import { CoordinatePickerMap } from '@/components/map/CoordinatePickerMap'
import { Button, Input, Modal, Select, useToast } from '@/components/ui'

interface OfficialPOIFormModalProps {
  isOpen: boolean
  initialPOI: POIMarker | null
  onClose: () => void
}

const CATEGORIES: POICategory[] = [
  'destination',
  'culinary',
  'accommodation',
  'activity',
  'shopping',
  'transport',
  'rental',
  'other',
]

export function OfficialPOIFormModal({
  isOpen,
  initialPOI,
  onClose,
}: OfficialPOIFormModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialPOI ? 'Ubah Data Landmark / POI' : 'Tambah Landmark Resmi'}
      description="Titik landmark resmi langsung ditandai terverifikasi di peta eksplorasi KotaU."
      maxWidthClass="max-w-2xl"
    >
      <OfficialPOIFormInner
        key={initialPOI?.id ?? 'new'}
        initialPOI={initialPOI}
        onClose={onClose}
      />
    </Modal>
  )
}

function OfficialPOIFormInner({
  initialPOI,
  onClose,
}: {
  initialPOI: POIMarker | null
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const initialPoint = initialPOI
    ? parsePostGISPoint(initialPOI.location)
    : { lat: -7.805284, lng: 110.364203 }

  const [name, setName] = useState(initialPOI?.name ?? '')
  const [category, setCategory] = useState<POICategory>(initialPOI?.category ?? 'destination')
  const [city, setCity] = useState(initialPOI?.city ?? 'Yogyakarta')
  const [address, setAddress] = useState(initialPOI?.address ?? '')
  const [entranceFee, setEntranceFee] = useState(
    initialPOI?.entrance_fee !== null && initialPOI?.entrance_fee !== undefined
      ? String(initialPOI.entrance_fee)
      : ''
  )
  const [description, setDescription] = useState(initialPOI?.description ?? '')
  const [coverImageUrl, setCoverImageUrl] = useState(initialPOI?.cover_image_url ?? '')
  const [lat, setLat] = useState(initialPoint.lat.toFixed(6))
  const [lng, setLng] = useState(initialPoint.lng.toFixed(6))
  const [isUploading, setIsUploading] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: async () => {
      setFieldError(null)
      const parsedLat = Number.parseFloat(lat)
      const parsedLng = Number.parseFloat(lng)
      if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
        throw new Error('Koordinat lintang tidak valid.')
      }
      if (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180) {
        throw new Error('Koordinat bujur tidak valid.')
      }

      const parsedFee = entranceFee.trim() ? Number.parseInt(entranceFee, 10) : null
      const cleanFee =
        category === 'destination' && parsedFee !== null && Number.isFinite(parsedFee)
          ? Math.max(0, parsedFee)
          : null

      if (initialPOI) {
        return updatePOI(initialPOI.id, {
          name: name.trim(),
          category,
          city: city.trim(),
          address: address.trim() || null,
          entrance_fee: cleanFee,
          location: toPostGISPoint({ lat: parsedLat, lng: parsedLng }),
          cover_image_url: coverImageUrl.trim() || null,
          description: description.trim() || null,
          is_verified: true,
        })
      }

      return addCustomPOI({
        name: name.trim(),
        category,
        city: city.trim(),
        address: address.trim() || undefined,
        entrance_fee: cleanFee,
        location: toPostGISPoint({ lat: parsedLat, lng: parsedLng }),
        cover_image_url: coverImageUrl.trim() || null,
        description: description.trim() || undefined,
        is_verified: true,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lg-pois'] })
      queryClient.invalidateQueries({ queryKey: ['explore-pois'] })
      queryClient.invalidateQueries({ queryKey: ['pois'] })
      queryClient.invalidateQueries({ queryKey: ['home-pois'] })
      toast.success(
        initialPOI ? 'Landmark resmi diperbarui.' : 'Landmark resmi berhasil ditambahkan.'
      )
      onClose()
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan landmark.'
      setFieldError(msg)
      toast.error(msg)
    },
  })

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const cdnUrl = await uploadImageToSupabase(file, 'poi-images')
      setCoverImageUrl(cdnUrl)
      toast.success('Foto landmark berhasil diunggah.')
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
    lat: Number.isFinite(parsedLatNum) ? parsedLatNum : -7.805284,
    lng: Number.isFinite(parsedLngNum) ? parsedLngNum : 110.364203,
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
          id="lg-poi-name"
          label="Nama landmark / destinasi"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="cth: Museum Sonobudoyo"
        />
        <Select
          id="lg-poi-category"
          label="Kategori"
          value={category}
          onChange={(e) => setCategory(e.target.value as POICategory)}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {POI_CATEGORY_LABELS[cat]}
            </option>
          ))}
        </Select>
        <Input
          id="lg-poi-city"
          label="Kota"
          required
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="cth: Yogyakarta"
        />
        <Input
          id="lg-poi-address"
          label="Alamat"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Jalan, kelurahan, kecamatan"
        />
      </div>

      {category === 'destination' && (
        <Input
          id="lg-poi-fee"
          label="Biaya tiket masuk resmi (Rp)"
          type="number"
          min={0}
          value={entranceFee}
          onChange={(e) => setEntranceFee(e.target.value)}
          placeholder="0 jika gratis"
        />
      )}

      <div>
        <label
          htmlFor="lg-poi-desc"
          className="text-xs font-medium font-ui-round text-ink-700 mb-1.5 block"
        >
          Deskripsi resmi
          <span className="ml-1 text-error" aria-hidden="true">
            *
          </span>
        </label>
        <textarea
          id="lg-poi-desc"
          rows={2}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Informasi sejarah, jam buka, atau daya tarik resmi..."
          className="w-full rounded-2xl bg-surface-card border border-ink-200 hover:border-ink-300 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12 resize-none transition-all duration-150"
        />
      </div>

      {/* Photo */}
      <div className="space-y-2">
        <span className="text-xs font-medium font-ui-round text-ink-700 block">
          Foto sampul landmark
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
            Unggah Foto POI
          </Button>
          {coverImageUrl && (
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-ink-200/80 shadow-xs">
              <img
                src={coverImageUrl}
                alt="Pratinjau landmark"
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

      {/* Coordinates */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            id="lg-poi-lat"
            label="Latitude"
            type="number"
            step="any"
            required
            value={lat}
            onChange={(e) => setLat(e.target.value)}
          />
          <Input
            id="lg-poi-lng"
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
          disabled={!name.trim() || !city.trim() || !description.trim()}
        >
          {initialPOI ? 'Simpan Perubahan' : 'Simpan Landmark Resmi'}
        </Button>
      </div>
    </form>
  )
}
