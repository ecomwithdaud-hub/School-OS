import { dbManager, StudentResult, SubjectMark } from '@/lib/db';
import { pdfService } from '@/utils/pdf/pdf.service';

export class ResultsModule {
  public static async enterMarks(
    rollNo: string,
    examName: string,
    subjects: { subject: string; maxMarks: number; marksObtained: number }[],
    options?: { studentName?: string; class?: string; dateOfBirth?: string; isPublished?: boolean }
  ) {
    const db = dbManager.getDb();
    const student = db.students.find((s) => s.rollNo === String(rollNo));

    let totalMax = 0;
    let totalObtained = 0;

    const formattedSubjects: SubjectMark[] = subjects.map((sub) => {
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

      return {
        subject: sub.subject,
        maxMarks,
        marksObtained,
        grade,
      };
    });

    const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100 * 10) / 10 : 0;
    let overallGrade = 'F';
    if (percentage >= 90) overallGrade = 'A+';
    else if (percentage >= 80) overallGrade = 'A';
    else if (percentage >= 70) overallGrade = 'B';
    else if (percentage >= 60) overallGrade = 'C';
    else if (percentage >= 40) overallGrade = 'D';

    const resultStatus: 'PASS' | 'FAIL' = percentage >= 40 ? 'PASS' : 'FAIL';
    const now = new Date().toISOString();
    const isPublished = options?.isPublished ?? true;

    const existingIdx = db.results.findIndex(
      (r) => r.rollNo === String(rollNo) && r.examName === examName
    );

    let saved: StudentResult;
    if (existingIdx >= 0) {
      saved = {
        ...db.results[existingIdx],
        subjects: formattedSubjects,
        totalMaxMarks: totalMax,
        totalMarksObtained: totalObtained,
        percentage,
        grade: overallGrade,
        resultStatus,
        isPublished,
        publishedAt: isPublished ? now : undefined,
      };
      db.results[existingIdx] = saved;
    } else {
      saved = {
        id: `res-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        rollNo: String(rollNo),
        studentName: options?.studentName || student?.studentName || `Student ${rollNo}`,
        class: options?.class || student?.class || '5-A',
        dateOfBirth: options?.dateOfBirth || student?.dateOfBirth || '2016-01-01',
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
      db.results.push(saved);
    }

    dbManager.saveDb(db);
    return saved;
  }

  public static getReportCard(resultId: string) {
    const db = dbManager.getDb();
    const result = db.results.find((r) => r.id === resultId);
    if (!result) throw new Error('Result not found');
    return pdfService.generateReportCardPdf(result);
  }
}
