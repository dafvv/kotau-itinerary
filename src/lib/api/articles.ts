import { supabase } from '../supabase'
import type { Article, CreateArticlePayload } from '@/types/article'

export async function fetchArticles(): Promise<Article[]> {
  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*, profiles:author_id(username, full_name, avatar_url)')
      .eq('status', 'published')
      .order('published_at', { ascending: false })

    if (error) throw error

    if (data && data.length > 0) {
      return data.map((art: any) => ({
        ...art,
        author_name: art.profiles?.full_name || art.profiles?.username || 'Traveler',
        author_avatar: art.profiles?.avatar_url || null,
        tags: Array.isArray(art.tags) && art.tags.length > 0
          ? art.tags
          : [{ id: 't1', name: art.city || 'Wisata', slug: 'wisata' }],
        read_time_minutes: art.read_time_minutes || 5,
        like_count: art.like_count || 0,
        view_count: art.view_count || 0,
        comment_count: art.comment_count || 0,
        content: art.content || [],
        comments: art.comments || []
      })) as Article[]
    }
  } catch (err) {
    console.warn('[KotaU Articles API] Supabase fetch error:', err)
  }
  return []
}

export async function fetchArticleBySlug(slug: string): Promise<Article | null> {
  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*, profiles:author_id(username, full_name, avatar_url)')
      .eq('slug', slug)
      .maybeSingle()

    if (error) throw error
    if (data) {
      const art = data as any
      return {
        ...art,
        author_name: art.profiles?.full_name || art.profiles?.username || 'Traveler',
        author_avatar: art.profiles?.avatar_url || null,
        tags: Array.isArray(art.tags) && art.tags.length > 0
          ? art.tags
          : [{ id: 't1', name: art.city || 'Wisata', slug: 'wisata' }],
        read_time_minutes: art.read_time_minutes || 5,
        like_count: art.like_count || 0,
        view_count: art.view_count || 0,
        comment_count: art.comment_count || 0,
        content: art.content || [],
        comments: art.comments || []
      } as Article
    }
  } catch (err) {
    console.warn('[KotaU Articles API] Supabase fetchArticleBySlug failed:', err)
  }
  return null
}

export async function createArticle(payload: CreateArticlePayload): Promise<Article> {
  const { data: userData } = await supabase.auth.getUser()
  if (!userData?.user) throw new Error('Anda harus login terlebih dahulu')

  const slug = payload.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4)

  const { data, error } = await supabase
    .from('articles')
    .insert({
      author_id: userData.user.id,
      title: payload.title,
      slug,
      excerpt: payload.excerpt || null,
      cover_image_url: payload.cover_image_url || null,
      city: payload.city || 'Yogyakarta',
      cities: payload.cities || ['Yogyakarta'],
      content: payload.content || [],
      status: payload.status || 'published',
      published_at: new Date().toISOString(),
    })
    .select('*, profiles:author_id(username, full_name, avatar_url)')
    .single()

  if (error) {
    console.error('[KotaU Articles API] Error creating article:', error)
    throw error
  }

  const art = data as any
  return {
    ...art,
    author_name: art.profiles?.full_name || art.profiles?.username || 'Traveler',
    author_avatar: art.profiles?.avatar_url || null,
    tags: Array.isArray(art.tags) && art.tags.length > 0
      ? art.tags
      : [{ id: 't1', name: art.city || 'Wisata', slug: 'wisata' }],
    read_time_minutes: art.read_time_minutes || 5,
    like_count: art.like_count || 0,
    view_count: art.view_count || 0,
    comment_count: art.comment_count || 0,
    content: art.content || [],
    comments: art.comments || []
  } as Article
}

// ── Likes & Comments Persistence ──────────────────────────────────────────────

const LIKES_STORAGE_KEY = 'kotau_liked_article_ids'

