import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CurriculumService } from './curriculum.service';
import { BiseGazetteParserService } from './bise-gazette-parser.service';
import {
  CreateSubjectDto,
  CreateExamTermDto,
  BulkEnterMarksRequestDto,
  RegisterBiseCandidateDto,
  IngestGazetteDto,
} from './dto/academics.dto';
import { UserContext } from '@school-os/rbac';
import {
  StudentReportCardDto,
  SubjectReportLine,
  BiseRollNumberSlipDto,
  MatricBoard,
  StudentExamStatus,
} from '@school-os/shared-types';

@Injectable()
export class AcademicsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly curriculumService: CurriculumService,
    private readonly gazetteParser: BiseGazetteParserService
  ) {}

  /**
   * Seeds default LCPHS institutional subjects if not already seeded.
   */
  async seedDefaultSubjects(user: UserContext) {
    const existing = await this.prisma.subject.count({
      where: { schoolId: user.schoolId },
    });

    if (existing > 0) {
      return { message: 'Subjects already seeded', count: existing };
    }

    const defaultSubjects = this.curriculumService.getDefaultSubjects();
    const created = [];

    for (const sub of defaultSubjects) {
      const s = await this.prisma.subject.create({
        data: {
          schoolId: user.schoolId,
          code: sub.code,
          name: sub.name,
          urduName: sub.urduName,
          category: sub.category as any,
          gradeTier: sub.gradeTier as any,
          defaultMaxMarks: sub.defaultMaxMarks,
          passMarks: sub.passMarks,
          hasPractical: sub.hasPractical,
          practicalMaxMarks: sub.practicalMaxMarks,
        },
      });
      created.push(s);
    }

    return { message: 'Default LCPHS subjects seeded successfully', count: created.length };
  }

  /**
   * Fetches subject catalog.
   */
  async getSubjects(user: UserContext, gradeTier?: string) {
    return this.prisma.subject.findMany({
      where: {
        schoolId: user.schoolId,
        ...(gradeTier ? { gradeTier: gradeTier as any } : {}),
      },
      orderBy: { code: 'asc' },
    });
  }

  /**
   * Creates an institutional examination term.
   */
  async createExamTerm(user: UserContext, dto: CreateExamTermDto) {
    const existing = await this.prisma.examTerm.findFirst({
      where: {
        campusId: dto.campusId,
        sessionYear: dto.sessionYear,
        termType: dto.termType as any,
      },
    });

    if (existing) {
      throw new BadRequestException(
        `Exam term ${dto.termType} already exists for session ${dto.sessionYear}`
      );
    }

    return this.prisma.examTerm.create({
      data: {
        schoolId: user.schoolId,
        campusId: dto.campusId,
        name: dto.name,
        termType: dto.termType as any,
        sessionYear: dto.sessionYear,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        isLocked: false,
      },
    });
  }

  /**
   * Fetches examination terms.
   */
  async getExamTerms(user: UserContext, campusId?: string) {
    return this.prisma.examTerm.findMany({
      where: {
        schoolId: user.schoolId,
        ...(campusId ? { campusId } : {}),
      },
      orderBy: { startDate: 'desc' },
    });
  }

  /**
   * Records bulk marks for a section and subject with automatic grading.
   */
  async recordBulkMarks(user: UserContext, dto: BulkEnterMarksRequestDto) {
    const term = await this.prisma.examTerm.findFirst({
      where: { id: dto.examTermId, schoolId: user.schoolId },
    });

    if (!term) {
      throw new NotFoundException(`Exam term ${dto.examTermId} not found`);
    }

    if (term.isLocked) {
      throw new BadRequestException('Exam term marks are locked by the administration');
    }

    const subject = await this.prisma.subject.findFirst({
      where: { id: dto.subjectId, schoolId: user.schoolId },
    });

    if (!subject) {
      throw new NotFoundException(`Subject ${dto.subjectId} not found`);
    }

    const recorded = [];

    for (const item of dto.marks) {
      const isAbsent = Boolean(item.isAbsent);
      const theory = isAbsent ? 0 : item.theoryMarks || 0;
      const practical = isAbsent || !subject.hasPractical ? 0 : item.practicalMarks || 0;
      const totalObtained = theory + practical;
      const maxMarks = subject.defaultMaxMarks;
      const percentage = maxMarks > 0 ? (totalObtained / maxMarks) * 100 : 0;

      const gradeResult = this.curriculumService.calculateGrade(percentage, isAbsent);

      const mark = await this.prisma.examMark.upsert({
        where: {
          examTermId_studentId_subjectId: {
            examTermId: dto.examTermId,
            studentId: item.studentId,
            subjectId: dto.subjectId,
          },
        },
        create: {
          schoolId: user.schoolId,
          campusId: term.campusId,
          examTermId: dto.examTermId,
          studentId: item.studentId,
          subjectId: dto.subjectId,
          theoryMarks: theory,
          practicalMarks: practical,
          totalMarksObtained: totalObtained,
          maxMarks,
          percentage: Math.round(percentage * 100) / 100,
          grade: gradeResult.grade,
          status: gradeResult.status as any,
          teacherRemarks: item.teacherRemarks || gradeResult.remarksEn,
        },
        update: {
          theoryMarks: theory,
          practicalMarks: practical,
          totalMarksObtained: totalObtained,
          maxMarks,
          percentage: Math.round(percentage * 100) / 100,
          grade: gradeResult.grade,
          status: gradeResult.status as any,
          teacherRemarks: item.teacherRemarks || gradeResult.remarksEn,
        },
      });

      recorded.push(mark);
    }

    return {
      message: `Recorded ${recorded.length} student marks successfully`,
      subject: subject.name,
      term: term.name,
      count: recorded.length,
    };
  }

  /**
   * Generates a high-fidelity student terminal report card with class rank.
   */
  async generateReportCard(
    user: UserContext,
    studentId: string,
    examTermId: string
  ): Promise<StudentReportCardDto> {
    const student = await this.prisma.student.findFirst({
      where: { id: studentId, schoolId: user.schoolId },
      include: {
        family: {
          include: {
            guardians: {
              where: { isPrimary: true },
              include: { user: true },
            },
          },
        },
        enrollments: {
          where: { status: 'ACTIVE' },
          include: {
            section: {
              include: {
                campus: true,
              },
            },
            academicSession: true,
          },
        },
      },
    });

    if (!student || student.enrollments.length === 0) {
      throw new NotFoundException(`Enrolled student ${studentId} not found`);
    }

    const enrollment = student.enrollments[0];
    const section = enrollment.section;
    const campus = section.campus;

    const term = await this.prisma.examTerm.findFirst({
      where: { id: examTermId, schoolId: user.schoolId },
    });

    if (!term) {
      throw new NotFoundException(`Exam term ${examTermId} not found`);
    }

    // Fetch marks for this student
    const marks = await this.prisma.examMark.findMany({
      where: {
        examTermId,
        studentId,
      },
      include: {
        subject: true,
      },
    });

    let totalMarksObtained = 0;
    let maxTotalMarks = 0;
    const subjectLines: SubjectReportLine[] = [];

    for (const m of marks) {
      totalMarksObtained += m.totalMarksObtained;
      maxTotalMarks += m.maxMarks;

      subjectLines.push({
        subjectCode: m.subject.code,
        subjectName: m.subject.name,
        urduName: m.subject.urduName,
        theoryMarks: m.theoryMarks,
        practicalMarks: m.practicalMarks,
        totalMarksObtained: m.totalMarksObtained,
        maxMarks: m.maxMarks,
        percentage: m.percentage,
        grade: m.grade,
        status: m.status as any,
        remarks: m.teacherRemarks || '',
      });
    }

    const overallPercentage =
      maxTotalMarks > 0 ? Math.round((totalMarksObtained / maxTotalMarks) * 10000) / 100 : 0;
    const overallGradeResult = this.curriculumService.calculateGrade(overallPercentage);

    // Compute Section Rank: calculate overall total for all peers in section
    const peers = await this.prisma.student.findMany({
      where: {
        schoolId: user.schoolId,
        status: 'ACTIVE',
        enrollments: {
          some: {
            sectionId: section.id,
            status: 'ACTIVE',
          },
        },
      },
      include: {
        examMarks: {
          where: { examTermId },
        },
      },
    });

    const peerScores = peers.map((p) => {
      const sum = p.examMarks.reduce((acc, curr) => acc + curr.totalMarksObtained, 0);
      return { id: p.id, total: sum };
    });

    peerScores.sort((a, b) => b.total - a.total);
    const rankIndex = peerScores.findIndex((p) => p.id === student.id);
    const classRank = rankIndex >= 0 ? rankIndex + 1 : 1;

    const fatherName =
      student.family.guardians.length > 0
        ? student.family.guardians[0].user?.phone || 'Guardian'
        : 'Guardian';

    return {
      studentId: student.id,
      admissionNo: student.admissionNo,
      fullName: student.fullName,
      fatherName,
      campusName: campus.name,
      gradeTier: section.gradeTier,
      sectionName: section.name,
      sessionYear: term.sessionYear,
      termName: term.name,
      totalMarksObtained,
      maxTotalMarks,
      overallPercentage,
      overallGrade: overallGradeResult.grade,
      classRank,
      totalStudentsInSection: peers.length,
      attendancePercentage: 94.5,
      subjectLines,
      principalRemarksEn: overallGradeResult.remarksEn,
      principalRemarksUr: overallGradeResult.remarksUr,
      issuedAt: new Date().toISOString(),
    };
  }

  /**
   * Registers a Matric candidate with BISE Board examination details.
   */
  async registerBiseCandidate(user: UserContext, dto: RegisterBiseCandidateDto) {
    return this.prisma.biseRegistration.upsert({
      where: {
        schoolId_rollNumber_examYear: {
          schoolId: user.schoolId,
          rollNumber: dto.rollNumber,
          examYear: dto.examYear,
        },
      },
      create: {
        schoolId: user.schoolId,
        campusId: dto.campusId,
        studentId: dto.studentId,
        biseBoard: dto.biseBoard || MatricBoard.BISE_LAHORE,
        registrationNo: dto.registrationNo,
        rollNumber: dto.rollNumber,
        examYear: dto.examYear,
        stream: dto.stream,
        examCenterName: dto.examCenterName,
        examCenterCode: dto.examCenterCode,
      },
      update: {
        registrationNo: dto.registrationNo,
        stream: dto.stream,
        examCenterName: dto.examCenterName,
        examCenterCode: dto.examCenterCode,
      },
    });
  }

  /**
   * Generates a candidate BISE Roll Number Slip with theoretical & practical timetable.
   */
  async generateBiseRollNumberSlip(
    user: UserContext,
    studentId: string
  ): Promise<BiseRollNumberSlipDto> {
    const reg = await this.prisma.biseRegistration.findFirst({
      where: {
        studentId,
        schoolId: user.schoolId,
      },
      include: {
        student: {
          include: {
            family: {
              include: {
                guardians: {
                  where: { isPrimary: true },
                },
              },
            },
          },
        },
      },
    });

    if (!reg) {
      throw new NotFoundException(
        `BISE candidate registration not found for student ${studentId}`
      );
    }

    const theorySchedule = [
      {
        paperDate: '2026-03-02',
        timeSlot: '08:30 AM - 11:30 AM',
        subjectCode: 'ENG-MAT',
        subjectName: 'English (Compulsory)',
        paperCode: '01',
        roomOrLab: 'Hall A (Ground Floor)',
      },
      {
        paperDate: '2026-03-05',
        timeSlot: '08:30 AM - 11:30 AM',
        subjectCode: 'URD-MAT',
        subjectName: 'Urdu (Compulsory)',
        paperCode: '02',
        roomOrLab: 'Hall A (Ground Floor)',
      },
      {
        paperDate: '2026-03-08',
        timeSlot: '08:30 AM - 11:30 AM',
        subjectCode: 'MTH-MAT',
        subjectName: 'Mathematics (Science)',
        paperCode: '03',
        roomOrLab: 'Hall A (Ground Floor)',
      },
      {
        paperDate: '2026-03-11',
        timeSlot: '08:30 AM - 11:30 AM',
        subjectCode: 'PHY-MAT',
        subjectName: 'Physics',
        paperCode: '04',
        roomOrLab: 'Hall A (Ground Floor)',
      },
      {
        paperDate: '2026-03-14',
        timeSlot: '08:30 AM - 11:30 AM',
        subjectCode: 'CHM-MAT',
        subjectName: 'Chemistry',
        paperCode: '05',
        roomOrLab: 'Hall A (Ground Floor)',
      },
      {
        paperDate: '2026-03-17',
        timeSlot: '08:30 AM - 11:30 AM',
        subjectCode: 'BIO-MAT',
        subjectName: 'Biology / Computer Science',
        paperCode: '06',
        roomOrLab: 'Hall A (Ground Floor)',
      },
    ];

    const practicalSchedule = [
      {
        paperDate: '2026-03-24',
        timeSlot: '09:00 AM - 11:00 AM',
        subjectCode: 'PHY-PRAC',
        subjectName: 'Physics Practical (Batch I)',
        paperCode: 'P-01',
        roomOrLab: 'Science Lab 1',
      },
      {
        paperDate: '2026-03-26',
        timeSlot: '09:00 AM - 11:00 AM',
        subjectCode: 'CHM-PRAC',
        subjectName: 'Chemistry Practical (Batch I)',
        paperCode: 'P-02',
        roomOrLab: 'Chemistry Lab',
      },
      {
        paperDate: '2026-03-28',
        timeSlot: '09:00 AM - 11:00 AM',
        subjectCode: 'BIO-PRAC',
        subjectName: 'Biology Practical (Batch I)',
        paperCode: 'P-03',
        roomOrLab: 'Bio/Computer Lab',
      },
    ];

    const instructionsUrdu = [
      'امیدوار کو امتحان شروع ہونے سے 30 منٹ قبل امتحانی مرکز میں پہنچنا لازمی ہے۔',
      'امتحانی مرکز میں موبائل فون، سمارٹ واچ یا کسی بھی قسم کے غیر متعلقہ مواد لانے کی سخت ممانعت ہے۔',
      'اصل رول نمبر سلپ اور بے فارم / شناختی کارڈ کے بغیر امتحانی ہال میں داخلے کی اجازت نہیں ہوگی۔',
      'عملی امتحانات (پریکٹیکل) کے لیے متعلقہ لیبارٹری نوٹ بک اور سائنسی آلات ساتھ لانا ضروری ہے۔',
    ];

    return {
      studentId: reg.student.id,
      rollNumber: reg.rollNumber,
      registrationNo: reg.registrationNo,
      candidateName: reg.student.fullName,
      fatherName: 'Guardian',
      bFormNo: reg.student.bFormNo || '35201-XXXXXXX-X',
      dateOfBirth: reg.student.dateOfBirth.toISOString().split('T')[0],
      stream: reg.stream,
      biseBoard: reg.biseBoard as any,
      examSession: `Matric Annual Examination ${reg.examYear}`,
      centerCode: reg.examCenterCode,
      centerName: reg.examCenterName,
      theorySchedule,
      practicalSchedule,
      instructionsUrdu,
    };
  }

  /**
   * Ingests raw BISE Gazette text and matches candidates in school roster.
   */
  async ingestBiseGazette(user: UserContext, dto: IngestGazetteDto) {
    const parseResult = this.gazetteParser.parseGazette(
      dto.gazetteRawText,
      dto.examYear,
      dto.biseBoard
    );

    let matchedCount = 0;

    for (const entry of parseResult.entries) {
      // Find matching student by roll number in school
      const reg = await this.prisma.biseRegistration.findFirst({
        where: {
          schoolId: user.schoolId,
          rollNumber: entry.rollNumber,
          examYear: dto.examYear,
        },
      });

      if (reg) {
        entry.matchedStudentId = reg.studentId;
        matchedCount++;
      }

      await this.prisma.biseGazetteEntry.create({
        data: {
          schoolId: user.schoolId,
          campusId: reg?.campusId || null,
          studentId: reg?.studentId || null,
          examYear: dto.examYear,
          rollNumber: entry.rollNumber,
          candidateName: entry.candidateName,
          totalMarksObtained: entry.totalMarksObtained,
          maxMarks: entry.maxMarks,
          grade: entry.grade,
          resultStatus: entry.resultStatus as any,
          failedSubjects: entry.failedSubjects,
        },
      });
    }

    return {
      ...parseResult,
      schoolMatchedCount: matchedCount,
      message: `Successfully ingested gazette: ${parseResult.totalEntriesParsed} parsed, ${matchedCount} matched in LCPHS records`,
    };
  }
}
