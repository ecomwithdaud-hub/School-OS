import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  DayOfWeek,
  PeriodType,
  SubstitutionStatus,
  TimetableConflictType,
  ConflictCheckResult,
  TeacherWorkloadSummaryDto,
  SectionDailyScheduleDto,
} from '@school-os/shared-types';
import { CreateTimetableEntryDto } from './dto/create-timetable-entry.dto';
import { BulkScheduleTimetableDto } from './dto/bulk-schedule-timetable.dto';
import { AssignSubstitutionDto } from './dto/assign-substitution.dto';

export interface PeriodSlotDefinition {
  periodNumber: number;
  startTime: string;
  endTime: string;
  isRecess?: boolean;
}

export const REGULAR_DAY_SLOTS: PeriodSlotDefinition[] = [
  { periodNumber: 1, startTime: '08:20', endTime: '09:00' },
  { periodNumber: 2, startTime: '09:00', endTime: '09:40' },
  { periodNumber: 3, startTime: '09:40', endTime: '10:20' },
  { periodNumber: 4, startTime: '10:20', endTime: '11:00' },
  { periodNumber: 5, startTime: '11:30', endTime: '12:10' },
  { periodNumber: 6, startTime: '12:10', endTime: '12:50' },
  { periodNumber: 7, startTime: '12:50', endTime: '13:25' },
  { periodNumber: 8, startTime: '13:25', endTime: '14:00' },
];

export const FRIDAY_DAY_SLOTS: PeriodSlotDefinition[] = [
  { periodNumber: 1, startTime: '08:15', endTime: '09:00' },
  { periodNumber: 2, startTime: '09:00', endTime: '09:45' },
  { periodNumber: 3, startTime: '09:45', endTime: '10:30' },
  { periodNumber: 4, startTime: '10:55', endTime: '11:40' },
  { periodNumber: 5, startTime: '11:40', endTime: '12:25' },
];

