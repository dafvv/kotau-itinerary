import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Download,
  Lock,
  Pencil,
  Save,
  Settings,
  Share2,
} from 'lucide-react'
import type { ItineraryVisibility } from '@/types/itinerary'
import { Badge, Button } from '@/components/ui'

interface ItineraryBuilderTopBarProps {
  title: string
  visibility: ItineraryVisibility
  isReadOnly: boolean
  isOwner?: boolean
  isSaving: boolean
  hasUnsavedChanges: boolean
  onUpdateTitle: (newTitle: string) => void
  onOpenSettings: () => void
  onShare: () => void
  onOpenExport: () => void
  onSave: () => void
}

export function ItineraryBuilderTopBar({
  title,
  visibility,
  isReadOnly,
  isOwner = true,
  isSaving,
  hasUnsavedChanges,
  onUpdateTitle,
  onOpenSettings,
  onShare,
  onOpenExport,
  onSave,
}: ItineraryBuilderTopBarProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const canEditMetadata = isOwner && !isReadOnly

  const statusMeta = isSaving
    ? {
        dotClass: 'bg-info animate-pulse',
        pillClass: 'bg-pastel-sky text-pastel-sky-ink',
        label: 'Menyimpan...',
      }
    : hasUnsavedChanges
      ? {
          dotClass: 'bg-warning',
          pillClass: 'bg-pastel-butter text-pastel-butter-ink',
          label: 'Belum disimpan',
        }
      : {
          dotClass: 'bg-success',
          pillClass: 'bg-pastel-sage text-pastel-sage-ink',
          label: 'Tersimpan',
        }

  return (
    <header className="px-4 sm:px-6 py-3.5 bg-paper border-b border-divider flex items-center justify-between gap-2 sm:gap-3 shrink-0">
      {/* Left: Compact Back Squircle + Editable Title + Status Badge */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
        <Link
          to="/trips"
          className="h-9 w-9 sm:w-auto sm:px-3.5 rounded-[12px] bg-field hover:bg-surface-hover text-ink-700 hover:text-ink-900 inline-flex items-center justify-center gap-1.5 text-xs font-display font-bold transition-colors shrink-0"
          title="Kembali ke Rencana Perjalanan"
          aria-label="Kembali ke Rencana Perjalanan"
        >
          <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
          <span className="hidden sm:inline">Trip</span>
        </Link>

        <div className="min-w-0 flex-1">
          {isEditingTitle && canEditMetadata ? (
            <input
              type="text"
              value={title}
              onChange={(e) => onUpdateTitle(e.target.value)}
              onBlur={() => setIsEditingTitle(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') setIsEditingTitle(false)
              }}
              autoFocus
              aria-label="Ubah judul itinerary"
              className="w-full max-w-sm h-10 rounded-[14px] bg-paper ring-2 ring-primary-600 px-3 font-display text-lg font-black text-ink-900 outline-none"
            />
          ) : (
            <div className="flex items-center gap-1.5 min-w-0">
              {!canEditMetadata ? (
                <h1 className="font-display text-lg font-black text-ink-900 truncate">
                  {title || 'Itinerary Tanpa Judul'}
                </h1>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditingTitle(true)}
                  className="group flex items-center gap-1.5 min-w-0 text-left cursor-pointer rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
                  title="Klik untuk ubah judul"
                  aria-label="Klik untuk ubah judul itinerary"
                >
                  <h1 className="font-display text-lg font-black text-ink-900 truncate group-hover:text-primary-700 transition-colors">
                    {title || 'Itinerary Tanpa Judul'}
                  </h1>
                  <Pencil
                    size={13}
                    strokeWidth={1.85}
                    className="text-ink-400 group-hover:text-primary-600 shrink-0 hidden sm:inline"
                    aria-hidden="true"
                  />
                </button>
              )}

              {isReadOnly && (
                <Badge variant="default" className="shrink-0 text-xs px-2 py-0.5">
                  <Lock size={11} strokeWidth={2} aria-hidden="true" />
                  <span className="hidden sm:inline">Hanya Lihat</span>
                </Badge>
              )}
            </div>
          )}

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[10px] text-xs font-semibold mt-0.5 max-w-full ${statusMeta.pillClass}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusMeta.dotClass}`}
              aria-hidden="true"
            />
            <span className="truncate">{statusMeta.label}</span>
          </span>
        </div>
      </div>

      {/* Right: Crisp Squircle Icon Buttons + Save */}
      <div className="flex items-center gap-2 shrink-0">
        {visibility !== 'private' && (
          <button
            type="button"
            onClick={onShare}
            className="w-9 h-9 rounded-[12px] bg-field hover:bg-surface-hover text-ink-700 hover:text-ink-900 flex items-center justify-center transition-colors cursor-pointer"
            title="Salin tautan berbagi"
            aria-label="Salin tautan berbagi"
          >
            <Share2 size={15} strokeWidth={1.85} aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={onOpenExport}
          className="w-9 h-9 rounded-[12px] bg-field hover:bg-surface-hover text-ink-700 hover:text-ink-900 flex items-center justify-center transition-colors cursor-pointer"
          title="Ekspor PDF, gambar, atau Google Maps"
          aria-label="Ekspor itinerary"
        >
          <Download size={15} strokeWidth={1.85} aria-hidden="true" />
        </button>

        {!isReadOnly && (
          <>
            {canEditMetadata && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="w-9 h-9 rounded-[12px] bg-field hover:bg-surface-hover text-ink-700 hover:text-ink-900 flex items-center justify-center transition-colors cursor-pointer"
                title="Pengaturan itinerary"
                aria-label="Pengaturan itinerary"
              >
                <Settings size={15} strokeWidth={1.85} aria-hidden="true" />
              </button>
            )}

            <Button
              variant="primary"
              size="sm"
              pill
              isLoading={isSaving}
              onClick={onSave}
              aria-label="Simpan itinerary"
              className="h-8 sm:h-9 px-2.5 sm:px-3.5"
              leftIcon={<Save size={14} strokeWidth={1.9} />}
            >
              <span className="hidden sm:inline">Simpan</span>
            </Button>
          </>
        )}
      </div>
    </header>
  )
}
