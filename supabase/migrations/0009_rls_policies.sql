-- 0009_rls_policies.sql
-- Enable Row Level Security on all public tables with single-policy-per-action rules
-- using (SELECT auth.uid()) for optimal query planning.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pois ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transport_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_pois ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_tag_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY profiles_select_public ON public.profiles
  FOR SELECT USING (true);
CREATE POLICY profiles_update_owner ON public.profiles
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- role_requests (no client UPDATE/DELETE; status changes happen server-side only)
CREATE POLICY role_requests_select_owner_or_lg ON public.role_requests
  FOR SELECT TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );
CREATE POLICY role_requests_insert_owner ON public.role_requests
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND status = 'pending'
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
  );

-- pois
CREATE POLICY pois_select_public ON public.pois
  FOR SELECT USING (true);
CREATE POLICY pois_insert_authenticated ON public.pois
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = created_by
    AND (
      is_verified = false
      OR EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
      )
    )
  );
CREATE POLICY pois_update_creator_or_lg ON public.pois
  FOR UPDATE TO authenticated
  USING (
    ((SELECT auth.uid()) = created_by AND is_verified = false)
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  )
  WITH CHECK (
    (
      (SELECT auth.uid()) = created_by
      AND is_verified = false
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );
CREATE POLICY pois_delete_creator_or_lg ON public.pois
  FOR DELETE TO authenticated
  USING (
    ((SELECT auth.uid()) = created_by AND is_verified = false)
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );

-- itineraries
CREATE POLICY itineraries_select_visible ON public.itineraries
  FOR SELECT USING (
    visibility IN ('view_only', 'collaborative')
    OR (SELECT auth.uid()) = creator_id
  );
CREATE POLICY itineraries_insert_owner ON public.itineraries
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = creator_id);
CREATE POLICY itineraries_update_owner ON public.itineraries
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = creator_id)
  WITH CHECK ((SELECT auth.uid()) = creator_id);
CREATE POLICY itineraries_delete_owner ON public.itineraries
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = creator_id);

-- itinerary_days
CREATE POLICY itinerary_days_select_visible ON public.itinerary_days
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.itineraries i
      WHERE i.id = itinerary_id
        AND (i.visibility IN ('view_only', 'collaborative') OR i.creator_id = (SELECT auth.uid()))
    )
  );
CREATE POLICY itinerary_days_insert_owner_or_collab ON public.itinerary_days
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.itineraries i
      WHERE i.id = itinerary_id
        AND (i.creator_id = (SELECT auth.uid()) OR i.visibility = 'collaborative')
    )
  );
CREATE POLICY itinerary_days_update_owner_or_collab ON public.itinerary_days
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.itineraries i
      WHERE i.id = itinerary_id
        AND (i.creator_id = (SELECT auth.uid()) OR i.visibility = 'collaborative')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.itineraries i
      WHERE i.id = itinerary_id
        AND (i.creator_id = (SELECT auth.uid()) OR i.visibility = 'collaborative')
    )
  );
CREATE POLICY itinerary_days_delete_owner_or_collab ON public.itinerary_days
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.itineraries i
      WHERE i.id = itinerary_id
        AND (i.creator_id = (SELECT auth.uid()) OR i.visibility = 'collaborative')
    )
  );

-- itinerary_items
CREATE POLICY itinerary_items_select_visible ON public.itinerary_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.itinerary_days d
      JOIN public.itineraries i ON i.id = d.itinerary_id
      WHERE d.id = day_id
        AND (i.visibility IN ('view_only', 'collaborative') OR i.creator_id = (SELECT auth.uid()))
    )
  );
CREATE POLICY itinerary_items_insert_owner_or_collab ON public.itinerary_items
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.itinerary_days d
      JOIN public.itineraries i ON i.id = d.itinerary_id
      WHERE d.id = day_id
        AND (i.creator_id = (SELECT auth.uid()) OR i.visibility = 'collaborative')
    )
  );
CREATE POLICY itinerary_items_update_owner_or_collab ON public.itinerary_items
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.itinerary_days d
      JOIN public.itineraries i ON i.id = d.itinerary_id
      WHERE d.id = day_id
        AND (i.creator_id = (SELECT auth.uid()) OR i.visibility = 'collaborative')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.itinerary_days d
      JOIN public.itineraries i ON i.id = d.itinerary_id
      WHERE d.id = day_id
        AND (i.creator_id = (SELECT auth.uid()) OR i.visibility = 'collaborative')
    )
  );
CREATE POLICY itinerary_items_delete_owner_or_collab ON public.itinerary_items
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.itinerary_days d
      JOIN public.itineraries i ON i.id = d.itinerary_id
      WHERE d.id = day_id
        AND (i.creator_id = (SELECT auth.uid()) OR i.visibility = 'collaborative')
    )
  );

-- listings
CREATE POLICY listings_select_active_or_owner ON public.listings
  FOR SELECT USING (
    is_active = true
    OR (SELECT auth.uid()) = owner_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );
