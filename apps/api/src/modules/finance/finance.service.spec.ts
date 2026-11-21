import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FinanceService } from './finance.service';
import { FinanceEngine } from './finance.engine';
import { ChallanGeneratorService } from './challan-generator.service';
import { PrismaService } from '../../common/prisma.service';
import { Role } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

describe('FinanceService & Challan Engine (Sprint 11)', () => {
  let service: FinanceService;
  let challanGenerator: ChallanGeneratorService;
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
        findMany: vi.fn(),
        upsert: vi.fn(),
        update: vi.fn(),
      },
      challanLine: {
        create: vi.fn(),
      },
      journalEntry: {
        create: vi.fn().mockResolvedValue({ id: 'journal-entry-default-id' }),
        findMany: vi.fn(),
      },
      payment: {
        create: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        findMany: vi.fn(),
      },
      outboxEvent: {
        create: vi.fn(),
      },
      $transaction: vi.fn(async (cb) => cb(prismaMock)),
    };

    challanGenerator = new ChallanGeneratorService();
    service = new FinanceService(prismaMock as unknown as PrismaService, challanGenerator);
  });

  const accountsUser: UserContext = {
    userId: 'acc-user-uuid',
    schoolId: 'school-uuid-demo',
    roles: [
      {
        role: Role.ACCOUNTS_OFFICER,
        campusScope: 'BOTH',
      },
    ],
  };

  describe('Pure Deterministic Finance Engine', () => {
    it('applies 25% sibling discount across campuses (eldest pays 100%, younger gets 25% off)', () => {
      const familyCohort = [
        {
          id: 'student-boys-1',
          admissionNo: 'B-101',
          fullName: 'Demo Student 01',
          dateOfBirth: new Date('2011-05-10'),
          familyId: 'family-demo-uuid',
          campusId: 'campus-boys-uuid',
          enrollment: { section: { gradeTier: 'G9' } },
        },
        {
          id: 'student-girls-2',
          admissionNo: 'G-102',
          fullName: 'Demo Student 02',
          dateOfBirth: new Date('2013-08-20'),
          familyId: 'family-demo-uuid',
          campusId: 'campus-girls-uuid',
          enrollment: { section: { gradeTier: 'G7' } },
        },
      ];

      const rules = {
        tuitionFeePaisa: 600000,
        labFeePaisa: 50000,
        siblingDiscountPercent: 25,
        lateFinePaisa: 30000,
      };

      const result = FinanceEngine.calculateBatch(familyCohort, rules);

      expect(result.totalStudents).toBe(2);

      const eldestChallan = result.challans.find((c) => c.studentId === 'student-boys-1');
      expect(eldestChallan?.isSiblingDiscountApplied).toBe(false);
      expect(eldestChallan?.discountPaisa).toBe(0);
      expect(eldestChallan?.netPayablePaisa).toBe(650000);

      const youngerChallan = result.challans.find((c) => c.studentId === 'student-girls-2');
      expect(youngerChallan?.isSiblingDiscountApplied).toBe(true);
      expect(youngerChallan?.discountPaisa).toBe(150000);
      expect(youngerChallan?.netPayablePaisa).toBe(500000);

      expect(result.totalNetReceivablePaisa).toBe(1150000);
    });
  });

  describe('ChallanGeneratorService: 3-Part Bank Challan & Number to Words', () => {
    it('converts integer paisa to Pakistani Rupees in words correctly', () => {
      expect(challanGenerator.numberToWordsPKR(600000)).toBe('Rupees Six Thousand Only');
      expect(challanGenerator.numberToWordsPKR(650000)).toBe('Rupees Six Thousand Five Hundred Only');
      expect(challanGenerator.numberToWordsPKR(1150000)).toBe('Rupees Eleven Thousand Five Hundred Only');
      expect(challanGenerator.numberToWordsPKR(0)).toBe('Rupees Zero Only');
    });

    it('generates a complete 3-part challan document with Bank, School, and Parent copies', () => {
      const doc = challanGenerator.buildChallanDocument({
        challan: {
          id: 'challan-101',
          challanNo: 'CH-2026-11-B-101',
          billingMonth: '2026-11',
          dueDate: new Date('2026-11-10'),
          totalAmountPaisa: BigInt(650000),
          status: 'ISSUED',
          campus: { name: 'Boys Campus (Cantt)', address: 'Street 5, Cantt' },
          student: {
            id: 'student-101',
            admissionNo: 'B-101',
            fullName: 'Demo Student 01',
            family: {
              familyCode: 'FAM-001',
              guardians: [
                { relation: 'FATHER', user: { fullName: 'Demo Guardian 01' } },
              ],
            },
            enrollments: [
              { section: { gradeTier: 'G9', name: 'A' } },
            ],
          },
          lines: [
            {
              title: 'Tuition Fee November 2026',
              amountPaisa: BigInt(600000),
              feeHead: { code: 'TUITION', name: 'Tuition Fee' },
            },
            {
              title: 'Science Lab Charges',
              amountPaisa: BigInt(50000),
              feeHead: { code: 'LAB', name: 'Science Lab Charges' },
            },
          ],
        },
      });

      expect(doc.challanNo).toBe('CH-2026-11-B-101');
      expect(doc.copies).toEqual(['BANK_COPY', 'SCHOOL_COPY', 'PARENT_COPY']);
      expect(doc.bankDetails.bankName).toContain('DEMO BANK LTD');
      expect(doc.bankDetails.branchName).toContain('Demo Cantonment Branch');
      expect(doc.studentDetails.studentName).toBe('Demo Student 01');
      expect(doc.studentDetails.fatherName).toBe('Demo Guardian 01');
      expect(doc.studentDetails.familyCode).toBe('FAM-001');
      expect(doc.payableBeforeDueDatePaisa).toBe(650000);
      expect(doc.payableAfterDueDatePaisa).toBe(680000); // 650000 + 30000 late fee
      expect(doc.amountInWords).toBe('Rupees Six Thousand Five Hundred Only');
      expect(doc.barcode).toBe('*CH202611B101*');
      expect(doc.lines.length).toBe(2);
      expect(doc.instructions.length).toBeGreaterThan(0);
    });
  });

  describe('Over-The-Counter (OTC) Cash Collection Desk', () => {
    it('processes cash payment, marks challan PAID, and posts balanced cash journal entry', async () => {
      prismaMock.challan.findUnique.mockResolvedValue({
        id: 'challan-101',
        schoolId: 'school-uuid-demo',
        campusId: 'campus-boys-uuid',
        challanNo: 'CH-2026-11-B-101',
        totalAmountPaisa: BigInt(650000),
        status: 'ISSUED',
        campus: { name: 'Boys Campus' },
        student: {
          id: 'student-101',
          admissionNo: 'B-101',
          fullName: 'Demo Student 01',
          family: { familyCode: 'FAM-001' },
        },
        payments: [],
      });

      prismaMock.chartOfAccount.findUnique.mockImplementation(({ where }: any) => {
        if (where.schoolId_accountCode.accountCode === '1010-CASH') {
          return Promise.resolve({ id: 'acc-cash-1010', accountCode: '1010-CASH' });
        }
        if (where.schoolId_accountCode.accountCode === '1200-RECEIVABLES') {
          return Promise.resolve({ id: 'acc-receivable-1200', accountCode: '1200-RECEIVABLES' });
        }
        return Promise.resolve(null);
      });

      prismaMock.payment.create.mockResolvedValue({
        id: 'payment-cash-1',
        amountPaisa: BigInt(650000),
        channel: 'CASH',
        status: 'VERIFIED',
      });

      prismaMock.journalEntry.create.mockResolvedValue({
        id: 'journal-cash-1',
        reference: 'CASH-REC:CRV-202611-1001',
      });

      const voucher = await service.processCashDeskPayment(accountsUser, {
        challanId: 'challan-101',
        amountPaisa: 650000,
        collectedByStaff: 'Demo Cashier 01',
        receiptNotes: 'Paid at window counter',
      });

      expect(voucher.challanNo).toBe('CH-2026-11-B-101');
      expect(voucher.studentName).toBe('Demo Student 01');
      expect(voucher.amountPaisa).toBe(650000);
      expect(voucher.amountInWords).toBe('Rupees Six Thousand Five Hundred Only');
      expect(voucher.cashierName).toBe('Demo Cashier 01');

      // Verify Challan marked PAID
      expect(prismaMock.challan.update).toHaveBeenCalledWith({
        where: { id: 'challan-101' },
        data: { status: 'PAID' },
      });

      // Verify Balanced Journal Entry: Debit 1010-CASH (650,000), Credit 1200-RECEIVABLES (650,000)
      expect(prismaMock.journalEntry.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            schoolId: 'school-uuid-demo',
            lines: {
              create: [
                {
                  accountId: 'acc-cash-1010',
                  debitPaisa: BigInt(650000),
                  creditPaisa: BigInt(0),
                  memo: expect.stringContaining('Demo Cashier 01'),
                },
                {
                  accountId: 'acc-receivable-1200',
                  debitPaisa: BigInt(0),
                  creditPaisa: BigInt(650000),
                  memo: expect.stringContaining('CH-2026-11-B-101'),
                },
              ],
            },
          }),
        })
      );
    });
  });

  describe('Parent Payment Proof & Accounts Verification Queue', () => {
    it('submits payment receipt proof and creates outbox notification', async () => {
      prismaMock.challan.findUnique.mockResolvedValue({
        id: 'challan-101',
        schoolId: 'school-uuid-demo',
        challanNo: 'CH-2026-11-B-101',
      });

      prismaMock.payment.create.mockResolvedValue({
        id: 'payment-proof-1',
        challanId: 'challan-101',
        amountPaisa: BigInt(650000),
        channel: 'BANK_TRANSFER',
        referenceNo: 'MBL-991823719',
        proofDocumentKey: 'receipts/2026-11/mbl-slip.png',
        status: 'PENDING_VERIFY',
      });

      const res = await service.submitPaymentReceipt(accountsUser, 'challan-101', {
        amountPaisa: 650000,
        channel: 'BANK_TRANSFER',
        referenceNo: 'MBL-991823719',
        proofDocumentKey: 'receipts/2026-11/mbl-slip.png',
      });

      expect(res.paymentId).toBe('payment-proof-1');
      expect(res.status).toBe('PENDING_VERIFY');
      expect(prismaMock.outboxEvent.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            eventType: 'FEE_PAYMENT_SUBMITTED',
          }),
        })
      );
    });

    it('verifies bank transfer proof, marks challan PAID, and posts balanced bank journal entry', async () => {
      prismaMock.payment.findUnique.mockResolvedValue({
        id: 'payment-proof-1',
        challanId: 'challan-101',
        amountPaisa: BigInt(650000),
        channel: 'BANK_TRANSFER',
        referenceNo: 'MBL-991823719',
        status: 'PENDING_VERIFY',
        challan: {
          id: 'challan-101',
          schoolId: 'school-uuid-demo',
          campusId: 'campus-boys-uuid',
          challanNo: 'CH-2026-11-B-101',
          totalAmountPaisa: BigInt(650000),
          payments: [],
        },
      });

      prismaMock.chartOfAccount.findUnique.mockImplementation(({ where }: any) => {
        if (where.schoolId_accountCode.accountCode === '1020-BANK') {
          return Promise.resolve({ id: 'acc-bank-1020', accountCode: '1020-BANK' });
        }
        if (where.schoolId_accountCode.accountCode === '1200-RECEIVABLES') {
          return Promise.resolve({ id: 'acc-receivable-1200', accountCode: '1200-RECEIVABLES' });
        }
        return Promise.resolve(null);
      });

      prismaMock.payment.update.mockResolvedValue({
        id: 'payment-proof-1',
        status: 'VERIFIED',
      });

      prismaMock.payment.findMany.mockResolvedValue([
        { id: 'payment-proof-1', amountPaisa: BigInt(650000), status: 'VERIFIED' },
      ]);

      const result = await service.verifyPayment(accountsUser, 'payment-proof-1', {
        approve: true,
      });

      expect(result.challanStatus).toBe('PAID');
      expect(prismaMock.journalEntry.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            lines: {
              create: [
                {
                  accountId: 'acc-bank-1020',
                  debitPaisa: BigInt(650000),
                  creditPaisa: BigInt(0),
                  memo: expect.stringContaining('BANK_TRANSFER'),
                },
                {
                  accountId: 'acc-receivable-1200',
                  debitPaisa: BigInt(0),
                  creditPaisa: BigInt(650000),
                  memo: expect.stringContaining('CH-2026-11-B-101'),
                },
              ],
            },
          }),
        })
      );
    });

    it('rejects invalid payment proof with reason', async () => {
      prismaMock.payment.findUnique.mockResolvedValue({
        id: 'payment-proof-bad',
        challanId: 'challan-101',
        amountPaisa: BigInt(650000),
        channel: 'MOBILE_WALLET',
        status: 'PENDING_VERIFY',
        challan: { id: 'challan-101' },
      });

      prismaMock.payment.update.mockResolvedValue({
        id: 'payment-proof-bad',
        status: 'REJECTED',
        rejectionReason: 'Screenshot is blurry and transaction ID not found',
      });

      const res = await service.verifyPayment(accountsUser, 'payment-proof-bad', {
        approve: false,
        rejectionReason: 'Screenshot is blurry and transaction ID not found',
      });

      expect(res.payment.status).toBe('REJECTED');
      expect(prismaMock.payment.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: 'REJECTED',
            rejectionReason: 'Screenshot is blurry and transaction ID not found',
          }),
        })
      );
    });
  });
});
