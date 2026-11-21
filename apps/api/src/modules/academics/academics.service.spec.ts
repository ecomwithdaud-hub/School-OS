import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AcademicsService } from './academics.service';
import { CurriculumService } from './curriculum.service';
import { BiseGazetteParserService } from './bise-gazette-parser.service';
import {
  ExamTermType,
  MatricBoard,
  StudentExamStatus,
} from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

describe('Academics Module (Sprint 10 Curriculum & BISE Exam Engine)', () => {
  let service: AcademicsService;
  let curriculum: CurriculumService;
  let gazetteParser: BiseGazetteParserService;
  let mockPrisma: any;

  const mockUser: UserContext = {
    userId: 'u-principal-1',
    schoolId: 'sch-lcphs',
    roles: [
      {
        role: 'PRINCIPAL' as any,
        campusScope: 'BOTH' as any,
      },
    ],
  };

  beforeEach(() => {
    mockPrisma = {
      subject: {
        count: vi.fn(),
        create: vi.fn(),
        findMany: vi.fn(),
        findFirst: vi.fn(),
      },
      examTerm: {
        findFirst: vi.fn(),
        create: vi.fn(),
        findMany: vi.fn(),
      },
      examMark: {
        upsert: vi.fn(),
        findMany: vi.fn(),
      },
      student: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
      biseRegistration: {
        findFirst: vi.fn(),
        upsert: vi.fn(),
      },
      biseGazetteEntry: {
        create: vi.fn(),
      },
    };

    curriculum = new CurriculumService();
    gazetteParser = new BiseGazetteParserService();
    service = new AcademicsService(mockPrisma, curriculum, gazetteParser);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('CurriculumService (Grading Scale & Subjects)', () => {
    it('should assign A+ grade for >= 80% with Urdu and English remarks', () => {
      const result = curriculum.calculateGrade(88.5);
      expect(result.grade).toBe('A+');
      expect(result.gpa).toBe(4.0);
      expect(result.status).toBe(StudentExamStatus.PASS);
      expect(result.remarksUr).toBe('شاندار کارکردگی');
    });

    it('should assign E grade for 33-39% and F for < 33%', () => {
      const eRes = curriculum.calculateGrade(35);
      expect(eRes.grade).toBe('E');
      expect(eRes.status).toBe(StudentExamStatus.PASS);

      const fRes = curriculum.calculateGrade(28);
      expect(fRes.grade).toBe('F');
      expect(fRes.status).toBe(StudentExamStatus.FAIL);
    });

    it('should mark absent students with F and 0.0 GPA', () => {
      const res = curriculum.calculateGrade(0, true);
      expect(res.grade).toBe('F');
      expect(res.status).toBe(StudentExamStatus.ABSENT);
      expect(res.remarksUr).toContain('غیر حاضر');
    });

    it('should provide default subject catalog for Playgroup to Grade 10', () => {
      const subjects = curriculum.getDefaultSubjects();
      expect(subjects.length).toBeGreaterThanOrEqual(10);
      const physics = subjects.find((s) => s.code === 'PHY-MAT');
      expect(physics).toBeDefined();
      expect(physics?.hasPractical).toBe(true);
      expect(physics?.practicalMaxMarks).toBe(15);
    });
  });

  describe('BiseGazetteParserService (Gazette Ingest)', () => {
    it('should parse standard pass entries from BISE Lahore format', () => {
      const gazetteRaw = `
        BOARD OF INTERMEDIATE & SECONDARY EDUCATION LAHORE
        MATRIC ANNUAL EXAMINATION 2026
        ROLL NO  CANDIDATE NAME          MARKS GRADE STATUS
        582910   ALI RAZA CHAUDHRY       1042  A+    PASS
        582911   USMAN TARIQ             980   A     PASS
      `;

      const result = gazetteParser.parseGazette(gazetteRaw, '2026', MatricBoard.BISE_LAHORE);
      expect(result.totalEntriesParsed).toBe(2);
      expect(result.totalPassed).toBe(2);
      expect(result.passPercentage).toBe(100);
      expect(result.entries[0].rollNumber).toBe('582910');
      expect(result.entries[0].candidateName).toBe('ALI RAZA CHAUDHRY');
      expect(result.entries[0].totalMarksObtained).toBe(1042);
      expect(result.entries[0].grade).toBe('A+');
    });

    it('should parse compartment and failure lines', () => {
      const gazetteRaw = `
        582912 ZAIN UL ABIDEEN COMP(PHY) FAIL
        582913 HAMZA MALIK 310 F FAIL
        582914 BILAL KHAN R/A ABSENT
      `;

      const result = gazetteParser.parseGazette(gazetteRaw, '2026', MatricBoard.BISE_LAHORE);
      expect(result.totalEntriesParsed).toBe(3);
      expect(result.totalPassed).toBe(0);
      expect(result.totalCompartments).toBe(1);
      expect(result.totalFailed).toBe(2);

      const comp = result.entries.find((e) => e.rollNumber === '582912');
      expect(comp?.resultStatus).toBe(StudentExamStatus.COMPARTMENT);
      expect(comp?.failedSubjects).toContain('PHY');

      const absent = result.entries.find((e) => e.rollNumber === '582914');
      expect(absent?.resultStatus).toBe(StudentExamStatus.ABSENT);
    });

    it('should throw BadRequestException on empty text input', () => {
      expect(() => gazetteParser.parseGazette('')).toThrow(BadRequestException);
    });
  });

  describe('AcademicsService', () => {
    it('should seed default subjects idempotently', async () => {
      mockPrisma.subject.count.mockResolvedValue(0);
      mockPrisma.subject.create.mockImplementation((args: any) =>
        Promise.resolve({ id: 'sub-new', ...args.data })
      );

      const res = await service.seedDefaultSubjects(mockUser);
      expect(res.count).toBeGreaterThanOrEqual(10);
      expect(mockPrisma.subject.create).toHaveBeenCalled();
    });

    it('should record bulk marks with automatic percentage and grading', async () => {
      mockPrisma.examTerm.findFirst.mockResolvedValue({
        id: 'term-1',
        schoolId: 'sch-lcphs',
        campusId: 'campus-boys-1',
        name: 'First Term Examination 2026',
        isLocked: false,
      });

      mockPrisma.subject.findFirst.mockResolvedValue({
        id: 'sub-phy',
        code: 'PHY-MAT',
        name: 'Physics',
        defaultMaxMarks: 75,
        hasPractical: true,
      });

      mockPrisma.examMark.upsert.mockResolvedValue({
        id: 'mark-1',
        totalMarksObtained: 65,
        percentage: 86.67,
        grade: 'A+',
        status: 'PASS',
      });

      const res = await service.recordBulkMarks(mockUser, {
        examTermId: 'term-1',
        subjectId: 'sub-phy',
        sectionId: 'sec-9a',
        marks: [
          {
            studentId: 'stud-1',
            theoryMarks: 52,
            practicalMarks: 13,
            teacherRemarks: 'Excellent lab skills',
          },
        ],
      });

      expect(res.count).toBe(1);
      expect(mockPrisma.examMark.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          create: expect.objectContaining({
            totalMarksObtained: 65,
            grade: 'A+',
            status: StudentExamStatus.PASS,
          }),
        })
      );
    });

    it('should generate high-fidelity report card and compute section class rank', async () => {
      mockPrisma.student.findFirst.mockResolvedValue({
        id: 'stud-1',
        schoolId: 'sch-lcphs',
        admissionNo: 'LCPHS-2026-0042',
        fullName: 'Muhammad Ahmad',
        family: { guardians: [{ isPrimary: true, user: { phone: '03001234567' } }] },
        enrollments: [
          {
            section: {
              id: 'sec-9a',
              gradeTier: 'G9',
              name: 'A',
              campus: { name: 'Boys Campus' },
            },
          },
        ],
      });

      mockPrisma.examTerm.findFirst.mockResolvedValue({
        id: 'term-1',
        name: 'Mid Term 2026',
        sessionYear: '2026-2027',
      });

      mockPrisma.examMark.findMany.mockResolvedValue([
        {
          totalMarksObtained: 85,
          maxMarks: 100,
          theoryMarks: 85,
          practicalMarks: 0,
          percentage: 85,
          grade: 'A+',
          status: 'PASS',
          teacherRemarks: 'Great job',
          subject: { code: 'ENG-MAT', name: 'English', urduName: 'انگریزی' },
        },
        {
          totalMarksObtained: 90,
          maxMarks: 100,
          theoryMarks: 90,
          practicalMarks: 0,
          percentage: 90,
          grade: 'A+',
          status: 'PASS',
          teacherRemarks: 'Outstanding',
          subject: { code: 'MTH-MAT', name: 'Mathematics', urduName: 'ریاضی' },
        },
      ]);

      // Mock peers in section for class rank calculation
      mockPrisma.student.findMany.mockResolvedValue([
        { id: 'stud-1', examMarks: [{ totalMarksObtained: 175 }] },
        { id: 'stud-2', examMarks: [{ totalMarksObtained: 160 }] },
        { id: 'stud-3', examMarks: [{ totalMarksObtained: 140 }] },
      ]);

      const reportCard = await service.generateReportCard(mockUser, 'stud-1', 'term-1');

      expect(reportCard.fullName).toBe('Muhammad Ahmad');
      expect(reportCard.totalMarksObtained).toBe(175);
      expect(reportCard.maxTotalMarks).toBe(200);
      expect(reportCard.overallPercentage).toBe(87.5);
      expect(reportCard.overallGrade).toBe('A+');
      expect(reportCard.classRank).toBe(1); // Top of the section!
      expect(reportCard.totalStudentsInSection).toBe(3);
      expect(reportCard.subjectLines.length).toBe(2);
    });

    it('should generate BISE candidate Roll Number Slip with schedules', async () => {
      mockPrisma.biseRegistration.findFirst.mockResolvedValue({
        rollNumber: '582910',
        registrationNo: '26-B-104928',
        stream: 'SCIENCE_BIO',
        biseBoard: 'BISE_LAHORE',
        examYear: '2026',
        examCenterName: 'Govt College of Science, Wahdat Road, Lahore',
        examCenterCode: 'LHR-842',
        student: {
          id: 'stud-1',
          fullName: 'Ali Raza Chaudhry',
          bFormNo: '35201-9876543-1',
          dateOfBirth: new Date('2010-04-15'),
          family: { guardians: [{ isPrimary: true }] },
        },
      });

      const slip = await service.generateBiseRollNumberSlip(mockUser, 'stud-1');

      expect(slip.rollNumber).toBe('582910');
      expect(slip.candidateName).toBe('Ali Raza Chaudhry');
      expect(slip.centerCode).toBe('LHR-842');
      expect(slip.theorySchedule.length).toBeGreaterThanOrEqual(5);
      expect(slip.practicalSchedule.length).toBeGreaterThanOrEqual(3);
      expect(slip.instructionsUrdu.length).toBeGreaterThanOrEqual(3);
    });
  });
});
