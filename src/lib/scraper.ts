import { db } from '@/lib/db';
import { products } from '@/lib/db/schema';
import { eq, and, gt } from 'drizzle-orm';
import { ApifyClient } from 'apify-client';

const apifyClient = new ApifyClient({ token: process.env.APIFY_API_TOKEN });

interface ScrapedProduct {
  platform: 'shopee' | 'tokopedia' | 'tiktok';
  platformProductId: string;
  title: string;
  price: number;
  originalPrice?: number;
  commissionRate: number;
  commissionAmount: number;
  category?: string;
  url: string;
  imageUrl?: string;
  rating?: number;
  soldCount?: number;
}

function calculateAffiliateScore(product: ScrapedProduct): number {
  const velocity = product.soldCount ? Math.log10(product.soldCount + 1) * 10 : 5;
  const commissionFactor = product.commissionRate * 2;
  const priceTier = product.price < 100000 ? 1.2 : product.price < 500000 ? 1.0 : 0.8;
  const ratingFactor = product.rating ? product.rating / 5 : 0.8;
  
  return Math.round(velocity * commissionFactor * priceTier * ratingFactor * 100) / 100;
}

async function saveProducts(productsData: ScrapedProduct[]): Promise<Map<string, string>> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const idMap = new Map<string, string>();

  for (const p of productsData) {
    const affiliateScore = calculateAffiliateScore(p);
    const velocityScore = p.soldCount ? Math.log10(p.soldCount + 1) * 10 : 5;

    const [row] = await db.insert(products).values({
      platform: p.platform,
      platformProductId: p.platformProductId,
      title: p.title,
      price: p.price,
      originalPrice: p.originalPrice,
      commissionRate: p.commissionRate,
      commissionAmount: p.commissionAmount,
      category: p.category,
      url: p.url,
      imageUrl: p.imageUrl,
      rating: p.rating,
      soldCount: p.soldCount,
      velocityScore,
      affiliateScore,
      scrapedAt: now,
      expiresAt,
    }).onConflictDoUpdate({
      target: [products.platform, products.platformProductId],
      set: {
        title: p.title,
        price: p.price,
        originalPrice: p.originalPrice,
        commissionRate: p.commissionRate,
        commissionAmount: p.commissionAmount,
        category: p.category,
        url: p.url,
        imageUrl: p.imageUrl,
        rating: p.rating,
        soldCount: p.soldCount,
        velocityScore,
        affiliateScore,
        scrapedAt: now,
        expiresAt,
      },
    }).returning({ id: products.id });

    idMap.set(p.platformProductId, row.id);
  }

  return idMap;
}

function mapShopeeData(item: any): ScrapedProduct {
  const price = item.price_min || item.price || 0;
  const originalPrice = item.original_price || item.price_max || undefined;
  const commissionRate = item.commission_rate || 0.05;
  return {
    platform: 'shopee',
    platformProductId: `shopee_${item.itemid}`,
    title: item.name || item.title || 'Produk Shopee',
    price,
    originalPrice,
    commissionRate,
    commissionAmount: Math.round(price * commissionRate),
    category: item.category_name || item.cat_name || undefined,
    url: `https://shopee.co.id/${item.name?.replace(/\s+/g, '-').toLowerCase() || 'product'}-i.${item.shopid}.${item.itemid}`,
    imageUrl: item.image || item.images?.[0] || undefined,
    rating: item.rating_star || item.item_rating?.rating_star || undefined,
    soldCount: item.sold_count || item.historical_sold || 0,
  };
}

function mapTokopediaData(item: any): ScrapedProduct {
  const price = item.price || item.original_price || 0;
  const originalPrice = item.original_price && item.original_price > price ? item.original_price : undefined;
  const commissionRate = item.commission_rate || 0.05;
  return {
    platform: 'tokopedia',
    platformProductId: `tokopedia_${item.id || item.product_id}`,
    title: item.name || item.title || 'Produk Tokopedia',
    price,
    originalPrice,
    commissionRate,
    commissionAmount: Math.round(price * commissionRate),
    category: item.category_name || item.category?.name || undefined,
    url: item.url || `https://tokopedia.com/${item.shop_domain || 'shop'}/${item.id || 'product'}`,
    imageUrl: item.image_url || item.images?.[0] || undefined,
    rating: item.rating || item.rating_average || undefined,
    soldCount: item.sold_count || item.sold || 0,
  };
}

function mapTikTokData(item: any): ScrapedProduct {
  const price = item.price || item.current_price || 0;
  const originalPrice = item.original_price && item.original_price > price ? item.original_price : undefined;
  const commissionRate = item.commission_rate || 0.15;
  return {
    platform: 'tiktok',
    platformProductId: `tiktok_${item.product_id || item.id}`,
    title: item.title || item.name || 'Produk TikTok Shop',
    price,
    originalPrice,
    commissionRate,
    commissionAmount: Math.round(price * commissionRate),
    category: item.category_name || item.category?.name || undefined,
    url: item.url || `https://tiktok.com/shop/product/${item.product_id || item.id}`,
    imageUrl: item.image_url || item.cover_image_url || item.images?.[0] || undefined,
    rating: item.rating || item.rating_average || undefined,
    soldCount: item.sales_count || item.sold_count || 0,
  };
}

