import { prisma, ensureSeeded } from '@/lib/prisma';
import { pdfService } from '@/utils/pdf/pdf.service';

export interface SubjectMarkInput {
  subject: string;
  maxMarks: number;
  marksObtained: number;
}

export class ResultsModule {
  public static async enterMarks(
    rollNo: string,
    examName: string,
    subjects: SubjectMarkInput[],
    options?: { studentName?: string; class?: string; dateOfBirth?: string; isPublished?: boolean }
  ) {
    await ensureSeeded();

    const student = await prisma.student.findFirst({
      where: { rollNo: String(rollNo) },
    });

    let totalMax = 0;
    let totalObtained = 0;

    const formattedSubjects = subjects.map((sub) => {
      const maxMarks = Number(sub.maxMarks) || 100;
      const marksObtained = Number(sub.marksObtained) || 0;
      const pct = (marksObtained / maxMarks) * 100;
      totalMax += maxMarks;
      totalObtained += marksObtained;

      let grade = 'F';
      if (pct >= 90) grade = 'A+';
      else if (pct >= 80) grade = 'A';
      else if (pct >= 70) grade = 'B';
      else if (pct >= 60) grade = 'C';
      else if (pct >= 40) grade = 'D';

      return { subject: sub.subject, maxMarks, marksObtained, grade };
    });

    const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100 * 10) / 10 : 0;
    let overallGrade = 'F';
    if (percentage >= 90) overallGrade = 'A+';
    else if (percentage >= 80) overallGrade = 'A';
    else if (percentage >= 70) overallGrade = 'B';
    else if (percentage >= 60) overallGrade = 'C';
    else if (percentage >= 40) overallGrade = 'D';

    const resultStatus: 'PASS' | 'FAIL' = percentage >= 40 ? 'PASS' : 'FAIL';
    const isPublished = options?.isPublished ?? true;
    const now = new Date().toISOString();

    const saved = await prisma.studentResult.upsert({
      where: {
        rollNo_examName: {
          rollNo: String(rollNo),
          examName,
        },
      },
      update: {
        subjectsJson: JSON.stringify(formattedSubjects),
        totalMaxMarks: totalMax,
        totalObtained,
        percentage,
        grade: overallGrade,
        status: resultStatus,
        published: isPublished,
        publishedAt: isPublished ? now : null,
      },
      create: {
        studentId: student?.id ?? null,
        rollNo: String(rollNo),
        studentName: options?.studentName || student?.studentName || `Student ${rollNo}`,
        className: options?.class || student?.className || '5-A',
        dateOfBirth: options?.dateOfBirth || student?.dateOfBirth || '2016-01-01',
        examName,
        subjectsJson: JSON.stringify(formattedSubjects),
        totalMaxMarks: totalMax,
        totalObtained,
        percentage,
        grade: overallGrade,
        status: resultStatus,
        published: isPublished,
        publishedAt: isPublished ? now : null,
      },
    });

    return {
      ...saved,
      class: saved.className,
      subjects: formattedSubjects,
      totalMarksObtained: saved.totalObtained,
      resultStatus: saved.status as 'PASS' | 'FAIL',
      isPublished: saved.published,
      createdAt: saved.createdAt.toISOString(),
    };
  }

  public static async getReportCard(resultId: string) {
    await ensureSeeded();
    const result = await prisma.studentResult.findUnique({ where: { id: resultId } });
    if (!result) throw new Error('Result not found');

    return pdfService.generateReportCardPdf({
      id: result.id,
      rollNo: result.rollNo,
      studentName: result.studentName,
      class: result.className,
      dateOfBirth: result.dateOfBirth,
      examName: result.examName,
      subjects: JSON.parse(result.subjectsJson),
      totalMaxMarks: result.totalMaxMarks,
      totalMarksObtained: result.totalObtained,
      percentage: result.percentage,
      grade: result.grade,
      resultStatus: result.status as 'PASS' | 'FAIL',
      isPublished: result.published,
      publishedAt: result.publishedAt ?? undefined,
      createdAt: result.createdAt.toISOString(),
    });
  }
}
