import { supabase } from '../supabase'
import type { Database, Json } from '@/types/database'
import type {
  Article,
  ArticleStatus,
  ArticleTag,
  ContentBlock,
  CreateArticlePayload,
} from '@/types/article'

type ArticleRow = Database['public']['Tables']['articles']['Row']
type ArticleTagRow = Database['public']['Tables']['article_tags']['Row']
type ArticleCommentRow = Database['public']['Tables']['article_comments']['Row']

interface ArticleAuthorSnippet {
  username: string
  full_name: string | null
  avatar_url: string | null
}

interface ArticleTagMapSnippet {
  tag: ArticleTagRow | null
}

type ArticleQueryRow = ArticleRow & {
  author: ArticleAuthorSnippet | null
  tag_map?: ArticleTagMapSnippet[] | null
}

type ArticleCommentQueryRow = ArticleCommentRow & {
  author: ArticleAuthorSnippet | null
}

export interface ArticleComment {
  id: string
  article_id: string
  author_id: string
  author_name: string
  author_avatar: string | null
  body: string
  text: string
  created_at: string
  updated_at: string
}

export type ArticleCommentItem = ArticleComment

export interface FetchArticlesFilters {
  city?: string
  tagSlug?: string
  search?: string
}

const VALID_ARTICLE_STATUSES: ReadonlySet<string> = new Set<ArticleStatus>([
  'draft',
  'published',
  'archived',
])

function parseArticleStatus(value: string): ArticleStatus {
  return VALID_ARTICLE_STATUSES.has(value) ? (value as ArticleStatus) : 'draft'
}

function parseContentBlocks(raw: Json): ContentBlock[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (block): block is { [key: string]: Json | undefined } =>
      typeof block === 'object' && block !== null && !Array.isArray(block)
  ) as unknown as ContentBlock[]
}

function mapArticleRow(row: ArticleQueryRow): Article {
  const tags: ArticleTag[] = (row.tag_map ?? [])
    .map((entry) => entry.tag)
    .filter((tag): tag is ArticleTagRow => tag !== null)

  return {
    id: row.id,
    author_id: row.author_id,
    author_name: row.author?.full_name || row.author?.username || 'Traveler',
    author_avatar: row.author?.avatar_url ?? null,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    cover_image_url: row.cover_image_url,
    status: parseArticleStatus(row.status),
    city: row.city,
    cities: row.cities ?? [],
    tags,
    content: parseContentBlocks(row.content),
    read_time_minutes: row.read_time_minutes ?? 3,
    like_count: row.like_count,
    view_count: row.view_count,
    comment_count: row.comment_count,
    published_at: row.published_at,
    last_edited_at: row.last_edited_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

function mapArticleCommentRow(row: ArticleCommentQueryRow): ArticleComment {
  return {
    id: row.id,
    article_id: row.article_id,
    author_id: row.author_id,
    author_name: row.author?.full_name || row.author?.username || 'Traveler',
    author_avatar: row.author?.avatar_url ?? null,
    body: row.body,
    text: row.body,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

function estimateReadTimeMinutes(blocks: ContentBlock[]): number {
  const wordCount = blocks
    .map((b) => b.text ?? b.caption ?? '')
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(wordCount / 200))
}

function buildArticleSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 64)
  const suffix = Math.random().toString(36).slice(2, 7)
  return `${base || 'panduan'}-${suffix}`
}

const ARTICLE_SELECT =
  '*, author:profiles!articles_author_id_fkey(username, full_name, avatar_url), tag_map:article_tag_map(tag:article_tags(id, name, slug, article_count))'

export async function fetchFilteredArticles(
  filters?: FetchArticlesFilters
): Promise<Article[]> {
  let query = supabase
    .from('articles')
    .select(ARTICLE_SELECT)
    .eq('status', 'published')
    .order('published_at', { ascending: false })

  if (filters?.city?.trim()) {
    query = query.ilike('city', `%${filters.city.trim()}%`)
  }
  if (filters?.search?.trim()) {
    query = query.ilike('title', `%${filters.search.trim()}%`)
  }

  const { data, error } = await query
  if (error) throw error

  const mapped = (data ?? []).map((row) => mapArticleRow(row as unknown as ArticleQueryRow))

  if (filters?.tagSlug?.trim()) {
    const targetSlug = filters.tagSlug.trim().toLowerCase()
    return mapped.filter((article) =>
      article.tags.some((tag) => tag.slug.toLowerCase() === targetSlug)
    )
  }

  return mapped
}

export async function fetchArticles(): Promise<Article[]> {
  return fetchFilteredArticles()
}

export async function fetchArticlesByAuthor(authorId: string): Promise<Article[]> {
  const { data, error } = await supabase
    .from('articles')
    .select(ARTICLE_SELECT)
    .eq('author_id', authorId)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map((row) => mapArticleRow(row as unknown as ArticleQueryRow))
}

export async function fetchArticleBySlug(slug: string): Promise<Article | null> {
  const { data, error } = await supabase
    .from('articles')
    .select(ARTICLE_SELECT)
    .eq('slug', slug)
    .maybeSingle()

  if (error) throw error
  return data ? mapArticleRow(data as unknown as ArticleQueryRow) : null
}

export async function fetchArticleTags(): Promise<ArticleTag[]> {
  const { data, error } = await supabase
    .from('article_tags')
    .select('*')
    .order('name', { ascending: true })

  if (error) throw error
  return data ?? []
}

export async function createArticle(payload: CreateArticlePayload): Promise<Article> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menerbitkan panduan.')
  }

  const slug = buildArticleSlug(payload.title)
  const isPublished = payload.status === 'published'
  const readTimeMinutes = estimateReadTimeMinutes(payload.content)

  const { data: created, error: insertError } = await supabase
    .from('articles')
    .insert({
      author_id: user.id,
      title: payload.title.trim(),
      slug,
      excerpt: payload.excerpt || null,
      cover_image_url: payload.cover_image_url || null,
      city: payload.city || null,
      cities: payload.cities && payload.cities.length > 0 ? payload.cities : [],
      content: payload.content as unknown as Json,
      status: payload.status || 'published',
      read_time_minutes: readTimeMinutes,
      published_at: isPublished ? new Date().toISOString() : null,
    })
    .select('id, slug')
    .single()

  if (insertError) throw insertError

  if (payload.tag_ids && payload.tag_ids.length > 0) {
    const tagRows = payload.tag_ids.map((tagId) => ({
      article_id: created.id,
      tag_id: tagId,
    }))
    const { error: tagError } = await supabase.from('article_tag_map').insert(tagRows)
    if (tagError) throw tagError
  }

  const hydrated = await fetchArticleBySlug(created.slug)
  if (!hydrated) {
    throw new Error('Gagal memuat panduan yang baru diterbitkan.')
  }

  return hydrated
}

