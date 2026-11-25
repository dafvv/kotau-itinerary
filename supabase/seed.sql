-- supabase/seed.sql
-- Idempotent starter dataset for KotaU:
-- - 15 curated Indonesian POIs across Yogyakarta, Solo, Magelang, Bandung, and Bali
-- - 6 article tags
-- - 3 official transport routes
-- - 1 non-loginable editorial profile + 3 published travel guides

-- 1. Curated POIs
INSERT INTO public.pois (
  id, name, description, category, city, address, location,
  cover_image_url, rating, rating_count, entrance_fee, is_verified
)
VALUES
  (
    '10100000-0000-0000-0000-000000000001',
    'Keraton Ngayogyakarta Hadiningrat',
    'Istana resmi Kesultanan Ngayogyakarta Hadiningrat dengan arsitektur Jawa klasik, museum pusaka, dan pertunjukan budaya.',
    'destination', 'Yogyakarta', 'Jl. Rotowijayan Blok No. 1, Panembahan, Kraton, Yogyakarta',
    extensions.ST_SetSRID(extensions.ST_MakePoint(110.364203, -7.805284), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1584810359583-96fc3448beaa?auto=format&fit=crop&w=1200&q=80',
    4.8, 1240, 15000, true
  ),
  (
    '10100000-0000-0000-0000-000000000002',
    'Gudeg Yu Djum Wijilan 167',
    'Kuliner legendaris Yogyakarta yang menyajikan nasi gudeg manis gurih dengan krecek pedas dan ayam kampung.',
    'culinary', 'Yogyakarta', 'Jl. Wijilan No. 167, Panembahan, Kraton, Yogyakarta',
    extensions.ST_SetSRID(extensions.ST_MakePoint(110.366592, -7.803481), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    4.7, 980, NULL, true
  ),
  (
    '10100000-0000-0000-0000-000000000003',
    'Kawasan Jalan Malioboro',
    'Koridor pedestrian ikonik di pusat Yogyakarta untuk berbelanja batik, mencicipi jajanan kaki lima, dan menikmati suasana malam.',
    'shopping', 'Yogyakarta', 'Jl. Malioboro, Sosromenduran, Gedong Tengen, Yogyakarta',
    extensions.ST_SetSRID(extensions.ST_MakePoint(110.365839, -7.792784), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1200&q=80',
    4.8, 2150, NULL, true
  ),
  (
    '10100000-0000-0000-0000-000000000004',
    'Candi Prambanan',
    'Kompleks candi Hindu terbesar di Indonesia yang diakui UNESCO dengan relief epik Ramayana.',
    'destination', 'Yogyakarta', 'Jl. Raya Solo - Yogyakarta No. 16, Bokoharjo, Prambanan, Sleman',
    extensions.ST_SetSRID(extensions.ST_MakePoint(110.491467, -7.752021), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=1200&q=80',
    4.9, 3420, 50000, true
  ),
  (
    '10100000-0000-0000-0000-000000000005',
    'Taman Sari Water Castle',
    'Bekas taman kerajaan Kesultanan Yogyakarta dengan kolam pemandian bersejarah dan lorong bawah tanah Sumur Gumuling.',
    'destination', 'Yogyakarta', 'Patehan, Kraton, Yogyakarta',
    extensions.ST_SetSRID(extensions.ST_MakePoint(110.358941, -7.809927), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=1200&q=80',
    4.6, 1540, 15000, true
  ),
  (
    '10100000-0000-0000-0000-000000000006',
    'Stasiun Tugu Yogyakarta',
    'Stasiun kereta api utama di jantung kota Yogyakarta yang terhubung langsung ke KRL Solo–Jogja dan bandara YIA.',
    'transport', 'Yogyakarta', 'Jl. Margo Utomo No. 1, Sosromenduran, Yogyakarta',
    extensions.ST_SetSRID(extensions.ST_MakePoint(110.363214, -7.789123), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=80',
    4.5, 890, NULL, true
  ),
  (
    '10100000-0000-0000-0000-000000000007',
    'Candi Borobudur',
    'Monumen Buddha terbesar di dunia yang dibangun pada abad ke-9, terkenal dengan panorama matahari terbit di lembah Menoreh.',
    'destination', 'Magelang', 'Jl. Badrawati, Kw. Candi Borobudur, Magelang, Jawa Tengah',
    extensions.ST_SetSRID(extensions.ST_MakePoint(110.203751, -7.607874), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1200&q=80',
    4.9, 4820, 50000, true
  ),
  (
    '10100000-0000-0000-0000-000000000008',
    'Punthuk Setumbu',
    'Bukit pandang populer di perbukitan Menoreh untuk menyaksikan siluet Candi Borobudur saat fajar menyingsing.',
    'activity', 'Magelang', 'Kurahan, Karangrejo, Borobudur, Magelang',
    extensions.ST_SetSRID(extensions.ST_MakePoint(110.180614, -7.624891), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
    4.7, 730, 20000, true
  ),
  (
    '10100000-0000-0000-0000-000000000009',
    'Keraton Kasunanan Surakarta',
    'Kompleks istana bersejarah Kasunanan Surakarta dengan museum kereta kencana, pendopo agung, dan alun-alun klasik.',
    'destination', 'Solo', 'Baluwarti, Pasar Kliwon, Surakarta, Jawa Tengah',
    extensions.ST_SetSRID(extensions.ST_MakePoint(110.827792, -7.577667), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80',
    4.6, 1120, 15000, true
  ),
  (
    '10100000-0000-0000-0000-000000000010',
    'Pasar Gede Hardjonagoro',
    'Pasar tradisional berarsitektur kolonial karya Thomas Karsten sekaligus surga kuliner legendaris Solo seperti dawet telasih.',
    'culinary', 'Solo', 'Jl. Jend. Urip Sumoharjo, Sudiroprajan, Jebres, Surakarta',
    extensions.ST_SetSRID(extensions.ST_MakePoint(110.831554, -7.569221), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
    4.8, 1650, NULL, true
  ),
  (
    '10100000-0000-0000-0000-000000000011',
    'Kampung Batik Laweyan',
    'Kawasan cagar budaya sentra batik tertua di Solo dengan lorong rumah saudagar berarsitektur Jawa-Eropa.',
    'shopping', 'Solo', 'Jl. Dr. Rajiman No. 521, Laweyan, Surakarta',
    extensions.ST_SetSRID(extensions.ST_MakePoint(110.793251, -7.571284), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80',
    4.6, 610, NULL, true
  ),
  (
    '10100000-0000-0000-0000-000000000012',
    'Kawasan Jalan Braga',
    'Koridor warisan art-deco paling ikonik di Bandung yang dipenuhi kafe klasik, galeri seni, dan toko roti legendaris.',
    'destination', 'Bandung', 'Jl. Braga, Sumur Bandung, Kota Bandung',
    extensions.ST_SetSRID(extensions.ST_MakePoint(107.609282, -6.917828), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
    4.7, 2340, NULL, true
  ),
  (
    '10100000-0000-0000-0000-000000000013',
    'Tebing Keraton Dago Pakar',
    'Tebing panorama di kawasan Taman Hutan Raya Ir. H. Djuanda dengan hamparan hutan pinus berkabut di pagi hari.',
    'activity', 'Bandung', 'Ciburial, Cimenyan, Kabupaten Bandung',
    extensions.ST_SetSRID(extensions.ST_MakePoint(107.663419, -6.834115), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    4.7, 1410, 17000, true
  ),
  (
    '10100000-0000-0000-0000-000000000014',
    'Campuhan Ridge Walk',
    'Jalur jalan kaki di punggung bukit hijau Ubud yang tenang dengan panorama persawahan dan lembah sungai.',
    'activity', 'Bali', 'Kelusa, Payangan, Ubud, Kabupaten Gianyar, Bali',
    extensions.ST_SetSRID(extensions.ST_MakePoint(115.254784, -8.503611), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
    4.7, 1980, 0, true
  ),
  (
    '10100000-0000-0000-0000-000000000015',
    'Pura Luhur Uluwatu',
    'Pura suci di ujung tebing karang setinggi 70 meter menghadap Samudra Hindia dengan pertunjukan tari Kecak saat senja.',
    'destination', 'Bali', 'Pecatu, Kuta Selatan, Kabupaten Badung, Bali',
    extensions.ST_SetSRID(extensions.ST_MakePoint(115.084915, -8.829143), 4326)::extensions.geography,
    'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1200&q=80',
    4.8, 3670, 50000, true
  )
ON CONFLICT (id) DO NOTHING;

-- 2. Article Tags
INSERT INTO public.article_tags (id, name, slug)
VALUES
  ('20100000-0000-0000-0000-000000000001', 'Wisata Sejarah', 'wisata-sejarah'),
  ('20100000-0000-0000-0000-000000000002', 'Kuliner Khas', 'kuliner-khas'),
  ('20100000-0000-0000-0000-000000000003', 'Angkot & Transport', 'angkot-transport'),
  ('20100000-0000-0000-0000-000000000004', 'Wisata Alam', 'wisata-alam'),
  ('20100000-0000-0000-0000-000000000005', 'Panduan Budget', 'panduan-budget'),
  ('20100000-0000-0000-0000-000000000006', 'Budaya Lokal', 'budaya-lokal')
ON CONFLICT (slug) DO NOTHING;

-- 3. Official Transport Routes
INSERT INTO public.transport_routes (
  id, submitted_by, route_name, transport_type, city, description,
  route_line, stops, fare_from, fare_to, frequency_minutes, is_active, is_verified
)
VALUES
  (
    '30100000-0000-0000-0000-000000000001',
    NULL,
    'Trans Jogja Jalur 1A',
    'bus',
    'Yogyakarta',
    'Koridor utama yang menghubungkan Terminal Prambanan, Bandara Adisutjipto, kawasan Malioboro, dan Stasiun Tugu.',
    extensions.ST_SetSRID(
      extensions.ST_GeomFromText('LINESTRING(110.491467 -7.752021, 110.431700 -7.788100, 110.365839 -7.792784, 110.363214 -7.789123)'),
      4326
    )::extensions.geography,
    '[
      {"name":"Halte Prambanan","location":{"type":"Point","coordinates":[110.491467,-7.752021]},"sequence":1},
      {"name":"Halte Bandara Adisutjipto","location":{"type":"Point","coordinates":[110.431700,-7.788100]},"sequence":2},
      {"name":"Halte Malioboro 1","location":{"type":"Point","coordinates":[110.365839,-7.792784]},"sequence":3},
      {"name":"Halte Stasiun Tugu","location":{"type":"Point","coordinates":[110.363214,-7.789123]},"sequence":4}
    ]'::jsonb,
    3600, 3600, 12, true, true
  ),
  (
    '30100000-0000-0000-0000-000000000002',
    NULL,
    'Batik Solo Trans Koridor 1',
    'bus',
    'Solo',
    'Rute lintas tengah Solo dari kawasan Laweyan menuju Slamet Riyadi, Pasar Gede, hingga Terminal Palur.',
    extensions.ST_SetSRID(
      extensions.ST_GeomFromText('LINESTRING(110.793251 -7.571284, 110.821100 -7.571900, 110.831554 -7.569221)'),
      4326
    )::extensions.geography,
    '[
      {"name":"Halte Laweyan","location":{"type":"Point","coordinates":[110.793251,-7.571284]},"sequence":1},
      {"name":"Halte Gladag","location":{"type":"Point","coordinates":[110.821100,-7.571900]},"sequence":2},
      {"name":"Halte Pasar Gede","location":{"type":"Point","coordinates":[110.831554,-7.569221]},"sequence":3}
    ]'::jsonb,
    3700, 3700, 15, true, true
  ),
  (
    '30100000-0000-0000-0000-000000000003',
    NULL,
    'Trans Metro Pasundan Koridor 2D',
    'bus',
    'Bandung',
    'Penghubung pusat Kota Bandung dari Alun-Alun, kawasan Braga, hingga koridor utara menuju Dago.',
    extensions.ST_SetSRID(
      extensions.ST_GeomFromText('LINESTRING(107.606800 -6.921800, 107.609282 -6.917828, 107.613100 -6.885100)'),
      4326
    )::extensions.geography,
    '[
      {"name":"Halte Alun-Alun Bandung","location":{"type":"Point","coordinates":[107.606800,-6.921800]},"sequence":1},
      {"name":"Halte Braga","location":{"type":"Point","coordinates":[107.609282,-6.917828]},"sequence":2},
      {"name":"Halte Simpang Dago","location":{"type":"Point","coordinates":[107.613100,-6.885100]},"sequence":3}
    ]'::jsonb,
    4900, 4900, 15, true, true
  )
ON CONFLICT (id) DO NOTHING;

-- 4. Editorial System Profile & Starter Travel Guides
INSERT INTO auth.users (
  id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data,
  is_sso_user, is_anonymous, created_at, updated_at
)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'redaksi@kotau.id',
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"username":"redaksi_kotau","full_name":"Redaksi KotaU"}'::jsonb,
  false,
  false,
  now(),
  now()
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, username, full_name, category, bio, location, is_verified)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'redaksi_kotau',
  'Redaksi KotaU',
  'lg',
  'Tim kurasi destinasi, panduan transportasi publik, dan rute perjalanan KotaU.',
  'Yogyakarta, Indonesia',
  true
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.articles (
  id, author_id, title, slug, excerpt, cover_image_url, status, city, cities, content, read_time_minutes, published_at
)
VALUES
  (
    '40100000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'Panduan Naik Trans Jogja & KRL untuk Jelajah Heritage Yogyakarta–Solo',
    'panduan-trans-jogja-krl-heritage-yogyakarta-solo',
    'Cara hemat berpindah antar ikon budaya Yogyakarta dan Solo menggunakan kombinasi KRL dan bus kota resmi.',
    'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1200&q=80',
    'published',
    'Yogyakarta',
    ARRAY['Yogyakarta', 'Solo'],
    '[
      {"id":"b1","type":"paragraph","text":"Mengunjungi dua kota budaya Yogyakarta dan Surakarta dalam satu akhir pekan kini sangat mudah tanpa kendaraan pribadi. KRL Commuter Line menghubungkan Stasiun Tugu dan Stasiun Solo Balapan dalam waktu sekitar satu jam."},
      {"id":"b2","type":"heading","level":2,"text":"Memanfaatkan Trans Jogja Jalur 1A"},
      {"id":"b3","type":"paragraph","text":"Dari Stasiun Tugu maupun Malioboro, Anda dapat langsung menuju Candi Prambanan menggunakan Trans Jogja Jalur 1A dengan tarif terjangkau dan halte yang terintegrasi."}
    ]'::jsonb,
    5,
    now() - interval '7 days'
  ),
  (
    '40100000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001',
    'Rute Pagi Menikmati Fajar Borobudur dan Bukit Menoreh',
    'rute-pagi-fajar-borobudur-bukit-menoreh',
    'Susunan waktu terbaik berangkat dari Yogyakarta menuju Punthuk Setumbu lalu melanjutkan kunjungan ke pelataran Candi Borobudur.',
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
    'published',
    'Magelang',
    ARRAY['Magelang', 'Yogyakarta'],
    '[
      {"id":"b1","type":"paragraph","text":"Mulailah perjalanan pukul 04.00 WIB agar tiba di Punthuk Setumbu sebelum matahari terbit. Kabut pagi di antara puncak Merapi dan Merbabu menjadi latar sempurna bagi siluet Borobudur."},
      {"id":"b2","type":"quote","text":"Sisihkan waktu setidaknya 3 jam di kawasan candi untuk berjalan santai dan membaca panel relief tanpa terburu-buru."}
    ]'::jsonb,
    4,
    now() - interval '4 days'
  ),
  (
    '40100000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000001',
    'Jalan Kaki Santai di Koridor Braga dan Kuliner Klasik Bandung',
    'jalan-kaki-koridor-braga-kuliner-bandung',
    'Menyusuri bangunan art-deco tahun 1920-an di Bandung sambil singgah di toko roti legendaris dan ruang seni lokal.',
    'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
    'published',
    'Bandung',
    ARRAY['Bandung'],
    '[
      {"id":"b1","type":"paragraph","text":"Koridor Jalan Braga paling nyaman dijelajahi dengan berjalan kaki antara pukul 08.00 hingga 11.00 sebelum lalu lintas siang memadat."},
      {"id":"b2","type":"paragraph","text":"Akhiri rute sore Anda menuju kawasan Dago Pakar menggunakan koridor bus kota untuk menikmati udara sejuk hutan pinus."}
    ]'::jsonb,
    4,
    now() - interval '2 days'
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.article_tag_map (article_id, tag_id)
VALUES
  ('40100000-0000-0000-0000-000000000001', '20100000-0000-0000-0000-000000000003'),
  ('40100000-0000-0000-0000-000000000001', '20100000-0000-0000-0000-000000000001'),
  ('40100000-0000-0000-0000-000000000002', '20100000-0000-0000-0000-000000000004'),
  ('40100000-0000-0000-0000-000000000002', '20100000-0000-0000-0000-000000000001'),
  ('40100000-0000-0000-0000-000000000003', '20100000-0000-0000-0000-000000000002'),
  ('40100000-0000-0000-0000-000000000003', '20100000-0000-0000-0000-000000000006')
ON CONFLICT (article_id, tag_id) DO NOTHING;
