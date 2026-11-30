import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureSeeded } from '@/lib/prisma';
import { FeesModule } from '@/modules/fees';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const invoiceId = searchParams.get('invoiceId');

    if (!invoiceId) {
      return NextResponse.json({ success: false, error: 'invoiceId is required' }, { status: 400 });
    }

    const invoice = await prisma.feeInvoice.findFirst({
      where: {
        OR: [{ id: invoiceId }, { invoiceNumber: invoiceId }],
      },
    });

    if (!invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: { ...invoice, class: invoice.className },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const { invoiceId, paymentMode = 'UPI', transactionRef } = body;

    if (!invoiceId) {
      return NextResponse.json({ success: false, error: 'invoiceId is required' }, { status: 400 });
    }

    const invoice = await prisma.feeInvoice.findFirst({
      where: {
        OR: [{ id: invoiceId }, { invoiceNumber: invoiceId }],
      },
    });

    if (!invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    const result = await FeesModule.markPaid(invoice.id, paymentMode, transactionRef);

    return NextResponse.json({
      success: true,
      message: 'Payment recorded & Receipt dispatched via WhatsApp!',
      data: result.invoice,
      whatsappStatus: result.whatsappRes.status,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
