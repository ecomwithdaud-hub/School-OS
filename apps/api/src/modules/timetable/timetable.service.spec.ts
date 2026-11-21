import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ConflictException } from '@nestjs/common';
import { TimetableService } from './timetable.service';
import { DayOfWeek, PeriodType, SubstitutionStatus, TimetableConflictType } from '@school-os/shared-types';

describe('TimetableService', () => {
  let service: TimetableService;
  let mockPrisma: any;

  const mockCampus = {
    id: 'campus-boys-1',
    schoolId: 'school-demo-1',
    code: 'BOYS',
    name: 'Boys Campus (Saddar)',
  };

  beforeEach(() => {
    mockPrisma = {
      campus: {
        findUnique: vi.fn().mockResolvedValue(mockCampus),
      },
      timetableEntry: {
        findFirst: vi.fn().mockResolvedValue(null),
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'entry-1', ...data })),
        count: vi.fn().mockResolvedValue(0),
        delete: vi.fn().mockResolvedValue({ id: 'entry-1' }),
      },
      substitutionRecord: {
        create: vi.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'sub-1', ...data })),
        findMany: vi.fn().mockResolvedValue([]),
      },
      staffProfile: {
        findMany: vi.fn().mockResolvedValue([]),
      },
    };

    service = new TimetableService(mockPrisma);
  });

  it('1. should schedule a timetable entry with no conflicts and automatically detect science lab practicals', async () => {
    const entry = await service.createEntry({
      campusId: 'campus-boys-1',
      academicYear: '2026-2027',
      sectionId: 'sec-9a-science',
      sectionName: 'Grade 9-A (Science)',
      subjectCode: 'PHY-901-P',
      subjectName: 'Physics Practical (Mechanics & Vernier Calipers)',
      teacherId: 'teacher-demo-01',
      teacherName: 'Demo Teacher 01',
      roomId: 'room-phy-lab',
      roomName: 'Physics Laboratory (Senior Wing)',
      dayOfWeek: DayOfWeek.MONDAY,
      periodNumber: 3,
    });

    expect(entry).toBeDefined();
    expect(entry.periodNumber).toBe(3);
    expect(entry.isLabPeriod).toBe(true);
    expect(entry.periodType).toBe(PeriodType.LAB_PRACTICAL);
    expect(mockPrisma.timetableEntry.create).toHaveBeenCalledTimes(1);
  });

  it('2. should reject scheduling on Friday past period 5 (Friday Jummah half-day invariant)', async () => {
    const conflictResult = await service.checkSlotConflicts({
      campusId: 'campus-boys-1',
      academicYear: '2026-2027',
      dayOfWeek: DayOfWeek.FRIDAY,
      periodNumber: 6, // Beyond 5 on Friday
      teacherId: 'teacher-demo-01',
      roomId: 'room-12',
      sectionId: 'sec-9a',
    });

    expect(conflictResult.hasConflict).toBe(true);
    expect(conflictResult.conflicts[0].type).toBe(TimetableConflictType.FRIDAY_LIMIT_EXCEEDED);
    expect(conflictResult.conflicts[0].message).toContain('Jummah prayer release');

    await expect(
      service.createEntry({
        campusId: 'campus-boys-1',
        academicYear: '2026-2027',
        sectionId: 'sec-9a',
        sectionName: 'Grade 9-A',
        subjectCode: 'MTH-901',
        subjectName: 'Mathematics',
        teacherId: 'teacher-demo-01',
        teacherName: 'Demo Teacher 01',
        roomId: 'room-12',
        roomName: 'Room 12',
        dayOfWeek: DayOfWeek.FRIDAY,
        periodNumber: 6,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('3. should detect and block teacher double-booking collision', async () => {
    mockPrisma.timetableEntry.findFirst.mockResolvedValueOnce({
      id: 'existing-entry-1',
      teacherName: 'Demo Teacher 02',
      sectionName: 'Grade 10-B',
      roomName: 'Room 14',
      dayOfWeek: DayOfWeek.TUESDAY,
      periodNumber: 2,
    });

    const conflictResult = await service.checkSlotConflicts({
      campusId: 'campus-boys-1',
      academicYear: '2026-2027',
      dayOfWeek: DayOfWeek.TUESDAY,
      periodNumber: 2,
      teacherId: 'teacher-demo-02',
    });

    expect(conflictResult.hasConflict).toBe(true);
    expect(conflictResult.conflicts[0].type).toBe(TimetableConflictType.TEACHER_COLLISION);
    expect(conflictResult.conflicts[0].message).toContain('Demo Teacher 02 is already assigned to Grade 10-B');
  });

  it('4. should detect and block classroom / laboratory collision', async () => {
    mockPrisma.timetableEntry.findFirst.mockResolvedValueOnce({
      id: 'existing-lab-entry',
      roomName: 'Chemistry Laboratory',
      sectionName: 'Grade 10-A (Science)',
      subjectName: 'Chemistry Practical',
      dayOfWeek: DayOfWeek.WEDNESDAY,
      periodNumber: 4,
    });

    const conflictResult = await service.checkSlotConflicts({
      campusId: 'campus-boys-1',
      academicYear: '2026-2027',
      dayOfWeek: DayOfWeek.WEDNESDAY,
      periodNumber: 4,
      roomId: 'room-chem-lab',
    });

    expect(conflictResult.hasConflict).toBe(true);
    expect(conflictResult.conflicts[0].type).toBe(TimetableConflictType.ROOM_COLLISION);
    expect(conflictResult.conflicts[0].message).toContain('Room Chemistry Laboratory is already occupied by Grade 10-A (Science)');
  });

  it('5. should detect and block section slot collision', async () => {
    mockPrisma.timetableEntry.findFirst.mockResolvedValueOnce({
      id: 'existing-sec-entry',
      sectionName: 'Grade 9-A',
      subjectName: 'English Compulsory',
      teacherName: 'Sir Imran',
      dayOfWeek: DayOfWeek.THURSDAY,
      periodNumber: 1,
    });

    const conflictResult = await service.checkSlotConflicts({
      campusId: 'campus-boys-1',
      academicYear: '2026-2027',
      dayOfWeek: DayOfWeek.THURSDAY,
      periodNumber: 1,
      sectionId: 'sec-9a',
    });

    expect(conflictResult.hasConflict).toBe(true);
    expect(conflictResult.conflicts[0].type).toBe(TimetableConflictType.SECTION_COLLISION);
    expect(conflictResult.conflicts[0].message).toContain('Section Grade 9-A already has English Compulsory');
  });

  it('6. should suggest available substitute teachers ranked by lowest weekly workload', async () => {
    // 2 busy entries
    mockPrisma.timetableEntry.findMany.mockResolvedValueOnce([
      { teacherId: 'busy-teacher-1' },
    ]);

    // 2 candidate teachers
    mockPrisma.staffProfile.findMany.mockResolvedValueOnce([
      { id: 'free-teacher-1', firstName: 'Demo', lastName: 'Teacher 03', designation: 'Mathematics Lecturer' },
      { id: 'free-teacher-2', firstName: 'Demo', lastName: 'Teacher 04', designation: 'General Science' },
    ]);

    // teacher 1 has 18 periods, teacher 2 has 12 periods
    mockPrisma.timetableEntry.count
      .mockResolvedValueOnce(18)
      .mockResolvedValueOnce(12);

    const suggestions = await service.suggestSubstitutes({
      campusId: 'campus-boys-1',
      academicYear: '2026-2027',
      dayOfWeek: DayOfWeek.MONDAY,
      periodNumber: 4,
      absentTeacherId: 'absent-teacher-xyz',
    });

    expect(suggestions.availableCandidateCount).toBe(2);
    // Demo Teacher 04 has 12 periods vs 18 for Demo Teacher 03 -> Demo Teacher 04 ranked #1
    expect(suggestions.candidates[0].teacherName).toBe('Demo Teacher 04');
    expect(suggestions.candidates[0].totalWeeklyPeriods).toBe(12);
    expect(suggestions.candidates[1].teacherName).toBe('Demo Teacher 03');
    expect(suggestions.candidates[1].totalWeeklyPeriods).toBe(18);
  });

  it('7. should assign substitution record and reject if substitute is already teaching in that slot', async () => {
    mockPrisma.timetableEntry.findFirst.mockResolvedValueOnce({
      id: 'sub-clash',
      subjectName: 'Urdu',
      sectionName: 'Grade 8-B',
    });

    await expect(
      service.assignSubstitution({
        campusId: 'campus-boys-1',
        date: '2026-11-23',
        periodNumber: 3,
        dayOfWeek: DayOfWeek.MONDAY,
        sectionId: 'sec-9a',
        sectionName: 'Grade 9-A',
        subjectName: 'Mathematics',
        roomName: 'Room 12',
        absentTeacherId: 'teacher-absent-1',
        absentTeacherName: 'Demo Teacher 05',
        substituteTeacherId: 'teacher-busy-1',
        substituteTeacherName: 'Demo Teacher 06',
        reason: 'Medical Leave',
      }),
    ).rejects.toThrow(ConflictException);

    // Now test successful assignment
    mockPrisma.timetableEntry.findFirst.mockResolvedValueOnce(null);

    const record = await service.assignSubstitution({
      campusId: 'campus-boys-1',
      date: '2026-11-23',
      periodNumber: 3,
      dayOfWeek: DayOfWeek.MONDAY,
      sectionId: 'sec-9a',
      sectionName: 'Grade 9-A',
      subjectName: 'Mathematics',
      roomName: 'Room 12',
      absentTeacherId: 'teacher-absent-1',
      absentTeacherName: 'Demo Teacher 05',
      substituteTeacherId: 'teacher-free-1',
      substituteTeacherName: 'Demo Teacher 04',
      reason: 'Medical Leave',
    });

    expect(record.status).toBe(SubstitutionStatus.ASSIGNED);
    expect(record.substituteTeacherName).toBe('Demo Teacher 04');
    expect(mockPrisma.substitutionRecord.create).toHaveBeenCalledTimes(1);
  });

  it('8. should assemble full weekly timetable for a section with 8 regular periods and 5 Friday periods', async () => {
    mockPrisma.timetableEntry.findMany.mockResolvedValueOnce([
      {
        id: 'e1',
        dayOfWeek: DayOfWeek.MONDAY,
        periodNumber: 1,
        subjectCode: 'MTH-901',
        subjectName: 'Mathematics',
        teacherName: 'Demo Teacher 03',
        roomName: 'Room 12',
        isLabPeriod: false,
      },
      {
        id: 'e2',
        dayOfWeek: DayOfWeek.FRIDAY,
        periodNumber: 1,
        subjectCode: 'ISL-901',
        subjectName: 'Islamiat Compulsory',
        teacherName: 'Demo Teacher 07',
        roomName: 'Room 12',
        isLabPeriod: false,
      },
    ]);

    const timetable = await service.getSectionTimetable('campus-boys-1', 'sec-9a', '2026-2027');

    expect(timetable.weeklySchedule[DayOfWeek.MONDAY].totalPeriods).toBe(8);
    expect(timetable.weeklySchedule[DayOfWeek.MONDAY].isFridayHalfDay).toBe(false);
    expect(timetable.weeklySchedule[DayOfWeek.MONDAY].periods[0].subjectCode).toBe('MTH-901');
    expect(timetable.weeklySchedule[DayOfWeek.MONDAY].periods[1].subjectCode).toBe('FREE');

    // Friday has exactly 5 periods
    expect(timetable.weeklySchedule[DayOfWeek.FRIDAY].totalPeriods).toBe(5);
    expect(timetable.weeklySchedule[DayOfWeek.FRIDAY].isFridayHalfDay).toBe(true);
    expect(timetable.weeklySchedule[DayOfWeek.FRIDAY].periods.length).toBe(5);
    expect(timetable.weeklySchedule[DayOfWeek.FRIDAY].periods[0].subjectCode).toBe('ISL-901');
  });
});
