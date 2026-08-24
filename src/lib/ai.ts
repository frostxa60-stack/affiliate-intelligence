import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateContentBrief(params: {
  productTitle: string;
  productPrice: number;
  commissionRate: number;
  commissionAmount: number;
  platform: 'shopee' | 'tokopedia' | 'tiktok';
  niche: string;
  targetPlatform: 'tiktok' | 'reels' | 'shorts' | 'shopee_live';
}) {
  const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });

  const platformSpecs = {
    tiktok: 'TikTok Showcase/Video 15-30 detik, format: Hook (0-3s) → Demo/Value (3-20s) → CTA Showcase (20-30s). Bahasa gaul, emoji, trend sound.',
    reels: 'Instagram Reels 15-30 detik, format: Visual hook → Quick demo → CTA link in bio. Estetik, aspirasional, hashtag relevan.',
    shorts: 'YouTube Shorts 15-60 detik, format: Question/hook → Answer/demo → Subscribe CTA. Informatif, SEO-friendly title.',
    shopee_live: 'Shopee Live 3-5 menit talking points: Opening (1 min) → Product demo (2 min) → Flash deal/urgency (1 min) → Closing CTA. Bahasa persuasif, interaksi viewer.',
  };

  const prompt = `Kamu adalah AI content strategist untuk affiliate creator Indonesia.
Niche: ${params.niche}
Produk: ${params.productTitle}
Harga: Rp ${params.productPrice.toLocaleString('id-ID')}
Komisi: ${params.commissionRate}% (Rp ${params.commissionAmount.toLocaleString('id-ID')})
Platform asal: ${params.platform}
Target konten: ${params.targetPlatform}

${platformSpecs[params.targetPlatform]}

Hasilkan JSON dengan struktur:
{
  "brief": {
    "sellingPoint": "1 paragraf selling point utama produk ini untuk niche ${params.niche}",
    "hookAngles": ["3 hook angle berbeda untuk opening video"],
    "keyBenefits": ["3-5 benefit utama yang relevan niche"],
    "objectionHandlers": ["2 objection umum + jawabannya"],
    "cta": "CTA spesifik untuk platform ${params.targetPlatform}"
  },
  "script": {
    "scenes": [
      {"time": "0-3s", "visual": "deskripsi visual", "audio": "narasi/dialog", "textOverlay": "teks di layar"},
      {"time": "3-15s", "visual": "...", "audio": "...", "textOverlay": "..."},
      {"time": "15-30s", "visual": "...", "audio": "...", "textOverlay": "..."}
    ],
    "hashtags": ["5-10 hashtag relevan Indonesia"],
    "caption": "Caption lengkap untuk post",
    "duration": "estimasi durasi detik"
  }
}

Output HANYA JSON valid, tanpa markdown, tanpa penjelasan.`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  
  try {
    return JSON.parse(text);
  } catch {
    // Fallback parsing jika JSON tidak valid
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    throw new Error('Gagal parse AI response');
  }
}

export async function generateProductResearchPrompt(keyword: string, niche: string) {
  const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });
  
  const prompt = `Buatkan 20 ide produk affiliate untuk niche "${niche}" dengan keyword "${keyword}" di Indonesia.
Fokus: produk fisik yang dijual di Shopee/Tokopedia/TikTok Shop.
Output JSON array:
[
  {"category": "kategori", "searchTerms": ["istilah cari 1", "istilah cari 2"], "priceRange": "100000-500000", "targetAudience": "siapa beli"}
]
Hanya JSON, no markdown.`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (jsonMatch) return JSON.parse(jsonMatch[0]);
  return [];
}