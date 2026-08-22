import { useState, useCallback } from 'react';
import type { Itinerary, ItineraryItem, ItineraryDay } from '@/types/itinerary';
import type { POIMarker } from '@/types/poi';

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h ?? 9) * 60 + (m ?? 0);
}

function minutesToTime(totalMinutes: number): string {
  const safeMinutes = Math.max(0, Math.min(totalMinutes, 23 * 60 + 59));
  const h = Math.floor(safeMinutes / 60);
  const m = safeMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Recalculate start_time for all items in a day based on the first item's
 * start_time, each item's duration_minutes, and transit_to_next duration.
 * The first item keeps its start_time; every subsequent item is shifted.
 */
function recalculateDayTimes(items: ItineraryItem[]): ItineraryItem[] {
  if (items.length === 0) return items;
  const result: ItineraryItem[] = [];
  let cursor = timeToMinutes(items[0].start_time || '09:00');

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const withTime: ItineraryItem = { ...item, start_time: minutesToTime(cursor) };
    result.push(withTime);
    // Advance cursor: current item duration + transit to next
    cursor += (item.duration_minutes ?? 60) + (item.transit_to_next?.duration_minutes ?? 15);
  }
  return result;
}

export function useItinerary(initialData: Itinerary | null) {
  const [itinerary, setItinerary] = useState<Itinerary | null>(initialData);

  const updateTitle = useCallback((newTitle: string) => {
    setItinerary(prev => {
      if (!prev) return prev;
      return { ...prev, title: newTitle };
    });
  }, []);

  const addDay = useCallback(() => {
    setItinerary(prev => {
      if (!prev) return prev;
      const nextDayNumber = prev.days.length + 1;
      const newDay: ItineraryDay = {
        id: `day-${Date.now()}`,
        itinerary_id: prev.id,
        day_number: nextDayNumber,
        title: `Hari ke-${nextDayNumber}`,
        date: null,
        items: [],
        route_line: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      return {
        ...prev,
        duration_days: nextDayNumber,
        days: [...prev.days, newDay],
      };
    });
  }, []);

  const addItemToDay = useCallback((dayId: string, poi: POIMarker) => {
    setItinerary(prev => {
      if (!prev) return prev;

      const newDays = prev.days.map(day => {
        if (day.id === dayId) {
          const newItem: ItineraryItem = {
            id: `new-item-${Date.now()}`,
            day_id: day.id,
            position: day.items.length + 1,
            poi_id: poi.id,
            poi_snapshot: poi,
            title: poi.name,
            category: poi.category,
            description: '',
            duration_minutes: 60,
            start_time: '09:00',
            transit_to_next: { mode: 'car', duration_minutes: 15, listing_id: null, transport_route_id: null, notes: null },
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          const updatedItems = recalculateDayTimes([...day.items, newItem]);
          return { ...day, items: updatedItems };
        }
        return day;
      });

      return { ...prev, days: newDays };
    });
  }, []);

  const removeItemFromDay = useCallback((dayId: string, itemId: string) => {
    setItinerary(prev => {
      if (!prev) return prev;

      const newDays = prev.days.map(day => {
        if (day.id === dayId) {
          const filtered = day.items.filter(item => item.id !== itemId);
          return { ...day, items: recalculateDayTimes(filtered) };
        }
        return day;
      });

      return { ...prev, days: newDays };
    });
  }, []);

  const moveItem = useCallback((dayId: string, itemId: string, direction: 'up' | 'down') => {
    setItinerary(prev => {
      if (!prev) return prev;

      const newDays = prev.days.map(day => {
        if (day.id === dayId) {
          const items = [...day.items];
          const index = items.findIndex(item => item.id === itemId);
          if (index < 0) return day;

          if (direction === 'up' && index > 0) {
            const temp = items[index - 1];
            items[index - 1] = items[index];
            items[index] = temp;
          } else if (direction === 'down' && index < items.length - 1) {
            const temp = items[index + 1];
            items[index + 1] = items[index];
            items[index] = temp;
          }

          // Reassign positions, then recalculate times
          const repositioned = items.map((item, idx) => ({ ...item, position: idx + 1 }));
          return { ...day, items: recalculateDayTimes(repositioned) };
        }
        return day;
      });

      return { ...prev, days: newDays };
    });
  }, []);

  const reorderItem = useCallback((dayId: string, activeId: string, overId: string) => {
    setItinerary(prev => {
      if (!prev) return prev;

      const newDays = prev.days.map(day => {
        if (day.id === dayId) {
          const items = [...day.items];
          const oldIndex = items.findIndex(item => item.id === activeId);
          const newIndex = items.findIndex(item => item.id === overId);
          if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return day;

          const [movedItem] = items.splice(oldIndex, 1);
          items.splice(newIndex, 0, movedItem);

          const prevPosition = newIndex > 0 ? items[newIndex - 1].position : 0;
          const nextPosition = newIndex < items.length - 1 ? items[newIndex + 1].position : prevPosition + 2000;
          movedItem.position = prevPosition + (nextPosition - prevPosition) / 2;

          return { ...day, items: recalculateDayTimes(items) };
        }
        return day;
      });

      return { ...prev, days: newDays };
    });
  }, []);

  const updateItemDetails = useCallback((dayId: string, itemId: string, updates: Partial<ItineraryItem>) => {
    setItinerary(prev => {
      if (!prev) return prev;

      const newDays = prev.days.map(day => {
        if (day.id === dayId) {
          const updatedItems = day.items.map(item =>
            item.id === itemId ? { ...item, ...updates } : item
          );
          // If duration or transit changed, cascade times from this item forward
          const needsRecalc = 'duration_minutes' in updates || 'transit_to_next' in updates;
          if (needsRecalc) {
            // Only recalculate from the changed item onward to preserve manual start_time edits
            const changedIdx = updatedItems.findIndex(it => it.id === itemId);
            if (changedIdx >= 0) {
              const before = updatedItems.slice(0, changedIdx + 1);
              const after = updatedItems.slice(changedIdx + 1);
              let cursor = timeToMinutes(before[before.length - 1].start_time || '09:00')
                + (before[before.length - 1].duration_minutes ?? 60)
                + (before[before.length - 1].transit_to_next?.duration_minutes ?? 15);
              const recalcAfter = after.map(item => {
                const withTime: ItineraryItem = { ...item, start_time: minutesToTime(cursor) };
                cursor += (item.duration_minutes ?? 60) + (item.transit_to_next?.duration_minutes ?? 15);
                return withTime;
              });
              return { ...day, items: [...before, ...recalcAfter] };
            }
          }
          return { ...day, items: updatedItems };
        }
        return day;
      });

      return { ...prev, days: newDays };
    });
  }, []);

  const cycleTransitMode = useCallback((dayId: string, itemId: string) => {
    setItinerary(prev => {
      if (!prev) return prev;

      const modes = ['car', 'walking', 'bus', 'angkot', 'train', 'rental'] as const;

      const newDays = prev.days.map(day => {
        if (day.id === dayId) {
          return {
            ...day,
            items: day.items.map(item => {
              if (item.id === itemId) {
                const currentMode = item.transit_to_next?.mode || 'car';
                const nextIndex = (modes.indexOf(currentMode as any) + 1) % modes.length;
                return {
                  ...item,
                  transit_to_next: {
                    ...item.transit_to_next,
                    mode: modes[nextIndex],
                    duration_minutes: item.transit_to_next?.duration_minutes || 15,
                    listing_id: item.transit_to_next?.listing_id || null,
                    transport_route_id: item.transit_to_next?.transport_route_id || null,
                    notes: item.transit_to_next?.notes || null
                  }
                };
              }
              return item;
            })
          };
        }
        return day;
      });

      return { ...prev, days: newDays };
    });
  }, []);

  return {
    itinerary,
    setItinerary,
    updateTitle,
    addDay,
    addItemToDay,
    removeItemFromDay,
    moveItem,
    reorderItem,
    updateItemDetails,
    cycleTransitMode
  };
}
