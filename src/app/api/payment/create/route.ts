import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { payments, users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { createId } from '@paralleldrive/cuid2';
import { createTransaction } from '@/lib/midtrans';

const PRO_PRICE = 150000;

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
    if (!user) return NextResponse.json({ error: 'User tidak ditemukan' }, { status: 404 });
    if (user.plan === 'pro') return NextResponse.json({ error: 'Sudah Pro' }, { status: 400 });

    const orderId = `AI-${createId()}`;
    const transaction = await createTransaction({
      orderId,
      grossAmount: PRO_PRICE,
      customerName: user.email.split('@')[0],
      customerEmail: user.email,
    });

    await db.insert(payments).values({
      userId: user.id,
      orderId,
      amount: PRO_PRICE,
      status: 'pending',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    return NextResponse.json({ token: transaction.token, orderId });
  } catch (error) {
    console.error('Payment create error:', error);
    return NextResponse.json({ error: 'Gagal membuat transaksi' }, { status: 500 });
  }
}