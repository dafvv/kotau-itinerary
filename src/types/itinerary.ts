/**
 * Itinerary type definitions for KotaU
 *
 * Core data model for F03 (Itinerary Builder), F04 (Share), F05 (Public View).
 *
 * Hierarchy:
 *   Itinerary
 *     └── ItineraryDay (Day 1, Day 2, ...)
 *           └── ItineraryItem (POI visit, meal, stay, transport leg)
 */
import type { POI, POICategory } from './poi'
import type { PostGISLineString } from './geo'

/** Visibility modes for sharing (F04) */
export type ItineraryVisibility = 'private' | 'view_only' | 'collaborative'

/** Mobility mode for a transit leg between items (F08) */
export type MobilityMode =
  | 'walking'
  | 'motorcycle'
  | 'car'
  | 'bicycle'
  | 'angkot'    // Shared minibus (local transit — from LG data)
  | 'bus'
  | 'train'
  | 'ferry'
  | 'taxi'
  | 'ojek'      // Motorcycle taxi
  | 'rental'    // From LC listing

/** An individual activity/visit within a day */
export interface ItineraryItem {
  id: string
  day_id: string         // FK → itinerary_days.id
  position: number       // Display order within the day
  poi_id: string | null  // FK → pois.id — null for custom (non-POI) stops
  /** Snapshot of POI data at time of adding (denormalized for resilience) */
  poi_snapshot: Pick<POI, 'id' | 'name' | 'category' | 'location' | 'cover_image_url'> | null
  title: string          // Custom title override, defaults to POI name
  category: POICategory | null
  description: string | null      // Notes / activity description
  /** Duration of stay in minutes */
  duration_minutes: number | null
  /** Scheduled start time — ISO 8601 time string (e.g. "09:30") */
  start_time: string | null
  /** Transit to NEXT item */
  transit_to_next: {
    mode: MobilityMode
    duration_minutes: number | null
    /** Reference to LC listing (rental, etc.) */
    listing_id: string | null
    /** Reference to LG transport route */
    transport_route_id: string | null
    notes: string | null
  } | null
  created_at: string
  updated_at: string
}

/** A single day within an itinerary */
export interface ItineraryDay {
  id: string
  itinerary_id: string  // FK → itineraries.id
  day_number: number    // 1-indexed
  title: string | null  // Optional day label e.g. "Hari 1 — Eksplorasi Kota Tua"
  date: string | null   // ISO 8601 date string — null if no fixed date
  items: ItineraryItem[]
  /** Computed route as GeoJSON LineString (generated server-side) */
  route_line: PostGISLineString | null
  created_at: string
  updated_at: string
}

/** A complete itinerary — maps to public.itineraries table */
export interface Itinerary {
  id: string
  creator_id: string         // FK → profiles.id
  title: string
  description: string | null
  city: string               // Primary city
  cities: string[]           // All cities covered (multi-city trips)
  cover_image_url: string | null
  visibility: ItineraryVisibility
  /** Collaborative edit token — only valid when visibility = 'collaborative' */
  edit_token: string | null
  days: ItineraryDay[]
  /** Total trip duration in days */
  duration_days: number
  tags: string[]
  like_count: number
  view_count: number
  /** Whether this itinerary is embedded in an article (F11) */
  embedded_in_articles: string[] // article IDs
  last_edited_at: string | null
  created_at: string
  updated_at: string
}

/** Slim itinerary for list views — avoids loading all days/items */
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

/** Payload for creating a new itinerary */
export type CreateItineraryPayload = Pick<
  Itinerary,
  'title' | 'description' | 'city' | 'cities' | 'cover_image_url' | 'visibility' | 'tags'
>

/** Payload for adding an item to a day */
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
