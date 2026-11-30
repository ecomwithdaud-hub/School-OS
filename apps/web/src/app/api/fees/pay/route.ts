import { NextRequest, NextResponse } from 'next/server';
import { dbManager } from '../../../../lib/db';
import { whatsappService } from '../../../../services/whatsapp/whatsapp.service';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const invoiceId = searchParams.get('invoiceId');

    if (!invoiceId) {
      return NextResponse.json({ success: false, error: 'Invoice ID is required' }, { status: 400 });
    }

    const db = dbManager.getDb();
    const invoice = db.feeInvoices.find(
      (i) => i.id === invoiceId || i.invoiceNumber.toLowerCase() === invoiceId.toLowerCase()
    );

    if (!invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: invoice });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { invoiceId, transactionRef, paymentMethod = 'UPI' } = body;

    if (!invoiceId) {
      return NextResponse.json({ success: false, error: 'Invoice ID is required' }, { status: 400 });
    }

    const db = dbManager.getDb();
    const invoice = db.feeInvoices.find(
      (i) => i.id === invoiceId || i.invoiceNumber.toLowerCase() === invoiceId.toLowerCase()
    );

    if (!invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    const now = new Date().toISOString();
    invoice.status = 'Paid';
    invoice.paidAt = now;
    invoice.paymentMode = paymentMethod;
    invoice.transactionRef = transactionRef || `UPI/UTR/${Date.now().toString().slice(-8)}`;
    invoice.receiptNumber = invoice.receiptNumber || dbManager.generateNextReceiptNumber();

    dbManager.saveDb(db);

    const host = req.headers.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const receiptDownloadUrl = `${protocol}://${host}/api/fees/receipt?id=${invoice.id}`;

    // Automated WhatsApp Receipt
    const whatsappResult = await whatsappService.sendFeeReceipt(
      invoice.parentName,
      invoice.studentName,
      invoice.class,
      invoice.amount,
      invoice.receiptNumber,
      invoice.parentWhatsapp,
      receiptDownloadUrl
    );

    return NextResponse.json({
      success: true,
      message: 'Payment completed successfully!',
      data: invoice,
      receiptDownloadUrl,
      whatsappNotification: whatsappResult,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
