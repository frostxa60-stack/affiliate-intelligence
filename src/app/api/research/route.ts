import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { researchProducts } from '@/lib/scraper';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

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

    const { keyword } = await req.json();
    if (!keyword || keyword.trim().length < 2) return NextResponse.json({ error: 'Keyword minimal 2 karakter' }, { status: 400 });

    const usage = await checkAndIncrementUsage(session.user.id, 'research');
    if (!usage.allowed) return NextResponse.json({ error: usage.error }, { status: 429 });

    const niche = 'general';
    const products = await researchProducts(keyword.trim(), niche);
    return NextResponse.json({ products });
  } catch (error) {
    console.error('Research error:', error);
    return NextResponse.json({ error: 'Gagal riset produk' }, { status: 500 });
  }
}