CREATE POLICY listings_insert_lc_or_lg ON public.listings
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = owner_id
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category IN ('lc', 'lg')
    )
  );
CREATE POLICY listings_update_owner_or_lg ON public.listings
  FOR UPDATE TO authenticated
  USING (
    (SELECT auth.uid()) = owner_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  )
  WITH CHECK (
    (SELECT auth.uid()) = owner_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );
CREATE POLICY listings_delete_owner_or_lg ON public.listings
  FOR DELETE TO authenticated
  USING (
    (SELECT auth.uid()) = owner_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );

-- transport_routes
CREATE POLICY transport_routes_select_active_or_owner ON public.transport_routes
  FOR SELECT USING (
    is_active = true
    OR (SELECT auth.uid()) = submitted_by
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );
CREATE POLICY transport_routes_insert_lc_or_lg ON public.transport_routes
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = submitted_by
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category IN ('lc', 'lg')
    )
  );
CREATE POLICY transport_routes_update_owner_or_lg ON public.transport_routes
  FOR UPDATE TO authenticated
  USING (
    (SELECT auth.uid()) = submitted_by
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  )
  WITH CHECK (
    (SELECT auth.uid()) = submitted_by
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );
CREATE POLICY transport_routes_delete_owner_or_lg ON public.transport_routes
  FOR DELETE TO authenticated
  USING (
    (SELECT auth.uid()) = submitted_by
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );

-- saved_pois & saved_listings
CREATE POLICY saved_pois_owner_all ON public.saved_pois
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY saved_listings_owner_all ON public.saved_listings
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- articles
CREATE POLICY articles_select_published_or_author ON public.articles
  FOR SELECT USING (
    status = 'published'
    OR (SELECT auth.uid()) = author_id
  );
CREATE POLICY articles_insert_author ON public.articles
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = author_id);
CREATE POLICY articles_update_author ON public.articles
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = author_id)
  WITH CHECK ((SELECT auth.uid()) = author_id);
CREATE POLICY articles_delete_author ON public.articles
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = author_id);

-- article_tags & article_tag_map
CREATE POLICY article_tags_select_public ON public.article_tags
  FOR SELECT USING (true);
CREATE POLICY article_tags_insert_lg ON public.article_tags
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );

CREATE POLICY article_tag_map_select_visible ON public.article_tag_map
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.articles a
      WHERE a.id = article_id
        AND (a.status = 'published' OR a.author_id = (SELECT auth.uid()))
    )
  );
CREATE POLICY article_tag_map_insert_author ON public.article_tag_map
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.articles a
      WHERE a.id = article_id AND a.author_id = (SELECT auth.uid())
    )
  );
CREATE POLICY article_tag_map_delete_author ON public.article_tag_map
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.articles a
      WHERE a.id = article_id AND a.author_id = (SELECT auth.uid())
    )
  );

-- article_likes & article_comments
CREATE POLICY article_likes_select_public ON public.article_likes
  FOR SELECT USING (true);
CREATE POLICY article_likes_insert_owner ON public.article_likes
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY article_likes_delete_owner ON public.article_likes
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY article_comments_select_visible ON public.article_comments
  FOR SELECT USING (
    is_deleted = false
    OR (SELECT auth.uid()) = author_id
  );
CREATE POLICY article_comments_insert_author ON public.article_comments
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = author_id);
CREATE POLICY article_comments_update_author ON public.article_comments
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = author_id)
  WITH CHECK ((SELECT auth.uid()) = author_id);
CREATE POLICY article_comments_delete_author ON public.article_comments
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = author_id);

-- posts, post_likes, post_comments, follows
CREATE POLICY posts_select_visible ON public.posts
  FOR SELECT USING (
    is_deleted = false
    OR (SELECT auth.uid()) = author_id
  );
CREATE POLICY posts_insert_author ON public.posts
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = author_id);
CREATE POLICY posts_update_author ON public.posts
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = author_id)
  WITH CHECK ((SELECT auth.uid()) = author_id);
CREATE POLICY posts_delete_author ON public.posts
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = author_id);

CREATE POLICY post_likes_select_public ON public.post_likes
  FOR SELECT USING (true);
CREATE POLICY post_likes_insert_owner ON public.post_likes
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY post_likes_delete_owner ON public.post_likes
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY post_comments_select_visible ON public.post_comments
  FOR SELECT USING (
    is_deleted = false
    OR (SELECT auth.uid()) = author_id
  );
CREATE POLICY post_comments_insert_author ON public.post_comments
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = author_id);
CREATE POLICY post_comments_update_author ON public.post_comments
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = author_id)
  WITH CHECK ((SELECT auth.uid()) = author_id);
CREATE POLICY post_comments_delete_author ON public.post_comments
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = author_id);

CREATE POLICY follows_select_public ON public.follows
  FOR SELECT USING (true);
CREATE POLICY follows_insert_follower ON public.follows
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = follower_id);
CREATE POLICY follows_delete_follower ON public.follows
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = follower_id);
