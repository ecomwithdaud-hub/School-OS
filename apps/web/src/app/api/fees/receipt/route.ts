import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureSeeded } from '@/lib/prisma';
import { type AnyPaymentMethod } from '@/lib/payments';
import { pdfService } from '@/utils/pdf/pdf.service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const invoiceId = searchParams.get('invoiceId');
    const format = searchParams.get('format') || 'pdf';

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

    const mapped = {
      ...invoice,
      class: invoice.className,
      status: invoice.status as 'Pending' | 'Paid' | 'Overdue',
      paidAt: invoice.paidAt ?? undefined,
      paymentMode: (invoice.paymentMode as AnyPaymentMethod) ?? 'CASH',
      transactionRef: invoice.transactionRef ?? undefined,
      receiptNumber: invoice.receiptNumber ?? undefined,
      createdAt: invoice.createdAt.toISOString(),
    };

    const pdf = pdfService.generateReceiptPdf(mapped);
    if (format === 'html') {
      return new NextResponse(pdf.html, {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    return new NextResponse(new Uint8Array(pdf.buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${pdf.filename}"`,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
