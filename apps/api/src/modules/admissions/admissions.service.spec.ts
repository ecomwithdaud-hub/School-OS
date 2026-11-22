import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { AdmissionsService } from './admissions.service';
import { UserContext } from '@school-os/rbac';
import { QuotaCategory, AdmissionStatus } from '@school-os/shared-types';

describe('AdmissionsService (Sprint 15 Student Admissions, Assessments & Merit Lists)', () => {
  let service: AdmissionsService;
  let mockPrisma: any;

  const mockUser: UserContext = {
    userId: 'u-admissions-1',
    schoolId: 'sch-demo',
    roles: [
      {
        role: 'ADMISSIONS_OFFICER' as any,
        campusScope: 'BOTH' as any,
      },
    ],
  };

  beforeEach(() => {
    mockPrisma = {
      schoolSettings: {
        findUnique: vi.fn().mockResolvedValue({ schoolCode: 'DEMO' }),
      },
      campus: {
        findUnique: vi.fn(),
      },
      admissionApplication: {
        count: vi.fn(),
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      guardian: {
        findFirst: vi.fn(),
        create: vi.fn(),
      },
      family: {
        findFirst: vi.fn(),
        create: vi.fn(),
      },
      user: {
        findFirst: vi.fn(),
        create: vi.fn(),
      },
      student: {
        count: vi.fn(),
        create: vi.fn(),
      },
      studentGuardian: {
        create: vi.fn(),
      },
      academicSession: {
        findFirst: vi.fn(),
        create: vi.fn(),
      },
      enrollment: {
        create: vi.fn(),
      },
      challan: {
        count: vi.fn(),
        create: vi.fn(),
      },
      feeHead: {
        findFirst: vi.fn(),
        create: vi.fn(),
      },
      challanLine: {
        createMany: vi.fn(),
      },
      chartOfAccount: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
      journalEntry: {
        create: vi.fn(),
      },
      auditLog: {
        create: vi.fn(),
      },
    };

    service = new AdmissionsService(mockPrisma);
  });

  describe('Application Intake & Sibling Detection', () => {
    it('should register a new applicant with auto-minted application number', async () => {
      mockPrisma.campus.findUnique.mockResolvedValue({ id: 'c-boys', code: 'BOYS', name: 'Boys Campus' });
      mockPrisma.admissionApplication.count.mockResolvedValue(41); // Next seq 0042
      mockPrisma.guardian.findFirst.mockResolvedValue(null);

      mockPrisma.admissionApplication.create.mockImplementation((args: any) => ({
        id: 'app-1',
        ...args.data,
        createdAt: new Date(),
        updatedAt: new Date(),
        campus: { name: 'Boys Campus' },
      }));

      const res = await service.createApplication(mockUser, {
        campusId: 'c-boys',
        academicSessionYear: '2026-2027',
        targetGrade: 'Grade 9 (Science)',
        studentName: 'Demo Student 01',
        dateOfBirth: '2011-04-15',
        gender: 'MALE',
        bFormNumber: '00000-0000000-1',
        fatherName: 'Demo Guardian 01',
        fatherCnic: '00000-0000000-2',
        guardianPhone: '+923000000001',
        homeAddress: 'House 0, Street 0, Demo Sector',
        guardianConsent: true,
      });

      expect(res.applicationNumber).toBe('APP-2026-0042');
      expect(res.studentName).toBe('Demo Student 01');
      expect(res.status).toBe(AdmissionStatus.APPLIED);
      expect(res.quotaCategory).toBe(QuotaCategory.OPEN_MERIT);
    });

    it('should reject admission application without explicit guardian consent', async () => {
      await expect(
        service.createApplication(mockUser, {
          campusId: 'c-boys',
          academicSessionYear: '2026-2027',
          targetGrade: 'Grade 9 (Science)',
          studentName: 'Demo Student 01',
          dateOfBirth: '2011-04-15',
          gender: 'MALE',
          bFormNumber: '00000-0000000-1',
          fatherName: 'Demo Guardian 01',
          fatherCnic: '00000-0000000-2',
          guardianPhone: '+923000000001',
          homeAddress: 'House 0, Street 0, Demo Sector',
          guardianConsent: false,
        })
      ).rejects.toThrow('Guardian consent is mandatory for child data admission processing');
    });

    it('should auto-detect enrolled sibling by father CNIC as a SUGGESTION ONLY (not auto-confirmed)', async () => {
      mockPrisma.campus.findUnique.mockResolvedValue({ id: 'c-boys', code: 'BOYS', name: 'Boys Campus' });
      mockPrisma.admissionApplication.count.mockResolvedValue(10);

      // Existing enrolled sibling found under same Father CNIC
      mockPrisma.guardian.findFirst.mockResolvedValue({
        id: 'g-1',
        studentGuardians: [
          {
            studentId: 'st-elder-sibling-1',
            student: { fullName: 'Demo Student 02 (Grade 10)' },
          },
        ],
      });

      mockPrisma.admissionApplication.create.mockImplementation((args: any) => ({
        id: 'app-sib-1',
        ...args.data,
        createdAt: new Date(),
        updatedAt: new Date(),
        campus: { name: 'Boys Campus' },
      }));

      const res = await service.createApplication(mockUser, {
        campusId: 'c-boys',
        academicSessionYear: '2026-2027',
        targetGrade: 'Grade 6',
        studentName: 'Demo Student 03',
        dateOfBirth: '2014-08-10',
        gender: 'MALE',
        bFormNumber: '00000-0000000-3',
        fatherName: 'Demo Guardian 01',
        fatherCnic: '00000-0000000-2',
        guardianPhone: '+923000000001',
        homeAddress: 'House 0, Street 0, Demo Sector',
        guardianConsent: true,
      });

      // Invariant: Auto-detection creates a suggestion only, does not auto-confirm or grant concession quota
      expect(res.suggestedSiblingStudentId).toBe('st-elder-sibling-1');
      expect(res.siblingStudentId).toBeNull();
      expect(res.isSiblingConfirmed).toBe(false);
      expect(res.quotaCategory).toBe(QuotaCategory.OPEN_MERIT);
    });

    it('should reject admission application without explicit guardian consent', async () => {
      await expect(
        service.createApplication(mockUser, {
          campusId: 'c-boys',
          academicSessionYear: '2026-2027',
          targetGrade: 'Grade 9 (Science)',
          studentName: 'Demo Student 01',
          dateOfBirth: '2011-04-15',
          gender: 'MALE',
          bFormNumber: '00000-0000000-1',
          fatherName: 'Demo Guardian 01',
          fatherCnic: '00000-0000000-2',
          guardianPhone: '+923000000001',
          homeAddress: 'House 0, Street 0, Demo Sector',
          guardianConsent: false,
        })
      ).rejects.toThrow('Guardian consent is mandatory for child data admission processing');
    });

    it('Campus Admin must explicitly confirm sibling link, updating quota and logging audit entry', async () => {
      const existingApp = {
        id: 'app-sib-1',
        applicationNumber: 'APP-2026-0011',
        suggestedSiblingStudentId: 'st-elder-sibling-1',
        siblingStudentId: null,
        isSiblingConfirmed: false,
        quotaCategory: 'OPEN_MERIT',
        campus: { name: 'Boys Campus' },
      };

      mockPrisma.admissionApplication.findUnique.mockResolvedValue(existingApp);
      mockPrisma.admissionApplication.update.mockResolvedValue({
        ...existingApp,
        siblingStudentId: 'st-elder-sibling-1',
        isSiblingConfirmed: true,
        quotaCategory: 'SIBLING_CONCESSION',
      });
      mockPrisma.auditLog.create.mockResolvedValue({ id: 'audit-1' });

      const confirmed = await service.confirmSiblingLink(mockUser, 'app-sib-1');

      expect(confirmed.siblingStudentId).toBe('st-elder-sibling-1');
      expect(confirmed.isSiblingConfirmed).toBe(true);
      expect(confirmed.quotaCategory).toBe(QuotaCategory.SIBLING_CONCESSION);

      // Verify Audit Log emission
      expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            action: 'CONFIRM_SIBLING_LINK',
            entity: 'AdmissionApplication',
            entityId: 'app-sib-1',
          }),
        })
      );
    });

    it('Campus Admin can unlink sibling, resetting quota and logging audit entry', async () => {
      const existingConfirmedApp = {
        id: 'app-sib-1',
        applicationNumber: 'APP-2026-0011',
        suggestedSiblingStudentId: 'st-elder-sibling-1',
        siblingStudentId: 'st-elder-sibling-1',
        isSiblingConfirmed: true,
        quotaCategory: 'SIBLING_CONCESSION',
        campus: { name: 'Boys Campus' },
      };

      mockPrisma.admissionApplication.findUnique.mockResolvedValue(existingConfirmedApp);
      mockPrisma.admissionApplication.update.mockResolvedValue({
        ...existingConfirmedApp,
        siblingStudentId: null,
        suggestedSiblingStudentId: null,
        isSiblingConfirmed: false,
        quotaCategory: 'OPEN_MERIT',
      });
      mockPrisma.auditLog.create.mockResolvedValue({ id: 'audit-2' });

      const unlinked = await service.unlinkSibling(mockUser, 'app-sib-1', 'False positive guardian match');

      expect(unlinked.siblingStudentId).toBeNull();
      expect(unlinked.isSiblingConfirmed).toBe(false);
      expect(unlinked.quotaCategory).toBe(QuotaCategory.OPEN_MERIT);

      // Verify Audit Log emission
      expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            action: 'UNLINK_SIBLING',
            entity: 'AdmissionApplication',
            entityId: 'app-sib-1',
          }),
        })
      );
    });
  });

  describe('Entrance Assessment & Roll Slip Scheduling', () => {
    it('should schedule entrance test and mint candidate roll number', async () => {
      mockPrisma.admissionApplication.findUnique.mockResolvedValue({
        id: 'app-1',
        schoolId: 'sch-demo',
        applicationNumber: 'APP-2026-0042',
        targetGrade: 'Grade 9 (Science)',
      });

      mockPrisma.admissionApplication.update.mockImplementation((args: any) => ({
        id: 'app-1',
        applicationNumber: 'APP-2026-0042',
        targetGrade: 'Grade 9 (Science)',
        studentName: 'Demo Student 01',
        gender: 'MALE',
        bFormNumber: '00000-0000000-2',
        fatherName: 'Tariq Mehmood',
        fatherCnic: '00000-0000000-1',
        guardianPhone: '+923001234567',
        homeAddress: 'RA Bazar',
        quotaCategory: 'OPEN_MERIT',
        ...args.data,
        campus: { name: 'Boys Campus' },
      }));

      const res = await service.scheduleTest(mockUser, 'app-1', {
        testDate: '2026-12-05',
        testRoom: 'Examination Hall A (Senior Wing)',
      });

      expect(res.testRollNumber).toBe('ROLL-GRAD-0042');
      expect(res.testRoom).toBe('Examination Hall A (Senior Wing)');
      expect(res.status).toBe(AdmissionStatus.TEST_SCHEDULED);
    });

    it('should record subject marks and calculate total and percentage score', async () => {
      mockPrisma.admissionApplication.findUnique.mockResolvedValue({
        id: 'app-1',
        schoolId: 'sch-demo',
        applicationNumber: 'APP-2026-0042',
      });

      mockPrisma.admissionApplication.update.mockImplementation((args: any) => ({
        id: 'app-1',
        applicationNumber: 'APP-2026-0042',
        studentName: 'Demo Student 01',
        gender: 'MALE',
        bFormNumber: '00000-0000000-1',
        fatherName: 'Demo Guardian 01',
        fatherCnic: '00000-0000000-2',
        guardianPhone: '+923000000001',
        homeAddress: 'Demo Sector',
        quotaCategory: 'OPEN_MERIT',
        ...args.data,
        campus: { name: 'Boys Campus' },
      }));

      // Urdu 22/25, English 23/25, Math 24/25, Science 21/25 = 90/100 (90%)
      const res = await service.recordTestScore(mockUser, 'app-1', {
        testMarksUrdu: 22,
        testMarksEnglish: 23,
        testMarksMath: 24,
        testMarksScience: 21,
        interviewRemarks: 'Confident, excellent mental math skills',
      });

      expect(res.totalScore).toBe(90);
      expect(res.percentageScore).toBe(90);
      expect(res.status).toBe(AdmissionStatus.TEST_COMPLETED);
    });
  });

  describe('Merit Ranking & Admission Offers', () => {
    it('should rank applicants by percentage and issue admission offers to top candidates', async () => {
      mockPrisma.admissionApplication.findMany.mockResolvedValue([
        {
          id: 'app-top',
          applicationNumber: 'APP-2026-0001',
          studentName: 'Demo Student 04',
          fatherName: 'Demo Guardian 02',
          bFormNumber: '00000-0000000-4',
          quotaCategory: 'OPEN_MERIT',
          totalScore: 94,
          percentageScore: 94,
          dateOfBirth: new Date('2011-05-10'),
        },
        {
          id: 'app-second',
          applicationNumber: 'APP-2026-0002',
          studentName: 'Demo Student 05',
          fatherName: 'Demo Guardian 03',
          bFormNumber: '00000-0000000-6',
          quotaCategory: 'OPEN_MERIT',
          totalScore: 88,
          percentageScore: 88,
          dateOfBirth: new Date('2011-03-12'),
        },
      ]);

      mockPrisma.admissionApplication.update.mockResolvedValue({});

      const res = await service.generateMeritList(mockUser, {
        campusId: 'c-boys',
        academicSessionYear: '2026-2027',
        targetGrade: 'Grade 9 (Science)',
        minimumPassingPercentage: 50,
        totalSeatsAvailable: 30,
      });

      expect(res.totalApplicantsTested).toBe(2);
      expect(res.qualifiedApplicantsCount).toBe(2);
      expect(res.rankedApplicants[0].meritRank).toBe(1);
      expect(res.rankedApplicants[0].isOffered).toBe(true);
      expect(res.rankedApplicants[1].meritRank).toBe(2);
      expect(res.rankedApplicants[1].isOffered).toBe(true);
    });
  });

  describe('1-Click Enrollment Conversion & Balanced General Ledger', () => {
    it('should convert candidate to active student, generate 3-part Admission Challan, and post balanced GL entry', async () => {
      mockPrisma.admissionApplication.findUnique.mockResolvedValue({
        id: 'app-top',
        schoolId: 'sch-demo',
        campusId: 'c-boys',
        applicationNumber: 'APP-2026-0001',
        academicSessionYear: '2026-2027',
        targetGrade: 'Grade 9 (Science)',
        studentName: 'Demo Student 04',
        gender: 'MALE',
        bFormNumber: '00000-0000000-4',
        dateOfBirth: new Date('2011-05-10'),
        fatherName: 'Demo Guardian 02',
        fatherCnic: '00000-0000000-5',
        guardianPhone: '+923000000002',
        guardianEmail: 'demo.guardian@demo.test',
        status: 'OFFERED',
        campus: { code: 'BOYS', name: 'Boys Campus' },
      });

      mockPrisma.student.count.mockResolvedValue(104);
      mockPrisma.family.findFirst.mockResolvedValue(null);
      mockPrisma.family.create.mockResolvedValue({ id: 'fam-new-1', familyCode: 'FAM-123456' });
      mockPrisma.user.findFirst.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue({ id: 'u-parent-new' });
      mockPrisma.guardian.create.mockResolvedValue({ id: 'g-new-1' });
      mockPrisma.student.create.mockResolvedValue({
        id: 'st-new-1',
        fullName: 'Demo Student 04',
        admissionNo: 'DEMO-BC-2026-0105',
      });
      mockPrisma.guardian.findFirst.mockResolvedValue({ id: 'g-new-1' });
      mockPrisma.academicSession.findFirst.mockResolvedValue({ id: 'sess-1' });
      mockPrisma.challan.count.mockResolvedValue(881);
      mockPrisma.challan.create.mockResolvedValue({ id: 'chl-adm-1', challanNumber: 'CHL-2026-00882' });
      mockPrisma.feeHead.findFirst.mockResolvedValue({ id: 'fh-1', name: 'Admission Fee' });
      mockPrisma.chartOfAccount.findUnique.mockImplementation(({ where }: any) => ({
        id: `acc-${where.schoolId_accountCode.accountCode}`,
        accountCode: where.schoolId_accountCode.accountCode,
      }));
      mockPrisma.journalEntry.create.mockResolvedValue({ id: 'je-adm-entry' });
      mockPrisma.admissionApplication.update.mockResolvedValue({});

      const res = await service.convertEnrollment(mockUser, 'app-top', {
        admissionFeePaisa: 1500000, // Rs. 15,000
        securityDepositPaisa: 1000000, // Rs. 10,000
        firstMonthTuitionPaisa: 650000, // Rs. 6,500
        postAdmissionGl: true,
      });

      expect(res.admissionNumber).toBe('DEMO-BC-2026-0105');
      expect(res.challanNumber).toBe('CHL-2026-00882');
      expect(res.totalAdmissionFeePaisa).toBe(3150000); // Rs. 31,500
      expect(res.journalEntryId).toBe('je-adm-entry');

      // Verify Balanced Double-Entry Invariant: Debit 1010-CASH == Credits
      expect(mockPrisma.journalEntry.create).toHaveBeenCalled();
      const callArgs = mockPrisma.journalEntry.create.mock.calls[0][0];
      const lines = callArgs.data.lines.create;
      expect(lines).toHaveLength(4);
      // Debit Cash
      expect(lines[0].debitPaisa).toBe(BigInt(3150000));
      expect(lines[0].creditPaisa).toBe(BigInt(0));
      // Credit Admission Fee Revenue
      expect(lines[1].creditPaisa).toBe(BigInt(1500000));
      // Credit Security Deposit Liability
      expect(lines[2].creditPaisa).toBe(BigInt(1000000));
      // Credit Tuition Fee Revenue
      expect(lines[3].creditPaisa).toBe(BigInt(650000));
      // Invariant: Debits == Credits (3,150,000 == 1,500,000 + 1,000,000 + 650,000)
      const totalCredits = lines[1].creditPaisa + lines[2].creditPaisa + lines[3].creditPaisa;
      expect(lines[0].debitPaisa).toEqual(totalCredits);
    });
  });
});
