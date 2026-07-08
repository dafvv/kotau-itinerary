/**
 * Listing type definitions for KotaU
 *
 * Listings are registered by Local Community (LC) role users (F14).
 * They appear as POIs on the map and can be saved by travelers (F15, F16).
 * LC users can also add local transport route info (F17).
 */
import type { PostGISPoint, PostGISLineString } from './geo'

/** Types of businesses/services LC can register */
export type ListingType =
  | 'accommodation' // Hotels, guesthouses, homestays, camping
  | 'culinary'      // Restaurants, warungs, cafes, food stalls
  | 'rental'        // Motorcycle, bicycle, car, boat rentals
  | 'guide'         // Local tour guides
  | 'activity'      // Tours, experiences, workshops
  | 'shopping'      // Souvenir shops, local markets

/** Display labels */
export const LISTING_TYPE_LABELS: Record<ListingType, string> = {
  accommodation: 'Penginapan',
  culinary:      'Kuliner',
  rental:        'Rental Kendaraan',
  guide:         'Guide Lokal',
  activity:      'Aktivitas',
  shopping:      'Belanja',
}

/** Price range indicator */
export type PriceRange = 'budget' | 'mid' | 'upscale'

/** A registered local business/service — maps to public.listings table */
export interface Listing {
  id: string
  owner_id: string        // FK → profiles.id (must be category='lc')
  poi_id: string | null   // FK → pois.id (created automatically on listing submission)
  name: string
  type: ListingType
  description: string | null
  address: string
  city: string
  location: PostGISPoint   // PostGIS geography(POINT, 4326)
  cover_image_url: string | null
  images: string[]
  price_range: PriceRange | null
  /** Starting price in IDR */
  price_from: number | null
  price_unit: string | null // e.g. "malam", "hari", "orang", "trip"
  contact_phone: string | null
  contact_whatsapp: string | null
  contact_email: string | null
  contact_instagram: string | null
  operating_hours: OperatingHours | null
  amenities: string[]      // Free-form amenity tags
  is_active: boolean
  is_verified: boolean     // Verified by platform
  save_count: number       // How many travelers saved this
  metadata: Record<string, unknown> // JSONB
  created_at: string
  updated_at: string
}

/** Operating hours per day of week */
export interface OperatingHours {
  monday?: DayHours
  tuesday?: DayHours
  wednesday?: DayHours
  thursday?: DayHours
  friday?: DayHours
  saturday?: DayHours
  sunday?: DayHours
  notes?: string // e.g. "Tutup hari raya"
}

export interface DayHours {
  open: string  // "08:00"
  close: string // "22:00"
  closed?: boolean
}

/**
 * Local transport route info — submitted by LC or LG users (F17).
 * Used to populate mobility options in the Itinerary Builder (F08).
 */
export interface TransportRoute {
  id: string
  submitted_by: string  // FK → profiles.id
  route_name: string    // e.g. "Angkot 01 — Malioboro - Kaliurang"
  transport_type: 'angkot' | 'bus' | 'train' | 'ferry' | 'other'
  city: string
  description: string | null
  route_line: PostGISLineString | null // GeoJSON LineString of the route
  stops: TransportStop[]
  fare_from: number | null // IDR
  fare_to: number | null   // IDR
  operating_hours: OperatingHours | null
  frequency_minutes: number | null // Headway in minutes
  is_active: boolean
  is_verified: boolean
  last_edited_at: string | null
  created_at: string
  updated_at: string
}

export interface TransportStop {
  name: string
  location: PostGISPoint
  sequence: number
}

/** A traveler's saved listing — maps to public.saved_listings table */
export interface SavedListing {
  id: string
  user_id: string     // FK → profiles.id
  listing_id: string  // FK → listings.id
  notes: string | null
  saved_at: string
  listing?: Listing   // Populated via JOIN
}

/** Payload for creating a listing */
export type CreateListingPayload = Omit<
  Listing,
  'id' | 'poi_id' | 'save_count' | 'is_verified' | 'created_at' | 'updated_at'
>
