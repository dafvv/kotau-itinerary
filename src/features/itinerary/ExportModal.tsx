import { useState } from 'react'
import { Check, Download, Image as ImageIcon, Map } from 'lucide-react'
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

  const handleExportImage = async () => {
    setIsExportingImage(true)
    const container = document.createElement('div')
    container.style.position = 'fixed'
    container.style.left = '-99999px'
    container.style.top = '0'
    container.style.width = '720px'
    container.style.backgroundColor = '#FAF9F6'
    container.style.color = '#1C1B18'
    container.style.fontFamily = 'Plus Jakarta Sans, system-ui, sans-serif'
    container.style.padding = '0'

    const header = document.createElement('div')
    header.style.backgroundColor = '#0F6B5B'
    header.style.color = '#FFFFFF'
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
    h1.style.color = '#1C1B18'
    h1.textContent = itineraryTitle || 'Itinerary Perjalanan'
    body.appendChild(h1)

    const sub = document.createElement('p')
    sub.style.margin = '0 0 22px 0'
    sub.style.fontSize = '13px'
    sub.style.color = '#57534B'
    const duration = itinerary?.duration_days || itinerary?.days?.length || 1
    const city = itinerary?.city || 'Indonesia'
    sub.textContent = `${duration} Hari Perjalanan • ${city}`
    body.appendChild(sub)

    for (const day of itinerary?.days ?? []) {
      const dayCard = document.createElement('div')
      dayCard.style.backgroundColor = '#FFFFFF'
      dayCard.style.border = '1px solid #E7E4DC'
      dayCard.style.borderRadius = '12px'
      dayCard.style.padding = '14px 16px'
      dayCard.style.marginBottom = '12px'

      const dayTitle = document.createElement('div')
      dayTitle.style.fontSize = '14px'
      dayTitle.style.fontWeight = '700'
      dayTitle.style.color = '#0F6B5B'
      dayTitle.style.marginBottom = '8px'
      dayTitle.textContent = `Hari ${day.day_number}: ${day.title || `Hari ${day.day_number}`}`
      dayCard.appendChild(dayTitle)

      if (!day.items || day.items.length === 0) {
        const empty = document.createElement('p')
        empty.style.margin = '0'
        empty.style.fontSize = '12px'
        empty.style.color = '#787268'
        empty.textContent = 'Belum ada destinasi pada hari ini.'
        dayCard.appendChild(empty)
      } else {
        day.items.forEach((item, idx) => {
          const row = document.createElement('div')
          row.style.fontSize = '13px'
          row.style.color = '#1C1B18'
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
        backgroundColor: '#FAF9F6',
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
          onClick={handleExportImage}
          disabled={isExportingImage}
          className="w-full p-4 rounded-xl border border-stone-200 bg-surface hover:bg-stone-100 transition-colors flex items-center gap-3.5 text-left cursor-pointer disabled:opacity-60"
        >
          <div className="w-10 h-10 rounded-xl bg-primary-50 border border-primary-200 text-primary-700 flex items-center justify-center shrink-0">
            <ImageIcon size={18} strokeWidth={1.75} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-stone-900">
              {isExportingImage ? 'Membuat gambar PNG...' : 'Unduh sebagai Gambar (PNG)'}
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Ringkasan rute harian siap dibagikan ke media sosial.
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