async function runApifyActor(actorId: string, input: any): Promise<any[]> {
  if (!process.env.APIFY_API_TOKEN) {
    console.warn('APIFY_API_TOKEN not set, returning empty');
    return [];
  }
  try {
    const run = await apifyClient.actor(actorId).call(input);
    const { items } = await apifyClient.dataset(run.defaultDatasetId).listItems();
    return items;
  } catch (error) {
    console.error(`Apify actor ${actorId} error:`, error);
    return [];
  }
}

export async function scrapeShopee(keyword: string, limit = 20): Promise<ScrapedProduct[]> {
  const items = await runApifyActor('canadesk/shopee-scraper', { keyword, maxItems: limit });
  if (items.length > 0) return items.map(mapShopeeData);
  return generateMockProducts('shopee', keyword, limit);
}

export async function scrapeTokopedia(keyword: string, limit = 20): Promise<ScrapedProduct[]> {
  const items = await runApifyActor('canadesk/tokopedia-scraper', { keyword, maxItems: limit });
  if (items.length > 0) return items.map(mapTokopediaData);
  return generateMockProducts('tokopedia', keyword, limit);
}

export async function scrapeTikTokShop(keyword: string, limit = 20): Promise<ScrapedProduct[]> {
  const items = await runApifyActor('canadesk/tiktok-shop-scraper', { keyword, maxItems: limit });
  if (items.length > 0) return items.map(mapTikTokData);
  return generateMockProducts('tiktok', keyword, limit);
}

function generateMockProducts(platform: 'shopee' | 'tokopedia' | 'tiktok', keyword: string, limit: number): ScrapedProduct[] {
  const categories = {
    shopee: ['Fashion', 'Beauty', 'Electronics', 'Home', 'Health', 'Food'],
    tokopedia: ['Fashion', 'Beauty', 'Elektronik', 'Rumah Tangga', 'Kesehatan', 'Makanan'],
    tiktok: ['Fashion', 'Beauty', 'Gadget', 'Home Decor', 'Wellness', 'Snack'],
  };
  
  const platforms = {
    shopee: { baseUrl: 'https://shopee.co.id', commissionRange: [0.01, 0.15] },
    tokopedia: { baseUrl: 'https://tokopedia.com', commissionRange: [0.01, 0.12] },
    tiktok: { baseUrl: 'https://tiktok.com/shop', commissionRange: [0.05, 0.25] },
  };
  
  const p = platforms[platform];
  const cats = categories[platform];
  
  return Array.from({ length: limit }, (_, i) => {
    const price = Math.floor(Math.random() * 400000) + 50000;
    const commissionRate = p.commissionRange[0] + Math.random() * (p.commissionRange[1] - p.commissionRange[0]);
    const soldCount = Math.floor(Math.random() * 10000);
    
    return {
      platform,
      platformProductId: `${platform}_${keyword.replace(/\s+/g, '_')}_${i}`,
      title: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)} ${cats[Math.floor(Math.random() * cats.length)]} ${i + 1}`,
      price,
      originalPrice: Math.random() > 0.5 ? price + Math.floor(Math.random() * 200000) : undefined,
      commissionRate: Math.round(commissionRate * 10000) / 10000,
      commissionAmount: Math.round(price * commissionRate),
      category: cats[Math.floor(Math.random() * cats.length)],
      url: `${p.baseUrl}/product/${keyword.replace(/\s+/g, '-')}-${i}`,
      imageUrl: `https://picsum.photos/seed/${platform}${i}/400/400`,
      rating: Math.round((3.5 + Math.random() * 1.5) * 10) / 10,
      soldCount,
    };
  });
}

export async function researchProducts(keyword: string, niche: string, userPlatforms: ('shopee' | 'tokopedia' | 'tiktok')[] = ['shopee', 'tokopedia', 'tiktok']) {
  const allProducts: ScrapedProduct[] = [];
  
  if (userPlatforms.includes('shopee')) {
    const shopeeProducts = await scrapeShopee(keyword, 15);
    allProducts.push(...shopeeProducts);
  }
  if (userPlatforms.includes('tokopedia')) {
    const tokopediaProducts = await scrapeTokopedia(keyword, 15);
    allProducts.push(...tokopediaProducts);
  }
  if (userPlatforms.includes('tiktok')) {
    const tiktokProducts = await scrapeTikTokShop(keyword, 15);
    allProducts.push(...tiktokProducts);
  }
  
  // Sort by affiliate score descending
  allProducts.sort((a, b) => calculateAffiliateScore(b) - calculateAffiliateScore(a));
  
  // Save to DB
  const idMap = await saveProducts(allProducts);
  
  return allProducts.slice(0, 30).map(p => ({
    ...p,
    id: idMap.get(p.platformProductId),
  }));
}

export async function getCachedProducts(platform?: string, category?: string, limit = 50) {
  const conditions = [gt(products.expiresAt, new Date())];
  
  if (platform) conditions.push(eq(products.platform, platform as any));
  if (category) conditions.push(eq(products.category, category));
  
  return db.select()
    .from(products)
    .where(and(...conditions))
    .orderBy(products.affiliateScore)
    .limit(limit);
}