-- 0005_listings_and_transit.sql
-- Local Community (LC) listings, Local Government (LG) transport routes, and saved bookmarks.

CREATE TABLE public.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  poi_id uuid REFERENCES public.pois(id) ON DELETE SET NULL,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('accommodation', 'culinary', 'rental', 'guide', 'activity', 'shopping')),
  description text,
  address text NOT NULL,
  city text NOT NULL,
  location extensions.geography(Point, 4326) NOT NULL,
  cover_image_url text,
  images text[] NOT NULL DEFAULT '{}'::text[],
  price_range text CHECK (price_range IS NULL OR price_range IN ('budget', 'mid', 'upscale')),
  price_from integer CHECK (price_from IS NULL OR price_from >= 0),
  price_unit text,
  contact_phone text,
  contact_whatsapp text,
  contact_email text,
  contact_instagram text,
  operating_hours jsonb,
  amenities text[] NOT NULL DEFAULT '{}'::text[],
  is_active boolean NOT NULL DEFAULT true,
  is_verified boolean NOT NULL DEFAULT false,
  save_count integer NOT NULL DEFAULT 0 CHECK (save_count >= 0),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.transport_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submitted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  route_name text NOT NULL,
  transport_type text NOT NULL CHECK (transport_type IN ('angkot', 'bus', 'train', 'ferry', 'other')),
  city text NOT NULL,
  description text,
  route_line extensions.geography(LineString, 4326),
  stops jsonb NOT NULL DEFAULT '[]'::jsonb,
  fare_from integer CHECK (fare_from IS NULL OR fare_from >= 0),
  fare_to integer CHECK (fare_to IS NULL OR fare_to >= 0),
  operating_hours jsonb,
  frequency_minutes integer CHECK (frequency_minutes IS NULL OR frequency_minutes > 0),
  is_active boolean NOT NULL DEFAULT true,
  is_verified boolean NOT NULL DEFAULT false,
  last_edited_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.saved_pois (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  poi_id uuid NOT NULL REFERENCES public.pois(id) ON DELETE CASCADE,
  notes text,
  saved_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, poi_id)
);

CREATE TABLE public.saved_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  notes text,
  saved_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, listing_id)
);

CREATE INDEX idx_listings_location_gist ON public.listings USING GIST (location);
CREATE INDEX idx_listings_owner_id ON public.listings(owner_id);
CREATE INDEX idx_listings_city_type ON public.listings(lower(city), type) WHERE is_active = true;
CREATE INDEX idx_transport_routes_line_gist ON public.transport_routes USING GIST (route_line);
CREATE INDEX idx_transport_routes_city ON public.transport_routes(lower(city)) WHERE is_active = true;
CREATE INDEX idx_transport_routes_submitted_by ON public.transport_routes(submitted_by);
CREATE INDEX idx_saved_pois_user_id ON public.saved_pois(user_id);
CREATE INDEX idx_saved_pois_poi_id ON public.saved_pois(poi_id);
CREATE INDEX idx_saved_listings_user_id ON public.saved_listings(user_id);
CREATE INDEX idx_saved_listings_listing_id ON public.saved_listings(listing_id);
