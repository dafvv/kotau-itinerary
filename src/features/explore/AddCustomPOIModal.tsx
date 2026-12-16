import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, MapPin, Upload, X } from 'lucide-react'
import { addCustomPOI } from '@/lib/api/poi'
import { uploadImageToSupabase } from '@/lib/api/storage'
import { useMapContext } from '@/contexts/useMapContext'
import { toPostGISPoint } from '@/types/geo'
import { POI_CATEGORY_LABELS, type POICategory, type POIMarker } from '@/types/poi'
import { Button, Input, Modal, Select, useToast } from '@/components/ui'

interface AddCustomPOIModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated: (poi: POIMarker) => void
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

export function AddCustomPOIModal({ isOpen, onClose, onCreated }: AddCustomPOIModalProps) {
  const { center } = useMapContext()
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState('')
  const [category, setCategory] = useState<POICategory>('destination')
  const [city, setCity] = useState('Yogyakarta')
  const [address, setAddress] = useState('')
  const [entranceFee, setEntranceFee] = useState('')
  const [description, setDescription] = useState('')
  const [lat, setLat] = useState(() => center.lat.toFixed(6))
  const [lng, setLng] = useState(() => center.lng.toFixed(6))
  const [coverImageUrl, setCoverImageUrl] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const resetForm = () => {
    setName('')
    setCategory('destination')
    setCity('Yogyakarta')
    setAddress('')
    setEntranceFee('')
    setDescription('')
    setLat(center.lat.toFixed(6))
    setLng(center.lng.toFixed(6))
    setCoverImageUrl('')
    setFormError(null)
  }

  const parsedLat = Number.parseFloat(lat)
  const parsedLng = Number.parseFloat(lng)
  const isLatValid = Number.isFinite(parsedLat) && parsedLat >= -90 && parsedLat <= 90
  const isLngValid = Number.isFinite(parsedLng) && parsedLng >= -180 && parsedLng <= 180

  const createMutation = useMutation({
    mutationFn: async () => {
      setFormError(null)
      if (!name.trim()) {
        throw new Error('Nama tempat wajib diisi.')
      }
      if (!city.trim()) {
        throw new Error('Nama kota wajib diisi.')
      }
      if (!isLatValid) {
        throw new Error('Koordinat lintang (latitude) tidak valid.')
      }
      if (!isLngValid) {
        throw new Error('Koordinat bujur (longitude) tidak valid.')
      }

      const parsedFee = entranceFee.trim() ? Number.parseInt(entranceFee, 10) : null
      return addCustomPOI({
        name: name.trim(),
        category,
        city: city.trim(),
        address: address.trim() || undefined,
        entrance_fee:
          category === 'destination' && parsedFee !== null && Number.isFinite(parsedFee)
            ? Math.max(0, parsedFee)
            : null,
        location: toPostGISPoint({ lat: parsedLat, lng: parsedLng }),
        cover_image_url: coverImageUrl.trim() || null,
        description: description.trim() || undefined,
      })
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['explore-pois'] })
      queryClient.invalidateQueries({ queryKey: ['pois'] })
      queryClient.invalidateQueries({ queryKey: ['home-pois'] })
      toast.success(`"${created.name}" berhasil ditambahkan ke peta KotaU.`)
      resetForm()
      onCreated(created)
      onClose()
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Gagal menambahkan tempat.'
      setFormError(msg)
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
      toast.success('Foto tempat berhasil diunggah.')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah foto.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tambah Tempat Baru"
      description="Bagikan destinasi wisata, kuliner, atau titik menarik lokal ke peta KotaU."
      maxWidthClass="max-w-lg"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          createMutation.mutate()
        }}
        className="space-y-4"
      >
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl bg-pastel-blush border border-pastel-blush-border px-3.5 py-2.5 text-xs font-medium text-pastel-blush-ink"
          >
            <AlertCircle size={15} strokeWidth={2} className="shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <Input
          id="custom-poi-name"
          label="Nama tempat"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (formError) setFormError(null)
          }}
          placeholder="cth: Warung Kopi Klotok Kaliurang"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Select
            id="custom-poi-category"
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
            id="custom-poi-city"
            label="Kota"
            required
            value={city}
            onChange={(e) => {
              setCity(e.target.value)
              if (formError) setFormError(null)
            }}
            placeholder="cth: Yogyakarta"
          />
        </div>

        <Input
          id="custom-poi-address"
          label="Alamat (opsional)"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Jalan, kecamatan, atau patokan lokasi"
        />

        {category === 'destination' && (
          <Input
            id="custom-poi-fee"
            label="Estimasi tiket masuk (Rp, opsional)"
            type="number"
            min={0}
            value={entranceFee}
            onChange={(e) => setEntranceFee(e.target.value)}
            placeholder="0 jika gratis"
          />
        )}

        <div className="rounded-2xl bg-surface-cream border border-ink-200/80 p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-xs font-ui-round font-semibold text-ink-800 block">
                Koordinat Lokasi
              </span>
              <span className="text-[11px] font-mono tabular-nums text-ink-500">
                {isLatValid && isLngValid
                  ? `${parsedLat.toFixed(5)}, ${parsedLng.toFixed(5)}`
                  : 'Koordinat belum valid'}
              </span>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              pill
              leftIcon={<MapPin size={12} strokeWidth={2} />}
              onClick={() => {
                setLat(center.lat.toFixed(6))
                setLng(center.lng.toFixed(6))
                if (formError) setFormError(null)
              }}
              className="!h-8 !px-3 shrink-0"
            >
              Gunakan pusat peta
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              id="custom-poi-lat"
              label="Lintang (Lat)"
              type="number"
              step="any"
              required
              value={lat}
              error={lat.trim() && !isLatValid ? 'Rentang -90 s.d. 90' : undefined}
              onChange={(e) => setLat(e.target.value)}
            />
            <Input
              id="custom-poi-lng"
              label="Bujur (Lng)"
              type="number"
              step="any"
              required
              value={lng}
              error={lng.trim() && !isLngValid ? 'Rentang -180 s.d. 180' : undefined}
              onChange={(e) => setLng(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium font-ui-round text-ink-700 block">
            Foto tempat (opsional)
          </label>
          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              pill
              isLoading={isUploading}
              leftIcon={<Upload size={14} strokeWidth={1.85} />}
              onClick={() => fileInputRef.current?.click()}
            >
              Unggah Foto
            </Button>
            {coverImageUrl && (
              <div className="relative w-12 h-12 rounded-2xl overflow-hidden border border-ink-200 shadow-xs">
                <img src={coverImageUrl} alt="Pratinjau" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setCoverImageUrl('')}
                  className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-ink-900/80 text-white flex items-center justify-center cursor-pointer"
                  aria-label="Hapus foto"
                >
                  <X size={10} />
                </button>
              </div>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="custom-poi-desc"
            className="text-xs font-medium font-ui-round text-ink-700 mb-1.5 block"
          >
            Deskripsi singkat (opsional)
          </label>
          <textarea
            id="custom-poi-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Daya tarik utama atau tips berkunjung..."
            className="w-full rounded-2xl bg-surface-card border border-ink-200 hover:border-ink-300 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/12 transition-all resize-none"
          />
        </div>

        <div className="flex gap-2.5 pt-2">
          <Button type="button" variant="outline" pill className="flex-1" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            pill
            className="flex-1"
            isLoading={createMutation.isPending}
            disabled={!name.trim() || !city.trim() || !isLatValid || !isLngValid}
          >
            Simpan Tempat
          </Button>
        </div>
      </form>
    </Modal>
  )
}
