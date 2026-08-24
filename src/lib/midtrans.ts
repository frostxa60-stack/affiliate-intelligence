import midtransClient from 'midtrans-client';

const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY || '',
  clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
});

export const core = new midtransClient.CoreApi({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY || '',
  clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
});

export async function createTransaction(params: {
  orderId: string;
  grossAmount: number;
  customerName: string;
  customerEmail: string;
}) {
  return snap.createTransaction({
    transaction_details: {
      order_id: params.orderId,
      gross_amount: params.grossAmount,
    },
    customer_details: {
      first_name: params.customerName,
      email: params.customerEmail,
    },
    item_details: [
      {
        id: 'pro-monthly',
        price: params.grossAmount,
        quantity: 1,
        name: 'Affiliate Intelligence - Pro Plan (1 Bulan)',
      },
    ],
    callbacks: {
      finish: `${process.env.NEXTAUTH_URL}/dashboard?upgraded=true`,
      error: `${process.env.NEXTAUTH_URL}/upgrade?status=error`,
      pending: `${process.env.NEXTAUTH_URL}/upgrade?status=pending`,
    },
  });
}

export async function verifySignature(orderId: string, statusCode: string, grossAmount: string, signatureKey: string): Promise<boolean> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY || '';
  const input = `${orderId}${statusCode}${grossAmount}${serverKey}`;
  const crypto = await import('crypto');
  const expected = crypto.createHash('sha512').update(input).digest('hex');
  return expected === signatureKey;
}