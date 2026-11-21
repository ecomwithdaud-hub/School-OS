import { Injectable } from '@nestjs/common';
import {
  SubjectCategory,
  StudentExamStatus,
} from '@school-os/shared-types';

export interface GradeScaleResult {
  grade: string;
  gpa: number;
  remarksEn: string;
  remarksUr: string;
  status: StudentExamStatus;
}

@Injectable()
export class CurriculumService {
  /**
   * Deterministically calculates Punjab & BISE Matric Grade & GPA from percentage.
   */
  calculateGrade(percentage: number, isAbsent = false): GradeScaleResult {
    if (isAbsent) {
      return {
        grade: 'F',
        gpa: 0.0,
        remarksEn: 'Absent from Examination',
        remarksUr: 'امتحان سے غیر حاضر',
        status: StudentExamStatus.ABSENT,
      };
    }

    const pct = Math.max(0, Math.min(100, Math.round(percentage * 100) / 100));

    if (pct >= 80) {
      return {
        grade: 'A+',
        gpa: 4.0,
        remarksEn: 'Exceptional Performance',
        remarksUr: 'شاندار کارکردگی',
        status: StudentExamStatus.PASS,
      };
    } else if (pct >= 70) {
      return {
        grade: 'A',
        gpa: 3.7,
        remarksEn: 'Excellent Performance',
        remarksUr: 'بہترین کارکردگی',
        status: StudentExamStatus.PASS,
      };
    } else if (pct >= 60) {
      return {
        grade: 'B',
        gpa: 3.0,
        remarksEn: 'Very Good Performance',
        remarksUr: 'بہت خوب کارکردگی',
        status: StudentExamStatus.PASS,
      };
    } else if (pct >= 50) {
      return {
        grade: 'C',
        gpa: 2.5,
        remarksEn: 'Good Performance',
        remarksUr: 'اچھی کارکردگی',
        status: StudentExamStatus.PASS,
      };
    } else if (pct >= 40) {
      return {
        grade: 'D',
        gpa: 2.0,
        remarksEn: 'Fair / Satisfactory',
        remarksUr: 'مناسب کارکردگی',
        status: StudentExamStatus.PASS,
      };
    } else if (pct >= 33) {
      return {
        grade: 'E',
        gpa: 1.0,
        remarksEn: 'Passing / Needs Improvement',
        remarksUr: 'تسلی بخش / محنت درکار',
        status: StudentExamStatus.PASS,
      };
    } else {
      return {
        grade: 'F',
        gpa: 0.0,
        remarksEn: 'Unsatisfactory / Failed',
        remarksUr: 'نااہل / ناکام',
        status: StudentExamStatus.FAIL,
      };
    }
  }