export async function checkIsArticleLiked(articleId: string): Promise<boolean> {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return false

  const { data, error } = await supabase
    .from('article_likes')
    .select('id')
    .eq('user_id', user.id)
    .eq('article_id', articleId)
    .maybeSingle()

  if (error) throw error
  return data !== null
}

export async function toggleArticleLike(
  articleId: string
): Promise<{ liked: boolean; newCount: number }> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menyukai panduan.')
  }

  const { data: existing, error: lookupError } = await supabase
    .from('article_likes')
    .select('id')
    .eq('user_id', user.id)
    .eq('article_id', articleId)
    .maybeSingle()

  if (lookupError) throw lookupError

  let liked: boolean
  if (existing) {
    const { error: deleteError } = await supabase
      .from('article_likes')
      .delete()
      .eq('id', existing.id)
      .eq('user_id', user.id)

    if (deleteError) throw deleteError
    liked = false
  } else {
    const { error: insertError } = await supabase.from('article_likes').insert({
      user_id: user.id,
      article_id: articleId,
    })

    if (insertError) throw insertError
    liked = true
  }

  const { data: updatedArticle, error: countError } = await supabase
    .from('articles')
    .select('like_count')
    .eq('id', articleId)
    .single()

  if (countError) throw countError

  return {
    liked,
    newCount: updatedArticle.like_count,
  }
}

export async function fetchArticleComments(articleId: string): Promise<ArticleComment[]> {
  const { data, error } = await supabase
    .from('article_comments')
    .select('*, author:profiles!article_comments_author_id_fkey(username, full_name, avatar_url)')
    .eq('article_id', articleId)
    .eq('is_deleted', false)
    .order('created_at', { ascending: true })

  if (error) throw error

  return (data ?? []).map((row) =>
    mapArticleCommentRow(row as unknown as ArticleCommentQueryRow)
  )
}

export async function addArticleComment(
  articleId: string,
  body: string
): Promise<ArticleComment> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menulis komentar.')
  }

  const trimmedBody = body.trim()
  if (!trimmedBody) {
    throw new Error('Komentar tidak boleh kosong.')
  }

  const { data, error } = await supabase
    .from('article_comments')
    .insert({
      article_id: articleId,
      author_id: user.id,
      body: trimmedBody,
    })
    .select('*, author:profiles!article_comments_author_id_fkey(username, full_name, avatar_url)')
    .single()

  if (error) throw error
  return mapArticleCommentRow(data as unknown as ArticleCommentQueryRow)
}

export async function deleteArticleComment(commentId: string): Promise<void> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menghapus komentar.')
  }

  const { error } = await supabase
    .from('article_comments')
    .update({ is_deleted: true })
    .eq('id', commentId)
    .eq('author_id', user.id)

  if (error) throw error
}
