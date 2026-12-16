-- 0012_phase5_ecosystem_rls_and_rpc.sql
-- Server-side role request review RPC, verification guards on listings/transport_routes,
-- and LG-only write policies on official transport_routes.

-- 1. Update prevent_direct_role_escalation() to check current_user instead of current_setting('role', true)
-- so SECURITY DEFINER functions owned by postgres can promote profiles.category & is_verified
-- while direct client updates from authenticated/anon remain blocked.
CREATE OR REPLACE FUNCTION public.prevent_direct_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF NEW.category IS DISTINCT FROM OLD.category OR NEW.is_verified IS DISTINCT FROM OLD.is_verified THEN
      RAISE EXCEPTION 'Direct modification of role or verification status is forbidden'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- 2. Auditable server-side role review RPC (LG only, no self-review)
CREATE OR REPLACE FUNCTION public.review_role_request(
  p_request_id uuid,
  p_decision text,
  p_note text DEFAULT NULL
)
RETURNS public.role_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_reviewer_id uuid;
  v_reviewer_category text;
  v_req public.role_requests;
  v_clean_note text;
BEGIN
  v_reviewer_id := auth.uid();
  IF v_reviewer_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = '42501';
  END IF;

  SELECT p.category
  INTO v_reviewer_category
  FROM public.profiles p
  WHERE p.id = v_reviewer_id;

  IF v_reviewer_category IS DISTINCT FROM 'lg' THEN
    RAISE EXCEPTION 'Only Local Government (LG) accounts can review role requests'
      USING ERRCODE = '42501';
  END IF;

  IF p_decision NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid decision: must be approved or rejected'
      USING ERRCODE = '22023';
  END IF;

  SELECT *
  INTO v_req
  FROM public.role_requests
  WHERE id = p_request_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Role request not found'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_req.status <> 'pending' THEN
    RAISE EXCEPTION 'Role request has already been reviewed'
      USING ERRCODE = '22023';
  END IF;

  IF v_req.user_id = v_reviewer_id THEN
    RAISE EXCEPTION 'Self-review of role requests is forbidden'
      USING ERRCODE = '42501';
  END IF;

  v_clean_note := nullif(trim(coalesce(p_note, '')), '');

  UPDATE public.role_requests
  SET
    status = p_decision,
    reviewed_by = v_reviewer_id,
    reviewed_at = now(),
    details = CASE
      WHEN v_clean_note IS NOT NULL THEN
        coalesce(details, '{}'::jsonb) || jsonb_build_object('review_note', v_clean_note)
      ELSE coalesce(details, '{}'::jsonb)
    END
  WHERE id = p_request_id
  RETURNING * INTO v_req;

  IF p_decision = 'approved' THEN
    UPDATE public.profiles
    SET
      category = v_req.requested_category,
      is_verified = true
    WHERE id = v_req.user_id;
  END IF;

  RETURN v_req;
END;
$$;

REVOKE ALL ON FUNCTION public.review_role_request(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_role_request(uuid, text, text) TO authenticated;

-- 3. Guard is_verified on listings and transport_routes so only LG can verify
CREATE OR REPLACE FUNCTION public.guard_ecosystem_verification()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  v_caller_id uuid;
  v_is_lg boolean;
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    v_caller_id := auth.uid();
    SELECT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = v_caller_id AND p.category = 'lg'
    ) INTO v_is_lg;

    IF TG_OP = 'INSERT' THEN
      IF NEW.is_verified = true AND NOT coalesce(v_is_lg, false) THEN
        RAISE EXCEPTION 'Only Local Government (LG) accounts can create verified records'
          USING ERRCODE = '42501';
      END IF;
    ELSIF TG_OP = 'UPDATE' THEN
      IF NEW.is_verified IS DISTINCT FROM OLD.is_verified AND NOT coalesce(v_is_lg, false) THEN
        RAISE EXCEPTION 'Only Local Government (LG) accounts can change verification status'
          USING ERRCODE = '42501';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_listings_guard_verification ON public.listings;
CREATE TRIGGER trg_listings_guard_verification
  BEFORE INSERT OR UPDATE ON public.listings
  FOR EACH ROW EXECUTE FUNCTION public.guard_ecosystem_verification();

DROP TRIGGER IF EXISTS trg_transport_routes_guard_verification ON public.transport_routes;
CREATE TRIGGER trg_transport_routes_guard_verification
  BEFORE INSERT OR UPDATE ON public.transport_routes
  FOR EACH ROW EXECUTE FUNCTION public.guard_ecosystem_verification();

-- 4. Tighten transport_routes write policies to LG-only
DROP POLICY IF EXISTS transport_routes_insert_lc_or_lg ON public.transport_routes;
DROP POLICY IF EXISTS transport_routes_update_owner_or_lg ON public.transport_routes;
DROP POLICY IF EXISTS transport_routes_delete_owner_or_lg ON public.transport_routes;

CREATE POLICY transport_routes_insert_lg ON public.transport_routes
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = submitted_by
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );

CREATE POLICY transport_routes_update_lg ON public.transport_routes
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );

CREATE POLICY transport_routes_delete_lg ON public.transport_routes
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.category = 'lg'
    )
  );
