import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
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

  return (
    <header className="px-4 sm:px-5 py-3.5 bg-surface-card border-b border-stone-200 flex items-center justify-between gap-3 shrink-0">
      {/* Left: Back + Editable Title */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <Link
          to="/trips"
          className="w-9 h-9 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 flex items-center justify-center transition-colors shrink-0"
          title="Kembali ke Rencana Perjalanan"
          aria-label="Kembali ke Rencana Perjalanan"
        >
          <ArrowLeft size={16} strokeWidth={1.75} />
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
              className="w-full max-w-sm h-9 rounded-xl bg-white border border-primary-600 ring-2 ring-primary-600/15 px-3 text-sm font-semibold text-stone-900 outline-none"
            />
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              {!canEditMetadata ? (
                <h1 className="text-base sm:text-lg font-bold text-stone-900 truncate">
                  {title || 'Itinerary Tanpa Judul'}
                </h1>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditingTitle(true)}
                  className="group flex items-center gap-1.5 min-w-0 text-left cursor-pointer"
                  title="Klik untuk ubah judul"
                >
                  <h1 className="text-base sm:text-lg font-bold text-stone-900 truncate group-hover:text-primary-700 transition-colors">
                    {title || 'Itinerary Tanpa Judul'}
                  </h1>
                  <Pencil
                    size={14}
                    strokeWidth={1.75}
                    className="text-stone-400 group-hover:text-primary-600 shrink-0"
                  />
                </button>
              )}

              {isReadOnly && (
                <Badge variant="default" className="shrink-0">
                  <Lock size={11} strokeWidth={1.75} />
                  <span>Hanya Lihat</span>
                </Badge>
              )}
            </div>
          )}

          <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1.5">
            {isSaving ? (
              <span>Menyimpan perubahan...</span>
            ) : hasUnsavedChanges ? (
              <span className="text-warning">Perubahan belum disimpan</span>
            ) : (
              <span className="inline-flex items-center gap-1 text-success">
                <Check size={12} strokeWidth={2} />
                <span>Tersimpan</span>
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {visibility !== 'private' && (
          <button
            type="button"
            onClick={onShare}
            className="w-9 h-9 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
            title="Salin tautan berbagi"
            aria-label="Salin tautan berbagi"
          >
            <Share2 size={16} strokeWidth={1.75} />
          </button>
        )}

        <button
          type="button"
          onClick={onOpenExport}
          className="w-9 h-9 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
          title="Ekspor PDF atau Google Maps"
          aria-label="Ekspor itinerary"
        >
          <Download size={16} strokeWidth={1.75} />
        </button>

        {!isReadOnly && (
          <>
            {canEditMetadata && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="w-9 h-9 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 flex items-center justify-center transition-colors cursor-pointer"
                title="Pengaturan itinerary"
                aria-label="Pengaturan itinerary"
              >
                <Settings size={16} strokeWidth={1.75} />
              </button>
            )}

            <Button
              variant="primary"
              size="sm"
              isLoading={isSaving}
              onClick={onSave}
              leftIcon={<Save size={14} strokeWidth={1.75} />}
            >
              <span className="hidden sm:inline">Simpan</span>
            </Button>
          </>
        )}
      </div>
    </header>
  )
}
