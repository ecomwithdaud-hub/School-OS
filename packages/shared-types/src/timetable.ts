export enum DayOfWeek {
  MONDAY = 'MONDAY',
  TUESDAY = 'TUESDAY',
  WEDNESDAY = 'WEDNESDAY',
  THURSDAY = 'THURSDAY',
  FRIDAY = 'FRIDAY',
  SATURDAY = 'SATURDAY',
}

export enum PeriodType {
  REGULAR = 'REGULAR',
  LAB_PRACTICAL = 'LAB_PRACTICAL',
  RECESS = 'RECESS',
  ASSEMBLY = 'ASSEMBLY',
  PRAYER_BREAK = 'PRAYER_BREAK',
}

export enum SubstitutionStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  COMPLETED = 'COMPLETED',
  DECLINED = 'DECLINED',
}

export enum TimetableConflictType {
  TEACHER_COLLISION = 'TEACHER_COLLISION',
  ROOM_COLLISION = 'ROOM_COLLISION',
  SECTION_COLLISION = 'SECTION_COLLISION',
  WORKLOAD_EXCEEDED = 'WORKLOAD_EXCEEDED',
  FRIDAY_LIMIT_EXCEEDED = 'FRIDAY_LIMIT_EXCEEDED',
  LAB_MISMATCH = 'LAB_MISMATCH',
}

export interface PeriodSlotDto {
  periodNumber: number;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  isRecess?: boolean;
  isFridayPrayerDismissal?: boolean;
}

export interface TimetableEntryDto {
  id: string;
  campusId: string;
  academicYear: string;
  sectionId: string;
  sectionName: string;
  subjectCode: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  roomId: string;
  roomName: string;
  dayOfWeek: DayOfWeek;
  periodNumber: number;
  periodType: PeriodType;
  isLabPeriod: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SubstitutionRecordDto {
  id: string;
  campusId: string;
  date: string; // YYYY-MM-DD
  periodNumber: number;
  dayOfWeek: DayOfWeek;
  sectionId: string;
  sectionName: string;
  subjectName: string;
  roomName: string;
  absentTeacherId: string;
  absentTeacherName: string;
  substituteTeacherId: string;
  substituteTeacherName: string;
  reason: string;
  status: SubstitutionStatus;
  notifiedAt?: string;
  createdAt: string;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  conflicts: Array<{
    type: TimetableConflictType;
    message: string;
    details?: Record<string, any>;
  }>;
}

export interface CreateTimetableEntryDto {
  academicYear: string;
  sectionId: string;
  sectionName: string;
  subjectCode: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  roomId: string;
  roomName: string;
  dayOfWeek: DayOfWeek;
  periodNumber: number;
  periodType?: PeriodType;
  isLabPeriod?: boolean;
}

export interface BulkScheduleTimetableDto {
  academicYear: string;
  sectionId: string;
  sectionName: string;
  entries: Array<{
    dayOfWeek: DayOfWeek;
    periodNumber: number;
    subjectCode: string;
    subjectName: string;
    teacherId: string;
    teacherName: string;
    roomId: string;
    roomName: string;
    periodType?: PeriodType;
    isLabPeriod?: boolean;
  }>;
}

export interface AssignSubstitutionDto {
  date: string; // YYYY-MM-DD
  periodNumber: number;
  dayOfWeek: DayOfWeek;
  sectionId: string;
  sectionName: string;
  subjectName: string;
  roomName: string;
  absentTeacherId: string;
  absentTeacherName: string;
  substituteTeacherId: string;
  substituteTeacherName: string;
  reason: string;
}

export interface TeacherWorkloadSummaryDto {
  teacherId: string;
  teacherName: string;
  subjectSpecialization: string;
  totalWeeklyPeriods: number;
  maxWeeklyQuota: number;
  freePeriodsToday: number[];
  isAvailableForSubstitution: boolean;
}

export interface SectionDailyScheduleDto {
  dayOfWeek: DayOfWeek;
  isFridayHalfDay: boolean;
  totalPeriods: number;
  periods: Array<{
    periodNumber: number;
    timeRange: string;
    subjectCode: string;
    subjectName: string;
    teacherName: string;
    roomName: string;
    isLab: boolean;
    isRecess: boolean;
  }>;
}
