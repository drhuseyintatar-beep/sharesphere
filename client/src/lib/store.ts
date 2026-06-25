// ShareSphere — Mock Data Store
// Simulates Firebase Firestore data structures

export interface User {
  uid: string;
  name: string;
  email: string;
  avatar: string;
  created_at: string;
}

export interface Photo {
  photo_id: string;
  storage_url: string;
  thumbnail_url: string;
  uploaded_by: string;
  uploaded_at: string;
  ai_tags: string[];
  aesthetic_score: number;
  likes: number;
  liked_by: string[];
}

export interface Message {
  message_id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar: string;
  message_type: 'text' | 'image';
  content: string;
  timestamp: string;
  reactions?: { emoji: string; count: number }[];
}

export interface Event {
  event_id: string;
  event_name: string;
  event_description: string;
  created_by: string;
  members: string[];
  member_details: { uid: string; name: string; avatar: string }[];
  created_at: string;
  location?: string;
  cover_image: string;
  photo_count: number;
  message_count: number;
  qr_code_url: string;
  deep_link: string;
}

export const MOCK_USERS: User[] = [
  { uid: 'u1', name: 'Dr. Hüseyin TATAR', email: 'huseyintatar@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=huseyintatar', created_at: '2024-01-15' },
  { uid: 'u2', name: 'Ayşe Kaya', email: 'ayse@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ayse', created_at: '2024-01-16' },
  { uid: 'u3', name: 'Mehmet Demir', email: 'mehmet@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mehmet', created_at: '2024-01-17' },
  { uid: 'u4', name: 'Zeynep Arslan', email: 'zeynep@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zeynep', created_at: '2024-01-18' },
  { uid: 'u5', name: 'Can Yılmaz', email: 'can@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=can', created_at: '2024-01-19' },
];

export const PHOTO_URLS = [
  'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=400&h=500&fit=crop',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=500&fit=crop',
  'https://images.unsplash.com/photo-1504680177321-2e6a879aac86?w=600&h=400&fit=crop',
];

export const AI_TAGS_POOL = [
  'eğlence', 'müzik', 'festival', 'arkadaşlar', 'gece', 'dans', 'sahne',
  'doğa', 'manzara', 'gün batımı', 'plaj', 'deniz', 'dağ', 'orman',
  'yemek', 'kutlama', 'parti', 'aile', 'anı', 'seyahat', 'macera',
  'spor', 'konsert', 'şehir', 'sokak', 'mimari', 'sanat', 'fotoğraf'
];

function randomTags(): string[] {
  const shuffled = [...AI_TAGS_POOL].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.floor(Math.random() * 4) + 2);
}

export const MOCK_PHOTOS: Photo[] = PHOTO_URLS.map((url, i) => ({
  photo_id: `p${i + 1}`,
  storage_url: url,
  thumbnail_url: url,
  uploaded_by: MOCK_USERS[i % MOCK_USERS.length].uid,
  uploaded_at: new Date(Date.now() - i * 3600000 * 2).toISOString(),
  ai_tags: randomTags(),
  aesthetic_score: 0.5 + Math.random() * 0.5,
  likes: Math.floor(Math.random() * 20),
  liked_by: [],
}));

