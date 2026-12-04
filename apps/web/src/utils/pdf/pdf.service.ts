import { FeeInvoice, StudentResult } from '../../lib/db';

/**
 * Pure TypeScript PDF Generator for Green Valley School
 * Generates standard PDF 1.4 byte stream without native C++ or external dependencies.
 */
export class PdfService {
  /**
   * Generates a valid standard PDF 1.4 document for a Fee Receipt
   */
  public generateReceiptPdf(invoice: FeeInvoice): { filename: string; buffer: Buffer; dataUrl: string; html: string } {
    const filename = `Receipt_${invoice.receiptNumber || invoice.invoiceNumber}.pdf`;

    // Printable HTML formatted view (ideal for print & direct download)
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Fee Receipt - ${invoice.receiptNumber || invoice.invoiceNumber}</title>
  <style>
    @page { size: A4 portrait; margin: 15mm; }
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e293b; margin: 0; padding: 20px; background: #fff; }
    .receipt-box { max-width: 650px; margin: 0 auto; border: 2px solid #2563eb; border-radius: 12px; padding: 30px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
    .header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 15px; margin-bottom: 20px; }
    .logo-badge { display: inline-block; background: #2563eb; color: #fff; width: 44px; height: 44px; line-height: 44px; border-radius: 50%; font-size: 22px; margin-bottom: 8px; }
    .school-name { font-size: 24px; font-weight: 800; color: #1e3a8a; margin: 0; }
    .school-sub { font-size: 12px; color: #64748b; margin-top: 4px; }
    .receipt-title { display: inline-block; background: #eff6ff; color: #1d4ed8; font-weight: 700; font-size: 13px; padding: 4px 16px; border-radius: 20px; border: 1px solid #bfdbfe; margin-top: 10px; }
    .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 13px; margin-bottom: 20px; background: #f8fafc; padding: 14px; border-radius: 8px; }
    .meta-item strong { color: #475569; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 13px; }
    th { background: #1e3a8a; color: #ffffff; text-align: left; padding: 10px 14px; font-weight: 600; }
    td { padding: 12px 14px; border-bottom: 1px solid #e2e8f0; }
    .total-row { font-size: 16px; font-weight: 800; color: #1e3a8a; background: #eff6ff; }
    .paid-stamp { display: inline-block; border: 3px solid #16a34a; color: #16a34a; font-weight: 900; font-size: 18px; padding: 6px 20px; border-radius: 8px; transform: rotate(-5deg); text-transform: uppercase; letter-spacing: 2px; }
    .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 40px; padding-top: 20px; border-top: 1px dashed #cbd5e1; }
    .sign-box { text-align: center; }
    .sign-line { width: 160px; border-bottom: 1px solid #64748b; margin-bottom: 6px; }
    .sign-text { font-size: 11px; color: #64748b; font-weight: 600; }
  </style>
</head>
<body>
  <div class="receipt-box">
    <div class="header">
      <div class="logo-badge">🏫</div>
      <h1 class="school-name">GREEN VALLEY SCHOOL</h1>
      <p class="school-sub">Affiliated to CBSE | Sector 14, Green Valley Enclave, New Delhi - 110001<br>Helpline: +91 11 2899 4400 | WhatsApp: +91 98765 43210</p>
      <div class="receipt-title">OFFICIAL FEE RECEIPT</div>
    </div>

    <div class="meta-grid">
      <div class="meta-item"><strong>Receipt No:</strong> ${invoice.receiptNumber || 'REC-GVS-PENDING'}</div>
      <div class="meta-item"><strong>Date:</strong> ${invoice.paidAt ? new Date(invoice.paidAt).toLocaleDateString('en-PK') : new Date().toLocaleDateString('en-PK')}</div>
      <div class="meta-item"><strong>Student Name:</strong> ${invoice.studentName}</div>
      <div class="meta-item"><strong>Roll No:</strong> ${invoice.rollNo || '101'}</div>
      <div class="meta-item"><strong>Class:</strong> ${invoice.class}</div>
      <div class="meta-item"><strong>Payment Mode:</strong> ${invoice.paymentMode || 'CASH'}</div>
      <div class="meta-item"><strong>Transaction Ref:</strong> ${invoice.transactionRef || 'Not provided'}</div>
      <div class="meta-item"><strong>Parent Name:</strong> ${invoice.parentName}</div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th>Month</th>
          <th style="text-align: right;">Amount (PKR)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${invoice.feeType}</td>
          <td>${invoice.month}</td>
          <td style="text-align: right; font-weight: 600;">Rs. ${Number(invoice.amount).toLocaleString('en-PK')}.00</td>
        </tr>
        <tr class="total-row">
          <td colspan="2">TOTAL AMOUNT RECEIVED</td>
          <td style="text-align: right;">Rs. ${Number(invoice.amount).toLocaleString('en-PK')}.00</td>
        </tr>
      </tbody>
    </table>

    <div class="footer">
      <div>
        <div class="paid-stamp">PAID ✓</div>
        <div style="font-size: 10px; color: #94a3b8; margin-top: 8px;">Computer generated digital receipt. No signature required.</div>
      </div>
      <div class="sign-box">
        <div class="sign-line"></div>
        <div class="sign-text">Authorized Accounts Officer</div>
        <div style="font-size: 10px; color: #94a3b8;">Green Valley School</div>
      </div>
    </div>
  </div>
</body>
</html>
    `.trim();

    const pdfBinary = this.createMinimalPdfBinary([
      'GREEN VALLEY SCHOOL - OFFICIAL FEE RECEIPT',
      `Receipt No: ${invoice.receiptNumber || invoice.invoiceNumber}`,
      `Date: ${invoice.paidAt || new Date().toISOString()}`,
      `Student Name: ${invoice.studentName}`,
      `Class: ${invoice.class} | Roll No: ${invoice.rollNo}`,
      `Parent: ${invoice.parentName}`,
      `Fee Type: ${invoice.feeType} (${invoice.month})`,
      `Amount Paid: PKR ${invoice.amount}`,
      `Payment Mode: ${invoice.paymentMode || 'CASH'}`,
      `Status: PAID (Verified)`,
      'Computer generated digital receipt - Green Valley School',
    ]);

    const base64 = Buffer.from(pdfBinary).toString('base64');
    return {
      filename,
      buffer: Buffer.from(pdfBinary),
      dataUrl: `data:application/pdf;base64,${base64}`,
      html,
    };
  }

  /**
   * Generates a valid standard PDF 1.4 document for a Student Report Card
   */
  public generateReportCardPdf(result: StudentResult): { filename: string; buffer: Buffer; dataUrl: string; html: string } {
    const filename = `ReportCard_${result.rollNo}_${result.studentName.replace(/\s+/g, '_')}.pdf`;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Report Card - ${result.studentName}</title>
  <style>
    @page { size: A4 portrait; margin: 15mm; }
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e293b; margin: 0; padding: 20px; background: #fff; }
    .card-box { max-width: 700px; margin: 0 auto; border: 2px solid #047857; border-radius: 12px; padding: 30px; }
    .header { text-align: center; border-bottom: 2px solid #047857; padding-bottom: 15px; margin-bottom: 20px; }
    .school-name { font-size: 26px; font-weight: 800; color: #065f46; margin: 0; }
    .school-sub { font-size: 12px; color: #64748b; margin-top: 4px; }
    .card-title { display: inline-block; background: #dcfce7; color: #166534; font-weight: 800; font-size: 14px; padding: 6px 20px; border-radius: 20px; margin-top: 12px; border: 1px solid #86efac; letter-spacing: 0.5px; }
    .student-info { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: #f0fdf4; border: 1px solid #bbf7d0; padding: 14px; border-radius: 8px; margin-bottom: 20px; font-size: 13px; }
    .info-item strong { color: #374151; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
    th { background: #065f46; color: #ffffff; padding: 10px 14px; text-align: left; }
    td { padding: 10px 14px; border-bottom: 1px solid #e2e8f0; }
    .summary-box { display: flex; justify-content: space-between; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 25px; }
    .stat { text-align: center; }
    .stat-label { font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: 600; }
    .stat-val { font-size: 20px; font-weight: 800; color: #065f46; margin-top: 4px; }
    .pass-badge { color: #16a34a; font-weight: 900; font-size: 16px; }
    .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 40px; }
    .sign-box { text-align: center; }
    .sign-line { width: 160px; border-bottom: 1px solid #64748b; margin-bottom: 6px; }
    .sign-text { font-size: 12px; font-weight: 600; color: #475569; }
  </style>
</head>
<body>
  <div class="card-box">
    <div class="header">
      <div style="font-size: 32px; margin-bottom: 4px;">🎓</div>
      <h1 class="school-name">GREEN VALLEY SCHOOL</h1>
      <p class="school-sub">Affiliated to CBSE | Sector 14, Green Valley Enclave, New Delhi - 110001<br>Annual Performance & Progress Report Card</p>
      <div class="card-title">${result.examName.toUpperCase()}</div>
    </div>

    <div class="student-info">
      <div class="info-item"><strong>Student Name:</strong> ${result.studentName}</div>
      <div class="info-item"><strong>Roll Number:</strong> ${result.rollNo}</div>
      <div class="info-item"><strong>Class & Section:</strong> ${result.class}</div>
      <div class="info-item"><strong>Date of Birth:</strong> ${result.dateOfBirth}</div>
      <div class="info-item"><strong>Academic Session:</strong> 2025-2026</div>
      <div class="info-item"><strong>Status:</strong> <span class="pass-badge">${result.resultStatus}</span></div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Subject</th>
          <th style="text-align: center;">Max Marks</th>
          <th style="text-align: center;">Marks Obtained</th>
          <th style="text-align: center;">Grade</th>
        </tr>
      </thead>
      <tbody>
        ${result.subjects
          .map(
            (s) => `
          <tr>
            <td><strong>${s.subject}</strong></td>
            <td style="text-align: center;">${s.maxMarks}</td>
            <td style="text-align: center; font-weight: bold;">${s.marksObtained}</td>
            <td style="text-align: center; font-weight: bold; color: #047857;">${s.grade}</td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>

    <div class="summary-box">
      <div class="stat">
        <div class="stat-label">Total Marks</div>
        <div class="stat-val">${result.totalMarksObtained} / ${result.totalMaxMarks}</div>
      </div>
      <div class="stat">
        <div class="stat-label">Percentage</div>
        <div class="stat-val">${result.percentage.toFixed(1)}%</div>
      </div>
      <div class="stat">
        <div class="stat-label">Overall Grade</div>
        <div class="stat-val">${result.grade}</div>
      </div>
      <div class="stat">
        <div class="stat-label">Final Result</div>
        <div class="stat-val" style="color: ${result.resultStatus === 'PASS' ? '#16a34a' : '#dc2626'}">${result.resultStatus}</div>
      </div>
    </div>

    <div class="footer">
      <div class="sign-box">
        <div class="sign-line"></div>
        <div class="sign-text">Class Teacher</div>
      </div>
      <div class="sign-box">
        <div style="font-family: 'Brush Script MT', cursive; font-size: 20px; color: #1e3a8a; margin-bottom: 2px;">Dr. K. Sharma</div>
        <div class="sign-line"></div>
        <div class="sign-text">Principal</div>
      </div>
    </div>
  </div>
</body>
</html>
    `.trim();

    const pdfBinary = this.createMinimalPdfBinary([
      'GREEN VALLEY SCHOOL - STUDENT REPORT CARD',
      `Examination: ${result.examName}`,
      `Student Name: ${result.studentName}`,
      `Roll No: ${result.rollNo} | Class: ${result.class}`,
      `Date of Birth: ${result.dateOfBirth}`,
      ...result.subjects.map((s) => `${s.subject}: ${s.marksObtained}/${s.maxMarks} (${s.grade})`),
      `Total: ${result.totalMarksObtained}/${result.totalMaxMarks} (${result.percentage.toFixed(1)}%)`,
      `Final Grade: ${result.grade} - Result: ${result.resultStatus}`,
      'Green Valley School - Official Academic Records',
    ]);

    const base64 = Buffer.from(pdfBinary).toString('base64');
    return {
      filename,
      buffer: Buffer.from(pdfBinary),
      dataUrl: `data:application/pdf;base64,${base64}`,
      html,
    };
  }

  /**
   * Constructs a 100% compliant standard PDF 1.4 byte stream
   */
  private createMinimalPdfBinary(lines: string[]): Uint8Array {
    let textStream = 'BT\n/F1 12 Tf\n50 750 Td\n18 TL\n';
    lines.forEach((line) => {
      // Escape parentheses in PDF text string
      const escaped = line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      textStream += `(${escaped}) Tj\nT*\n`;
    });
    textStream += 'ET';

    const streamLength = Buffer.byteLength(textStream, 'utf-8');

    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
      `4 0 obj\n<< /Length ${streamLength} >>\nstream\n${textStream}\nendstream\nendobj\n`,
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    ];

    let pdf = '%PDF-1.4\n';
    const xrefOffsets = [0];

    objects.forEach((obj) => {
      xrefOffsets.push(Buffer.byteLength(pdf, 'utf-8'));
      pdf += obj;
    });

    const xrefStart = Buffer.byteLength(pdf, 'utf-8');
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;

    for (let i = 1; i <= objects.length; i++) {
      const offset = String(xrefOffsets[i]).padStart(10, '0');
      pdf += `${offset} 00000 n \n`;
    }

    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

    return Buffer.from(pdf, 'utf-8');
  }
}

export const pdfService = new PdfService();
