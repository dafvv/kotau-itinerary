-- 0010_storage_and_realtime.sql
-- Storage buckets, object RLS policies, and Realtime publication setup.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', true, 2097152, ARRAY['image/webp', 'image/jpeg', 'image/png']),
  ('poi-images', 'poi-images', true, 5242880, ARRAY['image/webp', 'image/jpeg', 'image/png']),
  ('article-images', 'article-images', true, 5242880, ARRAY['image/webp', 'image/jpeg', 'image/png']),
  ('listing-images', 'listing-images', true, 5242880, ARRAY['image/webp', 'image/jpeg', 'image/png']),
  ('post-images', 'post-images', true, 5242880, ARRAY['image/webp', 'image/jpeg', 'image/png'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'kotau_storage_public_read'
  ) THEN
    CREATE POLICY kotau_storage_public_read ON storage.objects
      FOR SELECT
      USING (bucket_id IN ('avatars', 'poi-images', 'article-images', 'listing-images', 'post-images'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'kotau_storage_auth_insert'
  ) THEN
    CREATE POLICY kotau_storage_auth_insert ON storage.objects
      FOR INSERT TO authenticated
      WITH CHECK (
        bucket_id IN ('avatars', 'poi-images', 'article-images', 'listing-images', 'post-images')
        AND (SELECT auth.uid()) IS NOT NULL
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'kotau_storage_owner_update'
  ) THEN
    CREATE POLICY kotau_storage_owner_update ON storage.objects
      FOR UPDATE TO authenticated
      USING (
        bucket_id IN ('avatars', 'poi-images', 'article-images', 'listing-images', 'post-images')
        AND owner = (SELECT auth.uid())
      )
      WITH CHECK (
        bucket_id IN ('avatars', 'poi-images', 'article-images', 'listing-images', 'post-images')
        AND owner = (SELECT auth.uid())
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'kotau_storage_owner_delete'
  ) THEN
    CREATE POLICY kotau_storage_owner_delete ON storage.objects
      FOR DELETE TO authenticated
      USING (
        bucket_id IN ('avatars', 'poi-images', 'article-images', 'listing-images', 'post-images')
        AND owner = (SELECT auth.uid())
      );
  END IF;
END;
$$;

ALTER TABLE public.post_likes REPLICA IDENTITY FULL;
ALTER TABLE public.post_comments REPLICA IDENTITY FULL;
ALTER TABLE public.itinerary_items REPLICA IDENTITY FULL;
ALTER TABLE public.itinerary_days REPLICA IDENTITY FULL;

DO $$
DECLARE
  tbl text;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    FOREACH tbl IN ARRAY ARRAY['post_likes', 'post_comments', 'itinerary_items', 'itinerary_days']
    LOOP
      IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = tbl
      ) THEN
        EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
      END IF;
    END LOOP;
  END IF;
END;
$$;
