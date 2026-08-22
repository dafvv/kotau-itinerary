import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE_OUT, EASE_IN } from '@/lib/motion'
import type { Itinerary } from '@/types/itinerary'
import { parsePostGISPoint } from '@/types/geo'
import { Check, Download, Map, Share2, X } from 'lucide-react'


interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
  itineraryTitle: string
  itinerary?: Itinerary | null
}

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2, delay: 0.05 } },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.94, y: 16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.32, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 8,
    transition: { duration: 0.2, ease: EASE_IN },
  },
}

export function ExportModal({ isOpen, onClose, itineraryTitle, itinerary }: ExportModalProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [exportSuccess, setExportSuccess] = useState(false)

  const handleExportPDF = async () => {
    setIsExporting(true)
    
    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF('p', 'mm', 'a4')
      
      const pageWidth = doc.internal.pageSize.getWidth()
      const pageHeight = doc.internal.pageSize.getHeight()
      let y = 20
      
      // Top Header bar (Primary-700)
      doc.setFillColor(2, 31, 148)
      doc.rect(0, 0, pageWidth, 15, 'F')
      
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(255, 255, 255)
      doc.text('KOTAU ITINERARY', 15, 10)
      
      // Title & Subtitle
      doc.setTextColor(19, 16, 16)
      doc.setFontSize(18)
      doc.text(itineraryTitle || 'Itinerary Perjalanan', 15, y + 8)
      
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(110, 101, 103)
      const duration = itinerary?.duration_days || itinerary?.days?.length || 1
      const city = itinerary?.city || 'Yogyakarta'
      doc.text(`${duration} Hari Perjalanan • ${city}`, 15, y + 15)
      
      y += 24
      
      // Days loop
      if (itinerary?.days && itinerary.days.length > 0) {
        itinerary.days.forEach((day) => {
          if (y > pageHeight - 35) {
            doc.addPage()
            y = 20
          }
          
          doc.setFillColor(233, 235, 250)
          doc.rect(15, y, pageWidth - 30, 8, 'F')
          
          doc.setFont('helvetica', 'bold')
          doc.setFontSize(11)
          doc.setTextColor(2, 31, 148)
          doc.text(`Hari ${day.day_number}: ${day.title || `Hari ${day.day_number}`}`, 18, y + 5.5)
          
          y += 12
          
          if (!day.items || day.items.length === 0) {
            doc.setFont('helvetica', 'italic')
            doc.setFontSize(9)
            doc.setTextColor(148, 163, 184)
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
              doc.setTextColor(19, 16, 16)
              doc.text(`${itemIdx + 1}. ${item.title || item.poi_snapshot?.name || 'Destinasi'}`, 20, y)
              
              doc.setFont('helvetica', 'normal')
              doc.setFontSize(8)
              doc.setTextColor(110, 101, 103)
              const timeStr = item.start_time ? `${item.start_time.slice(0, 5)} • ` : ''
              const durStr = item.duration_minutes ? `${item.duration_minutes} mnt` : ''
              doc.text(`${timeStr}${durStr}`, 20, y + 4)
              
              y += 9
            })
          }
          
          y += 4
        })
      }
      
      // Save PDF
      const filename = `${itineraryTitle.toLowerCase().replace(/[^a-z0-9]/g, '-')}-kotau.pdf`
      doc.save(filename)
      setExportSuccess(true)
      setTimeout(() => setExportSuccess(false), 3000)
    } catch (err) {
      console.error('Failed to export PDF:', err)
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportMaps = () => {
    if (!itinerary?.days || itinerary.days.length === 0) {
      window.open('https://www.google.com/maps', '_blank')
      onClose()
      return
    }

    const allItems = itinerary.days.flatMap(d => d.items).filter(i => i.poi_snapshot)
    if (allItems.length === 0) {
      window.open('https://www.google.com/maps', '_blank')
      onClose()
      return
    }

    const coords = allItems.map(i => parsePostGISPoint(i.poi_snapshot?.location))
    const origin = `${coords[0].lat},${coords[0].lng}`
    const destination = `${coords[coords.length - 1].lat},${coords[coords.length - 1].lng}`
    const waypoints = coords.slice(1, -1).map(c => `${c.lat},${c.lng}`).join('|')

    const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${waypoints ? `&waypoints=${waypoints}` : ''}`
    window.open(mapsUrl, '_blank')
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 pointer-events-auto">
          {/* Backdrop */}
          <motion.div
            key="export-backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Dialog */}
          <motion.div
            key="export-modal"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative bg-white w-full max-w-md rounded-none border-4 border-neutral-900 shadow-hard-8 p-6"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-none border-2 border-neutral-900 bg-bauhaus-red flex items-center justify-center text-white hover:bg-bauhaus-red/90 transition-all cursor-pointer shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px]"
            >
              <X size={16} strokeWidth={2.5} />
            </button>

            <div className="mb-6">
              <div className="w-10 h-10 rounded-none border-2 border-neutral-900 bg-bauhaus-yellow text-neutral-900 flex items-center justify-center mb-3 shadow-hard-sm">
                <Share2 size={20} strokeWidth={2.5} />
              </div>
              <h2 className="font-display font-black text-xl text-neutral-900 uppercase tracking-tight mb-0.5">
                Ekspor Itinerary
              </h2>
              <p className="text-neutral-600 text-xs font-bold uppercase tracking-wider">
                "{itineraryTitle}"
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleExportMaps}
                className="w-full p-4 rounded-none border-2 border-neutral-900 bg-white hover:bg-neutral-50 shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] transition-all flex items-center gap-3.5 group text-left cursor-pointer"
              >
                <div className="w-10 h-10 rounded-none border-2 border-neutral-900 bg-bauhaus-blue text-white flex items-center justify-center transition-colors shrink-0 shadow-hard-sm">
                  <Map size={20} strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="font-display font-black text-xs text-neutral-900 uppercase tracking-tight">
                    Buka di Google Maps
                  </h3>
                  <p className="text-[11px] font-bold text-neutral-600 uppercase tracking-wider">
                    Arahkan rute secara langsung
                  </p>
                </div>
              </button>

              <button
                onClick={handleExportPDF}
                disabled={isExporting || exportSuccess}
                className={`w-full p-4 rounded-none border-2 border-neutral-900 ${
                  exportSuccess ? 'bg-green-50 border-green-700' : 'bg-white hover:bg-neutral-50'
                } shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] transition-all flex items-center gap-3.5 group text-left disabled:opacity-80 disabled:cursor-wait cursor-pointer`}
              >
                <div
                  className={`w-10 h-10 rounded-none border-2 border-neutral-900 ${
                    exportSuccess
                      ? 'bg-green-600 text-white'
                      : 'bg-bauhaus-yellow text-neutral-900'
                  } flex items-center justify-center transition-colors shrink-0 shadow-hard-sm`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={exportSuccess ? 'check' : 'pdf'}
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ duration: 0.18 }}
                    >
                      {exportSuccess ? <Check size={20} strokeWidth={2.5} /> : <Download size={20} strokeWidth={2.5} />}
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div>
                  <h3 className="font-display font-black text-xs text-neutral-900 uppercase tracking-tight">
                    {isExporting
                      ? 'Memproses PDF...'
                      : exportSuccess
                      ? 'Berhasil Diunduh!'
                      : 'Unduh sebagai PDF'}
                  </h3>
                  <p className="text-[11px] font-bold text-neutral-600 uppercase tracking-wider">
                    Simpan dokumen untuk offline
                  </p>
                </div>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
