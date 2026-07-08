/**
 * Article type definitions for KotaU
 *
 * Articles are community-written content (F10, F11).
 * They support embedded itineraries in view-only mode (F11).
 * Videos are embed-only (YouTube/TikTok/Instagram) — no direct upload.
 */

/** Article publication status */
export type ArticleStatus = 'draft' | 'published' | 'archived'

/** Content block types within the article body */
export type ContentBlockType =
  | 'paragraph'
  | 'heading'
  | 'image'
  | 'embed_video'     // YouTube, TikTok, Instagram embed
  | 'embed_itinerary' // Embedded itinerary (F11)
  | 'divider'
  | 'quote'

/** A tag for categorizing articles */
export interface ArticleTag {
  id: string
  name: string         // e.g. "kuliner", "sejarah", "budget-trip"
  slug: string         // URL-safe version of name
  article_count: number
}

/**
 * Structured content block — articles are stored as structured content
 * rather than raw HTML to prevent XSS and enable rich rendering.
 * (Backend sanitizes; frontend never uses innerHTML directly)
 */
export interface ContentBlock {
  id: string // Client-side UUID for React key
  type: ContentBlockType
  /** Paragraph/heading text content */
  text?: string
  /** Heading level (1–4) — only for type='heading' */
  level?: 1 | 2 | 3 | 4
  /** Image URL from Supabase Storage */
  image_url?: string
  /** Image alt text — required for accessibility */
  image_alt?: string
  /** Caption for image/quote */
  caption?: string
  /**
   * Embed URL for video — must be from allowlisted domains:
   * youtube.com, youtu.be, tiktok.com, instagram.com
   */
  embed_url?: string
  /** Embed provider name */
  embed_provider?: 'youtube' | 'tiktok' | 'instagram'
  /** Itinerary ID — only for type='embed_itinerary' (F11) */
  itinerary_id?: string
}

/** An article — maps to public.articles table */
export interface Article {
  id: string
  author_id: string      // FK → profiles.id
  title: string
  slug: string           // URL-safe title, unique
  excerpt: string | null // Short summary for cards/SEO
  cover_image_url: string | null
  status: ArticleStatus
  city: string | null    // Primary city tag
  cities: string[]       // All cities mentioned
  tags: ArticleTag[]
  /** Structured content — array of content blocks */
  content: ContentBlock[]
  /**
   * Estimated reading time in minutes.
   * Computed from content on server-side.
   */
  read_time_minutes: number | null
  like_count: number
  view_count: number
  comment_count: number
  /** ISO 8601 — set when status changes to 'published' */
  published_at: string | null
  /** Shown in UI when article is edited after initial publish (PRD §6) */
  last_edited_at: string | null
  created_at: string
  updated_at: string
}

/** Slim article for list/feed views */
export interface ArticleSummary {
  id: string
  author_id: string
  title: string
  slug: string
  excerpt: string | null
  cover_image_url: string | null
  city: string | null
  tags: Pick<ArticleTag, 'id' | 'name' | 'slug'>[]
  read_time_minutes: number | null
  like_count: number
  view_count: number
  published_at: string | null
  last_edited_at: string | null
}

/** Payload for creating/saving an article draft */
export type CreateArticlePayload = Pick<
  Article,
  'title' | 'excerpt' | 'cover_image_url' | 'city' | 'cities' | 'content' | 'status'
> & {
  tag_ids: string[]
}

/** Validated embed URL — only allowed providers */
export type AllowedEmbedProvider = 'youtube' | 'tiktok' | 'instagram'

/** Allowlisted embed domains — security: only these are iframe-rendered */
export const ALLOWED_EMBED_DOMAINS: Record<AllowedEmbedProvider, string[]> = {
  youtube:   ['youtube.com', 'youtu.be'],
  tiktok:    ['tiktok.com'],
  instagram: ['instagram.com'],
}
