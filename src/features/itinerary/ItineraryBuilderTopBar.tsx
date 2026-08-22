import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Pencil, Redo2, Settings, Undo2 } from 'lucide-react'

interface ItineraryBuilderTopBarProps {
  title: string
  onUpdateTitle: (newTitle: string) => void
  onToggleSettings: () => void
  onSave: () => void
  isSaving: boolean
}

export function ItineraryBuilderTopBar({
  title,
  onUpdateTitle,
  onToggleSettings,
  onSave,
  isSaving,
}: ItineraryBuilderTopBarProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="h-[76px] bg-white border-b-4 border-neutral-900 px-4 sm:px-6 flex items-center justify-between shrink-0 z-30 shadow-hard-sm">
      {/* Brand & Trip Title */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
        <Link
          to="/dashboard"
          className="flex items-center gap-1.5 px-3 h-[38px] bg-bauhaus-blue text-white border-2 border-neutral-900 shadow-hard-sm hover:translate-x-[1px] hover:translate-y-[1px] transition-all"
        >
          <span className="w-2.5 h-2.5 bg-bauhaus-yellow border border-neutral-900" />
          <span className="font-display font-black text-lg tracking-tighter uppercase leading-none">
            KotaU
          </span>
        </Link>

        <button
          onClick={() => navigate('/dashboard')}
          className="h-[38px] px-3 flex items-center gap-1.5 border-2 border-neutral-900 bg-neutral-100 hover:bg-bauhaus-yellow text-neutral-900 text-xs font-black uppercase tracking-wider transition-all cursor-pointer shrink-0 shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] rounded-none"
          title="Kembali ke Dashboard"
        >
          <ArrowLeft size={16} strokeWidth={2.5} />
          <span className="hidden sm:inline">Dashboard</span>
        </button>

        <div className="min-w-0 flex-1">
          {isEditingTitle ? (
            <input
              type="text"
              value={title}
              onChange={(e) => onUpdateTitle(e.target.value)}
              onBlur={() => setIsEditingTitle(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setIsEditingTitle(false)
              }}
              autoFocus
              className="w-full text-sm font-black text-neutral-900 uppercase tracking-tight bg-neutral-50 border-2 border-neutral-900 px-2.5 py-1 outline-none shadow-hard-sm"
            />
          ) : (
            <div
              onClick={() => setIsEditingTitle(true)}
              className="group flex items-center gap-2 cursor-pointer max-w-[240px] sm:max-w-[320px]"
              title="Klik untuk mengubah judul"
            >
              <h1 className="font-display text-base font-black uppercase tracking-tight text-neutral-900 truncate">
                {title || 'Itinerary Tanpa Judul'}
              </h1>
              <span className="text-neutral-500 group-hover:text-bauhaus-blue transition-colors">
                <Pencil size={14} strokeWidth={2.5} />
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Tool Group & Save */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={onSave}
          disabled={isSaving}
          className="h-[38px] px-5 bg-bauhaus-yellow hover:bg-bauhaus-yellow/90 text-neutral-900 border-2 border-neutral-900 font-black text-xs uppercase tracking-widest flex items-center justify-center transition-all shadow-hard active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer disabled:opacity-50 rounded-none"
        >
          {isSaving ? 'Menyimpan...' : 'Simpan'}
        </button>

        <div className="flex items-center border-2 border-neutral-900 bg-white h-[38px] shadow-hard-sm">
          <button
            onClick={() => alert('Fitur Undo segera hadir!')}
            className="w-9 h-full flex items-center justify-center text-xs text-neutral-900 hover:bg-neutral-100 border-r-2 border-neutral-900 transition-colors cursor-pointer"
            title="Undo"
          >
            <Undo2 size={16} strokeWidth={2.5} />
          </button>
          <button
            onClick={() => alert('Fitur Redo segera hadir!')}
            className="w-9 h-full flex items-center justify-center text-xs text-neutral-900 hover:bg-neutral-100 border-r-2 border-neutral-900 transition-colors cursor-pointer"
            title="Redo"
          >
            <Redo2 size={16} strokeWidth={2.5} />
          </button>
          <button
            onClick={onToggleSettings}
            className="w-9 h-full flex items-center justify-center text-xs text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
            title="Pengaturan Itinerary"
          >
            <Settings size={16} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </header>
  )
}
