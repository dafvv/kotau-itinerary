export interface AttachedItinerary {
  id: string
  title: string
  destinationCount: number
  duration: string
  city: string
}

export interface FeedComment {
  id: string
  author_name: string
  author_handle: string
  author_avatar?: string
  content: string
  created_at: string
}

export interface FeedPost {
  id: string
  author_id: string
  author_name: string
  author_handle: string
  author_avatar?: string
  author_city: string
  time_ago: string
  is_following: boolean
  caption: string
  image_url?: string
  attached_itinerary?: AttachedItinerary
  like_count: number
  is_liked: boolean
  comment_count: number
  comments: FeedComment[]
  created_at: string
  category_tag?: 'itinerary' | 'poi' | 'general'
}

export interface TrendingTopic {
  id: string
  tag: string
  posts_count: string
}

export interface RecommendedUser {
  id: string
  name: string
  handle: string
  role: string
  avatar?: string
  is_following: boolean
}

export const INITIAL_TRENDING_TOPICS: TrendingTopic[] = [
  { id: '1', tag: '#BorobudurSunrise', posts_count: '1.4k posts' },
  { id: '2', tag: '#KulinerBragaBandung', posts_count: '920 posts' },
  { id: '3', tag: '#RuteAngkotSolo', posts_count: '480 posts' },
  { id: '4', tag: '#SurabayaHeritage', posts_count: '310 posts' },
]

export const INITIAL_RECOMMENDED_USERS: RecommendedUser[] = [
  {
    id: 'u-1',
    name: 'Siti Rahma',
    handle: '@sitiguide',
    role: 'Local Community',
    is_following: false,
  },
  {
    id: 'u-2',
    name: 'Dimas Anggara',
    handle: '@dimasexplore',
    role: 'Traveler',
    is_following: false,
  },
  {
    id: 'u-3',
    name: 'Budi Santoso',
    handle: '@buditravel',
    role: 'Local Guide',
    is_following: true,
  },
]

export const INITIAL_FEED_POSTS: FeedPost[] = [
  {
    id: 'post-1',
    author_id: 'user-ahmad',
    author_name: 'Ahmad Fauzi',
    author_handle: '@ahmadtraveler',
    author_city: 'Magelang',
    time_ago: '2 jam yang lalu',
    is_following: false,
    caption:
      'Akhirnya kesampaian sunrise di Punthuk Setumbu! Kabut tipis di atas Candi Borobudur magis banget. Rute lengkap 2 harinya udah aku share di itinerary bawah ini ya:',
    image_url:
      'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1000&q=80',
    attached_itinerary: {
      id: 'it-magelang-1',
      title: 'Magelang Sunrise & Heritage 2D1N (4 Destinasi)',
      destinationCount: 4,
      duration: '2 Hari',
      city: 'Magelang',
    },
    like_count: 248,
    is_liked: false,
    comment_count: 34,
    comments: [
      {
        id: 'c-1',
        author_name: 'Dewi Lestari',
        author_handle: '@dewilestari',
        content: 'Bagus banget fotonya kak! Tiket masuk Punthuk Setumbu berapa ya sekarang?',
        created_at: '1 jam yang lalu',
      },
      {
        id: 'c-2',
        author_name: 'Ahmad Fauzi',
        author_handle: '@ahmadtraveler',
        content: '@dewilestari Terakhir 20rb per orang kak, parkir motor 3rb.',
        created_at: '45 menit yang lalu',
      },
    ],
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    category_tag: 'itinerary',
  },
  {
    id: 'post-2',
    author_id: 'user-budi',
    author_name: 'Budi Santoso',
    author_handle: '@buditravel',
    author_city: 'Bandung',
    time_ago: '5 jam yang lalu',
    is_following: true,
    caption:
      'Hunting kuliner legendaris di sepanjang Jalan Braga & Cibadak malam ini. Roti gempol & ronde alketinya wajib masuk bucket list kalau ke Bandung!',
    image_url:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80',
    attached_itinerary: {
      id: 'it-bandung-1',
      title: 'Bandung Kuliner & Art Space 2D1N',
      destinationCount: 8,
      duration: '2 Hari',
      city: 'Bandung',
    },
    like_count: 182,
    is_liked: true,
    comment_count: 19,
    comments: [
      {
        id: 'c-3',
        author_name: 'Rian Pratama',
        author_handle: '@rianp',
        content: 'Ronde alketi no debat, jahenya nendang poll!',
        created_at: '3 jam yang lalu',
      },
    ],
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    category_tag: 'itinerary',
  },
  {
    id: 'post-3',
    author_id: 'user-siti',
    author_name: 'Siti Rahma',
    author_handle: '@sitiguide',
    author_city: 'Surabaya',
    time_ago: '1 hari yang lalu',
    is_following: false,
    caption:
      'Check-in di kawasan Kota Tua Surabaya setelah revitalisasi. Gedung-gedung kolonialnya makin rapi dan ramah pejalan kaki. Banyak spot foto estetik!',
    image_url:
      'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1000&q=80',
    like_count: 310,
    is_liked: false,
    comment_count: 42,
    comments: [],
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    category_tag: 'poi',
  },
]
