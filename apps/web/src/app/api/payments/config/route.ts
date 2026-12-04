import { NextResponse } from 'next/server';
import { getPaymentOptions } from '@/lib/payments';

export const dynamic = 'force-dynamic';

// Public config for the fee pay page: which payment methods the school has
// actually configured (JazzCash / Easypaisa / bank transfer). Account
// numbers shown here are the school's receiving accounts, meant to be seen
// by parents. Nothing secret is returned.
export async function GET() {
  return NextResponse.json({
    success: true,
    data: { currency: 'PKR', methods: getPaymentOptions() },
  });
}