export const MOCK_MESSAGES: Message[] = [
  {
    message_id: 'm1',
    sender_id: 'u2',
    sender_name: 'Ayşe Kaya',
    sender_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ayse',
    message_type: 'text',
    content: 'Harika bir etkinlikti! Fotoğrafları yükledim 🎉',
    timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
    reactions: [{ emoji: '❤️', count: 3 }, { emoji: '🎉', count: 2 }],
  },
  {
    message_id: 'm2',
    sender_id: 'u3',
    sender_name: 'Mehmet Demir',
    sender_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mehmet',
    message_type: 'text',
    content: 'Hesabı nasıl böleceğiz? Toplam 450 TL oldu sanırım',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    message_id: 'm3',
    sender_id: 'u4',
    sender_name: 'Zeynep Arslan',
    sender_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zeynep',
    message_type: 'text',
    content: 'Bir sonraki buluşma için tarih belirleyelim mi?',
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
  {
    message_id: 'm4',
    sender_id: 'u1',
    sender_name: 'Dr. Hüseyin TATAR',
    sender_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=huseyintatar',
    message_type: 'text',
    content: 'Cumartesi akşamı uygun musunuz?',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    message_id: 'm5',
    sender_id: 'u5',
    sender_name: 'Can Yılmaz',
    sender_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=can',
    message_type: 'text',
    content: 'Konumumuzu paylaşalım, bazı arkadaşlar kayboldu 😄',
    timestamp: new Date(Date.now() - 900000).toISOString(),
  },
];

export const MOCK_EVENTS: Event[] = [
  {
    event_id: 'e1',
    event_name: 'Yaz Festivali 2025',
    event_description: 'Bodrum\'da muhteşem yaz festivali anıları',
    created_by: 'u1',
    members: ['u1', 'u2', 'u3', 'u4', 'u5'],
    member_details: MOCK_USERS,
    created_at: '2025-07-15',
    location: 'Bodrum, Muğla',
    cover_image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&h=400&fit=crop',
    photo_count: 48,
    message_count: 127,
    qr_code_url: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=sharesphere://join/e1',
    deep_link: 'sharesphere://join/e1',
  },
  {
    event_id: 'e2',
    event_name: 'Doğum Günü Partisi',
    event_description: 'Ayşe\'nin 30. yaş günü kutlaması',
    created_by: 'u2',
    members: ['u1', 'u2', 'u3'],
    member_details: MOCK_USERS.slice(0, 3),
    created_at: '2025-08-20',
    location: 'İstanbul, Beşiktaş',
    cover_image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&h=400&fit=crop',
    photo_count: 23,
    message_count: 56,
    qr_code_url: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=sharesphere://join/e2',
    deep_link: 'sharesphere://join/e2',
  },
  {
    event_id: 'e3',
    event_name: 'Dağ Yürüyüşü',
    event_description: 'Uludağ\'da hafta sonu kaçamağı',
    created_by: 'u3',
    members: ['u1', 'u3', 'u5'],
    member_details: [MOCK_USERS[0], MOCK_USERS[2], MOCK_USERS[4]],
    created_at: '2025-09-05',
    location: 'Uludağ, Bursa',
    cover_image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop',
    photo_count: 67,
    message_count: 89,
    qr_code_url: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=sharesphere://join/e3',
    deep_link: 'sharesphere://join/e3',
  },
  {
    event_id: 'e4',
    event_name: 'Konser Gecesi',
    event_description: 'Zorlu PSM\'de unutulmaz bir gece',
    created_by: 'u4',
    members: ['u1', 'u2', 'u4'],
    member_details: [MOCK_USERS[0], MOCK_USERS[1], MOCK_USERS[3]],
    created_at: '2025-10-12',
    location: 'İstanbul, Zorlu PSM',
    cover_image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&h=400&fit=crop',
    photo_count: 31,
    message_count: 44,
    qr_code_url: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=sharesphere://join/e4',
    deep_link: 'sharesphere://join/e4',
  },
];

export function formatTime(isoString: string | { seconds: number; nanoseconds: number } | null | undefined): string {
  if (!isoString) return 'Az önce';
  // Handle Firestore Timestamp object
  const date = typeof isoString === 'object' && 'seconds' in isoString
    ? new Date(isoString.seconds * 1000)
    : new Date(isoString as string);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return 'Az önce';
  if (minutes < 60) return `${minutes}d önce`;
  if (hours < 24) return `${hours}s önce`;
  if (days < 7) return `${days}g önce`;
  return date.toLocaleDateString('tr-TR');
}

export function formatTimeShort(isoString: string | { seconds: number; nanoseconds: number } | null | undefined): string {
  if (!isoString) return '--:--';
  const date = typeof isoString === 'object' && 'seconds' in isoString
    ? new Date(isoString.seconds * 1000)
    : new Date(isoString as string);
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}
