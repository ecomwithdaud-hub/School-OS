import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureSeeded } from '@/lib/prisma';
import { pdfService } from '@/utils/pdf/pdf.service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const resultId = searchParams.get('resultId');
    const rollNo = searchParams.get('rollNo');
    const format = searchParams.get('format') || 'pdf';

    const match = await prisma.studentResult.findFirst({
      where: resultId ? { id: resultId } : rollNo ? { rollNo } : undefined,
    });

    if (!match) {
      return NextResponse.json({ success: false, error: 'Result record not found' }, { status: 404 });
    }

    const mapped = {
      id: match.id,
      rollNo: match.rollNo,
      studentName: match.studentName,
      class: match.className,
      dateOfBirth: match.dateOfBirth,
      examName: match.examName,
      subjects: JSON.parse(match.subjectsJson),
      totalMaxMarks: match.totalMaxMarks,
      totalMarksObtained: match.totalObtained,
      percentage: match.percentage,
      grade: match.grade,
      resultStatus: match.status as 'PASS' | 'FAIL',
      isPublished: match.published,
      publishedAt: match.publishedAt ?? undefined,
      createdAt: match.createdAt.toISOString(),
    };

    const pdf = pdfService.generateReportCardPdf(mapped);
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
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to generate report card' },
      { status: 500 }
    );
  }
}
