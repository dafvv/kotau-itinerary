import { MOCK_LISTINGS } from '@/data/mockData';
import type { Listing, CreateListingPayload } from '@/types/listing';

// TODO: [BACKEND_INTEGRATION] Replace mock logic with real Supabase queries

export async function fetchListings(): Promise<Listing[]> {
  await new Promise(resolve => setTimeout(resolve, 500));
  return MOCK_LISTINGS as Listing[];

  /*
  // REAL BACKEND LOGIC:
  import { supabase } from '../supabase'
  const { data, error } = await supabase.from('listings').select('*').eq('is_active', true)
  if (error) throw error
  return data
  */
}

export async function createListing(_payload: CreateListingPayload): Promise<Listing> {
  await new Promise(resolve => setTimeout(resolve, 500));
  return MOCK_LISTINGS[0] as Listing;

  /*
  // REAL BACKEND LOGIC:
  import { supabase } from '../supabase'
  const { data, error } = await supabase.from('listings').insert(_payload).select().single()
  if (error) throw error
  return data
  */
}
