
export type ArticleStatus = 'draft' | 'published' | 'archived'

export type ContentBlockType =
  | 'paragraph'
  | 'heading'
  | 'image'
  | 'embed_video'
  | 'embed_itinerary'
  | 'divider'
  | 'quote'

export interface ArticleTag {
  id: string
  name: string
  slug: string
  article_count: number
}

/**
 * Structured content block — articles are stored as structured content
 * rather than raw HTML to prevent XSS and enable rich rendering.
 * (Backend sanitizes; frontend never uses innerHTML directly)
 */
export interface ContentBlock {
  id: string
  type: ContentBlockType
  text?: string
  level?: 1 | 2 | 3 | 4
  /** Image URL from Supabase Storage */
  image_url?: string
  image_alt?: string
  caption?: string
  embed_url?: string
  embed_provider?: 'youtube' | 'tiktok' | 'instagram'
  itinerary_id?: string
}

/** An article — maps to public.articles table */
export interface Article {
  id: string
  author_id: string
  author_name?: string
  author_avatar?: string | null
  title: string
  slug: string
  excerpt: string | null
  cover_image_url: string | null
  status: ArticleStatus
  city: string | null
  cities: string[]
  tags: ArticleTag[]
  content: ContentBlock[]
  read_time_minutes: number | null
  like_count: number
  view_count: number
  comment_count: number
  published_at: string | null
  last_edited_at: string | null
  created_at: string
  updated_at: string
}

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

export type CreateArticlePayload = Pick<
  Article,
  'title' | 'excerpt' | 'cover_image_url' | 'city' | 'cities' | 'content' | 'status'
> & {
  tag_ids: string[]
}

export type AllowedEmbedProvider = 'youtube' | 'tiktok' | 'instagram'

export const ALLOWED_EMBED_DOMAINS: Record<AllowedEmbedProvider, string[]> = {
  youtube:   ['youtube.com', 'youtu.be'],
  tiktok:    ['tiktok.com'],
  instagram: ['instagram.com'],
}
