import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE_OUT, EASE_IN } from '@/lib/motion'

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
  itineraryTitle: string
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

export function ExportModal({ isOpen, onClose, itineraryTitle }: ExportModalProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [exportSuccess, setExportSuccess] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)

  const handleExportPDF = async () => {
    setIsExporting(true)
    
    try {
      const input = document.getElementById('itinerary-content')
      if (!input) throw new Error('Content not found')
      
      const [html2canvasModule, jspdfModule] = await Promise.all([
        import('html2canvas'),
        import('jspdf')
      ])
      const html2canvas = html2canvasModule.default
      const jsPDF = jspdfModule.jsPDF
      
      const canvas = await html2canvas(input, {
        scale: 2,
        useCORS: true,
        logging: false
      })
      
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      pdf.save(`${itineraryTitle.replace(/\s+/g, '_')}_KotaU.pdf`)
      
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
    window.open('https://www.google.com/maps/dir/Yogyakarta/Borobudur', '_blank')
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 pointer-events-auto">
          {}
          <motion.div
            key="export-backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          
          {}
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
                Bagikan Itinerary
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
              
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href)
                  setLinkCopied(true)
                  setTimeout(() => setLinkCopied(false), 2500)
                }}
                className={`w-full p-4 rounded-xl border ${linkCopied ? 'border-accent-green bg-accent-green/5' : 'border-border bg-surface hover:border-brand-blue hover:shadow-md'} transition-all flex items-center gap-4 group text-left cursor-pointer`}
              >
                <div className={`w-10 h-10 rounded-full ${linkCopied ? 'bg-accent-green text-white' : 'bg-brand-blue/10 text-brand-blue group-hover:bg-brand-blue group-hover:text-white'} flex items-center justify-center transition-colors`}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={linkCopied ? 'check' : 'link'}
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ duration: 0.18 }}
                      className="material-symbols-outlined"
                    >
                      {linkCopied ? 'check' : 'link'}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div>
                  <h3 className="font-bold text-text-primary">{linkCopied ? 'Tautan Disalin!' : 'Salin Tautan'}</h3>
                  <p className="text-xs text-text-muted">Bagikan tautan itinerary ini</p>
                </div>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
