/**
 * Central type exports for KotaU
 *
 * Import from '@/types' for clean, aliased imports.
 * Direct imports from submodules are also fine to avoid barrel-import cost.
 */
export type {
  // Geo
  PostGISPoint,
  PostGISLineString,
  PostGISPolygon,
  LatLng,
  BoundingBox,
} from './geo'
export {
  parsePostGISPoint,
  parsePostGISPointSafe,
  toPostGISPoint,
  parsePostGISLineString,
} from './geo'

export type {
  // User
  UserCategory,
  Profile,
  CreateProfilePayload,
  UpdateProfilePayload,
  AuthUser,
  AuthState,
} from './user'
export { USER_CATEGORY_LABELS } from './user'

export type {
  // POI
  POICategory,
  POI,
  POIMarker,
  CreatePOIPayload,
  POIFilters,
} from './poi'
export {
  POI_CATEGORY_LABELS,
  POI_CATEGORY_ICONS,
  POI_CATEGORY_COLORS,
} from './poi'

export type {
  // Itinerary
  ItineraryVisibility,
  MobilityMode,
  ItineraryItem,
  ItineraryDay,
  Itinerary,
  ItinerarySummary,
  CreateItineraryPayload,
  AddItineraryItemPayload,
} from './itinerary'

export type {
  // Listing
  ListingType,
  PriceRange,
  Listing,
  OperatingHours,
  DayHours,
  TransportRoute,
  TransportStop,
  SavedListing,
  CreateListingPayload,
} from './listing'
export { LISTING_TYPE_LABELS } from './listing'

export type {
  // Article
  ArticleStatus,
  ContentBlockType,
  ArticleTag,
  ContentBlock,
  Article,
  ArticleSummary,
  CreateArticlePayload,
  AllowedEmbedProvider,
} from './article'
export { ALLOWED_EMBED_DOMAINS } from './article'
