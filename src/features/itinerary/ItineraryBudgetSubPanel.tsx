import { useState } from 'react'
import { Car, Ticket, UtensilsCrossed } from 'lucide-react'
import type { Itinerary, ItineraryDay } from '@/types/itinerary'
import { Card } from '@/components/ui'

interface ItineraryBudgetSubPanelProps {
  itinerary: Itinerary
}

function getDayExpense(day: ItineraryDay): number {
  return day.items.reduce((sum, item) => {
    const ticket = item.poi_snapshot?.entrance_fee ?? 0
    const culinary = item.category === 'culinary' ? 35000 : 0
    const transit = item.transit_to_next ? 20000 : 0
    return sum + ticket + culinary + transit
  }, 0)
}

export function ItineraryBudgetSubPanel({ itinerary }: ItineraryBudgetSubPanelProps) {
  const [targetBudget, setTargetBudget] = useState<number>(1500000)

  const days = itinerary.days ?? []
  const allItems = days.flatMap((d) => d.items)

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
        <h2 className="font-display text-base font-semibold text-ink-900">Estimasi Anggaran</h2>
        <p className="text-xs text-ink-500 mt-0.5">
          Perkiraan biaya tiket masuk, kuliner, dan mobilitas dari daftar destinasi.
        </p>
      </div>

      {/* Category Summary Pastel Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-3xl bg-pastel-sky/60 border border-pastel-sky-border p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-ui-round font-medium text-pastel-sky-ink">
              Tiket Destinasi
            </span>
            <Ticket size={16} strokeWidth={1.85} className="text-pastel-sky-ink shrink-0" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-bold text-ink-900 tabular-nums">
            Rp {ticketExpenses.toLocaleString('id-ID')}
          </p>
        </div>

        <div className="rounded-3xl bg-pastel-butter/60 border border-pastel-butter-border p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-ui-round font-medium text-pastel-butter-ink">
              Estimasi Kuliner
            </span>
            <UtensilsCrossed
              size={16}
              strokeWidth={1.85}
              className="text-pastel-butter-ink shrink-0"
              aria-hidden="true"
            />
          </div>
          <p className="font-display text-base font-bold text-ink-900 tabular-nums">
            Rp {culinaryExpenses.toLocaleString('id-ID')}
          </p>
        </div>

        <div className="rounded-3xl bg-pastel-sage/60 border border-pastel-sage-border p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-ui-round font-medium text-pastel-sage-ink">
              Transportasi
            </span>
            <Car size={16} strokeWidth={1.85} className="text-pastel-sage-ink shrink-0" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-bold text-ink-900 tabular-nums">
            Rp {transportExpenses.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* Target & Progress Card */}
      <Card tone="cream" padding="md" className="space-y-4">
        <div>
          <label
            htmlFor="target-budget-input"
            className="text-xs font-medium font-ui-round text-ink-700 mb-1.5 block"
          >
            Target Anggaran (IDR)
          </label>
          <div className="flex items-center h-11 rounded-2xl bg-surface-card border border-ink-200 hover:border-ink-300 px-3.5 focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/12 transition-all">
            <span className="text-sm font-semibold text-ink-500 mr-2">Rp</span>
            <input
              id="target-budget-input"
              type="number"
              value={targetBudget}
              onChange={(e) => setTargetBudget(Math.max(0, Number(e.target.value) || 0))}
              className="w-full bg-transparent text-sm font-semibold text-ink-900 outline-none tabular-nums"
              step={50000}
            />
          </div>
        </div>

        <div className="space-y-2.5 pt-1 border-t border-ink-200/70">
          <div>
            <p className="text-xs font-medium text-ink-500">Total Estimasi Terencana</p>
            <div className="flex flex-wrap items-baseline gap-2 mt-1">
              <span className="font-display text-2xl font-bold text-primary-700 tabular-nums">
                Rp {totalExpenses.toLocaleString('id-ID')}
              </span>
              <span className="text-xs text-ink-500 tabular-nums">
                dari Rp {targetBudget.toLocaleString('id-ID')} ({percentage}%)
              </span>
            </div>
          </div>

          <div className="h-2.5 rounded-full bg-surface-subtle overflow-hidden">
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
            className={`text-xs font-medium tabular-nums ${
              remaining >= 0 ? 'text-success' : 'text-error'
            }`}
          >
            {remaining >= 0
              ? `Sisa anggaran: Rp ${remaining.toLocaleString('id-ID')}`
              : `Melebihi target sebesar Rp ${Math.abs(remaining).toLocaleString('id-ID')}`}
          </p>
        </div>
      </Card>

      {/* Per-Day Breakdown */}
      {days.length > 0 && (
        <Card padding="md" className="space-y-2.5">
          <h3 className="font-display text-sm font-semibold text-ink-900">
            Rincian Per Hari
          </h3>

          <div className="divide-y divide-ink-200/70">
            {days.map((day) => {
              const dayTotal = getDayExpense(day)
              return (
                <div
                  key={day.id}
                  className="py-2.5 first:pt-1 last:pb-0 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-ink-900 truncate">
                      Hari {day.day_number}
                      {day.title ? ` — ${day.title}` : ''}
                    </p>
                    <p className="text-xs text-ink-500 tabular-nums">
                      {day.items.length} destinasi
                    </p>
                  </div>
                  <span className="font-semibold text-ink-900 tabular-nums shrink-0">
                    Rp {dayTotal.toLocaleString('id-ID')}
                  </span>
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}
