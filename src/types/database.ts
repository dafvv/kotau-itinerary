export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      article_comments: {
        Row: {
          article_id: string
          author_id: string
          body: string
          created_at: string
          id: string
          is_deleted: boolean
          updated_at: string
        }
        Insert: {
          article_id: string
          author_id: string
          body: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          updated_at?: string
        }
        Update: {
          article_id?: string
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_comments_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      article_likes: {
        Row: {
          article_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          article_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          article_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_likes_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      article_tag_map: {
        Row: {
          article_id: string
          tag_id: string
        }
        Insert: {
          article_id: string
          tag_id: string
        }
        Update: {
          article_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_tag_map_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_tag_map_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "article_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      article_tags: {
        Row: {
          article_count: number
          id: string
          name: string
          slug: string
        }
        Insert: {
          article_count?: number
          id?: string
          name: string
          slug: string
        }
        Update: {
          article_count?: number
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      articles: {
        Row: {
          author_id: string
          cities: string[]
          city: string | null
          comment_count: number
          content: Json
          cover_image_url: string | null
          created_at: string
          excerpt: string | null
          id: string
          last_edited_at: string | null
          like_count: number
          published_at: string | null
          read_time_minutes: number | null
          slug: string
          status: string
          title: string
          updated_at: string
          view_count: number
        }
        Insert: {
          author_id: string
          cities?: string[]
          city?: string | null
          comment_count?: number
          content?: Json
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          last_edited_at?: string | null
          like_count?: number
          published_at?: string | null
          read_time_minutes?: number | null
          slug: string
          status?: string
          title: string
          updated_at?: string
          view_count?: number
        }
        Update: {
          author_id?: string
          cities?: string[]
          city?: string | null
          comment_count?: number
          content?: Json
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          last_edited_at?: string | null
          like_count?: number
          published_at?: string | null
          read_time_minutes?: number | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "articles_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
          id: string
        }
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_following_id_fkey"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      itineraries: {
        Row: {
          cities: string[]
          city: string
          cover_image_url: string | null
          created_at: string
          creator_id: string
          description: string | null
          duration_days: number
          edit_token: string | null
          embedded_in_articles: string[]
          id: string
          last_edited_at: string | null
          like_count: number
          tags: string[]
          title: string
          updated_at: string
          view_count: number
          visibility: string
        }
        Insert: {
          cities?: string[]
          city: string
          cover_image_url?: string | null
          created_at?: string
          creator_id: string
          description?: string | null
          duration_days?: number
          edit_token?: string | null
          embedded_in_articles?: string[]
          id?: string
          last_edited_at?: string | null
          like_count?: number
          tags?: string[]
          title: string
          updated_at?: string
          view_count?: number
          visibility?: string
        }
        Update: {
          cities?: string[]
          city?: string
          cover_image_url?: string | null
          created_at?: string
          creator_id?: string
          description?: string | null
          duration_days?: number
          edit_token?: string | null
          embedded_in_articles?: string[]
          id?: string
          last_edited_at?: string | null
          like_count?: number
          tags?: string[]
          title?: string
          updated_at?: string
          view_count?: number
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "itineraries_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      itinerary_days: {
        Row: {
          created_at: string
          date: string | null
          day_number: number
          id: string
          itinerary_id: string
          route_line: unknown
          title: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          date?: string | null
          day_number: number
          id?: string
          itinerary_id: string
          route_line?: unknown
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string | null
          day_number?: number
          id?: string
          itinerary_id?: string
          route_line?: unknown
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "itinerary_days_itinerary_id_fkey"
            columns: ["itinerary_id"]
            isOneToOne: false
            referencedRelation: "itineraries"
            referencedColumns: ["id"]
          },
        ]
      }
      itinerary_items: {
        Row: {
          category: string | null
          created_at: string
          day_id: string
          description: string | null
          duration_minutes: number | null
          id: string
          poi_id: string | null
          poi_snapshot: Json | null
          position: number
          start_time: string | null
          title: string
          transit_to_next: Json | null
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          day_id: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          poi_id?: string | null
          poi_snapshot?: Json | null
          position?: number
          start_time?: string | null
          title: string
          transit_to_next?: Json | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          day_id?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          poi_id?: string | null
          poi_snapshot?: Json | null
          position?: number
          start_time?: string | null
          title?: string
          transit_to_next?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "itinerary_items_day_id_fkey"
            columns: ["day_id"]
            isOneToOne: false
            referencedRelation: "itinerary_days"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "itinerary_items_poi_id_fkey"
            columns: ["poi_id"]
            isOneToOne: false
            referencedRelation: "pois"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          address: string
          amenities: string[]
          city: string
          contact_email: string | null
          contact_instagram: string | null
          contact_phone: string | null
          contact_whatsapp: string | null
          cover_image_url: string | null
          created_at: string
          description: string | null
          id: string
          images: string[]
          is_active: boolean
          is_verified: boolean
          location: unknown
          metadata: Json
          name: string
          operating_hours: Json | null
          owner_id: string
          poi_id: string | null
          price_from: number | null
          price_range: string | null
          price_unit: string | null
          save_count: number
          type: string
          updated_at: string
        }
        Insert: {
          address: string
          amenities?: string[]
          city: string
          contact_email?: string | null
          contact_instagram?: string | null
          contact_phone?: string | null
          contact_whatsapp?: string | null
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          images?: string[]
          is_active?: boolean
          is_verified?: boolean
          location: unknown
          metadata?: Json
          name: string
          operating_hours?: Json | null
          owner_id: string
          poi_id?: string | null
          price_from?: number | null
          price_range?: string | null
          price_unit?: string | null
          save_count?: number
          type: string
          updated_at?: string
        }
        Update: {
          address?: string
          amenities?: string[]
          city?: string
          contact_email?: string | null
          contact_instagram?: string | null
          contact_phone?: string | null
          contact_whatsapp?: string | null
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          images?: string[]
          is_active?: boolean
          is_verified?: boolean
          location?: unknown
          metadata?: Json
          name?: string
          operating_hours?: Json | null
          owner_id?: string
          poi_id?: string | null
          price_from?: number | null
          price_range?: string | null
          price_unit?: string | null
          save_count?: number
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listings_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_poi_id_fkey"
            columns: ["poi_id"]
            isOneToOne: false
            referencedRelation: "pois"
            referencedColumns: ["id"]
          },
        ]
      }
      pois: {
        Row: {
          address: string | null
          category: string
          city: string
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          description: string | null
          entrance_fee: number | null
          google_place_id: string | null
          id: string
          images: string[]
          is_verified: boolean
          location: unknown
          metadata: Json
          name: string
          osm_id: string | null
          rating: number | null
          rating_count: number
          updated_at: string
        }
        Insert: {
          address?: string | null
          category: string
          city: string
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          entrance_fee?: number | null
          google_place_id?: string | null
          id?: string
          images?: string[]
          is_verified?: boolean
          location: unknown
          metadata?: Json
          name: string
          osm_id?: string | null
          rating?: number | null
          rating_count?: number
          updated_at?: string
        }
        Update: {
          address?: string | null
          category?: string
          city?: string
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          entrance_fee?: number | null
          google_place_id?: string | null
          id?: string
          images?: string[]
          is_verified?: boolean
          location?: unknown
          metadata?: Json
          name?: string
          osm_id?: string | null
          rating?: number | null
          rating_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pois_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      post_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          is_deleted: boolean
          parent_comment_id: string | null
          post_id: string
          updated_at: string
        }
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          parent_comment_id?: string | null
          post_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          parent_comment_id?: string | null
          post_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          author_id: string
          city: string | null
          comment_count: number
          content: string
          created_at: string
          id: string
          image_urls: string[]
          is_deleted: boolean
          itinerary_id: string | null
          like_count: number
          poi_id: string | null
          updated_at: string
        }
        Insert: {
          author_id: string
          city?: string | null
          comment_count?: number
          content: string
          created_at?: string
          id?: string
          image_urls?: string[]
          is_deleted?: boolean
          itinerary_id?: string | null
          like_count?: number
          poi_id?: string | null
          updated_at?: string
        }
        Update: {
          author_id?: string
          city?: string | null
          comment_count?: number
          content?: string
          created_at?: string
          id?: string
          image_urls?: string[]
          is_deleted?: boolean
          itinerary_id?: string | null
          like_count?: number
          poi_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_itinerary_id_fkey"
            columns: ["itinerary_id"]
            isOneToOne: false
            referencedRelation: "itineraries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_poi_id_fkey"
            columns: ["poi_id"]
            isOneToOne: false
            referencedRelation: "pois"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          category: string
          created_at: string
          full_name: string | null
          id: string
          is_verified: boolean
          location: string | null
          updated_at: string
          username: string
          website: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          category?: string
          created_at?: string
          full_name?: string | null
          id: string
          is_verified?: boolean
          location?: string | null
          updated_at?: string
          username: string
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          category?: string
          created_at?: string
          full_name?: string | null
          id?: string
          is_verified?: boolean
          location?: string | null
          updated_at?: string
          username?: string
          website?: string | null
        }
        Relationships: []
      }
      role_requests: {
        Row: {
          business_name: string | null
          created_at: string
          details: Json
          id: string
          organization: string | null
          requested_category: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          business_name?: string | null
          created_at?: string
          details?: Json
          id?: string
          organization?: string | null
          requested_category: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          business_name?: string | null
          created_at?: string
          details?: Json
          id?: string
          organization?: string | null
          requested_category?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_listings: {
        Row: {
          id: string
          listing_id: string
          notes: string | null
          saved_at: string
          user_id: string
        }
        Insert: {
          id?: string
          listing_id: string
          notes?: string | null
          saved_at?: string
          user_id: string
        }
        Update: {
          id?: string
          listing_id?: string
          notes?: string | null
          saved_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_listings_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_listings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_pois: {
        Row: {
          id: string
          notes: string | null
          poi_id: string
          saved_at: string
          user_id: string
        }
        Insert: {
          id?: string
          notes?: string | null
          poi_id: string
          saved_at?: string
          user_id: string
        }
        Update: {
          id?: string
          notes?: string | null
          poi_id?: string
          saved_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_pois_poi_id_fkey"
            columns: ["poi_id"]
            isOneToOne: false
            referencedRelation: "pois"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_pois_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_routes: {
        Row: {
          city: string
          created_at: string
          description: string | null
          fare_from: number | null
          fare_to: number | null
          frequency_minutes: number | null
          id: string
          is_active: boolean
          is_verified: boolean
          last_edited_at: string | null
          operating_hours: Json | null
          route_line: unknown
          route_name: string
          stops: Json
          submitted_by: string | null
          transport_type: string
          updated_at: string
        }
        Insert: {
          city: string
          created_at?: string
          description?: string | null
          fare_from?: number | null
          fare_to?: number | null
          frequency_minutes?: number | null
          id?: string
          is_active?: boolean
          is_verified?: boolean
          last_edited_at?: string | null
          operating_hours?: Json | null
          route_line?: unknown
          route_name: string
          stops?: Json
          submitted_by?: string | null
          transport_type: string
          updated_at?: string
        }
        Update: {
          city?: string
          created_at?: string
          description?: string | null
          fare_from?: number | null
          fare_to?: number | null
          frequency_minutes?: number | null
          id?: string
          is_active?: boolean
          is_verified?: boolean
          last_edited_at?: string | null
          operating_hours?: Json | null
          route_line?: unknown
          route_name?: string
          stops?: Json
          submitted_by?: string | null
          transport_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transport_routes_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      review_role_request: {
        Args: {
          p_decision: string
          p_note?: string | null
          p_request_id: string
        }
        Returns: Database['public']['Tables']['role_requests']['Row']
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
