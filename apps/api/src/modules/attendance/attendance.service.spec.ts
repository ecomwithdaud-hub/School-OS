import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AttendanceService } from './attendance.service';
import { PrismaService } from '../../common/prisma.service';
import { Role } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

describe('AttendanceService (Sprint 3)', () => {
  let service: AttendanceService;
  let prismaMock: any;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 21, 8, 30, 0)); // 08:30 AM local time (before 09:30 AM lock cutoff)

    prismaMock = {
      section: {
        findUnique: vi.fn(),
      },
      studentAttendance: {
        findFirst: vi.fn(),
        upsert: vi.fn(),
      },
      outboxEvent: {
        create: vi.fn(),
      },
      student: {
        findMany: vi.fn(),
      },
      $transaction: vi.fn(async (cb) => {
        return cb(prismaMock);
      }),
    };

    service = new AttendanceService(prismaMock as unknown as PrismaService);
  });

  const teacherUser: UserContext = {
    userId: 'teacher-uuid-1',
    schoolId: 'school-uuid-demo',
    roles: [
      {
        role: Role.TEACHER,
        campusScope: 'BOYS',
        campusId: 'boys-campus-uuid',
      },
    ],
  };

  const validSectionId = '11111111-1111-1111-1111-111111111111';

  it('safely handles duplicate offline retries via clientEventId idempotency', async () => {
    // Simulate that this event was already processed previously
    prismaMock.studentAttendance.findFirst.mockResolvedValue({
      id: 'existing-record-id',
      clientEventId: '44444444-4444-4444-4444-444444444444',
    });
    prismaMock.section.findUnique.mockResolvedValue({
      id: validSectionId,
      campus: { code: 'BOYS' },
    });

    const result = await service.submitAttendance(teacherUser, {
      sectionId: validSectionId,
      date: '2026-11-21',
      rosterVersion: 1,
      clientEventId: '44444444-4444-4444-4444-444444444444',
      deviceTimestamp: new Date().toISOString(),
      records: [
        {
          enrollmentId: '55555555-5555-5555-5555-555555555555',
          status: 'PRESENT',
        },
      ],
    });

    expect(result.success).toBe(true);
    expect(result.alreadyProcessed).toBe(true);
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });

  it('atomically creates outbox events for absent students in the same transaction', async () => {
    prismaMock.studentAttendance.findFirst.mockResolvedValue(null); // First time
    prismaMock.section.findUnique.mockResolvedValue({
      id: validSectionId,
      name: 'A',
      gradeTier: 'G9',
      campus: { code: 'BOYS' },
    });

    prismaMock.studentAttendance.upsert.mockResolvedValue({ id: 'att-1' });
    prismaMock.student.findMany.mockResolvedValue([
      {
        id: 'student-1',
        fullName: 'Demo Student 01',
        admissionNo: 'DEMO-101',
        family: {
          guardians: [
            {
              user: {
                devices: [{ pushToken: 'ExponentPushToken[abc]' }],
              },
            },
          ],
        },
      },
    ]);

    const result = await service.submitAttendance(teacherUser, {
      sectionId: validSectionId,
      date: '2026-11-21',
      rosterVersion: 1,
      clientEventId: '66666666-6666-6666-6666-666666666666',
      deviceTimestamp: new Date().toISOString(),
      records: [
        {
          enrollmentId: '55555555-5555-5555-5555-555555555555',
          status: 'ABSENT',
          remarks: 'Uninformed absence',
        },
      ],
    });

    expect(result.success).toBe(true);
    expect(result.alreadyProcessed).toBe(false);
    expect(result.absentCount).toBe(1);
    expect(prismaMock.outboxEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        eventType: 'STUDENT_ABSENT',
        status: 'PENDING',
      }),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });
});
