import { useState } from 'react'
import { Check, Download, Map } from 'lucide-react'
import type { Itinerary } from '@/types/itinerary'
import { parsePostGISPoint } from '@/types/geo'
import { Modal, useToast } from '@/components/ui'

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
  itineraryTitle: string
  itinerary?: Itinerary | null
}

export function ExportModal({
  isOpen,
  onClose,
  itineraryTitle,
  itinerary,
}: ExportModalProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [exportSuccess, setExportSuccess] = useState(false)
  const { toast } = useToast()

  const handleExportPDF = async () => {
    setIsExporting(true)

    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF('p', 'mm', 'a4')

      const pageWidth = doc.internal.pageSize.getWidth()
      const pageHeight = doc.internal.pageSize.getHeight()
      let y = 22

      // Top Header bar (Deep Forest Teal #0F6B5B)
      doc.setFillColor(15, 107, 91)
      doc.rect(0, 0, pageWidth, 16, 'F')

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(255, 255, 255)
      doc.text('KOTAU ITINERARY', 15, 10.5)

      // Title & Subtitle
      doc.setTextColor(28, 27, 24)
      doc.setFontSize(18)
      doc.text(itineraryTitle || 'Itinerary Perjalanan', 15, y + 6)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(120, 114, 104)
      const duration = itinerary?.duration_days || itinerary?.days?.length || 1
      const city = itinerary?.city || 'Indonesia'
      doc.text(`${duration} Hari Perjalanan • ${city}`, 15, y + 13)

      y += 22

      if (itinerary?.days && itinerary.days.length > 0) {
        itinerary.days.forEach((day) => {
          if (y > pageHeight - 35) {
            doc.addPage()
            y = 20
          }

          doc.setFillColor(237, 247, 245)
          doc.rect(15, y, pageWidth - 30, 8, 'F')

          doc.setFont('helvetica', 'bold')
          doc.setFontSize(11)
          doc.setTextColor(12, 86, 73)
          doc.text(
            `Hari ${day.day_number}: ${day.title || `Hari ${day.day_number}`}`,
            18,
            y + 5.5
          )

          y += 12

          if (!day.items || day.items.length === 0) {
            doc.setFont('helvetica', 'italic')
            doc.setFontSize(9)
            doc.setTextColor(168, 162, 151)
            doc.text('Belum ada destinasi pada hari ini.', 20, y)
            y += 8
          } else {
            day.items.forEach((item, itemIdx) => {
              if (y > pageHeight - 30) {
                doc.addPage()
                y = 20
              }

              doc.setFont('helvetica', 'bold')
              doc.setFontSize(10)
              doc.setTextColor(28, 27, 24)
              doc.text(
                `${itemIdx + 1}. ${item.title || item.poi_snapshot?.name || 'Destinasi'}`,
                20,
                y
              )

              doc.setFont('helvetica', 'normal')
              doc.setFontSize(8.5)
              doc.setTextColor(120, 114, 104)
              const timeStr = item.start_time ? `${item.start_time.slice(0, 5)} WIB • ` : ''
              const durStr = item.duration_minutes ? `${item.duration_minutes} menit` : ''
              doc.text(`${timeStr}${durStr}`, 20, y + 4.5)

              y += 10
            })
          }

          y += 4
        })
      }

      const filename = `${(itineraryTitle || 'itinerary')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')}-kotau.pdf`
      doc.save(filename)
      setExportSuccess(true)
      toast.success('PDF itinerary berhasil diunduh.')
      setTimeout(() => setExportSuccess(false), 2500)
    } catch {
      toast.error('Gagal mengekspor itinerary ke PDF.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportMaps = () => {
    const allItems =
      itinerary?.days?.flatMap((d) => d.items).filter((i) => i.poi_snapshot) ?? []

    if (allItems.length === 0) {
      toast.info('Tambahkan minimal satu destinasi dengan lokasi terlebih dahulu.')
      return
    }

    const coords = allItems.map((i) => parsePostGISPoint(i.poi_snapshot?.location))
    const origin = `${coords[0].lat},${coords[0].lng}`
    const destination = `${coords[coords.length - 1].lat},${coords[coords.length - 1].lng}`
    const waypoints = coords
      .slice(1, -1)
      .map((c) => `${c.lat},${c.lng}`)
      .join('|')

    const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${
      waypoints ? `&waypoints=${waypoints}` : ''
    }`
    window.open(mapsUrl, '_blank', 'noopener,noreferrer')
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Ekspor Itinerary"
      description={itineraryTitle || 'Rencana Perjalanan'}
    >
      <div className="space-y-3">
        <button
          type="button"
          onClick={handleExportMaps}
          className="w-full p-4 rounded-xl border border-stone-200 bg-surface hover:bg-stone-100 transition-colors flex items-center gap-3.5 text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-primary-50 border border-primary-200 text-primary-700 flex items-center justify-center shrink-0">
            <Map size={18} strokeWidth={1.75} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-stone-900">
              Buka rute di Google Maps
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Navigasi langsung antar titik perjalanan secara berurutan.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={handleExportPDF}
          disabled={isExporting}
          className={`w-full p-4 rounded-xl border transition-colors flex items-center gap-3.5 text-left cursor-pointer disabled:opacity-60 ${
            exportSuccess
              ? 'bg-success-bg border-success/30'
              : 'bg-surface border-stone-200 hover:bg-stone-100'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
              exportSuccess
                ? 'bg-success text-white border-success'
                : 'bg-accent-50 border-accent-200 text-accent-600'
            }`}
          >
            {exportSuccess ? (
              <Check size={18} strokeWidth={2} />
            ) : (
              <Download size={18} strokeWidth={1.75} />
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-stone-900">
              {isExporting
                ? 'Menyusun dokumen PDF...'
                : exportSuccess
                  ? 'Berhasil diunduh'
                  : 'Unduh sebagai PDF'}
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Simpan jadwal lengkap untuk dibaca saat offline.
            </p>
          </div>
        </button>
      </div>
    </Modal>
  )
}
