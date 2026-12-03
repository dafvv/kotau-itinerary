import { useState } from 'react'
import { Car, Ticket, UtensilsCrossed } from 'lucide-react'
import type { Itinerary } from '@/types/itinerary'
import { Card } from '@/components/ui'

interface ItineraryBudgetSubPanelProps {
  itinerary: Itinerary
}

export function ItineraryBudgetSubPanel({ itinerary }: ItineraryBudgetSubPanelProps) {
  const [targetBudget, setTargetBudget] = useState<number>(1500000)

  const allItems = itinerary.days?.flatMap((d) => d.items) ?? []

  const ticketExpenses = allItems.reduce(
    (sum, item) => sum + (item.poi_snapshot?.entrance_fee ?? 0),
    0
  )

  const culinaryExpenses = allItems.reduce(
    (sum, item) => sum + (item.category === 'culinary' ? 35000 : 0),
    0
  )

  const transportExpenses = allItems.reduce(
    (sum, item) => sum + (item.transit_to_next ? 20000 : 0),
    0
  )

  const totalExpenses = ticketExpenses + culinaryExpenses + transportExpenses
  const percentage =
    targetBudget > 0 ? Math.min(100, Math.round((totalExpenses / targetBudget) * 100)) : 0
  const remaining = targetBudget - totalExpenses

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-surface">
      <div>
        <h2 className="text-base font-semibold text-stone-900">Estimasi Anggaran</h2>
        <p className="text-xs text-stone-500 mt-0.5">
          Perkiraan biaya tiket masuk, kuliner, dan mobilitas dari daftar destinasi.
        </p>
      </div>

      {/* Target Budget */}
      <Card padding="sm">
        <label
          htmlFor="target-budget-input"
          className="text-xs font-medium text-stone-700 mb-1.5 block"
        >
          Target Anggaran (IDR)
        </label>
        <div className="flex items-center h-10 rounded-xl bg-white border border-stone-300 px-3.5 focus-within:border-primary-600 focus-within:ring-2 focus-within:ring-primary-600/15">
          <span className="text-sm font-semibold text-stone-500 mr-2">Rp</span>
          <input
            id="target-budget-input"
            type="number"
            value={targetBudget}
            onChange={(e) => setTargetBudget(Math.max(0, Number(e.target.value) || 0))}
            className="w-full bg-transparent text-sm font-semibold text-stone-900 outline-none font-mono"
            step={50000}
          />
        </div>
      </Card>

      {/* Progress Card */}
      <Card padding="sm" className="space-y-3">
        <div>
          <p className="text-xs font-medium text-stone-500">Estimasi Terencana</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-primary-700 font-mono">
              Rp {totalExpenses.toLocaleString('id-ID')}
            </span>
            <span className="text-xs text-stone-500">
              dari Rp {targetBudget.toLocaleString('id-ID')} ({percentage}%)
            </span>
          </div>
        </div>

        <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              percentage > 90
                ? 'bg-error'
                : percentage > 75
                  ? 'bg-warning'
                  : 'bg-primary-600'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p
          className={`text-xs font-medium ${
            remaining >= 0 ? 'text-success' : 'text-error'
          }`}
        >
          {remaining >= 0
            ? `Sisa anggaran: Rp ${remaining.toLocaleString('id-ID')}`
            : `Melebihi target sebesar Rp ${Math.abs(remaining).toLocaleString('id-ID')}`}
        </p>
      </Card>

      {/* Breakdown */}
      <Card padding="sm" className="space-y-2.5">
        <h3 className="text-sm font-semibold text-stone-900 mb-1">
          Rincian Berdasarkan Kategori
        </h3>

        <div className="flex items-center justify-between p-3 rounded-xl bg-surface-subtle text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-stone-800">
            <Ticket size={16} strokeWidth={1.75} className="text-primary-600" />
            <span>Tiket Destinasi</span>
          </span>
          <span className="font-semibold text-stone-900 font-mono">
            Rp {ticketExpenses.toLocaleString('id-ID')}
          </span>
        </div>

        <div className="flex items-center justify-between p-3 rounded-xl bg-surface-subtle text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-stone-800">
            <UtensilsCrossed size={16} strokeWidth={1.75} className="text-accent-500" />
            <span>Estimasi Kuliner</span>
          </span>
          <span className="font-semibold text-stone-900 font-mono">
            Rp {culinaryExpenses.toLocaleString('id-ID')}
          </span>
        </div>

        <div className="flex items-center justify-between p-3 rounded-xl bg-surface-subtle text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-stone-800">
            <Car size={16} strokeWidth={1.75} className="text-stone-600" />
            <span>Estimasi Transportasi</span>
          </span>
          <span className="font-semibold text-stone-900 font-mono">
            Rp {transportExpenses.toLocaleString('id-ID')}
          </span>
        </div>
      </Card>
    </div>
  )
}
