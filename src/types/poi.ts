/**
 * Point of Interest (POI) type definitions for KotaU
 *
 * POIs are the atomic spatial units: a place on the map.
 * They can be referenced by itinerary items, listings, and articles.
 * Location stored as PostGIS geography (POINT) in Supabase.
 */
import type { PostGISPoint } from './geo'

/** Available POI categories — drives map marker icon selection */
export type POICategory =
  | 'destination'
  | 'culinary'
  | 'accommodation'
  | 'transport'
  | 'activity'
  | 'shopping'
  | 'rental'
  | 'other'

export const POI_CATEGORY_LABELS: Record<POICategory, string> = {
  destination:   'Destinasi',
  culinary:      'Kuliner',
  accommodation: 'Penginapan',
  transport:     'Transportasi',
  activity:      'Aktivitas',
  shopping:      'Belanja',
  rental:        'Rental',
  other:         'Lainnya',
}

/** Lucide icon name per category — for map markers and UI labels */
export const POI_CATEGORY_ICONS: Record<POICategory, string> = {
  destination:   'MapPin',
  culinary:      'UtensilsCrossed',
  accommodation: 'BedDouble',
  transport:     'Bus',
  activity:      'Zap',
  shopping:      'ShoppingBag',
  rental:        'Car',
  other:         'Circle',
}

/** Source-of-truth color per category — used for map markers */
export const POI_CATEGORY_COLORS: Record<POICategory, string> = {
  destination:   '#0F6B5B',
  culinary:      '#C85A32',
  accommodation: '#3B5B8C',
  transport:     '#57534B',
  activity:      '#B4690E',
  shopping:      '#8E4A6B',
  rental:        '#2A7B6F',
  other:         '#787268',
}

/** A Point of Interest — maps to public.pois table */
export interface POI {
  id: string
  name: string
  description: string | null
  category: POICategory
  city: string
  address: string | null
  location: PostGISPoint
  cover_image_url: string | null
  images: string[]
  rating: number | null
  rating_count: number
  /** Entrance fee (Tiket Masuk) in IDR — applicable for 'destination' category */
  entrance_fee?: number | null
  /** Google Maps Place ID — for "Open in Google Maps" feature (F07) */
  google_place_id: string | null
  osm_id?: string | null
  created_by: string | null
  is_verified: boolean
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

/** Slim POI for map markers — avoids over-fetching */
export interface POIMarker {
  id: string
  name: string
  category: POICategory
  location: PostGISPoint
  rating: number | null
  cover_image_url: string | null
  description?: string | null
  city?: string
  address?: string | null
  entrance_fee?: number | null
  is_verified?: boolean
  created_by?: string | null
}

export type CreatePOIPayload = Omit<
  POI,
  'id' | 'rating' | 'rating_count' | 'created_at' | 'updated_at' | 'is_verified'
>

/** Filter shape for POI search/listing */
export interface POIFilters {
  city?: string
  category?: POICategory
  search?: string
  bounds?: {
    north: number
    south: number
    east: number
    west: number
  }
}
