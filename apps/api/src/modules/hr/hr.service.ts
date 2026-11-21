import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateStaffDto } from './dto/create-staff.dto';
import { BiometricPunchSyncDto } from './dto/biometric-punch.dto';
import { CreateSalaryAdvanceDto } from './dto/salary-advance.dto';
import { GeneratePayrollDto } from './dto/generate-payroll.dto';
import {
  StaffCategory,
  StaffStatus,
  StaffAttendanceStatus,
  BiometricPunchType,
  SalaryAdvanceStatus,
  PayrollRunStatus,
  PaySlipStatus,
  SalaryDisbursementMethod,
  Role,
} from '@school-os/shared-types';

export interface AuthenticatedUser {
  id: string;
  schoolId: string;
  roles: Role[];
  campusScope?: string;
  campusId?: string | null;
}

@Injectable()
export class HrService {
  private readonly logger = new Logger(HrService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ==========================================
  // 1. STAFF DIRECTORY & PROFILES
  // ==========================================

  async createStaffProfile(actor: AuthenticatedUser, dto: CreateStaffDto) {
    // 1. Campus access check
    if (actor.campusScope && actor.campusScope !== 'BOTH') {
      const campus = await this.prisma.campus.findUnique({
        where: { id: dto.campusId },
      });
      if (!campus || campus.code !== actor.campusScope) {
        throw new ForbiddenException('Cannot register staff for a campus outside your scope');
      }
    }

    // 2. Check for duplicate employee code
    const existingCode = await this.prisma.staffProfile.findUnique({
      where: { employeeCode: dto.employeeCode },
    });
    if (existingCode) {
      throw new ConflictException(`Employee code ${dto.employeeCode} already registered`);
    }

    // 3. Find or create user
    let user = await this.prisma.user.findFirst({
      where: { schoolId: actor.schoolId, phone: dto.phone },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          schoolId: actor.schoolId,
          phone: dto.phone,
        },
      });
    }

    // Assign role if not exists
    let mappedRole = Role.SUPPORT_STAFF;
    if (dto.category === StaffCategory.TEACHING) mappedRole = Role.TEACHER;
    else if (dto.category === StaffCategory.GUARD) mappedRole = Role.GATE_GUARD;
    else if (dto.category === StaffCategory.ACCOUNTS) mappedRole = Role.ACCOUNTS_OFFICER;
    else if (dto.category === StaffCategory.ADMIN) mappedRole = Role.CAMPUS_ADMIN;

    const existingRole = await this.prisma.userRole.findFirst({
      where: { userId: user.id, role: mappedRole as any },
    });

    if (!existingRole) {
      await this.prisma.userRole.create({
        data: {
          userId: user.id,
          role: mappedRole as any,
          campusScope: (actor.campusScope as any) || 'BOTH',
          campusId: dto.campusId,
        },
      });
    }

    // 4. Create StaffProfile
    const profile = await this.prisma.staffProfile.create({
      data: {
        userId: user.id,
        campusId: dto.campusId,
        employeeCode: dto.employeeCode,
        fullName: dto.fullName,
        cnic: dto.cnic,
        designation: dto.designation,
        department: dto.department || 'General',
        category: dto.category as any,
        contractType: (dto.contractType as any) || 'PERMANENT',
        status: StaffStatus.ACTIVE as any,
        baseSalary: BigInt(dto.baseSalaryPaisa),
        shiftStart: dto.shiftStart || '07:30',
        shiftEnd: dto.shiftEnd || '14:00',
        biometricEnrollmentId: dto.biometricEnrollmentId,
      },
      include: {
        campus: true,
        user: true,
      },
    });

