import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { PtmService } from './ptm.service';
import {
  PtmSessionStatus,
  PtmSlotStatus,
  PtmAcademicTerm,
  PtmRating,
} from '@school-os/shared-types';

describe('PtmService (Sprint 19 Parent-Teacher Meeting Scheduler & Feedback Engine)', () => {
  let service: PtmService;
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
      ptmSession: {
        findFirst: vi.fn().mockResolvedValue(null),
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockImplementation(({ data }) =>
          Promise.resolve({ id: 'sess-1', ...data, createdAt: new Date() }),
        ),
      },
      ptmSlot: {
        findFirst: vi.fn().mockResolvedValue(null),
        findMany: vi.fn().mockResolvedValue([]),
        createMany: vi.fn().mockResolvedValue({ count: 16 }),
        update: vi.fn().mockImplementation(({ where, data }) =>
          Promise.resolve({ id: where.id, ...data }),
        ),
      },
      ptmFeedback: {
        findUnique: vi.fn().mockResolvedValue(null),
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockImplementation(({ data }) =>
          Promise.resolve({ id: 'fb-1', ...data, createdAt: new Date() }),
        ),
      },
    };

    service = new PtmService(mockPrisma);
  });

  it('1. should create a PTM session and reject invalid time ranges (startTime >= endTime)', async () => {
    const session = await service.createSession({
      campusId: 'campus-boys-1',
      title: 'Term 1 Midterm PTM 2026',
      term: PtmAcademicTerm.MIDTERM,
      academicYear: '2026-2027',
      ptmDate: '2026-11-28',
      startTime: '09:00',
      endTime: '13:00',
      slotDurationMinutes: 15,
    });

    expect(session.id).toBe('sess-1');
    expect(session.title).toBe('Term 1 Midterm PTM 2026');
    expect(mockPrisma.ptmSession.create).toHaveBeenCalledTimes(1);

    // Reject startTime >= endTime
    await expect(
      service.createSession({
        campusId: 'campus-boys-1',
        title: 'Invalid PTM',
        term: PtmAcademicTerm.MIDTERM,
        academicYear: '2026-2027',
        ptmDate: '2026-11-28',
        startTime: '14:00',
        endTime: '10:00',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('2. should generate 15-minute teacher meeting slots across the session window', async () => {
    mockPrisma.ptmSession.findFirst.mockResolvedValueOnce({
      id: 'sess-1',
      schoolId: 'school-demo-1',
      campusId: 'campus-boys-1',
      title: 'Term 1 Midterm PTM',
      startTime: '09:00',
      endTime: '11:00', // 2 hours = 8 fifteen-minute slots
      slotDurationMinutes: 15,
    });

    const result = await service.generateTeacherSlots({
      campusId: 'campus-boys-1',
      sessionId: 'sess-1',
      teacherId: 'teach-asif-1',
      teacherName: 'Demo Teacher 01',
      subject: 'Physics',
    });

    expect(result.sessionId).toBe('sess-1');
    expect(result.teacherName).toBe('Demo Teacher 01');
    expect(result.slotsGenerated).toBe(8);
    expect(mockPrisma.ptmSlot.createMany).toHaveBeenCalledWith({
      data: expect.arrayContaining([
        expect.objectContaining({
          slotLabel: '09:00 - 09:15',
          startTime: '09:00',
          endTime: '09:15',
          status: PtmSlotStatus.AVAILABLE,
        }),
        expect.objectContaining({
          slotLabel: '10:45 - 11:00',
          startTime: '10:45',
          endTime: '11:00',
          status: PtmSlotStatus.AVAILABLE,
        }),
      ]),
    });
  });

  it('3. should book an available slot and enforce the Zero Parent Collision Invariant', async () => {
    mockPrisma.ptmSlot.findFirst.mockResolvedValueOnce({
      id: 'slot-101',
      sessionId: 'sess-1',
      teacherId: 'teach-asif-1',
      teacherName: 'Demo Teacher 01',
      startTime: '09:15',
      endTime: '09:30',
      slotLabel: '09:15 - 09:30',
      status: PtmSlotStatus.AVAILABLE,
    });

    const booked = await service.bookSlot({
      campusId: 'campus-boys-1',
      slotId: 'slot-101',
      parentId: 'parent-demo-1',
      parentName: 'Demo Parent 01',
      studentId: 'stud-zaid-1',
      studentName: 'Demo Student 01',
      meetingNotes: 'Discuss Matric Physics Practical performance',
    });

    expect(booked.status).toBe(PtmSlotStatus.BOOKED);
    expect(booked.parentName).toBe('Demo Parent 01');
    expect(mockPrisma.ptmSlot.update).toHaveBeenCalledTimes(1);

    // Collision Check: Parent attempts to book another teacher at the same 09:15 slot for another child
    mockPrisma.ptmSlot.findFirst.mockResolvedValueOnce({
      id: 'slot-102',
      sessionId: 'sess-1',
      teacherId: 'teach-farhan-1',
      teacherName: 'Demo Teacher 02',
      startTime: '09:15',
      endTime: '09:30',
      slotLabel: '09:15 - 09:30',
      status: PtmSlotStatus.AVAILABLE,
    });
    // Overlap exists
    mockPrisma.ptmSlot.findFirst.mockResolvedValueOnce({
      id: 'slot-101',
      teacherName: 'Demo Teacher 01',
      studentName: 'Demo Student 01',
      startTime: '09:15',
      status: PtmSlotStatus.BOOKED,
    });

    await expect(
      service.bookSlot({
        campusId: 'campus-boys-1',
        slotId: 'slot-102',
        parentId: 'parent-demo-1',
        parentName: 'Demo Parent 01',
        studentId: 'stud-bilal-2',
        studentName: 'Demo Student 02',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('4. should cancel a booked slot and reset status to AVAILABLE', async () => {
    mockPrisma.ptmSlot.findFirst.mockResolvedValueOnce({
      id: 'slot-101',
      campusId: 'campus-boys-1',
      slotLabel: '09:15 - 09:30',
      teacherName: 'Demo Teacher 01',
      status: PtmSlotStatus.BOOKED,
    });

    const cancelled = await service.cancelBooking('campus-boys-1', 'slot-101');
    expect(cancelled.status).toBe(PtmSlotStatus.AVAILABLE);
    expect(cancelled.parentId).toBeNull();
    expect(cancelled.studentId).toBeNull();
  });

  it('5. should coordinate sequential back-to-back appointment times for multi-child parents without overlap', async () => {
    mockPrisma.ptmSession.findFirst.mockResolvedValueOnce({
      id: 'sess-1',
      campusId: 'campus-boys-1',
      title: 'Term 1 Midterm PTM',
    });

    // Slots for Child 1 (Physics teacher Demo Teacher 01): 09:00, 09:15, 09:30
    mockPrisma.ptmSlot.findMany.mockResolvedValueOnce([
      { id: 's-1', teacherName: 'Demo Teacher 01', startTime: '09:00', endTime: '09:15', slotLabel: '09:00 - 09:15' },
      { id: 's-2', teacherName: 'Demo Teacher 01', startTime: '09:15', endTime: '09:30', slotLabel: '09:15 - 09:30' },
    ]);

    // Slots for Child 2 (Mathematics teacher Demo Teacher 03): 09:00, 09:15, 09:30, 09:45
    mockPrisma.ptmSlot.findMany.mockResolvedValueOnce([
      { id: 's-3', teacherName: 'Demo Teacher 03', startTime: '09:00', endTime: '09:15', slotLabel: '09:00 - 09:15' },
      { id: 's-4', teacherName: 'Demo Teacher 03', startTime: '09:15', endTime: '09:30', slotLabel: '09:15 - 09:30' },
      { id: 's-5', teacherName: 'Demo Teacher 03', startTime: '09:30', endTime: '09:45', slotLabel: '09:30 - 09:45' },
    ]);

    const coordination = await service.coordinateSiblingSlots({
      campusId: 'campus-boys-1',
      sessionId: 'sess-1',
      parentId: 'parent-demo-1',
      children: [
        { studentId: 'stud-1', studentName: 'Demo Student 01', teacherId: 'teach-asif-1' },
        { studentId: 'stud-2', studentName: 'Demo Student 02', teacherId: 'teach-kamran-2' },
      ],
    });

    expect(coordination.isCoordinateSuccessful).toBe(true);
    expect(coordination.suggestedSchedule).toHaveLength(2);
    // First slot: Demo Teacher 01 09:00 - 09:15
    expect(coordination.suggestedSchedule[0].slotLabel).toBe('09:00 - 09:15');
    // Second slot must start at or after 09:15: Demo Teacher 03 09:15 - 09:30
    expect(coordination.suggestedSchedule[1].slotLabel).toBe('09:15 - 09:30');
    expect(coordination.suggestedSchedule[0].studentName).toBe('Demo Student 01');
    expect(coordination.suggestedSchedule[1].studentName).toBe('Demo Student 02');
  });

  it('6. should record teacher confidential feedback, update ratings, and mark slot as COMPLETED', async () => {
    mockPrisma.ptmSlot.findFirst.mockResolvedValueOnce({
      id: 'slot-101',
      campusId: 'campus-boys-1',
      schoolId: 'school-demo-1',
      sessionId: 'sess-1',
      studentName: 'Demo Student 01',
      teacherName: 'Demo Teacher 01',
      status: PtmSlotStatus.BOOKED,
    });

    const feedback = await service.recordFeedback({
      campusId: 'campus-boys-1',
      slotId: 'slot-101',
      studentId: 'stud-zaid-1',
      teacherId: 'teach-asif-1',
      academicRating: PtmRating.OUTSTANDING,
      conductRating: PtmRating.GOOD,
      homeworkConsistency: PtmRating.OUTSTANDING,
      strengthsNotes: 'Exceptional problem solving in Physics Mechanics & Vector diagrams.',
      areasOfImprovement: 'Needs more consistent handwriting in long theoretical answers.',
      actionPlanNotes: 'Assigned 2 practice board question papers per week.',
      followUpRequired: false,
    });

    expect(feedback.id).toBe('fb-1');
    expect(feedback.academicRating).toBe(PtmRating.OUTSTANDING);
    expect(mockPrisma.ptmSlot.update).toHaveBeenCalledWith({
      where: { id: 'slot-101' },
      data: { status: PtmSlotStatus.COMPLETED },
    });
  });

  it('7. should reject duplicate feedback for the same meeting slot', async () => {
    mockPrisma.ptmSlot.findFirst.mockResolvedValueOnce({
      id: 'slot-101',
      campusId: 'campus-boys-1',
    });
    mockPrisma.ptmFeedback.findUnique.mockResolvedValueOnce({ id: 'fb-1' });

    await expect(
      service.recordFeedback({
        campusId: 'campus-boys-1',
        slotId: 'slot-101',
        studentId: 'stud-zaid-1',
        teacherId: 'teach-asif-1',
        academicRating: PtmRating.GOOD,
        conductRating: PtmRating.GOOD,
        homeworkConsistency: PtmRating.GOOD,
        strengthsNotes: 'Good',
        areasOfImprovement: 'None',
        actionPlanNotes: 'Continue',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('8. should compute PTM session summary with booking rate and follow-up metrics', async () => {
    mockPrisma.ptmSession.findFirst.mockResolvedValueOnce({
      id: 'sess-1',
      title: 'Term 1 Midterm PTM',
      term: PtmAcademicTerm.MIDTERM,
      ptmDate: new Date('2026-11-28'),
    });

    mockPrisma.ptmSlot.findMany.mockResolvedValueOnce([
      { id: 's-1', status: PtmSlotStatus.COMPLETED },
      { id: 's-2', status: PtmSlotStatus.BOOKED },
      { id: 's-3', status: PtmSlotStatus.AVAILABLE },
      { id: 's-4', status: PtmSlotStatus.AVAILABLE },
    ]);

    mockPrisma.ptmFeedback.findMany.mockResolvedValueOnce([
      { id: 'fb-1', followUpRequired: true },
    ]);

    const summary = await service.getPtmSummary('campus-boys-1', 'sess-1');

    expect(summary.totalSlots).toBe(4);
    expect(summary.availableSlots).toBe(2);
    expect(summary.bookedSlots).toBe(1);
    expect(summary.completedSlots).toBe(1);
    expect(summary.bookingRatePercentage).toBe(50); // 2 out of 4 non-available
    expect(summary.totalFeedbacksRecorded).toBe(1);
    expect(summary.followUpRequiredCount).toBe(1);
  });
});
