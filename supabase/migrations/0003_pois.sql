-- 0003_pois.sql
-- Points of Interest (POIs) with PostGIS geography(Point, 4326) and Photon OSM caching.

CREATE TABLE public.pois (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  category text NOT NULL CHECK (
    category IN ('destination', 'culinary', 'accommodation', 'transport', 'activity', 'shopping', 'rental', 'other')
  ),
  city text NOT NULL,
  address text,
  location extensions.geography(Point, 4326) NOT NULL,
  cover_image_url text,
  images text[] NOT NULL DEFAULT '{}'::text[],
  rating numeric(2,1) CHECK (rating IS NULL OR (rating >= 0 AND rating <= 5)),
  rating_count integer NOT NULL DEFAULT 0 CHECK (rating_count >= 0),
  entrance_fee integer CHECK (entrance_fee IS NULL OR entrance_fee >= 0),
  google_place_id text,
  osm_id text UNIQUE,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_verified boolean NOT NULL DEFAULT false,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_pois_location_gist ON public.pois USING GIST (location);
CREATE INDEX idx_pois_city ON public.pois (lower(city));
CREATE INDEX idx_pois_category ON public.pois (category);
CREATE INDEX idx_pois_created_by ON public.pois (created_by);
