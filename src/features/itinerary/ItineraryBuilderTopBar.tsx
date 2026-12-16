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
    <header className="px-3 sm:px-5 py-3 bg-surface-card border-b-2 border-ink-200 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
      {/* Left: Compact Back Pill + Editable Title + Status Dot */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
        <Link
          to="/trips"
          className="h-8 w-8 sm:h-9 sm:w-auto sm:px-3 rounded-full bg-surface-subtle hover:bg-surface-hover text-ink-700 hover:text-ink-900 inline-flex items-center justify-center gap-1.5 text-xs font-ui-round font-semibold transition-colors shrink-0"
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
              className="w-full max-w-sm h-9 rounded-2xl bg-surface-card border-2 border-primary-600 ring-4 ring-primary-500/12 px-3 font-display text-sm font-semibold text-ink-900 outline-none"
            />
          ) : (
            <div className="flex items-center gap-1.5 min-w-0">
              {!canEditMetadata ? (
                <h1 className="font-display text-sm sm:text-base font-bold text-ink-900 truncate">
                  {title || 'Itinerary Tanpa Judul'}
                </h1>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditingTitle(true)}
                  className="group flex items-center gap-1.5 min-w-0 text-left cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30"
                  title="Klik untuk ubah judul"
                  aria-label="Klik untuk ubah judul itinerary"
                >
                  <h1 className="font-display text-sm sm:text-base font-bold text-ink-900 truncate group-hover:text-primary-700 transition-colors">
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
                <Badge variant="default" className="shrink-0 text-[11px] px-2 py-0">
                  <Lock size={10} strokeWidth={2} aria-hidden="true" />
                  <span className="hidden sm:inline">Hanya Lihat</span>
                </Badge>
              )}
            </div>
          )}

          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium mt-0.5 max-w-full ${statusMeta.pillClass}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusMeta.dotClass}`}
              aria-hidden="true"
            />
            <span className="truncate">{statusMeta.label}</span>
          </span>
        </div>
      </div>

      {/* Right: Crisp Icon Buttons + Pill Save */}
      <div className="flex items-center gap-1.5 shrink-0">
        {visibility !== 'private' && (
          <button
            type="button"
            onClick={onShare}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-surface-subtle hover:bg-surface-hover text-ink-700 hover:text-ink-900 flex items-center justify-center transition-colors cursor-pointer"
            title="Salin tautan berbagi"
            aria-label="Salin tautan berbagi"
          >
            <Share2 size={15} strokeWidth={1.85} aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={onOpenExport}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-surface-subtle hover:bg-surface-hover text-ink-700 hover:text-ink-900 flex items-center justify-center transition-colors cursor-pointer"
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
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-surface-subtle hover:bg-surface-hover text-ink-700 hover:text-ink-900 flex items-center justify-center transition-colors cursor-pointer"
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
