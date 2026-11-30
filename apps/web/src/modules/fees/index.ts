import { dbManager, FeeInvoice } from '@/lib/db';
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
    const db = dbManager.getDb();
    const student = db.students.find((s) => s.id === input.studentId);
    if (!student) throw new Error('Student not found');

    const vpa = process.env.UPI_MERCHANT_VPA || 'greenvalleyschool@upi';
    const merchantName = encodeURIComponent(process.env.UPI_MERCHANT_NAME || 'Green Valley School');
    const upiLink = `upi://pay?pa=${vpa}&pn=${merchantName}&am=${input.amount}&cu=INR`;

    const now = new Date().toISOString();
    const count = (db.feeInvoices?.length || 0) + 1;
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(count).padStart(3, '0')}`;

    const invoice: FeeInvoice = {
      id: `inv-gvs-${Date.now().toString(36)}`,
      invoiceNumber,
      studentId: student.id,
      studentName: student.studentName,
      class: student.class,
      rollNo: student.rollNo,
      parentName: student.parentName,
      parentWhatsapp: student.parentWhatsapp,
      month: input.month,
      feeType: input.feeType,
      amount: input.amount,
      dueDate: input.dueDate,
      status: 'Pending',
      upiLink,
      createdAt: now,
    };

    db.feeInvoices = [invoice, ...(db.feeInvoices || [])];
    dbManager.saveDb(db);

    let whatsappRes;
    if (input.sendReminderNow && student.parentWhatsapp) {
      whatsappRes = await whatsappService.sendFeeReminder(
        student.parentName,
        student.studentName,
        student.class,
        input.amount,
        input.dueDate,
        upiLink,
        student.parentWhatsapp
      );
    }

    return { invoice, whatsappRes };
  }

  public static async markPaid(invoiceId: string, paymentMode: 'UPI' | 'CASH' = 'UPI', transactionRef?: string) {
    const db = dbManager.getDb();
    const invoice = db.feeInvoices.find((i) => i.id === invoiceId);
    if (!invoice) throw new Error('Invoice not found');

    invoice.status = 'Paid';
    invoice.paidAt = new Date().toISOString();
    invoice.paymentMode = paymentMode;
    invoice.transactionRef = transactionRef || `UPI/${Date.now()}`;
    invoice.receiptNumber = dbManager.generateNextReceiptNumber();

    dbManager.saveDb(db);

    const receiptPdf = pdfService.generateReceiptPdf(invoice);

    const whatsappRes = await whatsappService.sendFeeReceipt(
      invoice.parentName,
      invoice.studentName,
      invoice.class,
      invoice.amount,
      invoice.receiptNumber,
      invoice.parentWhatsapp
    );

    return { invoice, receipt: receiptPdf, whatsappRes };
  }
}
