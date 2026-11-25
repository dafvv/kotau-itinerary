export interface Post {
  id: string
  author_id: string
  content: string
  image_urls: string[]
  itinerary_id: string | null
  poi_id: string | null
  city: string | null
  like_count: number
  comment_count: number
  is_deleted: boolean
  created_at: string
  updated_at: string
}

export interface PostComment {
  id: string
  post_id: string
  author_id: string
  parent_comment_id: string | null
  body: string
  is_deleted: boolean
  created_at: string
  updated_at: string
}

export interface Follow {
  id: string
  follower_id: string
  following_id: string
  created_at: string
}

export interface FeedCursor {
  created_at: string
  id: string
}