@Injectable()
export class TimetableService {
  private readonly logger = new Logger(TimetableService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Conflict Detection Engine
   */
  async checkSlotConflicts(params: {
    campusId: string;
    academicYear: string;
    dayOfWeek: DayOfWeek;
    periodNumber: number;
    teacherId?: string;
    roomId?: string;
    sectionId?: string;
    excludeEntryId?: string;
  }): Promise<ConflictCheckResult> {
    const { campusId, academicYear, dayOfWeek, periodNumber, teacherId, roomId, sectionId, excludeEntryId } = params;
    const conflicts: Array<{ type: TimetableConflictType; message: string; details?: any }> = [];

    // Invariant: Friday has maximum 5 periods due to Jummah Prayer half-day schedule
    if (dayOfWeek === DayOfWeek.FRIDAY && periodNumber > 5) {
      conflicts.push({
        type: TimetableConflictType.FRIDAY_LIMIT_EXCEEDED,
        message: `Friday half-day schedule permits only 5 periods (08:00 - 12:25). Period ${periodNumber} violates Jummah prayer release.`,
        details: { dayOfWeek, periodNumber, maxAllowed: 5 },
      });
      return { hasConflict: true, conflicts };
    }

    if (dayOfWeek !== DayOfWeek.FRIDAY && (periodNumber < 1 || periodNumber > 8)) {
      conflicts.push({
        type: TimetableConflictType.WORKLOAD_EXCEEDED,
        message: `Standard school day permits Periods 1 through 8. Period ${periodNumber} is invalid.`,
        details: { dayOfWeek, periodNumber },
      });
      return { hasConflict: true, conflicts };
    }

    // Teacher Collision Check
    if (teacherId) {
      const teacherClash = await this.prisma.timetableEntry.findFirst({
        where: {
          campusId,
          academicYear,
          dayOfWeek: dayOfWeek as any,
          periodNumber,
          teacherId,
          ...(excludeEntryId ? { id: { not: excludeEntryId } } : {}),
        },
      });

      if (teacherClash) {
        conflicts.push({
          type: TimetableConflictType.TEACHER_COLLISION,
          message: `Teacher ${teacherClash.teacherName} is already assigned to ${teacherClash.sectionName} in ${teacherClash.roomName} during ${dayOfWeek} Period ${periodNumber}.`,
          details: { teacherId, periodNumber, conflictingSection: teacherClash.sectionName },
        });
      }
    }

    // Room Collision Check
    if (roomId) {
      const roomClash = await this.prisma.timetableEntry.findFirst({
        where: {
          campusId,
          academicYear,
          dayOfWeek: dayOfWeek as any,
          periodNumber,
          roomId,
          ...(excludeEntryId ? { id: { not: excludeEntryId } } : {}),
        },
      });

      if (roomClash) {
        conflicts.push({
          type: TimetableConflictType.ROOM_COLLISION,
          message: `Room ${roomClash.roomName} is already occupied by ${roomClash.sectionName} (${roomClash.subjectName}) during ${dayOfWeek} Period ${periodNumber}.`,
          details: { roomId, periodNumber, conflictingSection: roomClash.sectionName },
        });
      }
    }

    // Section Collision Check
    if (sectionId) {
      const sectionClash = await this.prisma.timetableEntry.findFirst({
        where: {
          campusId,
          academicYear,
          dayOfWeek: dayOfWeek as any,
          periodNumber,
          sectionId,
          ...(excludeEntryId ? { id: { not: excludeEntryId } } : {}),
        },
      });

      if (sectionClash) {
        conflicts.push({
          type: TimetableConflictType.SECTION_COLLISION,
          message: `Section ${sectionClash.sectionName} already has ${sectionClash.subjectName} with ${sectionClash.teacherName} during ${dayOfWeek} Period ${periodNumber}.`,
          details: { sectionId, periodNumber, existingSubject: sectionClash.subjectName },
        });
      }
    }

    return {
      hasConflict: conflicts.length > 0,
      conflicts,
    };
  }

  /**
   * Create a single Timetable Entry with hard conflict checks
   */
  async createEntry(dto: CreateTimetableEntryDto) {
    const campus = await this.prisma.campus.findUnique({
      where: { id: dto.campusId },
      include: { school: true },
    });
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${dto.campusId} not found`);
    }

    // Hard conflict validation
    const conflictResult = await this.checkSlotConflicts({
      campusId: dto.campusId,
      academicYear: dto.academicYear,
      dayOfWeek: dto.dayOfWeek,
      periodNumber: dto.periodNumber,
      teacherId: dto.teacherId,
      roomId: dto.roomId,
      sectionId: dto.sectionId,
    });

    if (conflictResult.hasConflict) {
      throw new ConflictException({
        message: 'Timetable slot conflict detected',
        errors: conflictResult.conflicts,
      });
    }

    const isLab = dto.isLabPeriod ?? (
      dto.subjectCode.toUpperCase().includes('-P') ||
      dto.subjectName.toLowerCase().includes('practical') ||
      dto.subjectName.toLowerCase().includes('lab')
    );

    const entry = await this.prisma.timetableEntry.create({
      data: {
        schoolId: campus.schoolId,
        campusId: dto.campusId,
        academicYear: dto.academicYear,
        sectionId: dto.sectionId,
        sectionName: dto.sectionName,
        subjectCode: dto.subjectCode,
        subjectName: dto.subjectName,
        teacherId: dto.teacherId,
        teacherName: dto.teacherName,
        roomId: dto.roomId,
        roomName: dto.roomName,
        dayOfWeek: dto.dayOfWeek as any,
        periodNumber: dto.periodNumber,
        periodType: (dto.periodType as any) || (isLab ? PeriodType.LAB_PRACTICAL : PeriodType.REGULAR),
        isLabPeriod: isLab,
      },
    });

    this.logger.log(
      `Timetable slot scheduled: section="${dto.sectionName}", day=${dto.dayOfWeek}, period=${dto.periodNumber}, subject="${dto.subjectName}", teacher="${dto.teacherName}", room="${dto.roomName}"`,
    );

    return entry;
  }

  /**
   * Bulk schedule timetable entries for a section (e.g. Master Schedule Import)
   */
  async bulkSchedule(dto: BulkScheduleTimetableDto) {
    const campus = await this.prisma.campus.findUnique({
      where: { id: dto.campusId },
      include: { school: true },
    });
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${dto.campusId} not found`);
    }

    const results = [];
    const errors = [];

