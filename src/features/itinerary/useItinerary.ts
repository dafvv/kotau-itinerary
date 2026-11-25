import { useCallback, useState } from 'react'
import {
  getMidpointPosition,
  needsRebalance,
  rebalancePositions,
} from '@/lib/api/itinerary'
import type {
  Itinerary,
  ItineraryDay,
  ItineraryItem,
  MobilityMode,
} from '@/types/itinerary'
import type { POIMarker } from '@/types/poi'

const TRANSIT_CYCLE_MODES: readonly MobilityMode[] = [
  'car',
  'walking',
  'bus',
  'angkot',
  'train',
  'rental',
]

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return (h ?? 9) * 60 + (m ?? 0)
}

function minutesToTime(totalMinutes: number): string {
  const safeMinutes = Math.max(0, Math.min(totalMinutes, 23 * 60 + 59))
  const h = Math.floor(safeMinutes / 60)
  const m = safeMinutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/**
 * Recalculates start_time for all items in a day based on the first item's
 * start_time, each item's duration_minutes, and transit_to_next duration.
 */
function recalculateDayTimes(items: ItineraryItem[]): ItineraryItem[] {
  if (items.length === 0) return items
  const result: ItineraryItem[] = []
  let cursor = timeToMinutes(items[0].start_time || '09:00')

  for (const item of items) {
    result.push({ ...item, start_time: minutesToTime(cursor) })
    cursor += (item.duration_minutes ?? 60) + (item.transit_to_next?.duration_minutes ?? 15)
  }

  return result
}

function normalizePositionsIfNeeded(items: ItineraryItem[]): ItineraryItem[] {
  return needsRebalance(items) ? rebalancePositions(items) : items
}

export function useItinerary(initialData: Itinerary | null) {
  const [itinerary, setItinerary] = useState<Itinerary | null>(initialData)

  const updateTitle = useCallback((newTitle: string) => {
    setItinerary((prev) => (prev ? { ...prev, title: newTitle } : prev))
  }, [])

  const addDay = useCallback(() => {
    setItinerary((prev) => {
      if (!prev) return prev
      const nextDayNumber = prev.days.length + 1
      const now = new Date().toISOString()
      const newDay: ItineraryDay = {
        id: `day-${Date.now()}`,
        itinerary_id: prev.id,
        day_number: nextDayNumber,
        title: `Hari ke-${nextDayNumber}`,
        date: null,
        items: [],
        route_line: null,
        created_at: now,
        updated_at: now,
      }
      return {
        ...prev,
        duration_days: nextDayNumber,
        days: [...prev.days, newDay],
      }
    })
  }, [])

  const addItemToDay = useCallback((dayId: string, poi: POIMarker) => {
    setItinerary((prev) => {
      if (!prev) return prev
      const now = new Date().toISOString()

      const newDays = prev.days.map((day) => {
        if (day.id !== dayId) return day
        const lastItem = day.items[day.items.length - 1]
        const nextPosition = getMidpointPosition(lastItem?.position ?? null, null)

        const newItem: ItineraryItem = {
          id: `new-item-${Date.now()}`,
          day_id: day.id,
          position: nextPosition,
          poi_id: poi.id,
          poi_snapshot: poi,
          title: poi.name,
          category: poi.category,
          description: '',
          duration_minutes: 60,
          start_time: '09:00',
          transit_to_next: {
            mode: 'car',
            duration_minutes: 15,
            listing_id: null,
            transport_route_id: null,
            notes: null,
          },
          created_at: now,
          updated_at: now,
        }

        return {
          ...day,
          items: recalculateDayTimes([...day.items, newItem]),
        }
      })

      return { ...prev, days: newDays }
    })
  }, [])

  const removeItemFromDay = useCallback((dayId: string, itemId: string) => {
    setItinerary((prev) => {
      if (!prev) return prev
      const newDays = prev.days.map((day) => {
        if (day.id !== dayId) return day
        const filtered = day.items.filter((item) => item.id !== itemId)
        return { ...day, items: recalculateDayTimes(filtered) }
      })
      return { ...prev, days: newDays }
    })
  }, [])

  const moveItem = useCallback((dayId: string, itemId: string, direction: 'up' | 'down') => {
    setItinerary((prev) => {
      if (!prev) return prev

      const newDays = prev.days.map((day) => {
        if (day.id !== dayId) return day

        const items = [...day.items]
        const oldIndex = items.findIndex((item) => item.id === itemId)
        if (oldIndex < 0) return day

        const targetIndex =
          direction === 'up'
            ? Math.max(0, oldIndex - 1)
            : Math.min(items.length - 1, oldIndex + 1)

        if (targetIndex === oldIndex) return day

        const [moved] = items.splice(oldIndex, 1)
        items.splice(targetIndex, 0, moved)

        const prevPosition = targetIndex > 0 ? items[targetIndex - 1].position : null
        const nextPosition = targetIndex < items.length - 1 ? items[targetIndex + 1].position : null
        items[targetIndex] = {
          ...moved,
          position: getMidpointPosition(prevPosition, nextPosition),
        }

        return {
          ...day,
          items: recalculateDayTimes(normalizePositionsIfNeeded(items)),
        }
      })

      return { ...prev, days: newDays }
    })
  }, [])

  const reorderItem = useCallback((dayId: string, activeId: string, overId: string) => {
    setItinerary((prev) => {
      if (!prev) return prev

      const newDays = prev.days.map((day) => {
        if (day.id !== dayId) return day

        const items = [...day.items]
        const oldIndex = items.findIndex((item) => item.id === activeId)
        const newIndex = items.findIndex((item) => item.id === overId)
        if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return day

        const [moved] = items.splice(oldIndex, 1)
        items.splice(newIndex, 0, moved)

        const prevPosition = newIndex > 0 ? items[newIndex - 1].position : null
        const nextPosition = newIndex < items.length - 1 ? items[newIndex + 1].position : null
        items[newIndex] = {
          ...moved,
          position: getMidpointPosition(prevPosition, nextPosition),
        }

        return {
          ...day,
          items: recalculateDayTimes(normalizePositionsIfNeeded(items)),
        }
      })

      return { ...prev, days: newDays }
    })
  }, [])

  const moveItemToDay = useCallback(
    (itemId: string, fromDayId: string, toDayId: string, targetIndex: number) => {
      setItinerary((prev) => {
        if (!prev) return prev

        const sourceDay = prev.days.find((d) => d.id === fromDayId)
        const movedItem = sourceDay?.items.find((item) => item.id === itemId)
        if (!sourceDay || !movedItem) return prev

        if (fromDayId === toDayId) {
          const items = sourceDay.items.filter((item) => item.id !== itemId)
          const clampedIndex = Math.max(0, Math.min(targetIndex, items.length))
          items.splice(clampedIndex, 0, movedItem)

          const prevPos = clampedIndex > 0 ? items[clampedIndex - 1].position : null
          const nextPos = clampedIndex < items.length - 1 ? items[clampedIndex + 1].position : null
          items[clampedIndex] = {
            ...movedItem,
            position: getMidpointPosition(prevPos, nextPos),
          }

          return {
            ...prev,
            days: prev.days.map((d) =>
              d.id === fromDayId
                ? { ...d, items: recalculateDayTimes(normalizePositionsIfNeeded(items)) }
                : d
            ),
          }
        }

        const newDays = prev.days.map((day) => {
          if (day.id === fromDayId) {
            const remaining = day.items.filter((item) => item.id !== itemId)
            return { ...day, items: recalculateDayTimes(remaining) }
          }

          if (day.id === toDayId) {
            const targetItems = [...day.items]
            const clampedIndex = Math.max(0, Math.min(targetIndex, targetItems.length))
            const prevPos = clampedIndex > 0 ? targetItems[clampedIndex - 1].position : null
            const nextPos =
              clampedIndex < targetItems.length ? targetItems[clampedIndex].position : null

            const updatedMoved: ItineraryItem = {
              ...movedItem,
              day_id: toDayId,
              position: getMidpointPosition(prevPos, nextPos),
            }

            targetItems.splice(clampedIndex, 0, updatedMoved)
            return {
              ...day,
              items: recalculateDayTimes(normalizePositionsIfNeeded(targetItems)),
            }
          }

          return day
        })

        return { ...prev, days: newDays }
      })
    },
    []
  )

  const updateItemDetails = useCallback(
    (dayId: string, itemId: string, updates: Partial<ItineraryItem>) => {
      setItinerary((prev) => {
        if (!prev) return prev

        const newDays = prev.days.map((day) => {
          if (day.id !== dayId) return day

          const updatedItems = day.items.map((item) =>
            item.id === itemId ? { ...item, ...updates } : item
          )

          const needsRecalc = 'duration_minutes' in updates || 'transit_to_next' in updates
          if (needsRecalc) {
            const changedIdx = updatedItems.findIndex((it) => it.id === itemId)
            if (changedIdx >= 0) {
              const before = updatedItems.slice(0, changedIdx + 1)
              const after = updatedItems.slice(changedIdx + 1)
              const anchor = before[before.length - 1]
              let cursor =
                timeToMinutes(anchor.start_time || '09:00') +
                (anchor.duration_minutes ?? 60) +
                (anchor.transit_to_next?.duration_minutes ?? 15)

              const recalcAfter = after.map((item) => {
                const withTime: ItineraryItem = { ...item, start_time: minutesToTime(cursor) }
                cursor +=
                  (item.duration_minutes ?? 60) + (item.transit_to_next?.duration_minutes ?? 15)
                return withTime
              })

              return { ...day, items: [...before, ...recalcAfter] }
            }
          }

          return { ...day, items: updatedItems }
        })

        return { ...prev, days: newDays }
      })
    },
    []
  )

  const cycleTransitMode = useCallback((dayId: string, itemId: string) => {
    setItinerary((prev) => {
      if (!prev) return prev

      const newDays = prev.days.map((day) => {
        if (day.id !== dayId) return day

        return {
          ...day,
          items: day.items.map((item) => {
            if (item.id !== itemId) return item

            const currentMode = item.transit_to_next?.mode ?? 'car'
            const currentIdx = TRANSIT_CYCLE_MODES.indexOf(currentMode)
            const nextIndex = currentIdx >= 0 ? (currentIdx + 1) % TRANSIT_CYCLE_MODES.length : 0

            return {
              ...item,
              transit_to_next: {
                mode: TRANSIT_CYCLE_MODES[nextIndex],
                duration_minutes: item.transit_to_next?.duration_minutes ?? 15,
                listing_id: item.transit_to_next?.listing_id ?? null,
                transport_route_id: item.transit_to_next?.transport_route_id ?? null,
                notes: item.transit_to_next?.notes ?? null,
              },
            }
          }),
        }
      })

      return { ...prev, days: newDays }
    })
  }, [])

  return {
    itinerary,
    setItinerary,
    updateTitle,
    addDay,
    addItemToDay,
    removeItemFromDay,
    moveItem,
    reorderItem,
    moveItemToDay,
    updateItemDetails,
    cycleTransitMode,
  }
}
