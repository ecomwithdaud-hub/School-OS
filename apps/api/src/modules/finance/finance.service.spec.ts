import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FinanceService } from './finance.service';
import { FinanceEngine } from './finance.engine';
import { PrismaService } from '../../common/prisma.service';
import { Role } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

describe('FinanceService & Engine (Sprint 4)', () => {
  let service: FinanceService;
  let prismaMock: any;

  beforeEach(() => {
    prismaMock = {
      feeBatch: {
        findUnique: vi.fn(),
        upsert: vi.fn(),
      },
      chartOfAccount: {
        findUnique: vi.fn(),
      },
      feeHead: {
        findUnique: vi.fn(),
      },
      student: {
        findMany: vi.fn(),
      },
      challan: {
        findUnique: vi.fn(),
        upsert: vi.fn(),
        update: vi.fn(),
      },
      challanLine: {
        create: vi.fn(),
      },
      journalEntry: {
        create: vi.fn(),
      },
      payment: {
        create: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        findMany: vi.fn(),
      },
      $transaction: vi.fn(async (cb) => cb(prismaMock)),
    };

    service = new FinanceService(prismaMock as unknown as PrismaService);
  });

  const accountsUser: UserContext = {
    userId: 'acc-user-uuid',
    schoolId: 'school-uuid-lcphs',
    roles: [
      {
        role: Role.ACCOUNTS_OFFICER,
        campusScope: 'BOTH',
      },
    ],
  };

  describe('Pure Deterministic Finance Engine', () => {
    it('applies 25% sibling discount across campuses (eldest pays 100%, younger gets 25% off)', () => {
      // 2 siblings in the same family: Son in Boys Campus (Grade 9), Daughter in Girls Campus (Grade 7)
      const familyCohort = [
        {
          id: 'student-boys-1',
          admissionNo: 'B-101',
          fullName: 'Hamza Tariq',
          dateOfBirth: new Date('2011-05-10'), // Eldest child (older birthdate)
          familyId: 'family-tariq-uuid',
          campusId: 'campus-boys-uuid',
          enrollment: { section: { gradeTier: 'G9' } },
        },
        {
          id: 'student-girls-2',
          admissionNo: 'G-102',
          fullName: 'Fatima Tariq',
          dateOfBirth: new Date('2013-08-20'), // Younger sibling
          familyId: 'family-tariq-uuid',
          campusId: 'campus-girls-uuid',
          enrollment: { section: { gradeTier: 'G7' } },
        },
      ];

      const rules = {
        tuitionFeePaisa: 600000, // Rs. 6,000.00
        labFeePaisa: 50000, // Rs. 500.00
        siblingDiscountPercent: 25, // 25% off 2nd child
        lateFinePaisa: 30000,
      };

      const result = FinanceEngine.calculateBatch(familyCohort, rules);

      expect(result.totalStudents).toBe(2);

      // Eldest child (Hamza): 100% Tuition (600,000) + Lab (50,000) = 650,000
      const eldestChallan = result.challans.find((c) => c.studentId === 'student-boys-1');
      expect(eldestChallan?.isSiblingDiscountApplied).toBe(false);
      expect(eldestChallan?.discountPaisa).toBe(0);
      expect(eldestChallan?.netPayablePaisa).toBe(650000);

      // Younger sibling (Fatima): 25% Discount on Tuition (150,000 paisa off) -> 450,000 + Lab (50,000) = 500,000
      const youngerChallan = result.challans.find((c) => c.studentId === 'student-girls-2');
      expect(youngerChallan?.isSiblingDiscountApplied).toBe(true);
      expect(youngerChallan?.discountPaisa).toBe(150000); // Rs. 1,500 concession
      expect(youngerChallan?.netPayablePaisa).toBe(500000); // Rs. 5,000 net

      // Total Net Receivable
      expect(result.totalNetReceivablePaisa).toBe(1150000); // 650,000 + 500,000 = Rs. 11,500
    });
  });

  describe('Idempotent Minting & Double-Entry Posting', () => {
    it('safely handles re-running a mint without duplicate database rows', async () => {
      prismaMock.feeBatch.findUnique.mockResolvedValue({
        id: 'existing-batch-id',
        status: 'MINTED',
        challans: [{ id: 'ch-1' }, { id: 'ch-2' }],
      });

      const result = await service.mintFeeBatch(accountsUser, {
        billingMonth: '2026-11',
        dueDate: '2026-11-15',
        idempotencyKey: 'BATCH-2026-11-IDEMPOTENT',
        rules: {
          tuitionFeePaisa: 600000,
          labFeePaisa: 0,
          siblingDiscountPercent: 25,
          lateFinePaisa: 30000,
        },
      });

      expect(result.alreadyMinted).toBe(true);
      expect(result.totalChallans).toBe(2);
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });
  });
});
