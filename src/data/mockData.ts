import mock1 from '../assets/images/mock-1.webp';
import mock2 from '../assets/images/mock-2.webp';
import mock3 from '../assets/images/mock-3.webp';
import mock2Large from '../assets/images/mock-2-large.webp';
import type { POIMarker } from '@/types/poi'
import type { Itinerary } from '@/types/itinerary'

export const MOCK_POIS: POIMarker[] = [
  {
    id: 'poi-1',
    name: 'Keraton Yogyakarta',
    category: 'destination',
    location: { type: 'Point', coordinates: [110.3647, -7.8052] },
    rating: 4.8,
    cover_image_url: mock2,
  },
  {
    id: 'poi-2',
    name: 'Gudeg Bu Tjitro',
    category: 'culinary',
    location: { type: 'Point', coordinates: [110.3698, -7.8013] },
    rating: 4.6,
    cover_image_url: mock1,
  },
  {
    id: 'poi-3',
    name: 'Malioboro Street',
    category: 'shopping',
    location: { type: 'Point', coordinates: [110.3647, -7.7931] },
    rating: 4.5,
    cover_image_url: mock3,
  },
  {
    id: 'poi-4',
    name: 'Prambanan Temple',
    category: 'destination',
    location: { type: 'Point', coordinates: [110.4914, -7.7520] },
    rating: 4.9,
    cover_image_url: mock2,
  },
  {
    id: 'poi-5',
    name: 'Candi Borobudur',
    category: 'destination',
    location: { type: 'Point', coordinates: [110.2038, -7.6079] },
    rating: 4.9,
    cover_image_url: mock2,
  },
  {
    id: 'poi-6',
    name: 'Stasiun Tugu',
    category: 'transport',
    location: { type: 'Point', coordinates: [110.3622, -7.7891] },
    rating: 4.3,
    cover_image_url: mock1,
  },
  {
    id: 'poi-7',
    name: 'Hotel Tentrem',
    category: 'accommodation',
    location: { type: 'Point', coordinates: [110.3667, -7.7719] },
    rating: 4.9,
    cover_image_url: mock1,
  },
  {
    id: 'poi-8',
    name: 'Jeep Merapi Lava Tour',
    category: 'activity',
    location: { type: 'Point', coordinates: [110.4358, -7.6056] },
    rating: 4.8,
    cover_image_url: mock2,
  },
  {
    id: 'poi-9',
    name: 'Pasar Beringharjo',
    category: 'shopping',
    location: { type: 'Point', coordinates: [110.3661, -7.7981] },
    rating: 4.5,
    cover_image_url: mock1,
  },
  {
    id: 'poi-10',
    name: 'Sate Klathak Pak Pong',
    category: 'culinary',
    location: { type: 'Point', coordinates: [110.3958, -7.8736] },
    rating: 4.7,
    cover_image_url: mock1,
  },
  {
    id: 'poi-11',
    name: 'Amanjiwo Resort',
    category: 'accommodation',
    location: { type: 'Point', coordinates: [110.1983, -7.6186] },
    rating: 5.0,
    cover_image_url: mock2,
  },
  {
    id: 'poi-12',
    name: 'Rent Car Pak Budi',
    category: 'rental',
    location: { type: 'Point', coordinates: [110.3731, -7.8106] },
    rating: 4.4,
    cover_image_url: mock3,
  },
  {
    id: 'poi-13',
    name: 'Taman Sari',
    category: 'destination',
    location: { type: 'Point', coordinates: [110.3589, -7.8099] },
    rating: 4.7,
    cover_image_url: mock2,
  },
  {
    id: 'poi-14',
    name: 'Kopi Klotok',
    category: 'culinary',
    location: { type: 'Point', coordinates: [110.4144, -7.6433] },
    rating: 4.6,
    cover_image_url: mock2,
  },
  {
    id: 'poi-15',
    name: 'Pantai Parangtritis',
    category: 'destination',
    location: { type: 'Point', coordinates: [110.3241, -8.0263] },
    rating: 4.4,
    cover_image_url: mock1,
  }
]