  /**
   * Standard institutional subjects catalog for LCPHS (Playgroup to G10 Matric).
   */
  getDefaultSubjects() {
    return [
      // Primary & Middle (Playgroup - G8)
      {
        code: 'ENG-PRI',
        name: 'English Language & Reading',
        urduName: 'انگریزی زبان و قرات',
        category: SubjectCategory.COMPULSORY,
        gradeTier: 'G1',
        defaultMaxMarks: 100,
        passMarks: 33,
        hasPractical: false,
      },
      {
        code: 'URD-PRI',
        name: 'Urdu Language & Literature',
        urduName: 'اردو زبان و ادب',
        category: SubjectCategory.COMPULSORY,
        gradeTier: 'G1',
        defaultMaxMarks: 100,
        passMarks: 33,
        hasPractical: false,
      },
      {
        code: 'MTH-PRI',
        name: 'Mathematics',
        urduName: 'ریاضی',
        category: SubjectCategory.COMPULSORY,
        gradeTier: 'G1',
        defaultMaxMarks: 100,
        passMarks: 33,
        hasPractical: false,
      },
      {
        code: 'SCI-PRI',
        name: 'General Science',
        urduName: 'جنرل سائنس',
        category: SubjectCategory.COMPULSORY,
        gradeTier: 'G1',
        defaultMaxMarks: 100,
        passMarks: 33,
        hasPractical: false,
      },
      {
        code: 'ISL-PRI',
        name: 'Islamiyat & Nazra Quran',
        urduName: 'اسلامیات و ناظرہ قرآن',
        category: SubjectCategory.COMPULSORY,
        gradeTier: 'G1',
        defaultMaxMarks: 100,
        passMarks: 33,
        hasPractical: false,
      },

      // Matriculation (G9 - G10 BISE Lahore Board)
      {
        code: 'ENG-MAT',
        name: 'English Compulsory',
        urduName: 'انگریزی لازمی',
        category: SubjectCategory.COMPULSORY,
        gradeTier: 'G9',
        defaultMaxMarks: 75,
        passMarks: 25,
        hasPractical: false,
      },
      {
        code: 'URD-MAT',
        name: 'Urdu Compulsory',
        urduName: 'اردو لازمی',
        category: SubjectCategory.COMPULSORY,
        gradeTier: 'G9',
        defaultMaxMarks: 75,
        passMarks: 25,
        hasPractical: false,
      },
      {
        code: 'TJQ-MAT',
        name: 'Tarjuma-tul-Quran-ul-Majeed',
        urduName: 'ترجمة القرآن المجيد',
        category: SubjectCategory.COMPULSORY,
        gradeTier: 'G9',
        defaultMaxMarks: 50,
        passMarks: 17,
        hasPractical: false,
      },
      {
        code: 'ISL-MAT',
        name: 'Islamiyat Compulsory',
        urduName: 'اسلامیات لازمی',
        category: SubjectCategory.COMPULSORY,
        gradeTier: 'G9',
        defaultMaxMarks: 50,
        passMarks: 17,
        hasPractical: false,
      },
      {
        code: 'PKS-MAT',
        name: 'Pakistan Studies',
        urduName: 'مطالعہ پاکستان',
        category: SubjectCategory.COMPULSORY,
        gradeTier: 'G9',
        defaultMaxMarks: 50,
        passMarks: 17,
        hasPractical: false,
      },
      {
        code: 'MTH-MAT',
        name: 'Mathematics (Science)',
        urduName: 'ریاضی سائنس',
        category: SubjectCategory.ELECTIVE,
        gradeTier: 'G9',
        defaultMaxMarks: 75,
        passMarks: 25,
        hasPractical: false,
      },
      {
        code: 'PHY-MAT',
        name: 'Physics (Theory + Practical)',
        urduName: 'طبیعیات نظریہ و عملی',
        category: SubjectCategory.PRACTICAL,
        gradeTier: 'G9',
        defaultMaxMarks: 75, // 60 Theory + 15 Practical
        passMarks: 25,
        hasPractical: true,
        practicalMaxMarks: 15,
      },
      {
        code: 'CHM-MAT',
        name: 'Chemistry (Theory + Practical)',
        urduName: 'کیمیاء نظریہ و عملی',
        category: SubjectCategory.PRACTICAL,
        gradeTier: 'G9',
        defaultMaxMarks: 75, // 60 Theory + 15 Practical
        passMarks: 25,
        hasPractical: true,
        practicalMaxMarks: 15,
      },
      {
        code: 'BIO-MAT',
        name: 'Biology (Theory + Practical)',
        urduName: 'حیاتیات نظریہ و عملی',
        category: SubjectCategory.PRACTICAL,
        gradeTier: 'G9',
        defaultMaxMarks: 75, // 60 Theory + 15 Practical
        passMarks: 25,
        hasPractical: true,
        practicalMaxMarks: 15,
      },
      {
        code: 'CS-MAT',
        name: 'Computer Science (Theory + Practical)',
        urduName: 'کمپیوٹر سائنس نظریہ و عملی',
        category: SubjectCategory.PRACTICAL,
        gradeTier: 'G9',
        defaultMaxMarks: 75, // 50 Theory + 25 Practical
        passMarks: 25,
        hasPractical: true,
        practicalMaxMarks: 25,
      },
    ];
  }
}
