import { MOCK_POIS } from '@/data/mockData';
import type { POIMarker, POICategory } from '@/types/poi';

// TODO: [BACKEND_INTEGRATION] Replace mock logic with real Supabase queries

export async function fetchPOIs(
  searchQuery?: string,
  category?: POICategory | null
): Promise<POIMarker[]> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Merge MOCK_POIS with custom landmarks from localStorage
  const savedCustom = localStorage.getItem('kotau_custom_pois');
  const customPois = savedCustom ? JSON.parse(savedCustom) : [];
  let filtered = [...MOCK_POIS, ...customPois];

  if (searchQuery) {
    filtered = filtered.filter(poi => 
      poi.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  if (category) {
    filtered = filtered.filter(poi => poi.category === category);
  }

  return filtered;

  /*
  // REAL BACKEND LOGIC:
  import { supabase } from '../supabase'

  let query = supabase.from('pois').select('*')
  
  if (searchQuery) {
    query = query.ilike('name', `%${searchQuery}%`)
  }
  if (category) {
    query = query.eq('category', category)
  }

  const { data, error } = await query
  if (error) throw error
  return data
  */
}

export async function fetchPOIById(id: string): Promise<POIMarker | null> {
  await new Promise(resolve => setTimeout(resolve, 300));
  const savedCustom = localStorage.getItem('kotau_custom_pois');
  const customPois = savedCustom ? JSON.parse(savedCustom) : [];
  const allPois = [...MOCK_POIS, ...customPois];
  return allPois.find(poi => poi.id === id) || null;

  /*
  // REAL BACKEND LOGIC:
  import { supabase } from '../supabase'
  const { data, error } = await supabase.from('pois').select('*').eq('id', id).single()
  if (error) throw error
  return data
  */
}
