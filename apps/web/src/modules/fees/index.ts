import { prisma, ensureSeeded } from '@/lib/prisma';
import { whatsappService } from '@/services/whatsapp/whatsapp.service';
import { pdfService } from '@/utils/pdf/pdf.service';

export interface GenerateInvoiceInput {
  studentId: string;
  month: string;
  feeType: string;
  amount: number;
  dueDate: string;
  sendReminderNow?: boolean;
}

export class FeesModule {
  public static async generateInvoice(input: GenerateInvoiceInput) {
    await ensureSeeded();

    const student = await prisma.student.findUnique({ where: { id: input.studentId } });
    if (!student) throw new Error('Student not found');

    const vpa = process.env.UPI_MERCHANT_VPA || 'greenvalleyschool@upi';
    const merchantName = encodeURIComponent(process.env.UPI_MERCHANT_NAME || 'Green Valley School');
    const count = await prisma.feeInvoice.count();
    const invoiceNumber = `INV-GVS-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;
    const upiLink = `upi://pay?pa=${vpa}&pn=${merchantName}&am=${input.amount}&cu=INR&tn=${encodeURIComponent(invoiceNumber)}`;

    const invoice = await prisma.feeInvoice.create({
      data: {
        invoiceNumber,
        studentId: student.id,
        studentName: student.studentName,
        className: student.className,
        rollNo: student.rollNo,
        parentName: student.parentName,
        parentWhatsapp: student.parentWhatsapp,
        month: input.month,
        feeType: input.feeType,
        amount: Number(input.amount),
        dueDate: input.dueDate,
        status: 'Pending',
        upiLink,
      },
    });

    let whatsappRes;
    if (input.sendReminderNow && student.parentWhatsapp) {
      whatsappRes = await whatsappService.sendFeeReminder(
        student.parentName,
        student.studentName,
        student.className,
        Number(input.amount),
        input.dueDate,
        upiLink,
        student.parentWhatsapp
      );
    }

    return { invoice: { ...invoice, class: invoice.className }, whatsappRes };
  }

  public static async markPaid(invoiceId: string, paymentMode: 'UPI' | 'CASH' = 'UPI', transactionRef?: string) {
    await ensureSeeded();

    const existing = await prisma.feeInvoice.findUnique({ where: { id: invoiceId } });
    if (!existing) throw new Error('Invoice not found');

    const paidCount = await prisma.feeInvoice.count({ where: { status: 'Paid' } });
    const receiptNumber = `RCP-GVS-${String(paidCount + 1).padStart(3, '0')}`;

    const invoice = await prisma.feeInvoice.update({
      where: { id: invoiceId },
      data: {
        status: 'Paid',
        paidAt: new Date().toISOString(),
        paymentMode,
        transactionRef: transactionRef || `UPI/${Date.now()}`,
        receiptNumber,
      },
    });

    const receiptPdf = pdfService.generateReceiptPdf({
      ...invoice,
      class: invoice.className,
      status: invoice.status as 'Pending' | 'Paid' | 'Overdue',
      paidAt: invoice.paidAt ?? undefined,
      paymentMode: (invoice.paymentMode as 'UPI' | 'CASH' | 'NET_BANKING') ?? 'UPI',
      transactionRef: invoice.transactionRef ?? undefined,
      receiptNumber: invoice.receiptNumber ?? undefined,
      createdAt: invoice.createdAt.toISOString(),
    });

    const whatsappRes = await whatsappService.sendFeeReceipt(
      invoice.parentName,
      invoice.studentName,
      invoice.className,
      invoice.amount,
      receiptNumber,
      invoice.parentWhatsapp
    );

    return { invoice: { ...invoice, class: invoice.className }, receipt: receiptPdf, whatsappRes };
  }
}