    for (const item of dto.entries) {
      const conflictResult = await this.checkSlotConflicts({
        campusId: dto.campusId,
        academicYear: dto.academicYear,
        dayOfWeek: item.dayOfWeek,
        periodNumber: item.periodNumber,
        teacherId: item.teacherId,
        roomId: item.roomId,
        sectionId: dto.sectionId,
      });

      if (conflictResult.hasConflict) {
        errors.push({
          slot: `${item.dayOfWeek} P${item.periodNumber}`,
          subject: item.subjectName,
          conflicts: conflictResult.conflicts,
        });
        continue;
      }

      const isLab = item.isLabPeriod ?? (
        item.subjectCode.toUpperCase().includes('-P') ||
        item.subjectName.toLowerCase().includes('practical') ||
        item.subjectName.toLowerCase().includes('lab')
      );

      const created = await this.prisma.timetableEntry.create({
        data: {
          schoolId: campus.schoolId,
          campusId: dto.campusId,
          academicYear: dto.academicYear,
          sectionId: dto.sectionId,
          sectionName: dto.sectionName,
          subjectCode: item.subjectCode,
          subjectName: item.subjectName,
          teacherId: item.teacherId,
          teacherName: item.teacherName,
          roomId: item.roomId,
          roomName: item.roomName,
          dayOfWeek: item.dayOfWeek as any,
          periodNumber: item.periodNumber,
          periodType: (item.periodType as any) || (isLab ? PeriodType.LAB_PRACTICAL : PeriodType.REGULAR),
          isLabPeriod: isLab,
        },
      });
      results.push(created);
    }

