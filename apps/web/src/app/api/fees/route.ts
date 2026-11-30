import { NextRequest, NextResponse } from 'next/server';
import { dbManager, FeeInvoice, FeeStructure } from '../../../lib/db';
import { whatsappService } from '../../../services/whatsapp/whatsapp.service';
import { pdfService } from '../../../utils/pdf/pdf.service';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'ALL';
    const classFilter = searchParams.get('class') || 'ALL';

    const db = dbManager.getDb();
    let invoices = db.feeInvoices || [];

    // Calculate live status for each invoice (check overdue based on dueDate)
    const today = new Date().toISOString().split('T')[0];
    invoices = invoices.map((inv) => {
      if (inv.status === 'Pending' && inv.dueDate < today) {
        return { ...inv, status: 'Overdue' as const };
      }
      return inv;
    });

    if (status !== 'ALL') {
      invoices = invoices.filter((i) => i.status.toLowerCase() === status.toLowerCase());
    }

    if (classFilter !== 'ALL') {
      invoices = invoices.filter((i) => i.class.toLowerCase() === classFilter.toLowerCase());
    }

    // Statistics
    const allInvoices = db.feeInvoices || [];
    const totalCollected = allInvoices
      .filter((i) => i.status === 'Paid')
      .reduce((sum, i) => sum + Number(i.amount), 0);

    const totalPending = allInvoices
      .filter((i) => i.status === 'Pending')
      .reduce((sum, i) => sum + Number(i.amount), 0);

    const totalOverdue = allInvoices
      .filter((i) => i.status === 'Overdue' || (i.status === 'Pending' && i.dueDate < today))
      .reduce((sum, i) => sum + Number(i.amount), 0);

    return NextResponse.json({
      success: true,
      invoices,
      data: invoices,
      summary: {
        totalCollected,
        totalPending,
        totalOverdue,
        count: allInvoices.length,
      },
      stats: {
        totalCollected,
        totalPending,
        totalOverdue,
        totalInvoicesCount: allInvoices.length,
      },
      feeStructures: db.feeStructures || [],
      students: db.students || [],
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { studentId, amount, dueDate, month, feeType, sendImmediateReminder } = body;

    if (!studentId || !amount || !dueDate || !month || !feeType) {
      return NextResponse.json(
        { success: false, error: 'Student, Amount, Due Date, Month, and Fee Type are required.' },
        { status: 400 }
      );
    }

    const db = dbManager.getDb();
    const student = db.students.find((s) => s.id === studentId);

    if (!student) {
      return NextResponse.json({ success: false, error: 'Student record not found.' }, { status: 404 });
    }

    const invoiceCount = (db.feeInvoices?.length || 0) + 1;
    const invoiceNumber = `INV-${new Date().getFullYear()}-${month.slice(0, 3).toUpperCase()}-${String(
      invoiceCount
    ).padStart(3, '0')}`;

    const host = req.headers.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const upiPayPageUrl = `${protocol}://${host}/pay/${invoiceNumber}`;

    const upiLink = `upi://pay?pa=greenvalleyschool@upi&pn=Green%20Valley%20School&am=${amount}&cu=INR&tn=Fee_${invoiceNumber}`;

    const newInvoice: FeeInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber,
      studentId: student.id,
      studentName: student.studentName,
      class: student.class,
      rollNo: student.rollNo,
      parentName: student.parentName,
      parentWhatsapp: student.parentWhatsapp,
      month,
      feeType,
      amount: Number(amount),
      dueDate,
      status: 'Pending',
      upiLink,
      createdAt: new Date().toISOString(),
    };

    db.feeInvoices = [newInvoice, ...(db.feeInvoices || [])];
    dbManager.saveDb(db);

    let whatsappResult = null;
    if (sendImmediateReminder) {
      whatsappResult = await whatsappService.sendFeeReminder(
        newInvoice.parentName,
        newInvoice.studentName,
        newInvoice.class,
        newInvoice.amount,
        newInvoice.dueDate,
        upiPayPageUrl,
        newInvoice.parentWhatsapp
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `Invoice ${invoiceNumber} created successfully!`,
        data: newInvoice,
        whatsappNotification: whatsappResult,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, action, transactionRef, paymentMode } = body;

    const db = dbManager.getDb();
    const invoiceIndex = db.feeInvoices.findIndex((i) => i.id === id || i.invoiceNumber === id);

    if (invoiceIndex === -1) {
      return NextResponse.json({ success: false, error: 'Fee Invoice not found.' }, { status: 404 });
    }

    const invoice = db.feeInvoices[invoiceIndex];
    const host = req.headers.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') ? 'http' : 'https';

    if (action === 'MARK_PAID' || action === 'VERIFY_PAYMENT') {
      const now = new Date().toISOString();
      invoice.status = 'Paid';
      invoice.paidAt = now;
      invoice.paymentMode = paymentMode || 'UPI';
      invoice.transactionRef = transactionRef || `UPI/${Date.now().toString().slice(-8)}`;
      invoice.receiptNumber = invoice.receiptNumber || dbManager.generateNextReceiptNumber();

      dbManager.saveDb(db);

      // Auto-send Receipt on WhatsApp
      const receiptDownloadUrl = `${protocol}://${host}/api/fees/receipt?id=${invoice.id}`;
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
        message: `Payment verified! Receipt ${invoice.receiptNumber} generated and WhatsApp receipt sent.`,
        data: invoice,
        whatsappNotification: whatsappResult,
      });
    } else if (action === 'SEND_REMINDER') {
      const upiPayPageUrl = `${protocol}://${host}/pay/${invoice.invoiceNumber}`;
      const whatsappResult = await whatsappService.sendFeeReminder(
        invoice.parentName,
        invoice.studentName,
        invoice.class,
        invoice.amount,
        invoice.dueDate,
        upiPayPageUrl,
        invoice.parentWhatsapp
      );

      return NextResponse.json({
        success: true,
        message: `WhatsApp fee reminder sent to ${invoice.parentName} (${invoice.parentWhatsapp})`,
        whatsappNotification: whatsappResult,
      });
    }

    return NextResponse.json({ success: false, error: 'Invalid action.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
