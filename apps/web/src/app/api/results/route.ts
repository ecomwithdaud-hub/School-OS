import { NextRequest, NextResponse } from 'next/server';
import { prisma, ensureSeeded } from '@/lib/prisma';
import { ResultsModule } from '@/modules/results';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const rollNo = searchParams.get('rollNo');
    const dob = searchParams.get('dob');
    const className = searchParams.get('class');
    const examName = searchParams.get('exam');

    if (rollNo) {
      const trimmedRoll = rollNo.trim();
      const allResults = await prisma.studentResult.findMany();
      const match = allResults.find((r) => {
        if (r.rollNo.toLowerCase() !== trimmedRoll.toLowerCase()) return false;
        if (dob && r.dateOfBirth) return r.dateOfBirth === dob.trim();
        if (className && r.className) return r.className.toLowerCase() === className.trim().toLowerCase();
        return true;
      });

      if (!match) {
        return NextResponse.json(
          { success: false, error: 'No examination record found for the provided Roll Number / Details.' },
          { status: 404 }
        );
      }

      if (!match.published) {
        return NextResponse.json({
          success: true,
          isPublished: false,
          studentName: match.studentName,
          class: match.className,
          examName: match.examName,
          message: 'Result Not Declared Yet. Please contact the school administration or check back soon.',
        });
      }

      return NextResponse.json({
        success: true,
        isPublished: true,
        result: {
          ...match,
          class: match.className,
          subjects: JSON.parse(match.subjectsJson),
          totalMarksObtained: match.totalObtained,
          resultStatus: match.status,
          isPublished: match.published,
        },
      });
    }

    const where: any = {};
    if (className) where.className = className;
    if (examName) where.examName = examName;

    const results = await prisma.studentResult.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const availableExams = Array.from(new Set(results.map((r) => r.examName)));

    return NextResponse.json({
      success: true,
      total: results.length,
      availableExams,
      results: results.map((r) => ({
        ...r,
        class: r.className,
        subjects: JSON.parse(r.subjectsJson),
        totalMarksObtained: r.totalObtained,
        resultStatus: r.status,
        isPublished: r.published,
      })),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch results' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      rollNo,
      studentName,
      class: className = '5-A',
      dateOfBirth,
      examName = 'Final Exam 2026',
      subjects = [],
      isPublished = false,
    } = body;

    if (!rollNo || !Array.isArray(subjects) || subjects.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Roll Number and subjects marks are required' },
        { status: 400 }
      );
    }

    const saved = await ResultsModule.enterMarks(rollNo, examName, subjects, {
      studentName,
      class: className,
      dateOfBirth,
      isPublished,
    });

    return NextResponse.json({
      success: true,
      message: 'Marks saved successfully.',
      result: saved,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save marks' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const { resultId, isPublished, action, examName } = body;

    if (action === 'PUBLISH_EXAM' && examName) {
      await prisma.studentResult.updateMany({
        where: { examName },
        data: {
          published: Boolean(isPublished),
          publishedAt: isPublished ? new Date().toISOString() : null,
        },
      });
      return NextResponse.json({
        success: true,
        message: `Results for ${examName} ${isPublished ? 'Published' : 'Unpublished'}`,
      });
    }

    if (!resultId) {
      return NextResponse.json({ success: false, error: 'resultId is required' }, { status: 400 });
    }

    const updated = await prisma.studentResult.update({
      where: { id: resultId },
      data: {
        published: Boolean(isPublished),
        publishedAt: isPublished ? new Date().toISOString() : null,
      },
    });

    return NextResponse.json({
      success: true,
      result: {
        ...updated,
        class: updated.className,
        isPublished: updated.published,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update result' },
      { status: 500 }
    );
  }
}