    this.logger.log(`Bulk schedule complete for ${dto.sectionName}: ${results.length} slots created, ${errors.length} clashes.`);
    return {
      scheduledCount: results.length,
      clashCount: errors.length,
      scheduled: results,
      clashes: errors,
    };
  }

  /**
   * Get Section Timetable (Weekly Grid)
   */
  async getSectionTimetable(campusId: string, sectionId: string, academicYear: string) {
    const entries = await this.prisma.timetableEntry.findMany({
      where: {
        campusId,
        sectionId,
        academicYear,
      },
      orderBy: [{ dayOfWeek: 'asc' }, { periodNumber: 'asc' }],
    });

    const days: DayOfWeek[] = [
      DayOfWeek.MONDAY,
      DayOfWeek.TUESDAY,
      DayOfWeek.WEDNESDAY,
      DayOfWeek.THURSDAY,
      DayOfWeek.FRIDAY,
      DayOfWeek.SATURDAY,
    ];

    const weeklySchedule: Record<string, SectionDailyScheduleDto> = {};

    for (const day of days) {
      const isFriday = day === DayOfWeek.FRIDAY;
      const slots = isFriday ? FRIDAY_DAY_SLOTS : REGULAR_DAY_SLOTS;
      const dayEntries = entries.filter((e) => e.dayOfWeek === day);

      weeklySchedule[day] = {
        dayOfWeek: day,
        isFridayHalfDay: isFriday,
        totalPeriods: slots.length,
        periods: slots.map((slot) => {
          const matched = dayEntries.find((e) => e.periodNumber === slot.periodNumber);
          return {
            periodNumber: slot.periodNumber,
            timeRange: `${slot.startTime} - ${slot.endTime}`,
            subjectCode: matched ? matched.subjectCode : 'FREE',
            subjectName: matched ? matched.subjectName : 'Free Period / Self Study',
            teacherName: matched ? matched.teacherName : '—',
            roomName: matched ? matched.roomName : '—',
            isLab: matched ? matched.isLabPeriod : false,
            isRecess: false,
          };
        }),
      };
    }

    return {
      campusId,
      sectionId,
      academicYear,
      weeklySchedule,
    };
  }

  /**
   * Get Teacher Timetable & Workload
   */
  async getTeacherTimetable(campusId: string, teacherId: string, academicYear: string) {
    const entries = await this.prisma.timetableEntry.findMany({
      where: {
        campusId,
        teacherId,
        academicYear,
      },
      orderBy: [{ dayOfWeek: 'asc' }, { periodNumber: 'asc' }],
    });

    const totalWeeklyPeriods = entries.length;
    const maxQuota = 32; // Standard maximum weekly load in Pakistani secondary schools

    return {
      campusId,
      teacherId,
      teacherName: entries[0]?.teacherName || 'Faculty Member',
      totalWeeklyPeriods,
      maxQuota,
      workloadPercentage: Math.round((totalWeeklyPeriods / maxQuota) * 100),
      entries,
    };
  }

  /**
   * Get Room / Lab Timetable (Ensure 0 Collisions)
   */
  async getRoomTimetable(campusId: string, roomId: string, academicYear: string) {
    const entries = await this.prisma.timetableEntry.findMany({
      where: {
        campusId,
        roomId,
        academicYear,
      },
      orderBy: [{ dayOfWeek: 'asc' }, { periodNumber: 'asc' }],
    });

    return {
      campusId,
      roomId,
      roomName: entries[0]?.roomName || 'Classroom / Lab',
      occupiedSlotsCount: entries.length,
      entries,
    };
  }

  /**
   * Automated Substitution Suggester & Allocator:
   * Finds qualified teachers free during the specific day + period
   */
  async suggestSubstitutes(params: {
    campusId: string;
    academicYear: string;
    dayOfWeek: DayOfWeek;
    periodNumber: number;
    absentTeacherId: string;
  }) {
    const { campusId, academicYear, dayOfWeek, periodNumber, absentTeacherId } = params;

    // Get all teachers currently occupied in that period
    const busyEntries = await this.prisma.timetableEntry.findMany({
      where: {
        campusId,
        academicYear,
        dayOfWeek: dayOfWeek as any,
        periodNumber,
      },
      select: { teacherId: true },
    });
    const busyTeacherIds = new Set(busyEntries.map((b) => b.teacherId));
    busyTeacherIds.add(absentTeacherId);

    // Get all teaching staff in campus
    const staffList = await this.prisma.staffProfile.findMany({
      where: {
        campusId,
        category: 'TEACHING',
        status: 'ACTIVE',
        id: { notIn: Array.from(busyTeacherIds) },
      },
    });

    // Calculate workload for free teachers to suggest least loaded
    const candidateWorkloads: TeacherWorkloadSummaryDto[] = [];
    for (const staff of staffList) {
      const assignedCount = await this.prisma.timetableEntry.count({
        where: {
          campusId,
          teacherId: staff.id,
          academicYear,
        },
      });

      candidateWorkloads.push({
        teacherId: staff.id,
        teacherName: staff.fullName || `${(staff as any).firstName || ''} ${(staff as any).lastName || ''}`.trim() || 'Teacher',
        subjectSpecialization: staff.designation || 'General Faculty',
        totalWeeklyPeriods: assignedCount,
        maxWeeklyQuota: 32,
        freePeriodsToday: [],
        isAvailableForSubstitution: true,
      });
    }

    // Sort candidates by lowest workload first (fairest allocation)
    candidateWorkloads.sort((a, b) => a.totalWeeklyPeriods - b.totalWeeklyPeriods);

    return {
      dayOfWeek,
      periodNumber,
      absentTeacherId,
      availableCandidateCount: candidateWorkloads.length,
      candidates: candidateWorkloads,
    };
  }

  /**
   * Assign Substitution Record
   */
  async assignSubstitution(dto: AssignSubstitutionDto) {
    const campus = await this.prisma.campus.findUnique({
      where: { id: dto.campusId },
      include: { school: true },
    });
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${dto.campusId} not found`);
    }

    // Verify substitute is not occupied
    const clash = await this.prisma.timetableEntry.findFirst({
      where: {
        campusId: dto.campusId,
        dayOfWeek: dto.dayOfWeek as any,
        periodNumber: dto.periodNumber,
        teacherId: dto.substituteTeacherId,
      },
    });
    if (clash) {
      throw new ConflictException(
        `Substitute teacher ${dto.substituteTeacherName} is already teaching ${clash.subjectName} in ${clash.sectionName} during period ${dto.periodNumber}.`,
      );
    }

    const record = await this.prisma.substitutionRecord.create({
      data: {
        schoolId: campus.schoolId,
        campusId: dto.campusId,
        date: new Date(dto.date),
        periodNumber: dto.periodNumber,
        dayOfWeek: dto.dayOfWeek as any,
        sectionId: dto.sectionId,
        sectionName: dto.sectionName,
        subjectName: dto.subjectName,
        roomName: dto.roomName,
        absentTeacherId: dto.absentTeacherId,
        absentTeacherName: dto.absentTeacherName,
        substituteTeacherId: dto.substituteTeacherId,
        substituteTeacherName: dto.substituteTeacherName,
        reason: dto.reason,
        status: SubstitutionStatus.ASSIGNED,
        notifiedAt: new Date(),
      },
    });

    this.logger.log(
      `Substitution assigned: ${dto.date} P${dto.periodNumber} (${dto.sectionName}) -> Substitute: ${dto.substituteTeacherName} for Absent: ${dto.absentTeacherName}`,
    );

    return record;
  }

  /**
   * List substitutions for a date
   */
  async listSubstitutions(campusId: string, dateStr: string) {
    const queryDate = new Date(dateStr);
    return this.prisma.substitutionRecord.findMany({
      where: {
        campusId,
        date: queryDate,
      },
      orderBy: { periodNumber: 'asc' },
    });
  }

  /**
   * Delete entry by ID
   */
  async deleteEntry(campusId: string, id: string) {
    const entry = await this.prisma.timetableEntry.findFirst({
      where: { id, campusId },
    });
    if (!entry) {
      throw new NotFoundException(`Timetable slot ${id} not found`);
    }
    return this.prisma.timetableEntry.delete({
      where: { id },
    });
  }
}
