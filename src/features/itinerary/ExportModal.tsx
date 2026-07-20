import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE_OUT, EASE_IN } from '@/lib/motion'
import type { Itinerary } from '@/types/itinerary'
import { parsePostGISPoint } from '@/types/geo'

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
      
      // Top Header bar (Brand Blue)
      doc.setFillColor(0, 85, 192)
      doc.rect(0, 0, pageWidth, 15, 'F')
      
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(255, 255, 255)
      doc.text('KOTAU ITINERARY', 15, 10)
      
      // Title & Subtitle
      doc.setTextColor(15, 23, 42)
      doc.setFontSize(18)
      doc.text(itineraryTitle || 'Itinerary Perjalanan', 15, y + 8)
      
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(100, 116, 139)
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
          
          doc.setFillColor(241, 245, 249)
          doc.roundedRect(15, y, pageWidth - 30, 8, 2, 2, 'F')
          
          doc.setFont('helvetica', 'bold')
          doc.setFontSize(11)
          doc.setTextColor(0, 85, 192)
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
              
              doc.setFillColor(0, 85, 192)
              doc.circle(20, y + 1.5, 1.5, 'F')
              
              doc.setFont('helvetica', 'bold')
              doc.setFontSize(10)
              doc.setTextColor(15, 23, 42)
              const itemTitle = item.title || item.poi_snapshot?.name || 'Destinasi'
              doc.text(`${itemIdx + 1}. ${itemTitle}`, 25, y + 3)
              
              if (item.category) {
                doc.setFont('helvetica', 'normal')
                doc.setFontSize(8)
                doc.setTextColor(100, 116, 139)
                doc.text(`[${item.category.toUpperCase()}]`, pageWidth - 45, y + 3)
              }
              
              y += 6
              
              if (item.description) {
                doc.setFont('helvetica', 'normal')
                doc.setFontSize(8.5)
                doc.setTextColor(71, 85, 105)
                const splitDesc = doc.splitTextToSize(item.description, pageWidth - 55)
                doc.text(splitDesc, 25, y + 2)
                y += splitDesc.length * 4.5
              }
              
              if (item.transit_to_next?.mode) {
                doc.setFont('helvetica', 'italic')
                doc.setFontSize(8)
                doc.setTextColor(100, 116, 139)
                doc.text(`↓ Transit via ${item.transit_to_next.mode}`, 25, y + 2)
                y += 5
              }
              
              y += 4
            })
          }
          
          y += 4
        })
      }
      
      const totalPages = (doc as any).getNumberOfPages()
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(8)
        doc.setTextColor(148, 163, 184)
        doc.text('KotaU — Platform Itinerary Smart & Kolaboratif', 15, pageHeight - 10)
        doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 35, pageHeight - 10)
      }
      
      const fileName = `${(itineraryTitle || 'Itinerary').replace(/\s+/g, '_')}_KotaU.pdf`
      doc.save(fileName)
      
      setExportSuccess(true)
      setTimeout(() => {
        setExportSuccess(false)
        onClose()
      }, 2000)
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Gagal membuat PDF.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportMaps = () => {
    if (!itinerary || !itinerary.days || itinerary.days.length === 0) {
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
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          
          {/* Dialog */}
          <motion.div
            key="export-modal"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative bg-surface-card w-full max-w-md rounded-2xl border border-border shadow-2xl p-6"
          >
            <motion.button
              onClick={onClose}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-surface-secondary flex items-center justify-center hover:bg-border transition-colors text-text-muted hover:text-text-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </motion.button>
            
            <div className="mb-6">
              <div className="w-12 h-12 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-[24px]">ios_share</span>
              </div>
              <h2 className="font-display font-black text-2xl text-text-primary mb-1">
                Ekspor Itinerary
              </h2>
              <p className="text-text-secondary text-sm">
                "{itineraryTitle}"
              </p>
            </div>

            <div className="space-y-3">
              <button 
                onClick={handleExportMaps}
                className="w-full p-4 rounded-xl border border-border bg-surface hover:border-brand-blue hover:shadow-md transition-all flex items-center gap-4 group text-left cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center group-hover:bg-brand-blue group-hover:text-white transition-colors">
                  <span className="material-symbols-outlined">map</span>
                </div>
                <div>
                  <h3 className="font-bold text-text-primary">Buka di Google Maps</h3>
                  <p className="text-xs text-text-muted">Arahkan rute secara langsung</p>
                </div>
              </button>
              
              <button 
                onClick={handleExportPDF}
                disabled={isExporting || exportSuccess}
                className={`w-full p-4 rounded-xl border ${exportSuccess ? 'border-accent-green bg-accent-green/5' : 'border-border bg-surface hover:border-brand-blue hover:shadow-md'} transition-all flex items-center gap-4 group text-left disabled:opacity-80 disabled:cursor-wait cursor-pointer`}
              >
                <div className={`w-10 h-10 rounded-full ${exportSuccess ? 'bg-accent-green text-white' : 'bg-brand-blue/10 text-brand-blue group-hover:bg-brand-blue group-hover:text-white'} flex items-center justify-center transition-colors`}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={exportSuccess ? 'check' : 'pdf'}
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ duration: 0.18 }}
                      className="material-symbols-outlined"
                    >
                      {exportSuccess ? 'check' : 'picture_as_pdf'}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div>
                  <h3 className="font-bold text-text-primary">
                    {isExporting ? 'Memproses PDF...' : exportSuccess ? 'Berhasil Diunduh!' : 'Unduh sebagai PDF'}
                  </h3>
                  <p className="text-xs text-text-muted">Simpan dokumen untuk offline</p>
                </div>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
