-- 0011_fk_indexes.sql
-- Add covering indexes for foreign keys flagged by Supabase Performance Advisor
-- and revoke public/client execute on Supabase's built-in rls_auto_enable helper if present.

CREATE INDEX IF NOT EXISTS idx_listings_poi_id
  ON public.listings(poi_id)
  WHERE poi_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_post_comments_author_id
  ON public.post_comments(author_id);

CREATE INDEX IF NOT EXISTS idx_role_requests_reviewed_by
  ON public.role_requests(reviewed_by)
  WHERE reviewed_by IS NOT NULL;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'rls_auto_enable'
  ) THEN
    REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
  END IF;
END;
$$;
