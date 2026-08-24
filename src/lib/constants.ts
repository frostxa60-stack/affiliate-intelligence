export const NICHES = [
  'Fashion Wanita',
  'Fashion Pria', 
  'Beauty & Skincare',
  'Makeup',
  'Electronics & Gadget',
  'Home & Living',
  'Kesehatan & Wellness',
  'Makanan & Minuman',
  'Bayi & Anak',
  'Olahraga & Outdoor',
  'Otomotif',
  'Hobi & Koleksi',
  'Buku & Alat Tulis',
  'Mainan & Game',
  'Perawatan Hewan',
] as const;

export const PLATFORMS = [
  { id: 'shopee', name: 'Shopee', color: '#EE4D2D', icon: '🛒' },
  { id: 'tokopedia', name: 'Tokopedia', color: '#00AA55', icon: '🛍️' },
  { id: 'tiktok', name: 'TikTok Shop', color: '#000000', icon: '🎵' },
] as const;

export const TARGET_PLATFORMS = [
  { id: 'tiktok', name: 'TikTok', desc: 'Video 15-30s, Showcase', icon: '🎵' },
  { id: 'reels', name: 'Instagram Reels', desc: 'Video 15-30s, Estetik', icon: '📸' },
  { id: 'shorts', name: 'YouTube Shorts', desc: 'Video 15-60s, Edukatif', icon: '▶️' },
  { id: 'shopee_live', name: 'Shopee Live', desc: 'Live 3-5 menit, Flash Deal', icon: '🔴' },
] as const;