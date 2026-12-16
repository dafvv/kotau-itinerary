import type { ItineraryVisibility } from '@/types/itinerary'
import { Button, Input, Modal, Select } from '@/components/ui'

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
            className="text-xs font-medium font-ui-round text-ink-700 mb-1.5 block"
          >
            Deskripsi singkat
          </label>
          <textarea
            id="settings-desc"
            rows={3}
            value={description}
            onChange={(e) => onChangeDescription(e.target.value)}
            placeholder="Catatan umum mengenai rute perjalanan..."
            className="w-full rounded-2xl bg-surface-card border-2 border-ink-200 hover:border-ink-300 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-primary-600 focus:ring-4 focus:ring-primary-500/12 transition-all resize-none"
          />
        </div>

        <Select
          id="settings-visibility"
          label="Visibilitas Itinerary"
          value={visibility}
          onChange={(e) => onChangeVisibility(e.target.value as ItineraryVisibility)}
        >
          <option value="private">Privat (hanya saya)</option>
          <option value="view_only">Publik (dapat dilihat semua orang)</option>
          <option value="collaborative">Kolaboratif (dapat diedit bersama)</option>
        </Select>

        <div className="pt-2 flex justify-end">
          <Button variant="primary" pill onClick={onClose} className="w-full sm:w-auto">
            Selesai
          </Button>
        </div>
      </div>
    </Modal>
  )
}
