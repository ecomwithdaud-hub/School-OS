import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GateService } from './gate.service';
import { PrismaService } from '../../common/prisma.service';
import { Role } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';
import { ForbiddenException, BadRequestException, NotFoundException } from '@nestjs/common';

describe('GateService (Sprint 7)', () => {
  let service: GateService;
  let prismaMock: any;

  const guardUser: UserContext = {
    userId: 'guard-uuid-1',
    schoolId: 'school-uuid-demo',
    roles: [
      {
        role: Role.GATE_GUARD,
        campusScope: 'BOYS',
        campusId: 'campus-boys-uuid',
      },
    ],
  };

  const parentUser: UserContext = {
    userId: 'parent-uuid-1',
    schoolId: 'school-uuid-demo',
    roles: [
      {
        role: Role.PARENT,
        campusScope: 'BOYS',
      },
    ],
  };

  const principalUser: UserContext = {
    userId: 'principal-uuid-1',
    schoolId: 'school-uuid-demo',
    roles: [
      {
        role: Role.PRINCIPAL,
        campusScope: 'BOTH',
      },
    ],
  };

  beforeEach(() => {
    prismaMock = {
      gatePass: {
        create: vi.fn(),
        findUnique: vi.fn(),
        findMany: vi.fn(),
        update: vi.fn(),
      },
      gateLog: {
        create: vi.fn(),
        findUnique: vi.fn(),
        findMany: vi.fn(),
        update: vi.fn(),
      },
      securityAlert: {
        create: vi.fn(),
        findMany: vi.fn(),
      },
      student: {
        findUnique: vi.fn(),
      },
      campus: {
        findUnique: vi.fn(),
        findFirst: vi.fn(),
      },
      authorizedPickup: {
        findUnique: vi.fn(),
      },
      outboxEvent: {
        create: vi.fn(),
      },
      $transaction: vi.fn(async (cb) => {
        return cb(prismaMock);
      }),
    };

    service = new GateService(prismaMock as unknown as PrismaService);
  });

  describe('createGatePass', () => {
    it('allows a parent to create an early leave pass for their child', async () => {
      prismaMock.student.findUnique.mockResolvedValue({
        id: 'student-1',
        schoolId: 'school-uuid-demo',
        familyId: 'family-1',
        family: {
          guardians: [{ userId: 'parent-uuid-1' }],
        },
        enrollments: [
          {
            section: { campusId: 'campus-boys-uuid' },
          },
        ],
      });

      const mockPass = {
        id: 'pass-1',
        passCode: 'DEMO-GP-A1B2C3D4',
        passType: 'EARLY_LEAVE',
        status: 'ACTIVE',
      };
      prismaMock.gatePass.create.mockResolvedValue(mockPass);

      const result = await service.createGatePass(parentUser, {
        studentId: 'student-1',
        passType: 'EARLY_LEAVE',
        reason: 'Doctor appointment',
        validDurationMinutes: 45,
      });

      expect(result.passCode).toBe('DEMO-GP-A1B2C3D4');
      expect(prismaMock.gatePass.create).toHaveBeenCalled();
    });

    it('rejects pass creation if parent is not a guardian of the student', async () => {
      prismaMock.student.findUnique.mockResolvedValue({
        id: 'student-2',
        schoolId: 'school-uuid-demo',
        familyId: 'family-2',
        family: {
          guardians: [{ userId: 'other-parent-uuid' }],
        },
        enrollments: [],
      });

      await expect(
        service.createGatePass(parentUser, {
          studentId: 'student-2',
          passType: 'EARLY_LEAVE',
        })
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('verifyGatePass', () => {
    const validPass = {
      id: 'pass-valid-1',
      schoolId: 'school-uuid-demo',
      campusId: 'campus-boys-uuid',
      campus: { code: 'BOYS' },
      studentId: 'student-1',
      student: { id: 'student-1', fullName: 'Demo Student 01', admissionNo: 'DEMO-101' },
      authorizedPickup: { name: 'Demo Guardian 01', relation: 'Guardian', photoKey: 'photos/demo_guardian.jpg' },
      passType: 'EARLY_LEAVE',
      status: 'ACTIVE',
      passCode: 'DEMO-GP-9999AAAA',
      validFrom: new Date(Date.now() - 60000),
      validUntil: new Date(Date.now() + 1800000), // 30 mins ahead
    };

    it('successfully verifies pass, updates status to USED, and logs entry', async () => {
      prismaMock.gatePass.findUnique.mockResolvedValue(validPass);
      prismaMock.gatePass.update.mockResolvedValue({
        ...validPass,
        status: 'USED',
        usedAt: new Date(),
      });
      prismaMock.gateLog.create.mockResolvedValue({ id: 'log-1' });

      const res = await service.verifyGatePass(guardUser, {
        passCode: 'DEMO-GP-9999AAAA',
        action: 'VERIFY',
      });

      expect(res.success).toBe(true);
      expect(res.status).toBe('USED');
      expect(prismaMock.gatePass.update).toHaveBeenCalledWith({
        where: { id: 'pass-valid-1' },
        data: expect.objectContaining({ status: 'USED' }),
      });
      expect(prismaMock.gateLog.create).toHaveBeenCalled();
      // Early leave generates parent notification outbox event
      expect(prismaMock.outboxEvent.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          eventType: 'STUDENT_EARLY_DISMISSAL',
        }),
      });
    });

    it('rejects expired passes and logs an EXPIRED_PASS alert', async () => {
      const expiredPass = {
        ...validPass,
        validUntil: new Date(Date.now() - 60000), // Expired 1 min ago
      };
      prismaMock.gatePass.findUnique.mockResolvedValue(expiredPass);
      prismaMock.gatePass.update.mockResolvedValue({});
      prismaMock.securityAlert.create.mockResolvedValue({});

      await expect(
        service.verifyGatePass(guardUser, {
          passCode: 'DEMO-GP-9999AAAA',
          action: 'VERIFY',
        })
      ).rejects.toThrow(BadRequestException);

      expect(prismaMock.securityAlert.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          alertType: 'EXPIRED_PASS',
        }),
      });
    });

    it('enforces single-use invariant: rejects already USED passes', async () => {
      const usedPass = {
        ...validPass,
        status: 'USED',
        usedAt: new Date(Date.now() - 3600000),
      };
      prismaMock.gatePass.findUnique.mockResolvedValue(usedPass);
      prismaMock.securityAlert.create.mockResolvedValue({});

      await expect(
        service.verifyGatePass(guardUser, {
          passCode: 'DEMO-GP-9999AAAA',
          action: 'VERIFY',
        })
      ).rejects.toThrow(BadRequestException);

      expect(prismaMock.securityAlert.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          alertType: 'REPEATED_FAILED_SCANS',
        }),
      });
    });

    it('revokes pass and logs MISMATCH_PICKUP when guard rejects', async () => {
      prismaMock.gatePass.findUnique.mockResolvedValue(validPass);
      prismaMock.gatePass.update.mockResolvedValue({ ...validPass, status: 'REVOKED' });
      prismaMock.securityAlert.create.mockResolvedValue({});

      const res = await service.verifyGatePass(guardUser, {
        passCode: 'DEMO-GP-9999AAAA',
        action: 'REJECT',
        rejectionReason: 'Person presenting pass does not match authorized pickup photo',
      });

      expect(res.verified).toBe(false);
      expect(res.status).toBe('REVOKED');
      expect(prismaMock.securityAlert.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          alertType: 'MISMATCH_PICKUP',
        }),
      });
    });
  });

  describe('visitor logging', () => {
    it('records visitor entry and subsequent exit', async () => {
      prismaMock.gateLog.create.mockResolvedValue({
        id: 'vlog-1',
        visitorName: 'Demo Visitor 01 (Contractor)',
        timeIn: new Date(),
      });
      prismaMock.gateLog.findUnique.mockResolvedValue({
        id: 'vlog-1',
        schoolId: 'school-uuid-demo',
      });
      prismaMock.gateLog.update.mockResolvedValue({
        id: 'vlog-1',
        timeOut: new Date(),
      });

      const entry = await service.logVisitorEntry(guardUser, {
        visitorName: 'Demo Visitor 01 (Contractor)',
        purpose: 'Science Lab equipment maintenance',
      });
      expect(entry.id).toBe('vlog-1');

      const exit = await service.logVisitorExit(guardUser, 'vlog-1');
      expect(exit.timeOut).toBeDefined();
    });
  });
});
