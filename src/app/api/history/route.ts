import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { contentBriefs, products } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const briefs = await db.select({
      id: contentBriefs.id,
      platform: contentBriefs.platform,
      createdAt: contentBriefs.createdAt,
      brief: contentBriefs.brief,
      script: contentBriefs.script,
      product: {
        title: products.title,
        platform: products.platform,
        price: products.price,
        commissionAmount: products.commissionAmount,
        url: products.url,
      },
    })
      .from(contentBriefs)
      .innerJoin(products, eq(contentBriefs.productId, products.id))
      .where(eq(contentBriefs.userId, session.user.id))
      .orderBy(desc(contentBriefs.createdAt))
      .limit(100);

    return Response.json({ history: briefs });
  } catch (error) {
    console.error('History fetch error:', error);
    return Response.json({ error: 'Gagal ambil riwayat' }, { status: 500 });
  }
}