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
  | 'destination'   // Tourist spots, landmarks, nature
  | 'culinary'      // Restaurants, cafes, street food, warungs
  | 'accommodation' // Hotels, guesthouses, homestays
  | 'transport'     // Bus terminals, train stations, docks
  | 'activity'      // Activities, experiences, guides
  | 'shopping'      // Markets, souvenirs, malls
  | 'rental'        // Vehicle rentals, bike shops
  | 'other'

/** Display labels for POI categories */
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
  destination:   '#0055C0', // kotau-blue
  culinary:      '#E87031', // kotau-orange
  accommodation: '#9B59B6', // purple
  transport:     '#27AE60', // green
  activity:      '#F39C12', // amber
  shopping:      '#E74C3C', // red
  rental:        '#1ABC9C', // teal
  other:         '#95A5A6', // gray
}

/** A Point of Interest — maps to public.pois table */
export interface POI {
  id: string               // UUID
  name: string
  description: string | null
  category: POICategory
  city: string             // e.g. "Yogyakarta", "Jakarta"
  address: string | null
  /** PostGIS geography(POINT, 4326) — returned as GeoJSON object */
  location: PostGISPoint
  cover_image_url: string | null
  images: string[]         // Array of image URLs
  /** Average rating from community (0–5) */
  rating: number | null
  rating_count: number
  /** Google Maps Place ID — for "Open in Google Maps" feature (F07) */
  google_place_id: string | null
  created_by: string | null // FK → profiles.id (null for system-seeded POIs)
  is_verified: boolean      // Verified by LG
  metadata: Record<string, unknown> // JSONB — flexible extra attributes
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
}

/** Payload for creating a new POI */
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