function getLocalLikedArticleIds(): string[] {
  try {
    const data = localStorage.getItem(LIKES_STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function setLocalLikedArticleIds(ids: string[]) {
  try {
    localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // ignore
  }
}

export async function checkIsArticleLiked(articleId: string): Promise<boolean> {
  const localIds = getLocalLikedArticleIds()
  if (localIds.includes(articleId)) return true

  try {
    const { data: userData } = await supabase.auth.getUser()
    if (userData?.user?.id) {
      const { data } = await supabase
        .from('article_likes')
        .select('id')
        .eq('user_id', userData.user.id)
        .eq('article_id', articleId)
        .maybeSingle()

      if (data) return true
    }
  } catch {
    // ignore
  }

  return false
}

export async function toggleArticleLike(articleId: string): Promise<{ liked: boolean; newCount: number }> {
  const isLiked = await checkIsArticleLiked(articleId)
  const localIds = getLocalLikedArticleIds()

  const { data: article } = await supabase
    .from('articles')
    .select('like_count')
    .eq('id', articleId)
    .single()

  const currentCount = article?.like_count || 0

  if (isLiked) {
    // Unlike
    setLocalLikedArticleIds(localIds.filter(id => id !== articleId))
    const newCount = Math.max(0, currentCount - 1)

    try {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        await supabase
          .from('article_likes')
          .delete()
          .eq('user_id', userData.user.id)
          .eq('article_id', articleId)
      }
      await supabase
        .from('articles')
        .update({ like_count: newCount })
        .eq('id', articleId)
    } catch (err) {
      console.warn('[KotaU Articles API] Error unliking article:', err)
    }

    return { liked: false, newCount }
  } else {
    // Like
    if (!localIds.includes(articleId)) {
      setLocalLikedArticleIds([...localIds, articleId])
    }
    const newCount = currentCount + 1

    try {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        await supabase
          .from('article_likes')
          .insert({
            user_id: userData.user.id,
            article_id: articleId,
          })
      }
      await supabase
        .from('articles')
        .update({ like_count: newCount })
        .eq('id', articleId)
    } catch (err) {
      console.warn('[KotaU Articles API] Error liking article:', err)
    }

    return { liked: true, newCount }
  }
}

export interface ArticleCommentItem {
  id: string
  author_name: string
  author_avatar: string | null
  text: string
  created_at: string
}

function getLocalCommentsKey(articleId: string) {
  return `kotau_article_comments_${articleId}`
}

function getLocalComments(articleId: string): ArticleCommentItem[] {
  try {
    const data = localStorage.getItem(getLocalCommentsKey(articleId))
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveLocalComment(articleId: string, comment: ArticleCommentItem) {
  try {
    const current = getLocalComments(articleId)
    localStorage.setItem(getLocalCommentsKey(articleId), JSON.stringify([...current, comment]))
  } catch {
    // ignore
  }
}

export async function fetchArticleComments(articleId: string): Promise<ArticleCommentItem[]> {
  const local = getLocalComments(articleId)
  const commentMap = new Map<string, ArticleCommentItem>()

  try {
    const { data } = await supabase
      .from('article_comments')
      .select('*')
      .eq('article_id', articleId)
      .order('created_at', { ascending: true })

    if (data && data.length > 0) {
      data.forEach((item: any) => {
        commentMap.set(item.id, {
          id: item.id,
          author_name: item.author_name || 'Traveler',
          author_avatar: item.author_avatar || null,
          text: item.text,
          created_at: item.created_at,
        })
      })
    }
  } catch (err) {
    console.warn('[KotaU Articles API] Error fetching comments:', err)
  }

  for (const c of local) {
    if (!commentMap.has(c.id)) {
      commentMap.set(c.id, c)
    }
  }

  return Array.from(commentMap.values())
}

export async function addArticleComment(articleId: string, text: string): Promise<ArticleCommentItem> {
  const { data: userData } = await supabase.auth.getUser()
  const userId = userData?.user?.id || null

  let authorName = 'Kamu'
  let authorAvatar = null

  if (userId) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, username, avatar_url')
      .eq('id', userId)
      .single()

    if (profile) {
      authorName = profile.full_name || profile.username || 'Kamu'
      authorAvatar = profile.avatar_url || null
    }
  }

  const newComment: ArticleCommentItem = {
    id: `c-${Date.now()}`,
    author_name: authorName,
    author_avatar: authorAvatar,
    text,
    created_at: new Date().toISOString(),
  }

  saveLocalComment(articleId, newComment)

  try {
    await supabase.from('article_comments').insert({
      article_id: articleId,
      author_id: userId,
      author_name: authorName,
      author_avatar: authorAvatar,
      text,
    })

    const { data: art } = await supabase
      .from('articles')
      .select('comment_count')
      .eq('id', articleId)
      .single()

    const currentCount = art?.comment_count || 0
    await supabase
      .from('articles')
      .update({ comment_count: currentCount + 1 })
      .eq('id', articleId)
  } catch (err) {
    console.warn('[KotaU Articles API] Error inserting comment:', err)
  }

  return newComment
}

