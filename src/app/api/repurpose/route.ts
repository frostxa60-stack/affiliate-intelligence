import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { contentBriefs, products } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { generateContentBrief } from '@/lib/ai';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { briefId, targetPlatform } = await req.json();
    if (!briefId || !targetPlatform) {
      return NextResponse.json({ error: 'briefId dan targetPlatform wajib' }, { status: 400 });
    }

    // Fetch existing brief
    const [brief] = await db.select().from(contentBriefs).where(eq(contentBriefs.id, briefId)).limit(1);
    if (!brief) {
      return NextResponse.json({ error: 'Brief tidak ditemukan' }, { status: 404 });
    }

    // Verify ownership
    if (brief.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Fetch product
    const [product] = await db.select().from(products).where(eq(products.id, brief.productId)).limit(1);
    if (!product) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }

    // Generate new script with target platform
    const niche = 'general'; // Could derive from user profile later
    const result = await generateContentBrief({
      productTitle: product.title,
      productPrice: product.price,
      commissionRate: product.commissionRate * 100,
      commissionAmount: product.commissionAmount,
      platform: product.platform,
      niche,
      targetPlatform,
    });

    return NextResponse.json({ script: result.script });
  } catch (error) {
    console.error('Repurpose error:', error);
    return NextResponse.json({ error: 'Gagal repurpose konten' }, { status: 500 });
  }
}