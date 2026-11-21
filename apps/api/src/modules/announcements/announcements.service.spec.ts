import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AnnouncementsService } from './announcements.service';
import { PrismaService } from '../../common/prisma.service';
import { Role } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';
import { BadRequestException, ForbiddenException } from '@nestjs/common';

describe('AnnouncementsService (Sprint 5)', () => {
  let service: AnnouncementsService;
  let prismaMock: any;

  const boysTeacher: UserContext = {
    userId: 'teacher-boys-1',
    schoolId: 'school-uuid-lcphs',
    roles: [
      {
        role: Role.TEACHER,
        campusScope: 'BOYS',
        campusId: 'campus-boys-uuid',
      },
    ],
  };

  const schoolPrincipal: UserContext = {
    userId: 'principal-uuid-1',
    schoolId: 'school-uuid-lcphs',
    roles: [
      {
        role: Role.PRINCIPAL,
        campusScope: 'BOTH',
      },
    ],
  };

  beforeEach(() => {
    prismaMock = {
      announcement: {
        create: vi.fn(),
        findMany: vi.fn(),
      },
      outboxEvent: {
        create: vi.fn(),
      },
      user: {
        findMany: vi.fn(),
      },
      $transaction: vi.fn(async (cb) => {
        return cb(prismaMock);
      }),
    };

    service = new AnnouncementsService(prismaMock as unknown as PrismaService);
  });

  describe('createAnnouncement', () => {
    it('allows a principal to publish an announcement across BOTH campuses', async () => {
      const createdRecord = {
        id: 'ann-1',
        schoolId: 'school-uuid-lcphs',
        campusScope: 'BOTH',
        title: 'Winter Smog Advisory & Timings Update',
        content: 'School timings shifted to 08:30 AM due to smog.',
        authorId: 'principal-uuid-1',
        createdAt: new Date(),
      };
      prismaMock.announcement.create.mockResolvedValue(createdRecord);

      const result = await service.createAnnouncement(schoolPrincipal, {
        title: 'Winter Smog Advisory & Timings Update',
        content: 'School timings shifted to 08:30 AM due to smog.',
        campusScope: 'BOTH',
        isUrgent: false,
      });

      expect(result).toEqual(createdRecord);
      expect(prismaMock.announcement.create).toHaveBeenCalledWith({
        data: {
          schoolId: 'school-uuid-lcphs',
          campusScope: 'BOTH',
          title: 'Winter Smog Advisory & Timings Update',
          content: 'School timings shifted to 08:30 AM due to smog.',
          authorId: 'principal-uuid-1',
        },
      });
      expect(prismaMock.outboxEvent.create).not.toHaveBeenCalled();
    });

    it('creates an urgent outbox event when isUrgent is true', async () => {
      const createdRecord = {
        id: 'ann-urgent-1',
        schoolId: 'school-uuid-lcphs',
        campusScope: 'BOTH',
        title: 'Emergency School Closure',
        content: 'Heavy rains and local flooding.',
        authorId: 'principal-uuid-1',
        createdAt: new Date(),
      };
      prismaMock.announcement.create.mockResolvedValue(createdRecord);
      prismaMock.outboxEvent.create.mockResolvedValue({ id: 'outbox-1' });

      const result = await service.createAnnouncement(schoolPrincipal, {
        title: 'Emergency School Closure',
        content: 'Heavy rains and local flooding.',
        campusScope: 'BOTH',
        isUrgent: true,
      });

      expect(result).toEqual(createdRecord);
      expect(prismaMock.outboxEvent.create).toHaveBeenCalledWith({
        data: {
          schoolId: 'school-uuid-lcphs',
          eventType: 'ANNOUNCEMENT_BROADCAST',
          payload: expect.objectContaining({
            announcementId: 'ann-urgent-1',
            title: 'Emergency School Closure',
            campusScope: 'BOTH',
            isUrgent: true,
          }),
        },
      });
    });

    it('prevents single-campus staff from publishing to BOTH campuses', async () => {
      await expect(
        service.createAnnouncement(boysTeacher, {
          title: 'Unauthorized Global Notice',
          content: 'Test content',
          campusScope: 'BOTH',
          isUrgent: false,
        })
      ).rejects.toThrow(ForbiddenException);
    });

    it('prevents single-campus staff from publishing to the OTHER campus', async () => {
      await expect(
        service.createAnnouncement(boysTeacher, {
          title: 'Unauthorized Cross Notice',
          content: 'Test content',
          campusScope: 'GIRLS',
          isUrgent: false,
        })
      ).rejects.toThrow(ForbiddenException);
    });

    it('rejects announcements with missing title or content', async () => {
      await expect(
        service.createAnnouncement(schoolPrincipal, {
          title: '',
          content: 'Some text',
          campusScope: 'BOTH',
          isUrgent: false,
        })
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.createAnnouncement(schoolPrincipal, {
          title: 'Some title',
          content: '   ',
          campusScope: 'BOTH',
          isUrgent: false,
        })
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('listAnnouncements', () => {
    it('scopes results to BOTH and user campus for single-campus teacher', async () => {
      const mockAnnouncements = [
        {
          id: 'ann-1',
          schoolId: 'school-uuid-lcphs',
          campusScope: 'BOYS',
          title: 'Boys Sports Day',
          content: 'Notice for sports day',
          authorId: 'author-1',
          createdAt: new Date(),
        },
      ];
      prismaMock.announcement.findMany.mockResolvedValue(mockAnnouncements);
      prismaMock.user.findMany.mockResolvedValue([
        { id: 'author-1', phone: '+923001234567', email: 'tariq@lcphs.edu.pk' },
      ]);

      const list = await service.listAnnouncements(boysTeacher);
      expect(list).toHaveLength(1);
      expect(list[0].author.email).toBe('tariq@lcphs.edu.pk');
      expect(prismaMock.announcement.findMany).toHaveBeenCalledWith({
        where: {
          schoolId: 'school-uuid-lcphs',
          campusScope: { in: ['BOTH', 'BOYS'] },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });
    });

    it('allows principal to query all scopes', async () => {
      prismaMock.announcement.findMany.mockResolvedValue([]);
      prismaMock.user.findMany.mockResolvedValue([]);

      await service.listAnnouncements(schoolPrincipal);
      expect(prismaMock.announcement.findMany).toHaveBeenCalledWith({
        where: {
          schoolId: 'school-uuid-lcphs',
          campusScope: { in: ['BOYS', 'GIRLS', 'BOTH'] },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });
    });
  });
});
