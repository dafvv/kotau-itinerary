-- 0004_itineraries.sql
-- Multi-day itinerary builder with cached OSRM LineStrings and fractional numeric positions.

CREATE TABLE public.itineraries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  city text NOT NULL,
  cities text[] NOT NULL DEFAULT '{}'::text[],
  cover_image_url text,
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'view_only', 'collaborative')),
  edit_token text UNIQUE,
  duration_days integer NOT NULL DEFAULT 1 CHECK (duration_days >= 0),
  tags text[] NOT NULL DEFAULT '{}'::text[],
  like_count integer NOT NULL DEFAULT 0 CHECK (like_count >= 0),
  view_count integer NOT NULL DEFAULT 0 CHECK (view_count >= 0),
  embedded_in_articles uuid[] NOT NULL DEFAULT '{}'::uuid[],
  last_edited_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.itinerary_days (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id uuid NOT NULL REFERENCES public.itineraries(id) ON DELETE CASCADE,
  day_number integer NOT NULL CHECK (day_number >= 1),
  title text,
  date date,
  route_line extensions.geography(LineString, 4326),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (itinerary_id, day_number)
);

CREATE TABLE public.itinerary_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_id uuid NOT NULL REFERENCES public.itinerary_days(id) ON DELETE CASCADE,
  position numeric NOT NULL DEFAULT 1000,
  poi_id uuid REFERENCES public.pois(id) ON DELETE SET NULL,
  poi_snapshot jsonb,
  title text NOT NULL,
  category text CHECK (
    category IS NULL OR
    category IN ('destination', 'culinary', 'accommodation', 'transport', 'activity', 'shopping', 'rental', 'other')
  ),
  description text,
  duration_minutes integer CHECK (duration_minutes IS NULL OR duration_minutes >= 0),
  start_time time,
  transit_to_next jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_itineraries_creator_id ON public.itineraries(creator_id);
CREATE INDEX idx_itineraries_visibility ON public.itineraries(visibility);
CREATE INDEX idx_itinerary_days_itinerary_id ON public.itinerary_days(itinerary_id, day_number);
CREATE INDEX idx_itinerary_items_day_position ON public.itinerary_items(day_id, position);
CREATE INDEX idx_itinerary_items_poi_id ON public.itinerary_items(poi_id);
