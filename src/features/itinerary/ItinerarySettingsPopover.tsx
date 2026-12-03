import type { ItineraryVisibility } from '@/types/itinerary'
import { Button, Input, Modal } from '@/components/ui'

interface ItinerarySettingsPopoverProps {
  isOpen: boolean
  onClose: () => void
  city: string
  description: string
  visibility: ItineraryVisibility
  onChangeCity: (city: string) => void
  onChangeDescription: (description: string) => void
  onChangeVisibility: (val: ItineraryVisibility) => void
}

export function ItinerarySettingsPopover({
  isOpen,
  onClose,
  city,
  description,
  visibility,
  onChangeCity,
  onChangeDescription,
  onChangeVisibility,
}: ItinerarySettingsPopoverProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Pengaturan Itinerary"
      description="Atur kota utama, catatan ringkas, dan akses berbagi perjalanan."
    >
      <div className="space-y-4">
        <Input
          id="settings-city"
          label="Kota tujuan"
          value={city}
          onChange={(e) => onChangeCity(e.target.value)}
          placeholder="cth: Yogyakarta"
        />

        <div>
          <label
            htmlFor="settings-desc"
            className="text-xs font-medium text-stone-700 mb-1.5 block"
          >
            Deskripsi singkat
          </label>
          <textarea
            id="settings-desc"
            rows={3}
            value={description}
            onChange={(e) => onChangeDescription(e.target.value)}
            placeholder="Catatan umum mengenai rute perjalanan..."
            className="w-full rounded-xl bg-white border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15 resize-none"
          />
        </div>

        <div>
          <label
            htmlFor="settings-visibility"
            className="text-xs font-medium text-stone-700 mb-1.5 block"
          >
            Visibilitas Itinerary
          </label>
          <select
            id="settings-visibility"
            value={visibility}
            onChange={(e) => onChangeVisibility(e.target.value as ItineraryVisibility)}
            className="w-full h-10 rounded-xl bg-white border border-stone-300 px-3.5 text-sm text-stone-900 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/15 cursor-pointer"
          >
            <option value="private">Privat (hanya saya)</option>
            <option value="view_only">Publik (dapat dilihat semua orang)</option>
            <option value="collaborative">Kolaboratif (dapat diedit bersama)</option>
          </select>
        </div>

        <div className="pt-2 flex justify-end">
          <Button variant="primary" onClick={onClose} className="w-full sm:w-auto">
            Selesai
          </Button>
        </div>
      </div>
    </Modal>
  )
}
