import { useState } from 'react'
import { Check, Download, Image as ImageIcon, Map } from 'lucide-react'
import type { Itinerary } from '@/types/itinerary'
import { parsePostGISPoint } from '@/types/geo'
import { Button, Modal, useToast } from '@/components/ui'

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
  itineraryTitle: string
  itinerary?: Itinerary | null
}

/**
 * Valid CSS hex & RGB constants aligned with Crest tokens so html2canvas
 * and jsPDF render predictably without oklch color parsing issues.
 */
const CREST_EXPORT_HEX = {
  surface: '#FBF9F5',
  card: '#FFFFFF',
  ink900: '#172238',
  ink600: '#4C5B75',
  primary: '#2B6CC4',
  pastelSky: '#E7F2FD',
  border: '#E6E8EF',
} as const

const CREST_EXPORT_RGB = {
  primary: [43, 108, 196] as const,
  ink900: [23, 34, 56] as const,
  ink600: [76, 91, 117] as const,
  pastelSky: [231, 242, 253] as const,
  white: [255, 255, 255] as const,
}

export function ExportModal({
  isOpen,
  onClose,
  itineraryTitle,
  itinerary,
}: ExportModalProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [isExportingImage, setIsExportingImage] = useState(false)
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

      // Top Header bar (Crest Cobalt)
      doc.setFillColor(...CREST_EXPORT_RGB.primary)
      doc.rect(0, 0, pageWidth, 16, 'F')

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(...CREST_EXPORT_RGB.white)
      doc.text('KOTAU ITINERARY', 15, 10.5)

      // Title & Subtitle
      doc.setTextColor(...CREST_EXPORT_RGB.ink900)
      doc.setFontSize(18)
      doc.text(itineraryTitle || 'Itinerary Perjalanan', 15, y + 6)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(...CREST_EXPORT_RGB.ink600)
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

          doc.setFillColor(...CREST_EXPORT_RGB.pastelSky)
          doc.rect(15, y, pageWidth - 30, 8, 'F')

          doc.setFont('helvetica', 'bold')
          doc.setFontSize(11)
          doc.setTextColor(...CREST_EXPORT_RGB.primary)
          doc.text(
            `Hari ${day.day_number}: ${day.title || `Hari ${day.day_number}`}`,
            18,
            y + 5.5
          )

          y += 12

          if (!day.items || day.items.length === 0) {
            doc.setFont('helvetica', 'italic')
            doc.setFontSize(9)
            doc.setTextColor(...CREST_EXPORT_RGB.ink600)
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
              doc.setTextColor(...CREST_EXPORT_RGB.ink900)
              doc.text(
                `${itemIdx + 1}. ${item.title || item.poi_snapshot?.name || 'Destinasi'}`,
                20,
                y
              )

              doc.setFont('helvetica', 'normal')
              doc.setFontSize(8.5)
              doc.setTextColor(...CREST_EXPORT_RGB.ink600)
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

  const handleExportImage = async () => {
    setIsExportingImage(true)
    const container = document.createElement('div')
    container.style.position = 'fixed'
    container.style.left = '-99999px'
    container.style.top = '0'
    container.style.width = '720px'
    container.style.backgroundColor = CREST_EXPORT_HEX.surface
    container.style.color = CREST_EXPORT_HEX.ink900
    container.style.fontFamily = 'Allo, system-ui, sans-serif'
    container.style.padding = '0'

    const header = document.createElement('div')
    header.style.backgroundColor = CREST_EXPORT_HEX.primary
    header.style.color = CREST_EXPORT_HEX.card
    header.style.padding = '16px 28px'
    header.style.fontSize = '12px'
    header.style.fontWeight = '700'
    header.style.letterSpacing = '0.06em'
    header.textContent = 'KOTAU ITINERARY'
    container.appendChild(header)

    const body = document.createElement('div')
    body.style.padding = '28px'

    const h1 = document.createElement('h1')
    h1.style.margin = '0 0 6px 0'
    h1.style.fontSize = '24px'
    h1.style.fontWeight = '700'
    h1.style.color = CREST_EXPORT_HEX.ink900
    h1.textContent = itineraryTitle || 'Itinerary Perjalanan'
    body.appendChild(h1)

    const sub = document.createElement('p')
    sub.style.margin = '0 0 22px 0'
    sub.style.fontSize = '13px'
    sub.style.color = CREST_EXPORT_HEX.ink600
    const duration = itinerary?.duration_days || itinerary?.days?.length || 1
    const city = itinerary?.city || 'Indonesia'
    sub.textContent = `${duration} Hari Perjalanan • ${city}`
    body.appendChild(sub)

    for (const day of itinerary?.days ?? []) {
      const dayCard = document.createElement('div')
      dayCard.style.backgroundColor = CREST_EXPORT_HEX.card
      dayCard.style.border = `1px solid ${CREST_EXPORT_HEX.border}`
      dayCard.style.borderRadius = '16px'
      dayCard.style.padding = '14px 16px'
      dayCard.style.marginBottom = '12px'

      const dayTitle = document.createElement('div')
      dayTitle.style.display = 'inline-block'
      dayTitle.style.backgroundColor = CREST_EXPORT_HEX.pastelSky
      dayTitle.style.color = CREST_EXPORT_HEX.primary
      dayTitle.style.borderRadius = '9999px'
      dayTitle.style.padding = '4px 12px'
      dayTitle.style.fontSize = '13px'
      dayTitle.style.fontWeight = '700'
      dayTitle.style.marginBottom = '10px'
      dayTitle.textContent = `Hari ${day.day_number}: ${day.title || `Hari ${day.day_number}`}`
      dayCard.appendChild(dayTitle)

      if (!day.items || day.items.length === 0) {
        const empty = document.createElement('p')
        empty.style.margin = '0'
        empty.style.fontSize = '12px'
        empty.style.color = CREST_EXPORT_HEX.ink600
        empty.textContent = 'Belum ada destinasi pada hari ini.'
        dayCard.appendChild(empty)
      } else {
        day.items.forEach((item, idx) => {
          const row = document.createElement('div')
          row.style.fontSize = '13px'
          row.style.color = CREST_EXPORT_HEX.ink900
          row.style.padding = '4px 0'
          const timeStr = item.start_time ? `${item.start_time.slice(0, 5)} WIB` : ''
          const durStr = item.duration_minutes ? `${item.duration_minutes} mnt` : ''
          const meta = [timeStr, durStr].filter(Boolean).join(' • ')
          row.textContent = `${idx + 1}. ${item.title || item.poi_snapshot?.name || 'Destinasi'}${meta ? ` (${meta})` : ''}`
          dayCard.appendChild(row)
        })
      }
      body.appendChild(dayCard)
    }

    container.appendChild(body)
    document.body.appendChild(container)

    try {
      const { default: html2canvas } = await import('html2canvas')
      const canvas = await html2canvas(container, {
        backgroundColor: CREST_EXPORT_HEX.surface,
        scale: 2,
      })
      const dataUrl = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      const slug = (itineraryTitle || 'itinerary')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
      link.download = `${slug}-kotau.png`
      link.href = dataUrl
      link.click()
      toast.success('Gambar ringkasan itinerary berhasil diunduh.')
    } catch {
      toast.error('Gagal mengekspor itinerary ke gambar PNG.')
    } finally {
      document.body.removeChild(container)
      setIsExportingImage(false)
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
        {/* Google Maps Pastel Card */}
        <div className="p-4 rounded-3xl border border-pastel-sky-border bg-pastel-sky/55 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-surface-card border border-pastel-sky-border text-pastel-sky-ink flex items-center justify-center shrink-0 shadow-xs">
              <Map size={18} strokeWidth={1.85} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-sm font-semibold text-ink-900">
                Google Maps
              </h3>
              <p className="text-xs text-ink-600 mt-0.5">
                Buka navigasi antar titik perjalanan secara berurutan.
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            pill
            onClick={handleExportMaps}
            className="shrink-0 bg-surface-card"
          >
            Buka Rute
          </Button>
        </div>

        {/* PNG Image Pastel Card */}
        <div className="p-4 rounded-3xl border border-pastel-lavender-border bg-pastel-lavender/55 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-surface-card border border-pastel-lavender-border text-pastel-lavender-ink flex items-center justify-center shrink-0 shadow-xs">
              <ImageIcon size={18} strokeWidth={1.85} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-sm font-semibold text-ink-900">
                Gambar Ringkasan (PNG)
              </h3>
              <p className="text-xs text-ink-600 mt-0.5">
                Kartu jadwal harian siap dibagikan ke media sosial.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            pill
            isLoading={isExportingImage}
            onClick={handleExportImage}
            className="shrink-0"
          >
            Unduh PNG
          </Button>
        </div>

        {/* PDF Pastel Card */}
        <div
          className={`p-4 rounded-3xl border flex items-center justify-between gap-3 transition-colors ${
            exportSuccess
              ? 'bg-pastel-sage/75 border-pastel-sage-border'
              : 'bg-pastel-butter/55 border-pastel-butter-border'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 shadow-xs ${
                exportSuccess
                  ? 'bg-success text-white border-success'
                  : 'bg-surface-card border-pastel-butter-border text-pastel-butter-ink'
              }`}
            >
              {exportSuccess ? (
                <Check size={18} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Download size={18} strokeWidth={1.85} aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-sm font-semibold text-ink-900">
                {exportSuccess ? 'PDF Berhasil Diunduh' : 'Dokumen PDF'}
              </h3>
              <p className="text-xs text-ink-600 mt-0.5">
                Simpan jadwal lengkap untuk dibaca saat offline.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            pill
            isLoading={isExporting}
            onClick={handleExportPDF}
            className="shrink-0"
          >
            Unduh PDF
          </Button>
        </div>
      </div>
    </Modal>
  )
}