    this.logger.log(`Staff profile registered: code=${profile.employeeCode}, name="${profile.fullName}"`);
    return {
      ...profile,
      baseSalaryPaisa: Number(profile.baseSalary),
    };
  }

  async listStaffProfiles(schoolId: string, campusId?: string, category?: StaffCategory) {
    const where: any = {
      campus: { schoolId },
    };
    if (campusId) where.campusId = campusId;
    if (category) where.category = category as any;

    const profiles = await this.prisma.staffProfile.findMany({
      where,
      include: {
        campus: true,
        user: true,
      },
      orderBy: { employeeCode: 'asc' },
    });

    return profiles.map((p: any) => ({
      ...p,
      baseSalaryPaisa: Number(p.baseSalary),
    }));
  }

  async getStaffProfile(staffProfileId: string) {
    const profile = await this.prisma.staffProfile.findUnique({
      where: { id: staffProfileId },
      include: {
        campus: true,
        user: true,
        salaryAdvances: { orderBy: { createdAt: 'desc' }, take: 5 },
        paySlips: { orderBy: { createdAt: 'desc' }, take: 6 },
      },
    });
    if (!profile) {
      throw new NotFoundException('Staff profile not found');
    }
    return {
      ...profile,
      baseSalaryPaisa: Number(profile.baseSalary),
      salaryAdvances: profile.salaryAdvances.map((adv: any) => ({
        ...adv,
        amountPaisa: Number(adv.amountPaisa),
        monthlyDeductionPaisa: Number(adv.monthlyDeductionPaisa),
        remainingBalancePaisa: Number(adv.remainingBalancePaisa),
      })),
      paySlips: profile.paySlips.map((ps: any) => ({
        ...ps,
        baseSalaryPaisa: Number(ps.baseSalaryPaisa),
        allowancesPaisa: Number(ps.allowancesPaisa),
        grossSalaryPaisa: Number(ps.grossSalaryPaisa),
        absentDeductionPaisa: Number(ps.absentDeductionPaisa),
        lateDeductionPaisa: Number(ps.lateDeductionPaisa),
        advanceDeductionPaisa: Number(ps.advanceDeductionPaisa),
        totalDeductionsPaisa: Number(ps.totalDeductionsPaisa),
        netSalaryPaisa: Number(ps.netSalaryPaisa),
      })),
    };
  }

  // ==========================================
  // 2. BIOMETRIC PUNCH INGEST & ATTENDANCE
  // ==========================================

  async syncBiometricPunches(schoolId: string, dto: BiometricPunchSyncDto) {
    const device = await this.prisma.biometricDevice.findUnique({
      where: { id: dto.biometricDeviceId },
      include: { campus: true },
    });

    if (!device || device.schoolId !== schoolId) {
      throw new NotFoundException('Biometric device not registered or does not belong to school');
    }

    // Update device heartbeat
    await this.prisma.biometricDevice.update({
      where: { id: device.id },
      data: { lastHeartbeatAt: new Date() },
    });

    let syncedCount = 0;
    let lateCount = 0;
    let onTimeCount = 0;

    for (const punch of dto.punches) {
      const punchDateObj = new Date(punch.timestamp);
      // Format YYYY-MM-DD
      const dateStr = punchDateObj.toISOString().split('T')[0];
      const attendanceDate = new Date(`${dateStr}T00:00:00.000Z`);

      // 1. Ingest raw punch idempotently
      try {
        await this.prisma.biometricPunch.upsert({
          where: {
            deviceId_employeeCode_punchTime: {
              deviceId: device.id,
              employeeCode: punch.employeeCode,
              punchTime: punchDateObj,
            },
          },
          update: {
            processed: true,
          },
          create: {
            deviceId: device.id,
            employeeCode: punch.employeeCode,
            punchTime: punchDateObj,
            punchType: punch.punchType as any,
            processed: true,
            rawPayload: punch as any,
          },
        });
      } catch {
        // Ignore duplicate punch
      }

      // 2. Find StaffProfile
      const staff = await this.prisma.staffProfile.findFirst({
        where: {
          campus: { schoolId },
          OR: [
            { employeeCode: punch.employeeCode },
            { biometricEnrollmentId: punch.employeeCode },
          ],
        },
      });

      if (!staff) {
        continue;
      }

      // 3. Upsert or update StaffAttendanceRecord
      let attendanceRecord = await this.prisma.staffAttendanceRecord.findUnique({
        where: {
          staffProfileId_date: {
            staffProfileId: staff.id,
            date: attendanceDate,
          },
        },
      });

      if (punch.punchType === BiometricPunchType.CHECK_IN) {
        // Compute late status against shiftStart (e.g. "07:30")
        const shiftStart = staff.shiftStart || '07:30';
        const [shiftHour, shiftMinute] = shiftStart.split(':').map(Number);
        
        // Punch time in UTC or local hour
        const punchHours = punchDateObj.getUTCHours();
        const punchMinutes = punchDateObj.getUTCMinutes();
        
        const scheduledMinutes = shiftHour * 60 + shiftMinute;
        const actualMinutes = punchHours * 60 + punchMinutes;
        
        // 15-minute grace period
        const graceMinutes = 15;
        let lateMinutes = 0;
        let status: StaffAttendanceStatus = StaffAttendanceStatus.PRESENT;

        if (actualMinutes > scheduledMinutes + graceMinutes) {
          lateMinutes = actualMinutes - scheduledMinutes;
          status = StaffAttendanceStatus.LATE;
          lateCount++;
        } else {
          onTimeCount++;
        }

        if (!attendanceRecord) {
          await this.prisma.staffAttendanceRecord.create({
            data: {
              staffProfileId: staff.id,
              date: attendanceDate,
              checkInTime: punchDateObj,
              status: status as any,
              lateMinutes,
            },
          });
        } else if (!attendanceRecord.checkInTime || punchDateObj < attendanceRecord.checkInTime) {
          await this.prisma.staffAttendanceRecord.update({
            where: { id: attendanceRecord.id },
            data: {
              checkInTime: punchDateObj,
              status: status as any,
              lateMinutes,
            },
          });
        }
      } else if (punch.punchType === BiometricPunchType.CHECK_OUT) {
        if (!attendanceRecord) {
          await this.prisma.staffAttendanceRecord.create({
            data: {
              staffProfileId: staff.id,
              date: attendanceDate,
              checkOutTime: punchDateObj,
              status: StaffAttendanceStatus.PRESENT as any,
            },
          });
        } else {
          await this.prisma.staffAttendanceRecord.update({
            where: { id: attendanceRecord.id },
            data: { checkOutTime: punchDateObj },
          });
        }
      }

      syncedCount++;
    }

    this.logger.log(`Biometric sync complete for device ${device.deviceName}: ${syncedCount} punches processed`);
    return {
      syncedCount,
      lateCount,
      onTimeCount,
      device: {
        id: device.id,
        name: device.deviceName,
        location: device.location,
      },
    };
  }

  async listStaffAttendance(schoolId: string, campusId?: string, dateStr?: string) {
    const targetDate = dateStr
      ? new Date(`${dateStr}T00:00:00.000Z`)
      : new Date(new Date().toISOString().split('T')[0] + 'T00:00:00.000Z');

    const where: any = {
      date: targetDate,
      staffProfile: {
        campus: { schoolId },
      },
    };
    if (campusId) {
      where.staffProfile.campusId = campusId;
    }

    const records = await this.prisma.staffAttendanceRecord.findMany({
      where,
      include: {
        staffProfile: {
          include: { campus: true },
        },
      },
      orderBy: { staffProfile: { employeeCode: 'asc' } },
    });

    return records.map((r: any) => ({
      id: r.id,
      staffProfileId: r.staffProfileId,
      employeeCode: r.staffProfile.employeeCode,
      employeeName: r.staffProfile.fullName,
      designation: r.staffProfile.designation,
      category: r.staffProfile.category,
      campusName: r.staffProfile.campus.name,
      date: r.date.toISOString().split('T')[0],
      checkInTime: r.checkInTime?.toISOString(),
      checkOutTime: r.checkOutTime?.toISOString(),
      status: r.status,
      lateMinutes: r.lateMinutes,
      remarks: r.remarks,
    }));
  }

  // ==========================================
  // 3. SALARY ADVANCES (PESHGI)
  // ==========================================

  async requestSalaryAdvance(actor: AuthenticatedUser, dto: CreateSalaryAdvanceDto) {
    const staff = await this.prisma.staffProfile.findUnique({
      where: { id: dto.staffProfileId },
      include: { campus: true },
    });

    if (!staff || staff.campus.schoolId !== actor.schoolId) {
      throw new NotFoundException('Staff profile not found');
    }

    // Limit check: maximum 3 months base salary
    const baseSalary = Number(staff.baseSalary);
    if (dto.amountPaisa > baseSalary * 3) {
      throw new BadRequestException(
        `Requested advance (Rs. ${dto.amountPaisa / 100}) exceeds 3x base salary limit (Rs. ${(baseSalary * 3) / 100})`,
      );
    }

    const recoveryMonths = Math.max(1, dto.recoveryMonths || 1);
    const monthlyDeductionPaisa = Math.round(dto.amountPaisa / recoveryMonths);

    const advance = await this.prisma.salaryAdvance.create({
      data: {
        schoolId: actor.schoolId,
        staffProfileId: staff.id,
        amountPaisa: BigInt(dto.amountPaisa),
        recoveryMonths,
        monthlyDeductionPaisa: BigInt(monthlyDeductionPaisa),
        remainingBalancePaisa: BigInt(dto.amountPaisa),
        reason: dto.reason,
        status: SalaryAdvanceStatus.PENDING as any,
      },
      include: {
        staffProfile: true,
      },
    });

    this.logger.log(`Salary advance requested: staff=${staff.employeeCode}, amount=Rs.${dto.amountPaisa / 100}`);
    return {
      ...advance,
      amountPaisa: Number(advance.amountPaisa),
      monthlyDeductionPaisa: Number(advance.monthlyDeductionPaisa),
      remainingBalancePaisa: Number(advance.remainingBalancePaisa),
    };
  }

  async approveSalaryAdvance(actor: AuthenticatedUser, advanceId: string) {
    const advance = await this.prisma.salaryAdvance.findUnique({
      where: { id: advanceId },
      include: {
        staffProfile: {
          include: { campus: true },
        },
      },
    });

    if (!advance || advance.schoolId !== actor.schoolId) {
      throw new NotFoundException('Salary advance request not found');
    }

    if (advance.status !== SalaryAdvanceStatus.PENDING) {
      throw new BadRequestException(`Advance is already in ${advance.status} status`);
    }

    // Double-Entry Ledger Entry:
    // Debit: 1300-STAFF-ADVANCES (Asset)
    // Credit: 1010-CASH or 1020-BANK (Asset)
    const advancesAccount = await this.prisma.chartOfAccount.findFirst({
      where: { schoolId: actor.schoolId, accountCode: '1300-STAFF-ADVANCES' },
    });
    const cashAccount = await this.prisma.chartOfAccount.findFirst({
      where: { schoolId: actor.schoolId, accountCode: '1010-CASH' },
    });

    let journalEntryId: string | null = null;
    if (advancesAccount && cashAccount) {
      const journalEntry = await this.prisma.journalEntry.create({
        data: {
          schoolId: actor.schoolId,
          campusId: advance.staffProfile.campusId,
          entryDate: new Date(),
          reference: `ADVANCE:${advance.staffProfile.employeeCode}`,
          description: `Disbursement of salary advance to ${advance.staffProfile.fullName} (${advance.staffProfile.employeeCode})`,
          isPosted: true,
          postedAt: new Date(),
          lines: {
            create: [
              {
                accountId: advancesAccount.id,
                debitPaisa: advance.amountPaisa,
                creditPaisa: BigInt(0),
                memo: `Advance to ${advance.staffProfile.fullName}`,
              },
              {
                accountId: cashAccount.id,
                debitPaisa: BigInt(0),
                creditPaisa: advance.amountPaisa,
                memo: `Disbursement from Cash on Hand`,
              },
            ],
          },
        },
      });
      journalEntryId = journalEntry.id;
    }

    const updated = await this.prisma.salaryAdvance.update({
      where: { id: advance.id },
      data: {
        status: SalaryAdvanceStatus.DISBURSED as any,
        disbursedDate: new Date(),
        approvedByUserId: actor.id,
        journalEntryId,
      },
      include: {
        staffProfile: true,
      },
    });

    this.logger.log(`Salary advance disbursed: id=${updated.id}, amount=Rs.${Number(updated.amountPaisa) / 100}`);
    return {
      ...updated,
      amountPaisa: Number(updated.amountPaisa),
      monthlyDeductionPaisa: Number(updated.monthlyDeductionPaisa),
      remainingBalancePaisa: Number(updated.remainingBalancePaisa),
    };
  }

  async listSalaryAdvances(schoolId: string, campusId?: string) {
    const where: any = { schoolId };
    if (campusId) {
      where.staffProfile = { campusId };
    }

    const advances = await this.prisma.salaryAdvance.findMany({
      where,
      include: {
        staffProfile: {
          include: { campus: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return advances.map((a: any) => ({
      id: a.id,
      staffProfileId: a.staffProfileId,
      employeeCode: a.staffProfile.employeeCode,
      employeeName: a.staffProfile.fullName,
      designation: a.staffProfile.designation,
      campusName: a.staffProfile.campus.name,
      amountPaisa: Number(a.amountPaisa),
      recoveryMonths: a.recoveryMonths,
      monthlyDeductionPaisa: Number(a.monthlyDeductionPaisa),
      remainingBalancePaisa: Number(a.remainingBalancePaisa),
      reason: a.reason,
      status: a.status,
      disbursedDate: a.disbursedDate?.toISOString().split('T')[0],
      createdAt: a.createdAt.toISOString(),
    }));
  }

  // ==========================================
  // 4. DETERMINISTIC PAYROLL RUN & PAYSLIPS
  // ==========================================

  async generatePayroll(actor: AuthenticatedUser, dto: GeneratePayrollDto) {
    const { billingMonth, campusId } = dto;

    // Check for existing payroll run
    const existingRun = await this.prisma.payrollRun.findFirst({
      where: {
        schoolId: actor.schoolId,
        billingMonth,
        campusId: campusId || null,
      },
    });

    if (existingRun && existingRun.status !== (PayrollRunStatus.DRAFT as any)) {
      throw new ConflictException(
        `Payroll run for ${billingMonth} is already ${existingRun.status} and cannot be regenerated`,
      );
    }

    // Fetch active staff profiles
    const staffWhere: any = {
      campus: { schoolId: actor.schoolId },
      status: StaffStatus.ACTIVE as any,
    };
    if (campusId) staffWhere.campusId = campusId;

    const staffProfiles = await this.prisma.staffProfile.findMany({
      where: staffWhere,
      include: {
        campus: true,
        salaryAdvances: {
          where: {
            status: SalaryAdvanceStatus.DISBURSED as any,
            remainingBalancePaisa: { gt: 0 },
          },
        },
      },
    });

    if (staffProfiles.length === 0) {
      throw new BadRequestException('No active staff members found for payroll generation');
    }

    let runId = existingRun?.id;
    if (!existingRun) {
      const createdRun = await this.prisma.payrollRun.create({
        data: {
          schoolId: actor.schoolId,
          campusId: campusId || null,
          billingMonth,
          status: PayrollRunStatus.DRAFT as any,
        },
      });
      runId = createdRun.id;
    }

    let totalGrossPaisa = BigInt(0);
    let totalDeductionsPaisa = BigInt(0);
    let totalNetPaisa = BigInt(0);

    // Month date boundaries for attendance
    const [yearStr, monthStr] = billingMonth.split('-');
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10);
    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59));

    // Process each staff member
    for (const staff of staffProfiles) {
      const baseSalaryPaisa = staff.baseSalary;
      const allowancesPaisa = BigInt(0); // Standard base
      const grossSalaryPaisa = baseSalaryPaisa + allowancesPaisa;

      // 1. Calculate attendance deductions
      const attendance = await this.prisma.staffAttendanceRecord.findMany({
        where: {
          staffProfileId: staff.id,
          date: { gte: startDate, lte: endDate },
        },
      });

      const absentCount = attendance.filter((a: any) => a.status === (StaffAttendanceStatus.ABSENT as any)).length;
      const lateCount = attendance.filter((a: any) => a.status === (StaffAttendanceStatus.LATE as any)).length;

      // Daily wage rate = Base Salary / 30
      const dailyRatePaisa = baseSalaryPaisa / BigInt(30);
      const absentDeductionPaisa = dailyRatePaisa * BigInt(absentCount);

      // Late penalty rule: 3 or more late days = 1/2 day deduction
      let lateDeductionPaisa = BigInt(0);
      if (lateCount >= 3) {
        lateDeductionPaisa = dailyRatePaisa / BigInt(2);
      }

      // 2. Calculate salary advance (Peshgi) deduction
      let advanceDeductionPaisa = BigInt(0);
      const activeAdvance = staff.salaryAdvances[0];
      if (activeAdvance) {
        const installment = activeAdvance.monthlyDeductionPaisa;
        const balance = activeAdvance.remainingBalancePaisa;
        advanceDeductionPaisa = installment < balance ? installment : balance;
      }

      const otherDeductionsPaisa = BigInt(0);
      const employeeTotalDeductions =
        absentDeductionPaisa + lateDeductionPaisa + advanceDeductionPaisa + otherDeductionsPaisa;

      const netSalaryPaisa =
        grossSalaryPaisa > employeeTotalDeductions ? grossSalaryPaisa - employeeTotalDeductions : BigInt(0);

      // Upsert PaySlip
      await this.prisma.paySlip.upsert({
        where: {
          payrollRunId_staffProfileId: {
            payrollRunId: runId!,
            staffProfileId: staff.id,
          },
        },
        update: {
          baseSalaryPaisa,
          allowancesPaisa,
          grossSalaryPaisa,
          absentDeductionPaisa,
          lateDeductionPaisa,
          advanceDeductionPaisa,
          otherDeductionsPaisa,
          totalDeductionsPaisa: employeeTotalDeductions,
          netSalaryPaisa,
        },
        create: {
          payrollRunId: runId!,
          staffProfileId: staff.id,
          baseSalaryPaisa,
          allowancesPaisa,
          grossSalaryPaisa,
          absentDeductionPaisa,
          lateDeductionPaisa,
          advanceDeductionPaisa,
          otherDeductionsPaisa,
          totalDeductionsPaisa: employeeTotalDeductions,
          netSalaryPaisa,
          paymentStatus: PaySlipStatus.UNPAID as any,
          paymentMethod: SalaryDisbursementMethod.BANK_TRANSFER as any,
        },
      });

      totalGrossPaisa += grossSalaryPaisa;
      totalDeductionsPaisa += employeeTotalDeductions;
      totalNetPaisa += netSalaryPaisa;
    }

    // Update totals on PayrollRun
    const updatedRun = await this.prisma.payrollRun.update({
      where: { id: runId! },
      data: {
        totalGrossPaisa,
        totalDeductionsPaisa,
        totalNetPaisa,
      },
      include: {
        campus: true,
        paySlips: {
          include: {
            staffProfile: true,
          },
        },
      },
    });

    this.logger.log(`Payroll draft generated: month=${billingMonth}, totalNet=Rs.${Number(totalNetPaisa) / 100}`);
    return {
      ...updatedRun,
      totalGrossPaisa: Number(updatedRun.totalGrossPaisa),
      totalDeductionsPaisa: Number(updatedRun.totalDeductionsPaisa),
      totalNetPaisa: Number(updatedRun.totalNetPaisa),
      paySlips: updatedRun.paySlips.map((ps: any) => ({
        ...ps,
        employeeCode: ps.staffProfile.employeeCode,
        employeeName: ps.staffProfile.fullName,
        designation: ps.staffProfile.designation,
        category: ps.staffProfile.category,
        baseSalaryPaisa: Number(ps.baseSalaryPaisa),
        allowancesPaisa: Number(ps.allowancesPaisa),
        grossSalaryPaisa: Number(ps.grossSalaryPaisa),
        absentDeductionPaisa: Number(ps.absentDeductionPaisa),
        lateDeductionPaisa: Number(ps.lateDeductionPaisa),
        advanceDeductionPaisa: Number(ps.advanceDeductionPaisa),
        totalDeductionsPaisa: Number(ps.totalDeductionsPaisa),
        netSalaryPaisa: Number(ps.netSalaryPaisa),
      })),
    };
  }

  async approvePayrollRun(actor: AuthenticatedUser, payrollRunId: string) {
    const run = await this.prisma.payrollRun.findUnique({
      where: { id: payrollRunId },
      include: {
        campus: true,
        paySlips: {
          include: {
            staffProfile: {
              include: {
                salaryAdvances: {
                  where: {
                    status: SalaryAdvanceStatus.DISBURSED as any,
                    remainingBalancePaisa: { gt: 0 },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!run || run.schoolId !== actor.schoolId) {
      throw new NotFoundException('Payroll run not found');
    }

    if (run.status !== PayrollRunStatus.DRAFT) {
      throw new BadRequestException(`Payroll run is already ${run.status}`);
    }

    // 1. Post Atomic Journal Entry to General Ledger
    // Debits:
    //   5010-SALARIES-EXP = totalGrossPaisa
    // Credits:
    //   1300-STAFF-ADVANCES = totalAdvanceDeductions
    //   2020-SALARIES-PAYABLE = totalNetPaisa
    //   5010-SALARIES-EXP (credit reduction for absent/late deductions) or separate balancing credit
    let totalAdvanceDeducted = BigInt(0);
    let totalAttendanceDeducted = BigInt(0);

    for (const ps of run.paySlips) {
      totalAdvanceDeducted += ps.advanceDeductionPaisa;
      totalAttendanceDeducted += ps.absentDeductionPaisa + ps.lateDeductionPaisa + ps.otherDeductionsPaisa;

      // Update remaining balance on recovered advances
      if (ps.advanceDeductionPaisa > BigInt(0)) {
        const activeAdv = ps.staffProfile.salaryAdvances[0];
        if (activeAdv) {
          const newBal = activeAdv.remainingBalancePaisa - ps.advanceDeductionPaisa;
          await this.prisma.salaryAdvance.update({
            where: { id: activeAdv.id },
            data: {
              remainingBalancePaisa: newBal,
              status: newBal <= BigInt(0) ? (SalaryAdvanceStatus.RECOVERED as any) : activeAdv.status,
            },
          });
        }
      }
    }

    const salaryExpAccount = await this.prisma.chartOfAccount.findFirst({
      where: { schoolId: actor.schoolId, accountCode: '5010-SALARIES-EXP' },
    });
    const advanceAccount = await this.prisma.chartOfAccount.findFirst({
      where: { schoolId: actor.schoolId, accountCode: '1300-STAFF-ADVANCES' },
    });
    const payableAccount = await this.prisma.chartOfAccount.findFirst({
      where: { schoolId: actor.schoolId, accountCode: '2020-SALARIES-PAYABLE' },
    });

    let journalEntryId: string | null = null;

    if (salaryExpAccount && payableAccount) {
      const journalLines: any[] = [
        // Debit Full Gross Salaries Expense
        {
          accountId: salaryExpAccount.id,
          debitPaisa: run.totalGrossPaisa,
          creditPaisa: BigInt(0),
          memo: `Gross Salaries for Month ${run.billingMonth}`,
        },
        // Credit Net Payable to Employees
        {
          accountId: payableAccount.id,
          debitPaisa: BigInt(0),
          creditPaisa: run.totalNetPaisa,
          memo: `Net Salaries Payable for Month ${run.billingMonth}`,
        },
      ];

      // Credit Recovered Advances
      if (totalAdvanceDeducted > BigInt(0) && advanceAccount) {
        journalLines.push({
          accountId: advanceAccount.id,
          debitPaisa: BigInt(0),
          creditPaisa: totalAdvanceDeducted,
          memo: `Peshgi Recoveries for Month ${run.billingMonth}`,
        });
      }

      // If there are attendance deductions, credit salary expense to reduce net expense
      if (totalAttendanceDeducted > BigInt(0)) {
        journalLines.push({
          accountId: salaryExpAccount.id,
          debitPaisa: BigInt(0),
          creditPaisa: totalAttendanceDeducted,
          memo: `Salary deductions for absent/late penalty`,
        });
      }

      const journalEntry = await this.prisma.journalEntry.create({
        data: {
          schoolId: actor.schoolId,
          campusId: run.campusId,
          entryDate: new Date(),
          reference: `PAYROLL:${run.billingMonth}`,
          description: `Deterministic Monthly Payroll Disbursement for ${run.billingMonth}`,
          isPosted: true,
          postedAt: new Date(),
          lines: {
            create: journalLines,
          },
        },
      });
      journalEntryId = journalEntry.id;
    }

    // 2. Mark PaySlips and PayrollRun as Approved
    await this.prisma.paySlip.updateMany({
      where: { payrollRunId: run.id },
      data: {
        paymentStatus: PaySlipStatus.PAID as any,
        paidAt: new Date(),
      },
    });

    const approvedRun = await this.prisma.payrollRun.update({
      where: { id: run.id },
      data: {
        status: PayrollRunStatus.POSTED_TO_LEDGER as any,
        approvedByUserId: actor.id,
        journalEntryId,
      },
      include: {
        campus: true,
        paySlips: {
          include: { staffProfile: true },
        },
      },
    });

    this.logger.log(`Payroll run approved and posted to ledger: month=${run.billingMonth}, journalEntryId=${journalEntryId}`);
    return {
      ...approvedRun,
      totalGrossPaisa: Number(approvedRun.totalGrossPaisa),
      totalDeductionsPaisa: Number(approvedRun.totalDeductionsPaisa),
      totalNetPaisa: Number(approvedRun.totalNetPaisa),
    };
  }

  async listPayrollRuns(schoolId: string, campusId?: string) {
    const where: any = { schoolId };
    if (campusId) where.campusId = campusId;

    const runs = await this.prisma.payrollRun.findMany({
      where,
      include: {
        campus: true,
        paySlips: {
          include: { staffProfile: true },
        },
      },
      orderBy: { billingMonth: 'desc' },
    });

    return runs.map((r: any) => ({
      id: r.id,
      schoolId: r.schoolId,
      campusId: r.campusId,
      campusName: r.campus?.name || 'All Campuses',
      billingMonth: r.billingMonth,
      totalGrossPaisa: Number(r.totalGrossPaisa),
      totalDeductionsPaisa: Number(r.totalDeductionsPaisa),
      totalNetPaisa: Number(r.totalNetPaisa),
      status: r.status,
      journalEntryId: r.journalEntryId,
      employeeCount: r.paySlips.length,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async getPaySlip(actor: AuthenticatedUser, paySlipId: string) {
    const paySlip = await this.prisma.paySlip.findUnique({
      where: { id: paySlipId },
      include: {
        payrollRun: { include: { campus: true } },
        staffProfile: { include: { campus: true, user: true } },
      },
    });

    if (!paySlip || paySlip.payrollRun.schoolId !== actor.schoolId) {
      throw new NotFoundException('Pay slip not found');
    }

    return {
      id: paySlip.id,
      payrollRunId: paySlip.payrollRunId,
      billingMonth: paySlip.payrollRun.billingMonth,
      staffProfileId: paySlip.staffProfileId,
      employeeCode: paySlip.staffProfile.employeeCode,
      employeeName: paySlip.staffProfile.fullName,
      designation: paySlip.staffProfile.designation,
      category: paySlip.staffProfile.category,
      campusName: paySlip.staffProfile.campus.name,
      baseSalaryPaisa: Number(paySlip.baseSalaryPaisa),
      allowancesPaisa: Number(paySlip.allowancesPaisa),
      grossSalaryPaisa: Number(paySlip.grossSalaryPaisa),
      absentDeductionPaisa: Number(paySlip.absentDeductionPaisa),
      lateDeductionPaisa: Number(paySlip.lateDeductionPaisa),
      advanceDeductionPaisa: Number(paySlip.advanceDeductionPaisa),
      otherDeductionsPaisa: Number(paySlip.otherDeductionsPaisa),
      totalDeductionsPaisa: Number(paySlip.totalDeductionsPaisa),
      netSalaryPaisa: Number(paySlip.netSalaryPaisa),
      paymentStatus: paySlip.paymentStatus,
      paymentMethod: paySlip.paymentMethod,
      paidAt: paySlip.paidAt?.toISOString(),
    };
  }
}
