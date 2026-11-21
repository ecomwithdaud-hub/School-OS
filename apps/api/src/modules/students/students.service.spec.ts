import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StudentsService } from './students.service';
import { PrismaService } from '../../common/prisma.service';
import { ForbiddenException } from '@nestjs/common';
import { Role } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

describe('StudentsService', () => {
  let service: StudentsService;
  let prismaMock: any;

  beforeEach(() => {
    prismaMock = {
      student: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
        count: vi.fn(),
      },
      campus: {
        findUnique: vi.fn(),
      },
      section: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
      user: {
        findFirst: vi.fn(),
        create: vi.fn(),
      },
      family: {
        create: vi.fn(),
      },
      guardian: {
        create: vi.fn(),
      },
    };

    service = new StudentsService(prismaMock as unknown as PrismaService);
  });

  const boysAdminUser: UserContext = {
    userId: 'admin-boys-id',
    schoolId: 'school-demo',
    roles: [
      {
        role: Role.CAMPUS_ADMIN,
        campusScope: 'BOYS',
        campusId: 'boys-campus-id',
      },
    ],
  };

  describe('Campus Isolation Checks', () => {
    it('blocks Boys Campus Admin from creating student in Girls Campus', async () => {
      await expect(
        service.createStudent(boysAdminUser, {
          admissionNo: 'G-101',
          fullName: 'Ayesha Khan',
          dateOfBirth: '2014-01-01',
          gender: 'FEMALE',
          campusCode: 'GIRLS', // Disallowed campus for Boys admin!
          gradeTier: 'G6',
          sectionName: 'A',
          rollNo: '01',
          guardianPhone: '03000000001',
          guardianName: 'Demo Guardian 01',
          guardianRelation: 'FATHER',
        })
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('CSV Import & Dry-Run Validation', () => {
    it('produces row-level errors on invalid data without writing to database in dry-run mode', async () => {
      prismaMock.student.findUnique.mockResolvedValue(null);

      const invalidRows = [
        {
          admissionNo: 'B-101',
          fullName: 'Ali',
          dateOfBirth: 'invalid-date', // Bad format
          gender: 'MALE',
          campusCode: 'BOYS',
          gradeTier: 'G9',
          sectionName: 'A',
          rollNo: '01',
          guardianPhone: '12345', // Invalid phone
          guardianName: 'Ahmad',
          guardianRelation: 'FATHER',
        },
      ];

      const report = await service.importStudentsCsv(boysAdminUser, {
        rows: invalidRows as any,
        dryRun: true,
      });

      expect(report.dryRun).toBe(true);
      expect(report.validRowsCount).toBe(0);
      expect(report.errorRowsCount).toBe(1);
      expect(report.errors[0].rowNumber).toBe(1);
      expect(report.errors[0].errors.length).toBeGreaterThan(0);
      expect(report.insertedCount).toBe(0);
      expect(prismaMock.student.create).not.toHaveBeenCalled();
    });

    it('detects duplicate admission numbers within the same import file', async () => {
      prismaMock.student.findUnique.mockResolvedValue(null);

      const duplicateRows = [
        {
          admissionNo: 'B-200',
          fullName: 'Student One',
          dateOfBirth: '2013-05-10',
          gender: 'MALE',
          campusCode: 'BOYS',
          gradeTier: 'G8',
          sectionName: 'A',
          rollNo: '01',
          guardianPhone: '03001234567',
          guardianName: 'Parent',
          guardianRelation: 'FATHER',
        },
        {
          admissionNo: 'B-200', // DUPLICATE!
          fullName: 'Student Two',
          dateOfBirth: '2013-06-15',
          gender: 'MALE',
          campusCode: 'BOYS',
          gradeTier: 'G8',
          sectionName: 'B',
          rollNo: '02',
          guardianPhone: '03009876543',
          guardianName: 'Parent Two',
          guardianRelation: 'FATHER',
        },
      ];

      const report = await service.importStudentsCsv(boysAdminUser, {
        rows: duplicateRows as any,
        dryRun: true,
      });

      expect(report.validRowsCount).toBe(1);
      expect(report.errorRowsCount).toBe(1);
      expect(report.errors[0].errors[0]).toContain('Duplicate admission number');
    });
  });
});
