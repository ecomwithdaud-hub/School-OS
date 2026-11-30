import { NextRequest, NextResponse } from 'next/server';
import { dbManager, StudentResult, SubjectMark } from '@/lib/db';

export const dynamic = 'force-dynamic';

function calculateGrade(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 40) return 'D';
  return 'F';
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rollNo = searchParams.get('rollNo');
    const dob = searchParams.get('dob');
    const className = searchParams.get('class');
    const examName = searchParams.get('exam');

    const db = dbManager.getDb();

    // 1. Public Student Verification Portal Query
    if (rollNo) {
      const trimmedRoll = rollNo.trim();
      const match = db.results.find((r) => {
        const rollMatch = r.rollNo.toLowerCase() === trimmedRoll.toLowerCase();
        if (!rollMatch) return false;

        // If DOB provided, verify DOB
        if (dob && r.dateOfBirth) {
          return r.dateOfBirth === dob.trim();
        }

        // If Class provided, verify Class
        if (className && r.class) {
          return r.class.toLowerCase() === className.trim().toLowerCase();
        }

        return true;
      });

      if (!match) {
        return NextResponse.json(
          { success: false, error: 'No examination record found for the provided Roll Number / Details.' },
          { status: 404 }
        );
      }

      if (!match.isPublished) {
        return NextResponse.json({
          success: true,
          isPublished: false,
          studentName: match.studentName,
          class: match.class,
          examName: match.examName,
          message: 'Result Not Declared Yet. Please contact the school administration or check back soon.',
        });
      }

      return NextResponse.json({
        success: true,
        isPublished: true,
        result: match,
      });
    }

    // 2. Admin / Teacher List Query
    let filtered = [...db.results];
    if (className) {
      filtered = filtered.filter((r) => r.class === className);
    }
    if (examName) {
      filtered = filtered.filter((r) => r.examName === examName);
    }

    const availableExams = Array.from(new Set(db.results.map((r) => r.examName)));

    return NextResponse.json({
      success: true,
      total: filtered.length,
      availableExams,
      results: filtered,
    });
  } catch (error: any) {
    console.error('Error fetching results:', error);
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
      class: className,
      dateOfBirth,
      examName,
      subjects,
      isPublished = true,
    } = body;

    if (!rollNo || !examName || !subjects || !Array.isArray(subjects) || subjects.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Roll number, exam name, and subjects list are required.' },
        { status: 400 }
      );
    }

    const db = dbManager.getDb();
    const student = db.students.find((s) => s.rollNo === String(rollNo));

    const finalStudentName = studentName || student?.studentName || `Student ${rollNo}`;
    const finalClass = className || student?.class || '5-A';
    const finalDob = dateOfBirth || student?.dateOfBirth || '2016-01-01';

    let totalMax = 0;
    let totalObtained = 0;

    const formattedSubjects: SubjectMark[] = subjects.map((sub: any) => {
      const maxMarks = Number(sub.maxMarks) || 100;
      const marksObtained = Number(sub.marksObtained) || 0;
      const subPct = (marksObtained / maxMarks) * 100;
      totalMax += maxMarks;
      totalObtained += marksObtained;

      return {
        subject: sub.subject,
        maxMarks,
        marksObtained,
        grade: calculateGrade(subPct),
      };
    });

    const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100 * 10) / 10 : 0;
    const overallGrade = calculateGrade(percentage);
    const resultStatus: 'PASS' | 'FAIL' = percentage >= 40 ? 'PASS' : 'FAIL';
    const now = new Date().toISOString();

    const existingIndex = db.results.findIndex(
      (r) => r.rollNo === String(rollNo) && r.examName === examName
    );

    let savedResult: StudentResult;

    if (existingIndex >= 0) {
      savedResult = {
        ...db.results[existingIndex],
        studentName: finalStudentName,
        class: finalClass,
        dateOfBirth: finalDob,
        subjects: formattedSubjects,
        totalMaxMarks: totalMax,
        totalMarksObtained: totalObtained,
        percentage,
        grade: overallGrade,
        resultStatus,
        isPublished,
        publishedAt: isPublished ? now : undefined,
      };
      db.results[existingIndex] = savedResult;
    } else {
      savedResult = {
        id: `res-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        rollNo: String(rollNo),
        studentName: finalStudentName,
        class: finalClass,
        dateOfBirth: finalDob,
        examName,
        subjects: formattedSubjects,
        totalMaxMarks: totalMax,
        totalMarksObtained: totalObtained,
        percentage,
        grade: overallGrade,
        resultStatus,
        isPublished,
        publishedAt: isPublished ? now : undefined,
        createdAt: now,
      };
      db.results.push(savedResult);
    }

    dbManager.saveDb(db);

    return NextResponse.json({
      success: true,
      message: 'Student marks entered and result generated successfully.',
      result: savedResult,
    });
  } catch (error: any) {
    console.error('Error saving result:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save student result' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { resultId, examName, class: className, isPublished } = body;

    const db = dbManager.getDb();
    const now = new Date().toISOString();
    let updatedCount = 0;

    if (resultId) {
      const match = db.results.find((r) => r.id === resultId);
      if (match) {
        match.isPublished = Boolean(isPublished);
        match.publishedAt = match.isPublished ? now : undefined;
        updatedCount++;
      }
    } else if (examName) {
      db.results.forEach((r) => {
        if (r.examName === examName && (!className || r.class === className)) {
          r.isPublished = Boolean(isPublished);
          r.publishedAt = r.isPublished ? now : undefined;
          updatedCount++;
        }
      });
    }

    dbManager.saveDb(db);

    return NextResponse.json({
      success: true,
      message: `Results ${isPublished ? 'PUBLISHED' : 'UNPUBLISHED'} successfully.`,
      updatedCount,
    });
  } catch (error: any) {
    console.error('Error toggling result publish state:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update result publish status' },
      { status: 500 }
    );
  }
}
