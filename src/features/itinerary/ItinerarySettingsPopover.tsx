import { useState } from 'react'
import { X } from 'lucide-react'


interface ItinerarySettingsPopoverProps {
  isOpen: boolean
  onClose: () => void
  visibility: 'private' | 'view_only' | 'collaborative'
  onChangeVisibility: (val: 'private' | 'view_only' | 'collaborative') => void
}

export function ItinerarySettingsPopover({
  isOpen,
  onClose,
  visibility,
  onChangeVisibility,
}: ItinerarySettingsPopoverProps) {
  const [distanceUnit, setDistanceUnit] = useState('km')
  const [currency, setCurrency] = useState('idr')
  const [offlineSync, setOfflineSync] = useState(true)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-[340px] bg-white border-4 border-neutral-900 shadow-hard-8 p-5 z-50 rounded-none animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-neutral-900 mb-4">
          <h3 className="font-display text-xs font-black text-neutral-900 uppercase tracking-tight">
            Pengaturan Itinerary
          </h3>
          <button
            onClick={onClose}
            className="w-7 h-7 bg-bauhaus-red border-2 border-neutral-900 shadow-hard-sm text-white flex items-center justify-center hover:bg-bauhaus-red/90 active:translate-x-[1px] active:translate-y-[1px] cursor-pointer"
          >
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        <div className="space-y-3">
          {/* Row 0: Visibility */}
          <div className="bg-neutral-50 border-2 border-neutral-900 p-3 shadow-hard-sm">
            <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
              Visibilitas Itinerary
            </label>
            <select
              value={visibility}
              onChange={(e) => onChangeVisibility(e.target.value as any)}
              className="w-full bg-white border-2 border-neutral-900 px-2.5 py-1.5 text-xs font-bold text-neutral-900 outline-none cursor-pointer rounded-none"
            >
              <option value="private">Privat (Hanya Saya)</option>
              <option value="view_only">Publik (Dapat Dilihat Semua)</option>
              <option value="collaborative">Kolaboratif (Dapat Diedit Bersama)</option>
            </select>
          </div>

          {/* Row 1: Distance Unit */}
          <div className="bg-neutral-50 border-2 border-neutral-900 p-3 shadow-hard-sm">
            <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
              Satuan Jarak
            </label>
            <select
              value={distanceUnit}
              onChange={(e) => setDistanceUnit(e.target.value)}
              className="w-full bg-white border-2 border-neutral-900 px-2.5 py-1.5 text-xs font-bold text-neutral-900 outline-none cursor-pointer rounded-none"
            >
              <option value="km">Kilometer (KM)</option>
              <option value="mi">Mil (MI)</option>
            </select>
          </div>

          {/* Row 2: Currency */}
          <div className="bg-neutral-50 border-2 border-neutral-900 p-3 shadow-hard-sm">
            <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
              Mata Uang
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full bg-white border-2 border-neutral-900 px-2.5 py-1.5 text-xs font-bold text-neutral-900 outline-none cursor-pointer rounded-none"
            >
              <option value="idr">IDR (Rp)</option>
              <option value="usd">USD ($)</option>
            </select>
          </div>

          {/* Row 3: Offline Sync */}
          <div className="bg-neutral-50 border-2 border-neutral-900 p-3 shadow-hard-sm flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-neutral-600">
                Mode Offline
              </p>
              <p className="text-xs font-bold text-neutral-900">
                {offlineSync ? 'Aktif (Tersinkron)' : 'Nonaktif'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOfflineSync(!offlineSync)}
              className={`h-[28px] px-3 text-[10px] font-black border-2 border-neutral-900 shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer rounded-none ${
                offlineSync
                  ? 'bg-bauhaus-yellow text-neutral-900'
                  : 'bg-white text-neutral-600'
              }`}
            >
              {offlineSync ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Footer Button */}
        <div className="mt-4 pt-3 border-t-2 border-neutral-900">
          <button
            onClick={onClose}
            className="w-full h-[38px] bg-bauhaus-yellow hover:bg-bauhaus-yellow/90 text-neutral-900 border-2 border-neutral-900 font-black text-xs uppercase tracking-widest flex items-center justify-center transition-all shadow-hard active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer rounded-none"
          >
            Simpan Perubahan
          </button>
        </div>
      </div>
    </div>
  )
}
