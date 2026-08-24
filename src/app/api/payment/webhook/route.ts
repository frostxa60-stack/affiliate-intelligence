import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { payments, users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { verifySignature } from '@/lib/midtrans';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { order_id, status_code, gross_amount, signature_key, transaction_status, payment_type, transaction_id } = body;

    const valid = await verifySignature(order_id, status_code, gross_amount, signature_key);
    if (!valid) return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });

    const [payment] = await db.select().from(payments).where(eq(payments.orderId, order_id)).limit(1);
    if (!payment) return NextResponse.json({ error: 'Payment not found' }, { status: 404 });

    let newStatus: 'paid' | 'failed' | 'expired' | 'pending' = 'pending';
    if (transaction_status === 'settlement' || transaction_status === 'capture') newStatus = 'paid';
    else if (transaction_status === 'cancel' || transaction_status === 'deny') newStatus = 'failed';
    else if (transaction_status === 'expire') newStatus = 'expired';

    await db.update(payments).set({
      status: newStatus,
      paymentType: payment_type,
      transactionId: transaction_id,
      paidAt: newStatus === 'paid' ? new Date() : null,
    }).where(eq(payments.orderId, order_id));

    if (newStatus === 'paid') {
      await db.update(users).set({ plan: 'pro' }).where(eq(users.id, payment.userId));
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}