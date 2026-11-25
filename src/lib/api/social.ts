import { supabase } from '../supabase'
import type { Database } from '@/types/database'
import type { PostComment } from '@/types/feed'
import type { Profile, UserCategory } from '@/types/user'

type ProfileRow = Database['public']['Tables']['profiles']['Row']
type PostCommentRow = Database['public']['Tables']['post_comments']['Row']

interface CommentAuthorSnippet {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  category: string
  is_verified: boolean
}

type PostCommentQueryRow = PostCommentRow & {
  author: CommentAuthorSnippet | null
}

export interface PostCommentWithAuthor extends PostComment {
  author: {
    id: string
    username: string
    full_name: string | null
    avatar_url: string | null
    category: UserCategory
    is_verified: boolean
  } | null
  replies: PostCommentWithAuthor[]
}

export interface FollowCounts {
  followers: number
  following: number
}

const VALID_USER_CATEGORIES: ReadonlySet<string> = new Set<UserCategory>([
  'traveler',
  'lc',
  'lg',
])

function mapProfileRow(row: ProfileRow): Profile {
  const category: UserCategory = VALID_USER_CATEGORIES.has(row.category)
    ? (row.category as UserCategory)
    : 'traveler'

  return {
    id: row.id,
    username: row.username,
    full_name: row.full_name,
    avatar_url: row.avatar_url,
    category,
    bio: row.bio,
    location: row.location,
    website: row.website,
    is_verified: row.is_verified,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

function mapCommentRow(row: PostCommentQueryRow): PostCommentWithAuthor {
  const category: UserCategory =
    row.author && VALID_USER_CATEGORIES.has(row.author.category)
      ? (row.author.category as UserCategory)
      : 'traveler'

  return {
    id: row.id,
    post_id: row.post_id,
    author_id: row.author_id,
    parent_comment_id: row.parent_comment_id,
    body: row.body,
    is_deleted: row.is_deleted,
    created_at: row.created_at,
    updated_at: row.updated_at,
    author: row.author
      ? {
          ...row.author,
          category,
        }
      : null,
    replies: [],
  }
}

export async function toggleLike(
  postId: string
): Promise<{ liked: boolean; likeCount: number }> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menyukai postingan.')
  }

  const { data: existing, error: lookupError } = await supabase
    .from('post_likes')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (lookupError) throw lookupError

  let liked: boolean
  if (existing) {
    const { error: deleteError } = await supabase
      .from('post_likes')
      .delete()
      .eq('id', existing.id)
      .eq('user_id', user.id)

    if (deleteError) throw deleteError
    liked = false
  } else {
    const { error: insertError } = await supabase.from('post_likes').insert({
      post_id: postId,
      user_id: user.id,
    })

    if (insertError) throw insertError
    liked = true
  }

  const { data: post, error: countError } = await supabase
    .from('posts')
    .select('like_count')
    .eq('id', postId)
    .single()

  if (countError) throw countError

  return {
    liked,
    likeCount: post.like_count,
  }
}

export async function fetchComments(postId: string): Promise<PostCommentWithAuthor[]> {
  const { data, error } = await supabase
    .from('post_comments')
    .select(
      '*, author:profiles!post_comments_author_id_fkey(id, username, full_name, avatar_url, category, is_verified)'
    )
    .eq('post_id', postId)
    .eq('is_deleted', false)
    .order('created_at', { ascending: true })

  if (error) throw error

  const mapped = (data ?? []).map((row) => mapCommentRow(row as unknown as PostCommentQueryRow))
  const topLevel: PostCommentWithAuthor[] = []
  const byId = new Map<string, PostCommentWithAuthor>()

  for (const comment of mapped) {
    byId.set(comment.id, comment)
  }

  for (const comment of mapped) {
    if (comment.parent_comment_id) {
      const parent = byId.get(comment.parent_comment_id)
      if (parent) {
        parent.replies.push(comment)
      }
    } else {
      topLevel.push(comment)
    }
  }

  return topLevel
}

export async function addComment(
  postId: string,
  body: string,
  parentCommentId?: string | null
): Promise<PostCommentWithAuthor> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk berkomentar.')
  }

  const trimmedBody = body.trim()
  if (!trimmedBody) {
    throw new Error('Komentar tidak boleh kosong.')
  }

  const { data, error } = await supabase
    .from('post_comments')
    .insert({
      post_id: postId,
      author_id: user.id,
      parent_comment_id: parentCommentId ?? null,
      body: trimmedBody,
    })
    .select(
      '*, author:profiles!post_comments_author_id_fkey(id, username, full_name, avatar_url, category, is_verified)'
    )
    .single()

  if (error) throw error
  return mapCommentRow(data as unknown as PostCommentQueryRow)
}

export async function deleteComment(commentId: string): Promise<void> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk menghapus komentar.')
  }

  const { error } = await supabase
    .from('post_comments')
    .update({ is_deleted: true })
    .eq('id', commentId)
    .eq('author_id', user.id)

  if (error) throw error
}

export async function toggleFollow(targetUserId: string): Promise<{ following: boolean }> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk mengikuti pengguna.')
  }

  if (user.id === targetUserId) {
    throw new Error('Anda tidak dapat mengikuti akun Anda sendiri.')
  }

  const { data: existing, error: lookupError } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', user.id)
    .eq('following_id', targetUserId)
    .maybeSingle()

  if (lookupError) throw lookupError

  if (existing) {
    const { error: deleteError } = await supabase
      .from('follows')
      .delete()
      .eq('id', existing.id)
      .eq('follower_id', user.id)

    if (deleteError) throw deleteError
    return { following: false }
  }

  const { error: insertError } = await supabase.from('follows').insert({
    follower_id: user.id,
    following_id: targetUserId,
  })

  if (insertError) throw insertError
  return { following: true }
}

export async function checkIsFollowing(targetUserId: string): Promise<boolean> {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user || user.id === targetUserId) return false

  const { data, error } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', user.id)
    .eq('following_id', targetUserId)
    .maybeSingle()

  if (error) throw error
  return data !== null
}

export async function fetchProfileByUsername(username: string): Promise<Profile | null> {
  const cleanUsername = username.trim().toLowerCase()
  if (!cleanUsername) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', cleanUsername)
    .maybeSingle()

  if (error) throw error
  return data ? mapProfileRow(data) : null
}

export async function fetchFollowCounts(userId: string): Promise<FollowCounts> {
  const [followersRes, followingRes] = await Promise.all([
    supabase
      .from('follows')
      .select('id', { count: 'exact', head: true })
      .eq('following_id', userId),
    supabase
      .from('follows')
      .select('id', { count: 'exact', head: true })
      .eq('follower_id', userId),
  ])

  if (followersRes.error) throw followersRes.error
  if (followingRes.error) throw followingRes.error

  return {
    followers: followersRes.count ?? 0,
    following: followingRes.count ?? 0,
  }
}
