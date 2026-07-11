import { MOCK_ITINERARY } from '@/data/mockData';
import type { Itinerary, CreateItineraryPayload } from '@/types/itinerary';

// TODO: [BACKEND_INTEGRATION] Replace mock logic with real Supabase queries

export async function fetchItineraries(): Promise<Itinerary[]> {
  await new Promise(resolve => setTimeout(resolve, 500));
  return [MOCK_ITINERARY];

  /*
  // REAL BACKEND LOGIC:
  import { supabase } from '../supabase'
  const { data, error } = await supabase.from('itineraries').select('*, days:itinerary_days(*, items:itinerary_items(*))')
  if (error) throw error
  return data
  */
}

export async function fetchItineraryById(id: string): Promise<Itinerary | null> {
  await new Promise(resolve => setTimeout(resolve, 500));
  if (id === MOCK_ITINERARY.id) {
    return MOCK_ITINERARY;
  }
  return null;

  /*
  // REAL BACKEND LOGIC:
  import { supabase } from '../supabase'
  const { data, error } = await supabase
    .from('itineraries')
    .select('*, days:itinerary_days(*, items:itinerary_items(*))')
    .eq('id', id)
    .single()
  
  if (error) throw error
  return data
  */
}

export async function createItinerary(_payload: CreateItineraryPayload): Promise<Itinerary> {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return {
    ...MOCK_ITINERARY,
    id: `itin-${Date.now()}`
  };

  /*
  // REAL BACKEND LOGIC:
  import { supabase } from '../supabase'
  const { data, error } = await supabase
    .from('itineraries')
    .insert(payload)
    .select()
    .single()
    
  if (error) throw error
  return data
  */
}
