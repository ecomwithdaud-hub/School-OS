import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureSeeded } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type'); // INCOME | EXPENSE

    const where = type ? { type } : {};
    const transactions = await prisma.financeTransaction.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: transactions });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load ledger' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const { type, title, category = 'General', amount, date, notes } = body;

    if (!type || !['INCOME', 'EXPENSE'].includes(type)) {
      return NextResponse.json({ success: false, error: 'type must be INCOME or EXPENSE' }, { status: 400 });
    }
    if (!title || !amount || Number(amount) <= 0) {
      return NextResponse.json({ success: false, error: 'Valid title and positive amount required' }, { status: 400 });
    }

    const tx = await prisma.financeTransaction.create({
      data: {
        type,
        title,
        category,
        amount: Number(amount),
        date: date || new Date().toISOString().split('T')[0],
        notes: notes || null,
      },
    });

    return NextResponse.json({ success: true, data: tx }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create transaction' },
      { status: 500 }
    );
  }
}
