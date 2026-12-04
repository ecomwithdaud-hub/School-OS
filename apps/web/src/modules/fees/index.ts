import { prisma, ensureSeeded } from '@/lib/prisma';
import { buildPaymentLink, type AnyPaymentMethod } from '@/lib/payments';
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

    // Next number comes from the highest existing invoice number, not the row
    // count, so deleting an invoice can never reuse a number and violate the
    // unique constraint.
    const year = new Date().getFullYear();
    const prefix = `INV-GVS-${year}-`;
    const existing = await prisma.feeInvoice.findMany({
      where: { invoiceNumber: { startsWith: prefix } },
      select: { invoiceNumber: true },
    });
    let maxNum = 0;
    for (const row of existing) {
      const n = Number(row.invoiceNumber.slice(prefix.length));
      if (!Number.isNaN(n)) maxNum = Math.max(maxNum, n);
    }
    const invoiceNumber = `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
    // The link parents open to pay: this portal's pay page, where they pick
    // JazzCash, Easypaisa or bank transfer. No wallet deep link is stored.
    const paymentLink = buildPaymentLink(invoiceNumber);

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
        paymentLink,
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
        paymentLink,
        student.parentWhatsapp
      );
    }

    return { invoice: { ...invoice, class: invoice.className }, whatsappRes };
  }

  public static async markPaid(invoiceId: string, paymentMode: AnyPaymentMethod = 'CASH', transactionRef?: string) {
    await ensureSeeded();

    const existing = await prisma.feeInvoice.findUnique({ where: { id: invoiceId } });
    if (!existing) throw new Error('Invoice not found');

    // Next receipt number comes from the highest existing receipt number,
    // not the count of paid invoices, so receipts stay unique even after a
    // paid invoice is deleted. The seeded paid invoice already holds
    // RCP-GVS-003, which the old count-based number would have reused.
    const withReceipt = await prisma.feeInvoice.findMany({
      where: { receiptNumber: { not: null } },
      select: { receiptNumber: true },
    });
    let maxReceipt = 0;
    for (const row of withReceipt) {
      const m = row.receiptNumber?.match(/RCP-GVS-(\d+)$/);
      if (m) maxReceipt = Math.max(maxReceipt, parseInt(m[1], 10));
    }
    const receiptNumber = `RCP-GVS-${String(maxReceipt + 1).padStart(3, '0')}`;

    const invoice = await prisma.feeInvoice.update({
      where: { id: invoiceId },
      data: {
        status: 'Paid',
        paidAt: new Date().toISOString(),
        paymentMode,
        // No reference is invented: when the parent or office gives none,
        // the column stays empty and the receipt says "Not provided".
        transactionRef: transactionRef || undefined,
        receiptNumber,
      },
    });

    const receiptPdf = pdfService.generateReceiptPdf({
      ...invoice,
      class: invoice.className,
      status: invoice.status as 'Pending' | 'Paid' | 'Overdue',
      paidAt: invoice.paidAt ?? undefined,
      paymentMode: (invoice.paymentMode as AnyPaymentMethod) ?? 'CASH',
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
