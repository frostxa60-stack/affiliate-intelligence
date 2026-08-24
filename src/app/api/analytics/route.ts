import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { contentBriefs, products } from '@/lib/db/schema';
import { eq, sql } from 'drizzle-orm';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = session.user.id;

    const [totals] = await db.select({
      totalBriefs: sql<number>`COUNT(*)`,
    }).from(contentBriefs).where(eq(contentBriefs.userId, userId));

    const byPlatform = await db.select({
      platform: contentBriefs.platform,
      count: sql<number>`COUNT(*)`,
    }).from(contentBriefs).where(eq(contentBriefs.userId, userId)).groupBy(contentBriefs.platform);

    const bySource = await db.select({
      platform: products.platform,
      count: sql<number>`COUNT(*)`,
      avgCommission: sql<number>`AVG(${products.commissionAmount})`,
      totalCommission: sql<number>`SUM(${products.commissionAmount})`,
    }).from(contentBriefs)
      .innerJoin(products, eq(contentBriefs.productId, products.id))
      .where(eq(contentBriefs.userId, userId))
      .groupBy(products.platform);

    const last7Days = await db.select({
      date: sql<string>`strftime('%Y-%m-%d', ${contentBriefs.createdAt}, 'unixepoch')`,
      count: sql<number>`COUNT(*)`,
    }).from(contentBriefs)
      .where(sql`${contentBriefs.userId} = ${userId} AND ${contentBriefs.createdAt} >= unixepoch('now', '-7 days')`)
      .groupBy(sql`strftime('%Y-%m-%d', ${contentBriefs.createdAt}, 'unixepoch')`)
      .orderBy(sql`strftime('%Y-%m-%d', ${contentBriefs.createdAt}, 'unixepoch')`);

    const topProducts = await db.select({
      id: products.id,
      title: products.title,
      platform: products.platform,
      price: products.price,
      commissionAmount: products.commissionAmount,
      url: products.url,
      generates: sql<number>`COUNT(${contentBriefs.id})`,
    }).from(contentBriefs)
      .innerJoin(products, eq(contentBriefs.productId, products.id))
      .where(eq(contentBriefs.userId, userId))
      .groupBy(products.id)
      .orderBy(sql`COUNT(${contentBriefs.id}) DESC`)
      .limit(5);

    const totalCommission = bySource.reduce((sum, r) => sum + (r.totalCommission || 0), 0);
    const avgCommission = bySource.length > 0
      ? bySource.reduce((sum, r) => sum + (r.avgCommission || 0), 0) / bySource.length
      : 0;

    return Response.json({
      totalBriefs: totals?.totalBriefs || 0,
      totalCommission: Math.round(totalCommission),
      avgCommission: Math.round(avgCommission),
      byPlatform,
      bySource,
      last7Days,
      topProducts,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return Response.json({ error: 'Gagal ambil analitik' }, { status: 500 });
  }
}