export const MOCK_ITINERARY: Itinerary = {
  id: 'it-1',
  creator_id: 'mock-user-1',
  title: 'Eksplorasi Budaya & Kuliner Yogyakarta',
  description: 'Perjalanan santai menyusuri sejarah dan menikmati kuliner legendaris Jogja.',
  city: 'Yogyakarta',
  cities: ['Yogyakarta'],
  cover_image_url: mock2Large,
  visibility: 'private',
  edit_token: null,
  duration_days: 2,
  tags: ['Budaya', 'Kuliner', 'Santai'],
  like_count: 142,
  view_count: 1530,
  embedded_in_articles: [],
  last_edited_at: '2026-07-01T10:00:00Z',
  created_at: '2026-06-25T08:30:00Z',
  updated_at: '2026-07-01T10:00:00Z',
  days: [
    {
      id: 'day-1',
      itinerary_id: 'it-1',
      day_number: 1,
      title: 'Jelajah Pusat Kota',
      date: '2026-08-15',
      created_at: '2026-06-25T08:30:00Z',
      updated_at: '2026-07-01T10:00:00Z',
      route_line: {
        type: 'LineString',
        coordinates: [
          [110.3647, -7.8052], // Keraton
          [110.3589, -7.8099], // Taman Sari
          [110.3698, -7.8013], // Gudeg
        ]
      },
      items: [
        {
          id: 'item-1',
          day_id: 'day-1',
          position: 1,
          poi_id: 'poi-1',
          poi_snapshot: MOCK_POIS[0],
          title: 'Keraton Yogyakarta',
          category: 'destination',
          description: 'Melihat koleksi sejarah dan belajar budaya keraton.',
          duration_minutes: 120,
          start_time: '09:00',
          transit_to_next: {
            mode: 'walking',
            duration_minutes: 15,
            listing_id: null,
            transport_route_id: null,
            notes: 'Jalan kaki santai melewati alun-alun.'
          },
          created_at: '2026-06-25T08:30:00Z',
          updated_at: '2026-06-25T08:30:00Z',
        },
        {
          id: 'item-2',
          day_id: 'day-1',
          position: 2,
          poi_id: 'poi-13',
          poi_snapshot: MOCK_POIS[12], // Taman Sari
          title: 'Taman Sari',
          category: 'destination',
          description: 'Hunting foto di pemandian putri raja.',
          duration_minutes: 90,
          start_time: '11:15',
          transit_to_next: {
            mode: 'ojek',
            duration_minutes: 10,
            listing_id: null,
            transport_route_id: null,
            notes: null
          },
          created_at: '2026-06-25T08:35:00Z',
          updated_at: '2026-06-25T08:35:00Z',
        },
        {
          id: 'item-3',
          day_id: 'day-1',
          position: 3,
          poi_id: 'poi-2',
          poi_snapshot: MOCK_POIS[1], // Gudeg
          title: 'Makan Siang Gudeg Bu Tjitro',
          category: 'culinary',
          description: 'Makan siang gudeg kendil khas Jogja.',
          duration_minutes: 60,
          start_time: '13:00',
          transit_to_next: null,
          created_at: '2026-06-25T08:40:00Z',
          updated_at: '2026-06-25T08:40:00Z',
        }
      ]
    },
    {
      id: 'day-2',
      itinerary_id: 'it-1',
      day_number: 2,
      title: 'Sejarah & Kopi',
      date: '2026-08-16',
      created_at: '2026-06-25T08:30:00Z',
      updated_at: '2026-07-01T10:00:00Z',
      route_line: null,
      items: [
        {
          id: 'item-4',
          day_id: 'day-2',
          position: 1,
          poi_id: 'poi-4',
          poi_snapshot: MOCK_POIS[3], // Prambanan
          title: 'Candi Prambanan',
          category: 'destination',
          description: 'Eksplorasi candi Hindu terbesar.',
          duration_minutes: 150,
          start_time: '08:00',
          transit_to_next: {
            mode: 'car',
            duration_minutes: 30,
            listing_id: null,
            transport_route_id: null,
            notes: null
          },
          created_at: '2026-06-25T08:45:00Z',
          updated_at: '2026-06-25T08:45:00Z',
        },
        {
          id: 'item-5',
          day_id: 'day-2',
          position: 2,
          poi_id: 'poi-14',
          poi_snapshot: MOCK_POIS[13], // Kopi Klotok
          title: 'Ngopi di Kopi Klotok',
          category: 'culinary',
          description: 'Kopi hitam, pisang goreng, dan lodeh di pinggir sawah.',
          duration_minutes: 90,
          start_time: '11:00',
          transit_to_next: null,
          created_at: '2026-06-25T08:50:00Z',
          updated_at: '2026-06-25T08:50:00Z',
        }
      ]
    }
  ]
}
