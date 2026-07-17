import { MOCK_LISTINGS } from '@/data/mockData';
import type { Listing, CreateListingPayload } from '@/types/listing';

// TODO: [BACKEND_INTEGRATION] Replace mock logic with real Supabase queries

export async function fetchListings(): Promise<Listing[]> {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const saved = localStorage.getItem('kotau_custom_listings');
  const customListings = saved ? JSON.parse(saved) : [];
  return [...MOCK_LISTINGS, ...customListings] as Listing[];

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
  
  // Persist custom listings locally
  const saved = localStorage.getItem('kotau_custom_listings');
  const customListings = saved ? JSON.parse(saved) : [];
  
  const newListing: Listing = {
    ..._payload,
    id: `list-custom-${Date.now()}`,
    poi_id: null,
    save_count: 0,
    is_verified: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  localStorage.setItem('kotau_custom_listings', JSON.stringify([...customListings, newListing]));
  return newListing;
}

export async function fetchTransportRoutes(): Promise<any[]> {
  await new Promise(resolve => setTimeout(resolve, 300));
  const saved = localStorage.getItem('kotau_custom_transport_routes');
  return saved ? JSON.parse(saved) : [];
}

export async function createTransportRoute(payload: any): Promise<any> {
  await new Promise(resolve => setTimeout(resolve, 400));
  const saved = localStorage.getItem('kotau_custom_transport_routes');
  const customRoutes = saved ? JSON.parse(saved) : [];
  
  const newRoute = {
    ...payload,
    id: `route-${Date.now()}`,
    is_verified: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  localStorage.setItem('kotau_custom_transport_routes', JSON.stringify([...customRoutes, newRoute]));
  return newRoute;
}
