import { describe, it, expect, beforeEach, vi } from 'vitest';
import { HrService, AuthenticatedUser } from './hr.service';
import { PrismaService } from '../../common/prisma.service';
import {
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import {
  Role,
  StaffCategory,
  StaffStatus,
  BiometricPunchType,
  StaffAttendanceStatus,
  SalaryAdvanceStatus,
  PayrollRunStatus,
} from '@school-os/shared-types';

describe('HrService', () => {
  let service: HrService;
  let prisma: any;

  const mockAdminUser: AuthenticatedUser = {
    id: 'user-admin-1',
    schoolId: 'school-1',
    roles: [Role.CAMPUS_ADMIN],
    campusScope: 'BOYS',
    campusId: 'campus-boys-1',
  };

  const mockSuperUser: AuthenticatedUser = {
    id: 'user-super-1',
    schoolId: 'school-1',
    roles: [Role.SUPER_ADMIN],
    campusScope: 'BOTH',
    campusId: null,
  };

  beforeEach(() => {
    prisma = {
      campus: {
        findUnique: vi.fn(),
      },
      staffProfile: {
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      user: {
        findFirst: vi.fn(),
        create: vi.fn(),
      },
      userRole: {
        findFirst: vi.fn(),
        create: vi.fn(),
      },
      biometricDevice: {
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      biometricPunch: {
        upsert: vi.fn(),
      },
      staffAttendanceRecord: {
        findUnique: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      salaryAdvance: {
        findUnique: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      payrollRun: {
        findFirst: vi.fn(),
        findUnique: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      paySlip: {
        upsert: vi.fn(),
        updateMany: vi.fn(),
      },
      chartOfAccount: {
        findFirst: vi.fn(),
      },
      journalEntry: {
        create: vi.fn(),
      },
    };

    service = new HrService(prisma as unknown as PrismaService);
  });

  describe('createStaffProfile', () => {
    it('should successfully register a support staff member with integer paisa base salary', async () => {
      prisma.campus.findUnique.mockResolvedValue({
        id: 'campus-boys-1',
        code: 'BOYS',
      });
      prisma.staffProfile.findUnique.mockResolvedValue(null);
      prisma.user.findFirst.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({
        id: 'new-user-1',
        schoolId: 'school-1',
        phone: '03009998877',
      });
      prisma.userRole.findFirst.mockResolvedValue(null);
      prisma.userRole.create.mockResolvedValue({ id: 'ur-1' });

      prisma.staffProfile.create.mockResolvedValue({
        id: 'staff-1',
        userId: 'new-user-1',
        campusId: 'campus-boys-1',
        employeeCode: 'DEMO-GD-101',
        fullName: 'Demo Staff 01',
        category: StaffCategory.GUARD,
        baseSalary: BigInt(2800000), // Rs. 28,000.00
        shiftStart: '07:00',
        shiftEnd: '19:00',
        campus: { name: 'Boys Campus' },
        user: { phone: '03009998877' },
      });

      const res = await service.createStaffProfile(mockAdminUser, {
        campusId: 'campus-boys-1',
        employeeCode: 'DEMO-GD-101',
        fullName: 'Demo Staff 01',
        phone: '03009998877',
        designation: 'Main Gate Guard',
        department: 'Security',
        category: StaffCategory.GUARD,
        baseSalaryPaisa: 2800000,
        shiftStart: '07:00',
        shiftEnd: '19:00',
      });

      expect(res.employeeCode).toBe('DEMO-GD-101');
      expect(res.baseSalaryPaisa).toBe(2800000);
    });

    it('should reject employee code duplicates with ConflictException', async () => {
      prisma.campus.findUnique.mockResolvedValue({
        id: 'campus-boys-1',
        code: 'BOYS',
      });
      prisma.staffProfile.findUnique.mockResolvedValue({ id: 'existing-id' });

      await expect(
        service.createStaffProfile(mockAdminUser, {
          campusId: 'campus-boys-1',
          employeeCode: 'DEMO-GD-101',
          fullName: 'Duplicate Staff',
          phone: '03001112233',
          designation: 'Security Guard',
          department: 'Security',
          category: StaffCategory.GUARD,
          baseSalaryPaisa: 2500000,
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should block creating staff for another campus outside scope', async () => {
      prisma.campus.findUnique.mockResolvedValue({
        id: 'campus-girls-1',
        code: 'GIRLS',
      });

      await expect(
        service.createStaffProfile(mockAdminUser, {
          campusId: 'campus-girls-1',
          employeeCode: 'DEMO-AY-101',
          fullName: 'Demo Staff 02',
          phone: '03004445566',
          designation: 'Ayah',
          department: 'Early Childhood',
          category: StaffCategory.AYAH,
          baseSalaryPaisa: 2500000,
        }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('syncBiometricPunches', () => {
    it('should ingest punches and calculate late minutes after shift cutoff + grace period', async () => {
      prisma.biometricDevice.findUnique.mockResolvedValue({
        id: 'device-1',
        schoolId: 'school-1',
        deviceName: 'Boys Gate ZK Device',
        location: 'Boys Gate',
      });
      prisma.biometricDevice.update.mockResolvedValue({});
      prisma.biometricPunch.upsert.mockResolvedValue({});

      // Staff shift starts at 07:30. Punch is at 07:55 (25 min late > 15 min grace)
      prisma.staffProfile.findFirst.mockResolvedValue({
        id: 'staff-1',
        employeeCode: 'DEMO-T-101',
        shiftStart: '07:30',
      });
      prisma.staffAttendanceRecord.findUnique.mockResolvedValue(null);
      prisma.staffAttendanceRecord.create.mockResolvedValue({});

      const res = await service.syncBiometricPunches('school-1', {
        biometricDeviceId: 'device-1',
        punches: [
          {
            employeeCode: 'DEMO-T-101',
            timestamp: '2026-11-21T07:55:00.000Z',
            punchType: BiometricPunchType.CHECK_IN,
          },
        ],
      });

      expect(res.syncedCount).toBe(1);
      expect(res.lateCount).toBe(1);
      expect(res.onTimeCount).toBe(0);
      expect(prisma.staffAttendanceRecord.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: StaffAttendanceStatus.LATE,
            lateMinutes: 25,
          }),
        }),
      );
    });
  });

  describe('Salary Advance (Peshgi)', () => {
    it('should calculate monthly installment deduction and create advance request', async () => {
      prisma.staffProfile.findUnique.mockResolvedValue({
        id: 'staff-1',
        employeeCode: 'DEMO-SW-01',
        baseSalary: BigInt(2500000), // Rs. 25,000.00
        campus: { schoolId: 'school-1' },
      });

      prisma.salaryAdvance.create.mockResolvedValue({
        id: 'adv-1',
        schoolId: 'school-1',
        staffProfileId: 'staff-1',
        amountPaisa: BigInt(3000000), // Rs. 30,000.00
        recoveryMonths: 3,
        monthlyDeductionPaisa: BigInt(1000000), // Rs. 10,000.00 / month
        remainingBalancePaisa: BigInt(3000000),
        reason: 'Home roof repair',
        status: SalaryAdvanceStatus.PENDING,
      });

      const res = await service.requestSalaryAdvance(mockSuperUser, {
        staffProfileId: 'staff-1',
        amountPaisa: 3000000,
        recoveryMonths: 3,
        reason: 'Home roof repair',
      });

      expect(res.amountPaisa).toBe(3000000);
      expect(res.monthlyDeductionPaisa).toBe(1000000);
      expect(res.recoveryMonths).toBe(3);
    });

    it('should reject advance request if amount exceeds 3x base salary limit', async () => {
      prisma.staffProfile.findUnique.mockResolvedValue({
        id: 'staff-1',
        baseSalary: BigInt(2000000), // Rs. 20,000.00 -> 3x is Rs. 60,000.00 (6,000,000 paisa)
        campus: { schoolId: 'school-1' },
      });

      await expect(
        service.requestSalaryAdvance(mockSuperUser, {
          staffProfileId: 'staff-1',
          amountPaisa: 8000000, // Rs. 80,000.00 -> exceeds 3x
          recoveryMonths: 4,
          reason: 'Excessive request',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should approve salary advance and post double-entry disbursement to General Ledger', async () => {
      prisma.salaryAdvance.findUnique.mockResolvedValue({
        id: 'adv-1',
        schoolId: 'school-1',
        status: SalaryAdvanceStatus.PENDING,
        amountPaisa: BigInt(2000000),
        staffProfile: {
          id: 'staff-1',
          employeeCode: 'DEMO-GD-01',
          fullName: 'Demo Staff 01',
          campusId: 'campus-boys-1',
        },
      });

      prisma.chartOfAccount.findFirst
        .mockResolvedValueOnce({ id: 'acc-advances', accountCode: '1300-STAFF-ADVANCES' })
        .mockResolvedValueOnce({ id: 'acc-cash', accountCode: '1010-CASH' });

      prisma.journalEntry.create.mockResolvedValue({ id: 'je-disburse-1' });

      prisma.salaryAdvance.update.mockResolvedValue({
        id: 'adv-1',
        amountPaisa: BigInt(2000000),
        monthlyDeductionPaisa: BigInt(1000000),
        remainingBalancePaisa: BigInt(2000000),
        status: SalaryAdvanceStatus.DISBURSED,
        journalEntryId: 'je-disburse-1',
      });

      const res = await service.approveSalaryAdvance(mockSuperUser, 'adv-1');

      expect(res.status).toBe(SalaryAdvanceStatus.DISBURSED);
      expect(prisma.journalEntry.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            reference: 'ADVANCE:DEMO-GD-01',
            lines: {
              create: [
                {
                  accountId: 'acc-advances',
                  debitPaisa: BigInt(2000000),
                  creditPaisa: BigInt(0),
                  memo: expect.stringContaining('Demo Staff 01'),
                },
                {
                  accountId: 'acc-cash',
                  debitPaisa: BigInt(0),
                  creditPaisa: BigInt(2000000),
                  memo: expect.stringContaining('Cash on Hand'),
                },
              ],
            },
          }),
        }),
      );
    });
  });

  describe('Deterministic Payroll Engine', () => {
    it('should generate payroll draft itemizing base salary, late deductions, and advance recovery', async () => {
      prisma.payrollRun.findFirst.mockResolvedValue(null);
      prisma.payrollRun.create.mockResolvedValue({ id: 'run-nov-2026' });

      // 1 staff member with Rs. 30,000.00 base, 3 lates (0.5 day deduction = Rs. 500.00), and Rs. 5,000.00 advance installment
      prisma.staffProfile.findMany.mockResolvedValue([
        {
          id: 'staff-1',
          employeeCode: 'DEMO-T-01',
          fullName: 'Demo Teacher 01',
          designation: 'Math Teacher',
          category: StaffCategory.TEACHING,
          baseSalary: BigInt(3000000), // Rs. 30,000.00
          salaryAdvances: [
            {
              id: 'adv-1',
              monthlyDeductionPaisa: BigInt(500000), // Rs. 5,000.00
              remainingBalancePaisa: BigInt(1500000),
            },
          ],
        },
      ]);

      // 3 late records in the month
      prisma.staffAttendanceRecord.findMany.mockResolvedValue([
        { status: StaffAttendanceStatus.LATE },
        { status: StaffAttendanceStatus.LATE },
        { status: StaffAttendanceStatus.LATE },
      ]);

      prisma.paySlip.upsert.mockResolvedValue({});

      prisma.payrollRun.update.mockResolvedValue({
        id: 'run-nov-2026',
        billingMonth: '2026-11',
        totalGrossPaisa: BigInt(3000000),
        totalDeductionsPaisa: BigInt(550000), // Rs. 5,000 advance + Rs. 500 late = Rs. 5,500.00
        totalNetPaisa: BigInt(2450000), // Rs. 24,500.00
        status: PayrollRunStatus.DRAFT,
        paySlips: [
          {
            id: 'ps-1',
            staffProfile: {
              employeeCode: 'DEMO-T-01',
              fullName: 'Demo Teacher 01',
              designation: 'Math Teacher',
              category: StaffCategory.TEACHING,
            },
            baseSalaryPaisa: BigInt(3000000),
            allowancesPaisa: BigInt(0),
            grossSalaryPaisa: BigInt(3000000),
            absentDeductionPaisa: BigInt(0),
            lateDeductionPaisa: BigInt(50000), // Rs. 500.00
            advanceDeductionPaisa: BigInt(500000), // Rs. 5,000.00
            totalDeductionsPaisa: BigInt(550000),
            netSalaryPaisa: BigInt(2450000),
          },
        ],
      });

      const res = await service.generatePayroll(mockSuperUser, {
        billingMonth: '2026-11',
      });

      expect(res.totalGrossPaisa).toBe(3000000);
      expect(res.totalDeductionsPaisa).toBe(550000);
      expect(res.totalNetPaisa).toBe(2450000);
      expect(res.paySlips[0].advanceDeductionPaisa).toBe(500000);
      expect(res.paySlips[0].lateDeductionPaisa).toBe(50000);
    });

    it('should approve payroll run and post atomic balanced Journal Entry to General Ledger', async () => {
      prisma.payrollRun.findUnique.mockResolvedValue({
        id: 'run-nov-2026',
        schoolId: 'school-1',
        billingMonth: '2026-11',
        status: PayrollRunStatus.DRAFT,
        totalGrossPaisa: BigInt(3000000),
        totalDeductionsPaisa: BigInt(500000),
        totalNetPaisa: BigInt(2500000),
        paySlips: [
          {
            id: 'ps-1',
            baseSalaryPaisa: BigInt(3000000),
            grossSalaryPaisa: BigInt(3000000),
            advanceDeductionPaisa: BigInt(500000),
            absentDeductionPaisa: BigInt(0),
            lateDeductionPaisa: BigInt(0),
            otherDeductionsPaisa: BigInt(0),
            netSalaryPaisa: BigInt(2500000),
            staffProfile: {
              salaryAdvances: [
                {
                  id: 'adv-1',
                  remainingBalancePaisa: BigInt(500000),
                  status: SalaryAdvanceStatus.DISBURSED,
                },
              ],
            },
          },
        ],
      });

      prisma.salaryAdvance.update.mockResolvedValue({});

      prisma.chartOfAccount.findFirst
        .mockResolvedValueOnce({ id: 'acc-exp', accountCode: '5010-SALARIES-EXP' })
        .mockResolvedValueOnce({ id: 'acc-adv', accountCode: '1300-STAFF-ADVANCES' })
        .mockResolvedValueOnce({ id: 'acc-pay', accountCode: '2020-SALARIES-PAYABLE' });

      prisma.journalEntry.create.mockResolvedValue({ id: 'je-payroll-nov' });
      prisma.paySlip.updateMany.mockResolvedValue({});

      prisma.payrollRun.update.mockResolvedValue({
        id: 'run-nov-2026',
        billingMonth: '2026-11',
        totalGrossPaisa: BigInt(3000000),
        totalDeductionsPaisa: BigInt(500000),
        totalNetPaisa: BigInt(2500000),
        status: PayrollRunStatus.POSTED_TO_LEDGER,
        journalEntryId: 'je-payroll-nov',
        paySlips: [],
      });

      const res = await service.approvePayrollRun(mockSuperUser, 'run-nov-2026');

      expect(res.status).toBe(PayrollRunStatus.POSTED_TO_LEDGER);
      // Verify recovered advance balance update to RECOVERED when 0
      expect(prisma.salaryAdvance.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'adv-1' },
          data: expect.objectContaining({
            remainingBalancePaisa: BigInt(0),
            status: SalaryAdvanceStatus.RECOVERED,
          }),
        }),
      );

      // Verify journal entry has balanced Debits == Credits (Gross 3,000,000 == Net 2,500,000 + Advance 500,000)
      expect(prisma.journalEntry.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            reference: 'PAYROLL:2026-11',
            lines: {
              create: [
                {
                  accountId: 'acc-exp',
                  debitPaisa: BigInt(3000000),
                  creditPaisa: BigInt(0),
                  memo: expect.any(String),
                },
                {
                  accountId: 'acc-pay',
                  debitPaisa: BigInt(0),
                  creditPaisa: BigInt(2500000),
                  memo: expect.any(String),
                },
                {
                  accountId: 'acc-adv',
                  debitPaisa: BigInt(0),
                  creditPaisa: BigInt(500000),
                  memo: expect.any(String),
                },
              ],
            },
          }),
        }),
      );
    });
  });
});
