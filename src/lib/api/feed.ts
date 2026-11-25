import { supabase } from '../supabase'
import type { Database } from '@/types/database'
import type { FeedCursor, Post } from '@/types/feed'
import type { POICategory } from '@/types/poi'
import type { UserCategory } from '@/types/user'

type PostRow = Database['public']['Tables']['posts']['Row']

interface PostAuthorSnippet {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  category: string
  is_verified: boolean
}

interface PostItinerarySnippet {
  id: string
  title: string
  city: string
  duration_days: number
  cover_image_url: string | null
}

interface PostPOISnippet {
  id: string
  name: string
  city: string
  category: string
}

type PostQueryRow = PostRow & {
  author: PostAuthorSnippet | null
  itinerary: PostItinerarySnippet | null
  poi: PostPOISnippet | null
}

export interface FeedPost extends Post {
  author: {
    id: string
    username: string
    full_name: string | null
    avatar_url: string | null
    category: UserCategory
    is_verified: boolean
  } | null
  itinerary: PostItinerarySnippet | null
  poi: {
    id: string
    name: string
    city: string
    category: POICategory
  } | null
  is_liked: boolean
}

export interface FeedFilter {
  city?: string
  authorId?: string
  followingOnly?: boolean
}

export interface FeedPage {
  items: FeedPost[]
  nextCursor: FeedCursor | null
  hasMore: boolean
}

export interface CreatePostPayload {
  content: string
  image_urls?: string[]
  itinerary_id?: string | null
  poi_id?: string | null
  city?: string | null
}

const VALID_USER_CATEGORIES: ReadonlySet<string> = new Set<UserCategory>([
  'traveler',
  'lc',
  'lg',
])

const VALID_POI_CATEGORIES: ReadonlySet<string> = new Set<POICategory>([
  'destination',
  'culinary',
  'accommodation',
  'transport',
  'activity',
  'shopping',
  'rental',
  'other',
])

const POST_SELECT =
  '*, author:profiles!posts_author_id_fkey(id, username, full_name, avatar_url, category, is_verified), itinerary:itineraries!posts_itinerary_id_fkey(id, title, city, duration_days, cover_image_url), poi:pois!posts_poi_id_fkey(id, name, city, category)'

function mapFeedPost(row: PostQueryRow, likedPostIds: ReadonlySet<string>): FeedPost {
  const authorCategory: UserCategory =
    row.author && VALID_USER_CATEGORIES.has(row.author.category)
      ? (row.author.category as UserCategory)
      : 'traveler'

  const poiCategory: POICategory =
    row.poi && VALID_POI_CATEGORIES.has(row.poi.category)
      ? (row.poi.category as POICategory)
      : 'other'

  return {
    id: row.id,
    author_id: row.author_id,
    content: row.content,
    image_urls: row.image_urls ?? [],
    itinerary_id: row.itinerary_id,
    poi_id: row.poi_id,
    city: row.city,
    like_count: row.like_count,
    comment_count: row.comment_count,
    is_deleted: row.is_deleted,
    created_at: row.created_at,
    updated_at: row.updated_at,
    author: row.author
      ? {
          ...row.author,
          category: authorCategory,
        }
      : null,
    itinerary: row.itinerary,
    poi: row.poi
      ? {
          ...row.poi,
          category: poiCategory,
        }
      : null,
    is_liked: likedPostIds.has(row.id),
  }
}

async function fetchLikedPostIdSet(postIds: readonly string[]): Promise<Set<string>> {
  if (postIds.length === 0) return new Set()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return new Set()

  const { data, error } = await supabase
    .from('post_likes')
    .select('post_id')
    .eq('user_id', user.id)
    .in('post_id', [...postIds])

  if (error) throw error
  return new Set((data ?? []).map((row) => row.post_id))
}

export async function fetchFeedPage(
  cursor?: FeedCursor,
  filter?: FeedFilter,
  limit = 20
): Promise<FeedPage> {
  const pageSize = Math.max(1, Math.min(limit, 50))
  let followingIds: string[] | null = null

  if (filter?.followingOnly) {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { items: [], nextCursor: null, hasMore: false }
    }

    const { data: followRows, error: followError } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', user.id)

    if (followError) throw followError
    followingIds = (followRows ?? []).map((f) => f.following_id)
    if (followingIds.length === 0) {
      return { items: [], nextCursor: null, hasMore: false }
    }
  }

  let query = supabase
    .from('posts')
    .select(POST_SELECT)
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(pageSize + 1)

  if (filter?.city?.trim()) {
    query = query.ilike('city', `%${filter.city.trim()}%`)
  }
  if (filter?.authorId) {
    query = query.eq('author_id', filter.authorId)
  }
  if (followingIds) {
    query = query.in('author_id', followingIds)
  }
  if (cursor) {
    query = query.or(
      `created_at.lt."${cursor.created_at}",and(created_at.eq."${cursor.created_at}",id.lt.${cursor.id})`
    )
  }

  const { data, error } = await query
  if (error) throw error

  const rows = (data ?? []) as unknown as PostQueryRow[]
  const hasMore = rows.length > pageSize
  const pageRows = hasMore ? rows.slice(0, pageSize) : rows

  const likedPostIds = await fetchLikedPostIdSet(pageRows.map((row) => row.id))
  const items = pageRows.map((row) => mapFeedPost(row, likedPostIds))

  const lastItem = items[items.length - 1]
  const nextCursor: FeedCursor | null =
    hasMore && lastItem ? { created_at: lastItem.created_at, id: lastItem.id } : null

  return {
    items,
    nextCursor,
    hasMore,
  }
}

export async function fetchPostById(postId: string): Promise<FeedPost | null> {
  const { data, error } = await supabase
    .from('posts')
    .select(POST_SELECT)
    .eq('id', postId)
    .eq('is_deleted', false)
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  const row = data as unknown as PostQueryRow
  const likedPostIds = await fetchLikedPostIdSet([row.id])
  return mapFeedPost(row, likedPostIds)
}

export async function createPost(payload: CreatePostPayload): Promise<FeedPost> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk membuat postingan.')
  }

  const trimmedContent = payload.content.trim()
  if (!trimmedContent) {
    throw new Error('Konten postingan tidak boleh kosong.')
  }

  const { data, error } = await supabase
    .from('posts')
    .insert({
      author_id: user.id,
      content: trimmedContent,
      image_urls: payload.image_urls ?? [],
      itinerary_id: payload.itinerary_id || null,
      poi_id: payload.poi_id || null,
      city: payload.city?.trim() || null,
    })
    .select(POST_SELECT)
    .single()

  if (error) throw error
  return mapFeedPost(data as unknown as PostQueryRow, new Set())
}

export async function deletePost(postId: string): Promise<void> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menghapus postingan.')
  }

  const { error } = await supabase
    .from('posts')
    .update({ is_deleted: true })
    .eq('id', postId)
    .eq('author_id', user.id)

  if (error) throw error
}
