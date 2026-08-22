import type { POI, POICategory } from './poi'
import type { PostGISLineString } from './geo'

export type ItineraryVisibility = 'private' | 'view_only' | 'collaborative'

export type MobilityMode =
  | 'walking'
  | 'motorcycle'
  | 'car'
  | 'bicycle'
  | 'angkot'
  | 'bus'
  | 'train'
  | 'ferry'
  | 'taxi'
  | 'ojek'
  | 'rental'

export interface ItineraryItem {
  id: string
  day_id: string
  position: number
  poi_id: string | null
  poi_snapshot: (Pick<POI, 'id' | 'name' | 'category' | 'location' | 'cover_image_url'> & {
    entrance_fee?: number | null
    description?: string | null
  }) | null
  title: string          // Custom title override, defaults to POI name
  category: POICategory | null
  description: string | null
  /** Duration of stay in minutes */
  duration_minutes: number | null
  start_time: string | null
  transit_to_next: {
    mode: MobilityMode
    duration_minutes: number | null
    listing_id: string | null
    transport_route_id: string | null
    notes: string | null
  } | null
  created_at: string
  updated_at: string
}

export interface ItineraryDay {
  id: string
  itinerary_id: string
  day_number: number    // 1-indexed
  title: string | null
  date: string | null
  items: ItineraryItem[]
  route_line: PostGISLineString | null
  created_at: string
  updated_at: string
}

/** A complete itinerary — maps to public.itineraries table */
export interface Itinerary {
  id: string
  creator_id: string
  title: string
  description: string | null
  city: string
  cities: string[]
  cover_image_url: string | null
  visibility: ItineraryVisibility
  edit_token: string | null
  days: ItineraryDay[]
  /** Total trip duration in days */
  duration_days: number
  tags: string[]
  like_count: number
  view_count: number
  embedded_in_articles: string[]
  last_edited_at: string | null
  created_at: string
  updated_at: string
}

export interface ItinerarySummary {
  id: string
  creator_id: string
  title: string
  description: string | null
  city: string
  cities: string[]
  cover_image_url: string | null
  visibility: ItineraryVisibility
  duration_days: number
  tags: string[]
  like_count: number
  view_count: number
  created_at: string
  updated_at: string
}

export type CreateItineraryPayload = Pick<
  Itinerary,
  'title' | 'description' | 'city' | 'cities' | 'cover_image_url' | 'visibility' | 'tags'
>

export type AddItineraryItemPayload = Pick<
  ItineraryItem,
  | 'day_id'
  | 'position'
  | 'poi_id'
  | 'poi_snapshot'
  | 'title'
  | 'category'
  | 'description'
  | 'duration_minutes'
  | 'start_time'
>
