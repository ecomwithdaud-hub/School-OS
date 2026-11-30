import { NextRequest, NextResponse } from 'next/server';
import { dbManager } from '../../../../lib/db';
import { pdfService } from '../../../../utils/pdf/pdf.service';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id') || searchParams.get('invoiceId');
    const format = searchParams.get('format') || 'pdf'; // 'pdf' or 'html'

    if (!id) {
      return new NextResponse('Invoice ID required', { status: 400 });
    }

    const db = dbManager.getDb();
    const invoice = db.feeInvoices.find((i) => i.id === id || i.invoiceNumber === id);

    if (!invoice) {
      return new NextResponse('Invoice not found', { status: 404 });
    }

    const { filename, buffer, html } = pdfService.generateReceiptPdf(invoice);

    if (format === 'html') {
      return new NextResponse(html, {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    return new NextResponse(`Error: ${error.message}`, { status: 500 });
  }
}
