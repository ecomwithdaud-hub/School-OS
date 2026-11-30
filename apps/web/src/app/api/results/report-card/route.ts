import { NextRequest, NextResponse } from 'next/server';
import { dbManager } from '@/lib/db';
import { pdfService } from '@/utils/pdf/pdf.service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const resultId = searchParams.get('resultId');
    const rollNo = searchParams.get('rollNo');
    const examName = searchParams.get('exam');
    const format = searchParams.get('format') || 'pdf'; // 'pdf' or 'html'

    const db = dbManager.getDb();
    let result = db.results.find((r) => {
      if (resultId) return r.id === resultId;
      if (rollNo && examName) return r.rollNo === rollNo && r.examName === examName;
      if (rollNo) return r.rollNo === rollNo;
      return false;
    });

    if (!result) {
      return NextResponse.json(
        { success: false, error: 'Report card result record not found.' },
        { status: 404 }
      );
    }

    const reportCard = pdfService.generateReportCardPdf(result);

    if (format === 'html') {
      return new NextResponse(reportCard.html, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
        },
      });
    }

    return new NextResponse(new Uint8Array(reportCard.buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${reportCard.filename}"`,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (error: any) {
    console.error('Error generating report card:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to generate report card' },
      { status: 500 }
    );
  }
}
