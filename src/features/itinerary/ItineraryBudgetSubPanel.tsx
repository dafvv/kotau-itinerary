import { useState } from 'react'
import type { Itinerary } from '@/types/itinerary'
import { Car, Ticket, UtensilsCrossed } from 'lucide-react'


interface ItineraryBudgetSubPanelProps {
  itinerary: Itinerary
}

export function ItineraryBudgetSubPanel({ itinerary }: ItineraryBudgetSubPanelProps) {
  const [targetBudget, setTargetBudget] = useState<number>(1500000)
  const [alertEnabled, setAlertEnabled] = useState(true)

  // Calculate planned expenses based on items in the itinerary
  const allItems = itinerary.days?.flatMap((d) => d.items) || []
  
  // Sum up estimated fees
  const ticketExpenses = allItems.reduce(
    (sum, item) => sum + ((item.poi_snapshot as any)?.entrance_fee || (item.category === 'destination' ? 25000 : 0)),
    0
  ) || 240000

  const culinaryExpenses = allItems.reduce(
    (sum, item) => sum + (item.category === 'culinary' ? 35000 : 0),
    0
  ) || 150000

  const transportExpenses = allItems.reduce(
    (sum, item) => sum + (item.transit_to_next ? 20000 : 0),
    0
  ) || 80000

  const totalExpenses = ticketExpenses + culinaryExpenses + transportExpenses
  const percentage = Math.min(100, Math.round((totalExpenses / (targetBudget || 1)) * 100))
  const remaining = targetBudget - totalExpenses

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-100">
      <h2 className="font-display text-base font-black uppercase tracking-tight text-neutral-900 pb-3 border-b-2 border-neutral-900">
        Rencana Anggaran Perjalanan
      </h2>

      {/* Target Budget Input Card (Figma 37:309) */}
      <div className="bg-white border-2 border-neutral-900 p-4 shadow-hard-sm">
        <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-600 mb-2">
          TARGET TOTAL BUDGET (IDR)
        </label>
        <div className="flex items-center h-[44px] bg-neutral-50 border-2 border-neutral-900 px-3 focus-within:bg-white shadow-hard-sm">
          <span className="text-xs font-black text-neutral-900 mr-2">Rp</span>
          <input
            type="number"
            value={targetBudget}
            onChange={(e) => setTargetBudget(Number(e.target.value) || 0)}
            className="w-full bg-transparent text-sm font-black text-neutral-900 outline-none"
            step="50000"
          />
        </div>
      </div>

      {/* Meter Card (Figma 37:314) */}
      <div className="bg-white border-2 border-neutral-900 p-4 shadow-hard-sm">
        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-600 mb-1">
          PENGELUARAN TERENCANA
        </p>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="font-display text-2xl font-black text-bauhaus-blue">
            Rp{totalExpenses.toLocaleString('id-ID')}
          </span>
          <span className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
            dari Rp{targetBudget.toLocaleString('id-ID')} ({percentage}% terpakai)
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-[14px] bg-neutral-200 border-2 border-neutral-900 overflow-hidden mb-2 shadow-hard-sm">
          <div
            className={`h-full transition-all duration-300 ${
              percentage > 90 ? 'bg-bauhaus-red' : percentage > 75 ? 'bg-bauhaus-yellow' : 'bg-bauhaus-blue'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className={`text-xs font-black uppercase tracking-wider ${remaining >= 0 ? 'text-green-700' : 'text-bauhaus-red'}`}>
          {remaining >= 0
            ? `Sisa Saldo: Rp${remaining.toLocaleString('id-ID')} (Aman)`
            : `Melebihi Budget: Rp${Math.abs(remaining).toLocaleString('id-ID')}`}
        </p>
      </div>

      {/* Category Breakdown (Figma 37:321) */}
      <div className="bg-white border-2 border-neutral-900 p-4 shadow-hard-sm">
        <h3 className="font-display text-xs font-black uppercase tracking-tight text-neutral-900 mb-3">
          Rincian Berdasarkan Kategori
        </h3>

        <div className="space-y-2.5">
          {/* Tiket */}
          <div className="flex items-center justify-between p-3 bg-neutral-50 border-2 border-neutral-900 text-xs shadow-hard-sm">
            <div className="flex items-center gap-2">
              <Ticket size={16} strokeWidth={2.5} className="text-bauhaus-blue" />
              <span className="font-black uppercase tracking-tight text-neutral-900">Tiket & Wisata</span>
            </div>
            <span className="font-black text-bauhaus-blue">
              Rp{ticketExpenses.toLocaleString('id-ID')} ({Math.round((ticketExpenses / (totalExpenses || 1)) * 100)}%)
            </span>
          </div>

          {/* Kuliner */}
          <div className="flex items-center justify-between p-3 bg-neutral-50 border-2 border-neutral-900 text-xs shadow-hard-sm">
            <div className="flex items-center gap-2">
              <UtensilsCrossed size={16} strokeWidth={2.5} className="text-bauhaus-yellow" />
              <span className="font-black uppercase tracking-tight text-neutral-900">Kuliner</span>
            </div>
            <span className="font-black text-neutral-900">
              Rp{culinaryExpenses.toLocaleString('id-ID')} ({Math.round((culinaryExpenses / (totalExpenses || 1)) * 100)}%)
            </span>
          </div>

          {/* Transportasi */}
          <div className="flex items-center justify-between p-3 bg-neutral-50 border-2 border-neutral-900 text-xs shadow-hard-sm">
            <div className="flex items-center gap-2">
              <Car size={16} strokeWidth={2.5} className="text-bauhaus-blue" />
              <span className="font-black uppercase tracking-tight text-neutral-900">Transportasi</span>
            </div>
            <span className="font-black text-bauhaus-blue">
              Rp{transportExpenses.toLocaleString('id-ID')} ({Math.round((transportExpenses / (totalExpenses || 1)) * 100)}%)
            </span>
          </div>
        </div>
      </div>

      {/* Alert Checkbox (Figma 37:334) */}
      <div className="bg-white border-2 border-neutral-900 p-3.5 flex items-center gap-3 shadow-hard-sm">
        <input
          type="checkbox"
          id="budget-alert"
          checked={alertEnabled}
          onChange={(e) => setAlertEnabled(e.target.checked)}
          className="size-4 text-bauhaus-blue cursor-pointer"
        />
        <label htmlFor="budget-alert" className="text-xs font-bold text-neutral-900 cursor-pointer">
          Beri peringatan saat pengeluaran mendekati 80% dari target budget.
        </label>
      </div>
    </div>
  )
}
