import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { contentBriefs, products, users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { generateContentBrief } from '@/lib/ai';

const LIMITS = { free: { research: 5, generate: 3 }, pro: { research: 999, generate: 999 } };

async function checkAndIncrementUsage(userId: string, type: 'research' | 'generate') {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return { allowed: false, error: 'User tidak ditemukan' };

  const limit = LIMITS[user.plan][type];
  const used = type === 'research' ? user.researchUsed : user.generateUsed;
  if (used >= limit) return { allowed: false, error: `Limit ${type} bulanan tercapai (${limit}). Upgrade ke Pro untuk unlimited.` };

  await db.update(users).set({ [type === 'research' ? 'researchUsed' : 'generateUsed']: used + 1 }).where(eq(users.id, userId));
  return { allowed: true };
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { productId, targetPlatform } = await req.json();
    if (!productId || !targetPlatform) return NextResponse.json({ error: 'Product ID dan target platform wajib' }, { status: 400 });

    const usage = await checkAndIncrementUsage(session.user.id, 'generate');
    if (!usage.allowed) return NextResponse.json({ error: usage.error }, { status: 429 });

    const [product] = await db.select().from(products).where(eq(products.id, productId)).limit(1);
    if (!product) return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });

    const niche = 'general';
    const result = await generateContentBrief({
      productTitle: product.title,
      productPrice: product.price,
      commissionRate: product.commissionRate * 100,
      commissionAmount: product.commissionAmount,
      platform: product.platform,
      niche,
      targetPlatform,
    });

    const [brief] = await db.insert(contentBriefs).values({
      userId: session.user.id,
      productId,
      platform: targetPlatform,
      brief: result.brief,
      script: result.script,
    }).returning();

    return NextResponse.json({ brief: result, id: brief.id });
  } catch (error) {
    console.error('Generate error:', error);
    return NextResponse.json({ error: 'Gagal generate konten' }, { status: 500 });
  }
}