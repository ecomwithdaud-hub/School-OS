import {
  Injectable,
  ForbiddenException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { SubmitAttendanceDto } from './dto/submit-attendance.dto';
import { OverrideAttendanceDto } from './dto/update-attendance.dto';
import { UserContext, hasPermission } from '@school-os/rbac';
import { AttendanceSubmissionSchema } from '@school-os/validation';
import { AttendanceMark, CampusCode } from '@prisma/client';
import { Permission, Role } from '@school-os/shared-types';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Helper to verify if user has campus access.
   */
  private verifyCampusAccess(user: UserContext, campusCode: CampusCode) {
    const isSuperOrBoth = user.roles.some(
      (r) => r.role === Role.SUPER_ADMIN || r.campusScope === 'BOTH'
    );
    if (isSuperOrBoth) return true;

    const hasCampus = user.roles.some((r) => r.campusScope === campusCode);
    if (!hasCampus) {
      throw new ForbiddenException(
        `You do not have permission to mark or view attendance for ${campusCode} campus.`
      );
    }
  }

  /**
   * Loads class section roster with draft state or existing attendance for the date.
   */
  async getSectionRoster(user: UserContext, sectionId: string, dateStr: string) {
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: {
        campus: true,
        enrollments: {
          where: { status: 'ACTIVE' },
          include: {
            student: true,
            attendance: {
              where: { date: new Date(dateStr) },
            },
          },
          orderBy: { rollNo: 'asc' },
        },
      },
    });

    if (!section) {
      throw new NotFoundException('Section not found');
    }

    this.verifyCampusAccess(user, section.campus.code);

    const isLocked = this.isAttendanceDateLocked(new Date(dateStr));

    const roster = section.enrollments.map((e) => {
      const existingRecord = e.attendance[0];
      return {
        enrollmentId: e.id,
        rollNo: e.rollNo,
        studentId: e.student.id,
        fullName: e.student.fullName,
        admissionNo: e.student.admissionNo,
        // If already marked, use status; otherwise default to PRESENT in UI draft state
        status: existingRecord ? existingRecord.status : 'PRESENT',
        isDraft: !existingRecord,
        markedAt: existingRecord?.createdAt || null,
        locked: isLocked,
      };
    });

    return {
      sectionId: section.id,
      gradeTier: section.gradeTier,
      sectionName: section.name,
      campusCode: section.campus.code,
      campusName: section.campus.name,
      date: dateStr,
      rosterVersion: 1,
      isLocked,
      totalStudents: roster.length,
      roster,
    };
  }

  /**
   * 30-Second mobile attendance submission with offline idempotence and transactional outbox.
   */
  async submitAttendance(user: UserContext, dto: SubmitAttendanceDto) {
    // 1. Zod schema validation
    const validation = AttendanceSubmissionSchema.safeParse(dto);
    if (!validation.success) {
      throw new BadRequestException(
        validation.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')
      );
    }

    // 2. Fetch section & campus
    const section = await this.prisma.section.findUnique({
      where: { id: dto.sectionId },
      include: { campus: true },
    });

    if (!section) {
      throw new NotFoundException('Target section not found');
    }

    this.verifyCampusAccess(user, section.campus.code);

    const targetDate = new Date(dto.date);

    // 3. Idempotency Check: if this clientEventId was already processed, return safely!
    const existingSubmission = await this.prisma.studentAttendance.findFirst({
      where: { clientEventId: dto.clientEventId },
    });

    if (existingSubmission) {
      return {
        success: true,
        alreadyProcessed: true,
        clientEventId: dto.clientEventId,
        message: 'Attendance was already submitted with this event ID (idempotent duplicate safely ignored).',
      };
    }

    // 4. Lock Check: if date is locked and user lacks override permission, reject
    const locked = this.isAttendanceDateLocked(targetDate);
    const canOverride = hasPermission(user, Permission.ATTENDANCE_OVERRIDE);

    if (locked && !canOverride) {
      throw new ForbiddenException(
        'Attendance for this date is locked. Only campus leadership/admins can modify past attendance.'
      );
    }

    // 5. Atomic Transaction: Record attendance rows + create outbox events for absentees
    const result = await this.prisma.$transaction(async (tx) => {
      const recordsToCreate = dto.records.map((r) => ({
        enrollmentId: r.enrollmentId,
        date: targetDate,
        status: r.status as AttendanceMark,
        markedByUserId: user.userId,
        deviceTime: new Date(dto.deviceTimestamp),
        clientEventId: dto.clientEventId,
        remarks: r.remarks,
        lockedAt: locked ? new Date() : null,
      }));

      // Upsert attendance records
      const upserted = [];
      const absentEnrollments: string[] = [];

      for (const rec of recordsToCreate) {
        const item = await tx.studentAttendance.upsert({
          where: {
            enrollmentId_date: {
              enrollmentId: rec.enrollmentId,
              date: rec.date,
            },
          },
          update: {
            status: rec.status,
            markedByUserId: rec.markedByUserId,
            deviceTime: rec.deviceTime,
            remarks: rec.remarks,
          },
          create: rec,
        });
        upserted.push(item);

        if (rec.status === 'ABSENT') {
          absentEnrollments.push(rec.enrollmentId);
        }
      }

      // If any students are marked ABSENT, write transactional outbox events!
      if (absentEnrollments.length > 0) {
        // Resolve student details for push alert payload
        const students = await tx.student.findMany({
          where: {
            enrollments: {
              some: { id: { in: absentEnrollments } },
            },
          },
          include: {
            family: {
              include: {
                guardians: {
                  include: {
                    user: {
                      include: { devices: true },
                    },
                  },
                },
              },
            },
          },
        });

        for (const st of students) {
          const pushTokens = st.family.guardians.flatMap((g) =>
            g.user.devices.map((d) => d.pushToken)
          );

          await tx.outboxEvent.create({
            data: {
              schoolId: user.schoolId,
              eventType: 'STUDENT_ABSENT',
              payload: {
                studentId: st.id,
                studentName: st.fullName,
                admissionNo: st.admissionNo,
                date: dto.date,
                sectionName: section.name,
                gradeTier: section.gradeTier,
                pushTokens,
                title: 'Student Absence Notice / غیر حاضری کی اطلاع',
                body: `${st.fullName} has been marked absent today (${dto.date}). Please contact school office if unexpected.`,
              },
              status: 'PENDING',
            },
          });
        }
      }

      return {
        totalSubmitted: upserted.length,
        absentCount: absentEnrollments.length,
      };
    });

    return {
      success: true,
      alreadyProcessed: false,
      clientEventId: dto.clientEventId,
      date: dto.date,
      totalMarked: result.totalSubmitted,
      absentCount: result.absentCount,
    };
  }

  /**
   * Administrative override for a single student attendance record with audit reason.
   */
  async overrideAttendance(
    user: UserContext,
    attendanceId: string,
    dto: OverrideAttendanceDto
  ) {
    if (!hasPermission(user, Permission.ATTENDANCE_OVERRIDE)) {
      throw new ForbiddenException('Only Administrators and Principals can override attendance.');
    }

    const existing = await this.prisma.studentAttendance.findUnique({
      where: { id: attendanceId },
      include: {
        enrollment: {
          include: {
            student: true,
            section: { include: { campus: true } },
          },
        },
      },
    });

    if (!existing) {
      throw new NotFoundException('Attendance record not found');
    }

    this.verifyCampusAccess(user, existing.enrollment.section.campus.code);

    const oldStatus = existing.status;
    const newStatus = dto.status as AttendanceMark;

    const updated = await this.prisma.$transaction(async (tx) => {
      const record = await tx.studentAttendance.update({
        where: { id: attendanceId },
        data: {
          status: newStatus,
          remarks: `[Override by ${user.userId}]: ${dto.overrideReason}`,
        },
      });

      // If corrected from ABSENT to PRESENT, dispatch correction outbox event
      if (oldStatus === 'ABSENT' && newStatus === 'PRESENT') {
        await tx.outboxEvent.create({
          data: {
            schoolId: user.schoolId,
            eventType: 'STUDENT_ABSENCE_CORRECTED',
            payload: {
              studentId: existing.enrollment.student.id,
              studentName: existing.enrollment.student.fullName,
              date: existing.date.toISOString().split('T')[0],
              reason: dto.overrideReason,
              title: 'Absence Status Corrected / حاضری درست کردی گئی',
              body: `Attendance for ${existing.enrollment.student.fullName} has been updated to PRESENT.`,
            },
            status: 'PENDING',
          },
        });
      }

      // Record in audit log
      await tx.auditLog.create({
        data: {
          schoolId: user.schoolId,
          actorUserId: user.userId,
          action: 'ATTENDANCE_OVERRIDE',
          entity: 'StudentAttendance',
          entityId: attendanceId,
          beforeJson: { status: oldStatus },
          afterJson: { status: newStatus, reason: dto.overrideReason },
        },
      });

      return record;
    });

    return updated;
  }

  /**
   * Computes daily attendance analytics per campus and grade.
   */
  async getDailyStats(user: UserContext, dateStr: string, campusCode?: CampusCode) {
    const targetDate = new Date(dateStr);
    const allowed = campusCode ? [campusCode] : [CampusCode.BOYS, CampusCode.GIRLS];

    const records = await this.prisma.studentAttendance.findMany({
      where: {
        date: targetDate,
        enrollment: {
          section: {
            campus: {
              schoolId: user.schoolId,
              code: { in: allowed },
            },
          },
        },
      },
      include: {
        enrollment: {
          include: {
            section: { include: { campus: true } },
          },
        },
      },
    });

    const total = records.length;
    const present = records.filter((r) => r.status === 'PRESENT').length;
    const absent = records.filter((r) => r.status === 'ABSENT').length;
    const late = records.filter((r) => r.status === 'LATE').length;
    const leave = records.filter((r) => r.status === 'LEAVE').length;

    const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0;

    return {
      date: dateStr,
      totalMarked: total,
      present,
      absent,
      late,
      leave,
      attendanceRatePercentage: attendanceRate,
    };
  }

  private isAttendanceDateLocked(date: Date): boolean {
    const today = new Date();
    // If date is before today, it is strictly locked
    const dateFormatted = date.toISOString().split('T')[0];
    const todayFormatted = today.toISOString().split('T')[0];
    if (dateFormatted < todayFormatted) {
      return true;
    }
    // For today, lock cutoff is 09:30 AM
    if (dateFormatted === todayFormatted) {
      const hours = today.getHours();
      const minutes = today.getMinutes();
      if (hours > 9 || (hours === 9 && minutes >= 30)) {
        return true;
      }
    }
    return false;
  }
}
