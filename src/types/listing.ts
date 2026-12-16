/**
 * Listing type definitions for KotaU
 *
 * Listings are registered by Local Community (LC) role users (F14).
 * They appear as POIs on the map and can be saved by travelers (F15, F16).
 * LC users can also add local transport route info (F17).
 */
import type { PostGISPoint, PostGISLineString } from './geo'

export type ListingType =
  | 'accommodation'
  | 'culinary'
  | 'rental'
  | 'guide'
  | 'activity'
  | 'shopping'

export const LISTING_TYPE_LABELS: Record<ListingType, string> = {
  accommodation: 'Penginapan',
  culinary:      'Kuliner',
  rental:        'Rental Kendaraan',
  guide:         'Guide Lokal',
  activity:      'Aktivitas',
  shopping:      'Belanja',
}

export type PriceRange = 'budget' | 'mid' | 'upscale'

/** A registered local business/service — maps to public.listings table */
export interface Listing {
  id: string
  owner_id: string
  poi_id: string | null
  name: string
  type: ListingType
  description: string | null
  address: string
  city: string
  location: PostGISPoint
  cover_image_url: string | null
  images: string[]
  price_range: PriceRange | null
  price_from: number | null
  price_unit: string | null
  contact_phone: string | null
  contact_whatsapp: string | null
  contact_email: string | null
  contact_instagram: string | null
  operating_hours: OperatingHours | null
  amenities: string[]
  is_active: boolean
  is_verified: boolean
  save_count: number
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface OperatingHours {
  monday?: DayHours
  tuesday?: DayHours
  wednesday?: DayHours
  thursday?: DayHours
  friday?: DayHours
  saturday?: DayHours
  sunday?: DayHours
  notes?: string
}

export interface DayHours {
  open: string
  close: string
  closed?: boolean
}

export interface TransportRoute {
  id: string
  submitted_by: string
  route_name: string
  transport_type: 'angkot' | 'bus' | 'train' | 'ferry' | 'other'
  city: string
  description: string | null
  route_line: PostGISLineString | null
  stops: TransportStop[]
  fare_from: number | null
  fare_to: number | null
  operating_hours: OperatingHours | null
  frequency_minutes: number | null
  is_active: boolean
  is_verified: boolean
  last_edited_at: string | null
  created_at: string
  updated_at: string
}

export const TRANSPORT_TYPE_LABELS: Record<TransportRoute['transport_type'], string> = {
  bus: 'Bus / BRT',
  angkot: 'Angkot',
  train: 'Kereta',
  ferry: 'Feri',
  other: 'Lainnya',
}

export interface TransportStop {
  name: string
  location: PostGISPoint
  sequence: number
}

/** A traveler's saved listing — maps to public.saved_listings table */
export interface SavedListing {
  id: string
  user_id: string
  listing_id: string
  notes: string | null
  saved_at: string
  listing?: Listing
}

export type CreateListingPayload = Omit<
  Listing,
  'id' | 'owner_id' | 'poi_id' | 'save_count' | 'is_verified' | 'created_at' | 'updated_at'
> & {
  owner_id?: string
  poi_id?: string | null
}

export type UpdateListingPayload = Partial<Omit<CreateListingPayload, 'owner_id'>>

export interface UpdateTransportRoutePayload {
  route_name?: string
  transport_type?: TransportRoute['transport_type']
  city?: string
  description?: string | null
  route_line?: PostGISLineString | null
  stops?: TransportStop[]
  fare_from?: number | null
  fare_to?: number | null
  operating_hours?: OperatingHours | null
  frequency_minutes?: number | null
  is_active?: boolean
  is_verified?: boolean
}
