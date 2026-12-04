import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureSeeded } from '@/lib/prisma';
import { FeesModule } from '@/modules/fees';
import { whatsappService } from '@/services/whatsapp/whatsapp.service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'ALL';
    const classFilter = searchParams.get('class') || 'ALL';

    const today = new Date().toISOString().split('T')[0];

    const [rawInvoices, feeStructures, students] = await Promise.all([
      prisma.feeInvoice.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.feeStructure.findMany({ orderBy: { createdAt: 'asc' } }),
      prisma.student.findMany({ orderBy: { rollNo: 'asc' } }),
    ]);

    const mappedInvoices = rawInvoices.map((inv) => ({
      ...inv,
      class: inv.className,
      status: inv.status === 'Pending' && inv.dueDate < today ? 'Overdue' : inv.status,
    }));

    let filtered = mappedInvoices;
    if (status !== 'ALL') {
      filtered = filtered.filter((i) => i.status.toLowerCase() === status.toLowerCase());
    }
    if (classFilter !== 'ALL') {
      filtered = filtered.filter((i) => i.className.toLowerCase() === classFilter.toLowerCase());
    }

    const totalCollected = mappedInvoices
      .filter((i) => i.status === 'Paid')
      .reduce((sum, i) => sum + Number(i.amount), 0);

    const totalPending = mappedInvoices
      .filter((i) => i.status === 'Pending')
      .reduce((sum, i) => sum + Number(i.amount), 0);

    const totalOverdue = mappedInvoices
      .filter((i) => i.status === 'Overdue')
      .reduce((sum, i) => sum + Number(i.amount), 0);

    return NextResponse.json({
      success: true,
      invoices: filtered,
      data: filtered,
      summary: {
        totalCollected,
        totalPending,
        totalOverdue,
        count: mappedInvoices.length,
      },
      stats: {
        totalCollected,
        totalPending,
        totalOverdue,
        totalInvoicesCount: mappedInvoices.length,
      },
      feeStructures: feeStructures.map((f) => ({ ...f, class: f.className })),
      students: students.map((s) => ({ ...s, class: s.className })),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();

    // Handle Fee Structure creation
    if (body.action === 'CREATE_STRUCTURE') {
      const { class: className, feeType, amount, frequency = 'Monthly' } = body;
      if (!className || !feeType || !amount) {
        return NextResponse.json(
          { success: false, error: 'Class, Fee Type, and Amount are required.' },
          { status: 400 }
        );
      }
      const structure = await prisma.feeStructure.create({
        data: { className, feeType, amount: Number(amount), frequency },
      });
      return NextResponse.json({ success: true, data: { ...structure, class: structure.className } }, { status: 201 });
    }

    const { studentId, amount, dueDate, month, feeType, sendImmediateReminder, sendReminderNow } = body;

    if (!studentId || !amount || !dueDate || !month || !feeType) {
      return NextResponse.json(
        { success: false, error: 'Student, Amount, Due Date, Month, and Fee Type are required.' },
        { status: 400 }
      );
    }

    const result = await FeesModule.generateInvoice({
      studentId,
      amount: Number(amount),
      dueDate,
      month,
      feeType,
      sendReminderNow: Boolean(sendImmediateReminder || sendReminderNow),
    });

    return NextResponse.json({
      success: true,
      data: result.invoice,
      whatsappStatus: result.whatsappRes?.status,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const { invoiceId, action } = body;

    if (!invoiceId) {
      return NextResponse.json({ success: false, error: 'invoiceId is required' }, { status: 400 });
    }

    if (action === 'SEND_REMINDER') {
      const invoice = await prisma.feeInvoice.findUnique({ where: { id: invoiceId } });
      if (!invoice) {
        return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
      }
      const res = await whatsappService.sendFeeReminder(
        invoice.parentName,
        invoice.studentName,
        invoice.className,
        invoice.amount,
        invoice.dueDate,
        invoice.paymentLink,
        invoice.parentWhatsapp
      );
      return NextResponse.json({ success: true, whatsappStatus: res.status, messageId: res.messageId });
    }

    if (action === 'MARK_PAID') {
      const result = await FeesModule.markPaid(invoiceId, body.paymentMode || 'CASH', body.transactionRef);
      return NextResponse.json({
        success: true,
        data: result.invoice,
        whatsappStatus: result.whatsappRes.status,
      });
    }

    return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
