import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MapPin, Upload, X } from 'lucide-react'
import { addCustomPOI } from '@/lib/api/poi'
import { uploadImageToSupabase } from '@/lib/api/storage'
import { useMapContext } from '@/contexts/useMapContext'
import { toPostGISPoint } from '@/types/geo'
import { POI_CATEGORY_LABELS, type POICategory, type POIMarker } from '@/types/poi'
import { Button, Input, Modal, useToast } from '@/components/ui'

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
  }

  const createMutation = useMutation({
    mutationFn: async () => {
      const parsedLat = Number.parseFloat(lat)
      const parsedLng = Number.parseFloat(lng)
      if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
        throw new Error('Koordinat lintang (latitude) tidak valid.')
      }
      if (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180) {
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
      toast.error(err instanceof Error ? err.message : 'Gagal menambahkan tempat.')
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
        <Input
          id="custom-poi-name"
          label="Nama tempat"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="cth: Warung Kopi Klotok Kaliurang"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="custom-poi-category"
              className="text-xs font-medium text-stone-700 mb-1.5 block"
            >
              Kategori
            </label>
            <select
              id="custom-poi-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as POICategory)}
              className="w-full h-10 rounded-xl bg-white border border-stone-300 px-3.5 text-sm text-stone-900 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15 cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {POI_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="custom-poi-city"
            label="Kota"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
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

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-700">Koordinat Lokasi</span>
            <button
              type="button"
              onClick={() => {
                setLat(center.lat.toFixed(6))
                setLng(center.lng.toFixed(6))
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700 cursor-pointer"
            >
              <MapPin size={12} strokeWidth={1.75} />
              <span>Gunakan pusat peta</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              id="custom-poi-lat"
              label="Lintang (Lat)"
              type="number"
              step="any"
              required
              value={lat}
              onChange={(e) => setLat(e.target.value)}
            />
            <Input
              id="custom-poi-lng"
              label="Bujur (Lng)"
              type="number"
              step="any"
              required
              value={lng}
              onChange={(e) => setLng(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-stone-700 block">
            Foto tempat (opsional)
          </label>
          <div className="flex items-center gap-2.5">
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
              isLoading={isUploading}
              leftIcon={<Upload size={14} strokeWidth={1.75} />}
              onClick={() => fileInputRef.current?.click()}
            >
              Unggah Foto
            </Button>
            {coverImageUrl && (
              <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-stone-200">
                <img src={coverImageUrl} alt="Pratinjau" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setCoverImageUrl('')}
                  className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-stone-900/75 text-white flex items-center justify-center cursor-pointer"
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
            className="text-xs font-medium text-stone-700 mb-1.5 block"
          >
            Deskripsi singkat (opsional)
          </label>
          <textarea
            id="custom-poi-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Daya tarik utama atau tips berkunjung..."
            className="w-full rounded-xl bg-white border border-stone-300 px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15 resize-none"
          />
        </div>

        <div className="flex gap-2.5 pt-2">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            className="flex-1"
            isLoading={createMutation.isPending}
            disabled={!name.trim() || !city.trim()}
          >
            Simpan Tempat
          </Button>
        </div>
      </form>
    </Modal>
  )
}
