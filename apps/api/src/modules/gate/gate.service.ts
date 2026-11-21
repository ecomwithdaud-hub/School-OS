import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { UserContext, canAccessCampus, hasPermission } from '@school-os/rbac';
import { Permission, Role } from '@school-os/shared-types';
import { CreateGatePassDto } from './dto/create-gate-pass.dto';
import { VerifyPassDto } from './dto/verify-pass.dto';
import { LogVisitorDto } from './dto/log-visitor.dto';
import * as crypto from 'crypto';

@Injectable()
export class GateService {
  private readonly logger = new Logger(GateService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Generates a short-lived digital gate pass with hashed/tokenized passCode.
   */
  async createGatePass(user: UserContext, dto: CreateGatePassDto) {
    if (!hasPermission(user, Permission.GATE_PASS_CREATE)) {
      throw new ForbiddenException('You do not have permission to generate gate passes');
    }

    let campusId: string | null = null;
    let familyId: string | null = null;

    if (dto.studentId) {
      const student = await this.prisma.student.findUnique({
        where: { id: dto.studentId },
        include: {
          family: {
            include: { guardians: true },
          },
          enrollments: {
            where: { status: 'ACTIVE' },
            include: {
              section: {
                include: { campus: true },
              },
            },
            take: 1,
          },
        },
      });

      if (!student || student.schoolId !== user.schoolId) {
        throw new NotFoundException('Student record not found');
      }

      // If user is a PARENT, verify they are a guardian of this student's family
      const isParent = user.roles.some((r) => r.role === Role.PARENT);
      if (isParent) {
        const isGuardian = student.family.guardians.some((g) => g.userId === user.userId);
        if (!isGuardian) {
          throw new ForbiddenException('You can only generate passes for children in your family');
        }
      }

      familyId = student.familyId;
      campusId = student.enrollments[0]?.section?.campusId || null;
    }

    if (!campusId) {
      // Fallback to user's assigned campus or Boys Campus default
      const userCampus = user.roles.find((r) => r.campusId)?.campusId;
      if (!userCampus) {
        const defaultCampus = await this.prisma.campus.findFirst({
          where: { schoolId: user.schoolId },
        });
        campusId = defaultCampus?.id || '';
      } else {
        campusId = userCampus;
      }
    }

    // Verify authorized pickup person if specified
    if (dto.authorizedPickupId) {
      const pickupPerson = await this.prisma.authorizedPickup.findUnique({
        where: { id: dto.authorizedPickupId },
      });
      if (!pickupPerson || pickupPerson.isRevoked) {
        throw new BadRequestException('Selected authorized pickup person is invalid or revoked');
      }
    }

    const durationMinutes = Math.min(Math.max(dto.validDurationMinutes || 30, 5), 180);
    const validFrom = new Date();
    const validUntil = new Date(validFrom.getTime() + durationMinutes * 60 * 1000);
    const passCode = `LCPHS-GP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const gatePass = await this.prisma.gatePass.create({
      data: {
        schoolId: user.schoolId,
        campusId,
        studentId: dto.studentId,
        familyId,
        authorizedPickupId: dto.authorizedPickupId,
        passType: dto.passType,
        status: 'ACTIVE',
        passCode,
        reason: dto.reason?.trim(),
        validFrom,
        validUntil,
      },
      include: {
        student: { select: { id: true, fullName: true, admissionNo: true } },
        authorizedPickup: { select: { id: true, name: true, relation: true, photoKey: true } },
      },
    });

    this.logger.log(`Gate pass created: id=${gatePass.id}, code=${passCode}, expires=${validUntil.toISOString()}`);
    return gatePass;
  }

  /**
   * Gate Guard workflow: Verifies or rejects a gate pass and logs the entry atomically.
   */
  async verifyGatePass(user: UserContext, dto: VerifyPassDto) {
    if (!hasPermission(user, Permission.GATE_PASS_VERIFY)) {
      throw new ForbiddenException('Only security personnel or administrators can verify gate passes');
    }

    const pass = await this.prisma.gatePass.findUnique({
      where: { passCode: dto.passCode.trim().toUpperCase() },
      include: {
        campus: true,
        student: true,
        authorizedPickup: true,
      },
    });

    if (!pass || pass.schoolId !== user.schoolId) {
      // Record failed scan security alert
      await this.prisma.securityAlert.create({
        data: {
          schoolId: user.schoolId,
          campusId: user.roles[0]?.campusId || pass?.campusId || '',
          alertType: 'UNAUTHORIZED_ENTRY',
          details: `Scan attempt with non-existent pass code "${dto.passCode}" by guard=${user.userId}`,
          status: 'PENDING',
          loggedByUserId: user.userId,
        },
      });
      throw new NotFoundException('Gate pass not found or invalid');
    }

    // Verify campus access for gate guard
    if (!canAccessCampus(user, pass.campusId, pass.campus.code as 'BOYS' | 'GIRLS')) {
      throw new ForbiddenException('You do not have security clearance for this campus gate');
    }

    // Guard Rejection Workflow (e.g. Photo/CNIC Mismatch)
    if (dto.action === 'REJECT') {
      await this.prisma.$transaction(async (tx) => {
        await tx.gatePass.update({
          where: { id: pass.id },
          data: { status: 'REVOKED' },
        });

        await tx.securityAlert.create({
          data: {
            schoolId: user.schoolId,
            campusId: pass.campusId,
            alertType: 'MISMATCH_PICKUP',
            details: `Gate pass ${pass.passCode} rejected at gate by guard. Reason: ${dto.rejectionReason || 'Identity verification failed'}. Student: ${pass.student?.fullName || 'N/A'}`,
            status: 'PENDING',
            loggedByUserId: user.userId,
          },
        });
      });

      return {
        success: false,
        verified: false,
        status: 'REVOKED',
        message: `Pass revoked and security alert logged: ${dto.rejectionReason || 'Identity verification failed'}`,
      };
    }

    // Expiry check
    const now = new Date();
    if (pass.status === 'EXPIRED' || pass.validUntil < now) {
      if (pass.status !== 'EXPIRED') {
        await this.prisma.gatePass.update({
          where: { id: pass.id },
          data: { status: 'EXPIRED' },
        });
      }
      await this.prisma.securityAlert.create({
        data: {
          schoolId: user.schoolId,
          campusId: pass.campusId,
          alertType: 'EXPIRED_PASS',
          details: `Attempt to use expired pass ${pass.passCode} (expired at ${pass.validUntil.toISOString()})`,
          status: 'PENDING',
          loggedByUserId: user.userId,
        },
      });
      throw new BadRequestException('Gate pass has expired. Entry/pickup denied.');
    }

    // Single-use invariant
    if (pass.status === 'USED') {
      await this.prisma.securityAlert.create({
        data: {
          schoolId: user.schoolId,
          campusId: pass.campusId,
          alertType: 'REPEATED_FAILED_SCANS',
          details: `Attempt to reuse already consumed pass ${pass.passCode} (used previously at ${pass.usedAt?.toISOString()})`,
          status: 'PENDING',
          loggedByUserId: user.userId,
        },
      });
      throw new BadRequestException('Gate pass has already been used. Duplicate entry denied.');
    }

    // Successful Verification: Update pass status and create GateLog atomically
    return await this.prisma.$transaction(async (tx) => {
      const updatedPass = await tx.gatePass.update({
        where: { id: pass.id },
        data: {
          status: 'USED',
          usedAt: now,
          verifiedByUserId: user.userId,
        },
      });

      const gateLog = await tx.gateLog.create({
        data: {
          schoolId: user.schoolId,
          campusId: pass.campusId,
          visitorName: pass.authorizedPickup?.name || 'Authorized Guardian',
          cnic: pass.authorizedPickup?.cnic || null,
          purpose: pass.passType === 'EARLY_LEAVE' ? 'Early Student Dismissal' : 'Student Dismissal Pickup',
          timeIn: now,
          studentId: pass.studentId,
          passId: pass.id,
          loggedByUserId: user.userId,
        },
      });

      // Dispatch early dismissal notification to guardians if applicable
      if (pass.passType === 'EARLY_LEAVE' && pass.studentId) {
        await tx.outboxEvent.create({
          data: {
            schoolId: user.schoolId,
            eventType: 'STUDENT_EARLY_DISMISSAL',
            payload: {
              studentId: pass.studentId,
              studentName: pass.student?.fullName,
              passCode: pass.passCode,
              verifiedAt: now.toISOString(),
              guardUserId: user.userId,
            },
          },
        });
      }

      this.logger.log(`Gate pass verified: code=${pass.passCode}, student=${pass.student?.fullName}`);

      return {
        success: true,
        verified: true,
        status: updatedPass.status,
        passCode: updatedPass.passCode,
        passType: updatedPass.passType,
        verifiedAt: updatedPass.usedAt,
        student: pass.student
          ? {
              id: pass.student.id,
              fullName: pass.student.fullName,
              admissionNo: pass.student.admissionNo,
            }
          : null,
        authorizedPickup: pass.authorizedPickup
          ? {
              name: pass.authorizedPickup.name,
              relation: pass.authorizedPickup.relation,
              photoKey: pass.authorizedPickup.photoKey,
            }
          : null,
        gateLogId: gateLog.id,
      };
    });
  }

  /**
   * Logs a visitor entering the campus (General visitors, vendors, parents).
   */
  async logVisitorEntry(user: UserContext, dto: LogVisitorDto) {
    if (!hasPermission(user, Permission.GATE_LOG_MANAGE)) {
      throw new ForbiddenException('You do not have permission to manage gate logs');
    }

    const userCampus = user.roles.find((r) => r.campusId)?.campusId;
    let campusId = userCampus;
    if (!campusId) {
      const defaultCampus = await this.prisma.campus.findFirst({
        where: { schoolId: user.schoolId },
      });
      campusId = defaultCampus?.id || '';
    }

    return this.prisma.gateLog.create({
      data: {
        schoolId: user.schoolId,
        campusId,
        visitorName: dto.visitorName.trim(),
        cnic: dto.cnic?.trim(),
        phone: dto.phone?.trim(),
        purpose: dto.purpose.trim(),
        vehicleNo: dto.vehicleNo?.trim(),
        studentId: dto.studentId,
        loggedByUserId: user.userId,
      },
    });
  }

  /**
   * Logs a visitor exiting the campus.
   */
  async logVisitorExit(user: UserContext, logId: string) {
    if (!hasPermission(user, Permission.GATE_LOG_MANAGE)) {
      throw new ForbiddenException('You do not have permission to manage gate logs');
    }

    const log = await this.prisma.gateLog.findUnique({
      where: { id: logId },
    });

    if (!log || log.schoolId !== user.schoolId) {
      throw new NotFoundException('Gate log record not found');
    }

    return this.prisma.gateLog.update({
      where: { id: logId },
      data: { timeOut: new Date() },
    });
  }

  /**
   * Retrieves active passes for the campus.
   */
  async listActivePasses(user: UserContext, campusCode?: 'BOYS' | 'GIRLS') {
    const whereClause: any = {
      schoolId: user.schoolId,
      status: 'ACTIVE',
      validUntil: { gt: new Date() },
    };

    if (campusCode) {
      const campus = await this.prisma.campus.findUnique({
        where: { schoolId_code: { schoolId: user.schoolId, code: campusCode } },
      });
      if (campus) whereClause.campusId = campus.id;
    }

    return this.prisma.gatePass.findMany({
      where: whereClause,
      include: {
        student: { select: { fullName: true, admissionNo: true } },
        authorizedPickup: { select: { name: true, relation: true, photoKey: true } },
      },
      orderBy: { validUntil: 'asc' },
      take: 50,
    });
  }

  /**
   * Retrieves daily gate log entries.
   */
  async listGateLogs(user: UserContext, dateStr?: string) {
    const targetDate = dateStr ? new Date(dateStr) : new Date();
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    return this.prisma.gateLog.findMany({
      where: {
        schoolId: user.schoolId,
        timeIn: { gte: startOfDay, lte: endOfDay },
      },
      include: {
        student: { select: { fullName: true, admissionNo: true } },
      },
      orderBy: { timeIn: 'desc' },
      take: 100,
    });
  }

  /**
   * Retrieves security alerts for campus administration.
   */
  async listSecurityAlerts(user: UserContext) {
    return this.prisma.securityAlert.findMany({
      where: { schoolId: user.schoolId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
