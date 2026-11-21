import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ChatService } from './chat.service';
import { PrismaService } from '../../common/prisma.service';
import { Role } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';
import { ForbiddenException, BadRequestException, NotFoundException } from '@nestjs/common';

describe('ChatService (Sprint 6)', () => {
  let service: ChatService;
  let prismaMock: any;

  const teacherUser: UserContext = {
    userId: 'teacher-uuid-1',
    schoolId: 'school-uuid-lcphs',
    roles: [
      {
        role: Role.TEACHER,
        campusScope: 'BOYS',
        campusId: 'campus-boys-uuid',
      },
    ],
  };

  const parentUser: UserContext = {
    userId: 'parent-uuid-1',
    schoolId: 'school-uuid-lcphs',
    roles: [
      {
        role: Role.PARENT,
        campusScope: 'BOYS',
      },
    ],
  };

  const principalUser: UserContext = {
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
      chatRoom: {
        create: vi.fn(),
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        findMany: vi.fn(),
        update: vi.fn(),
      },
      chatParticipant: {
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      chatMessage: {
        create: vi.fn(),
        findUnique: vi.fn(),
        findMany: vi.fn(),
        update: vi.fn(),
      },
      messageReport: {
        create: vi.fn(),
      },
      section: {
        findUnique: vi.fn(),
      },
      $transaction: vi.fn(async (cb) => {
        return cb(prismaMock);
      }),
    };

    service = new ChatService(prismaMock as unknown as PrismaService);
  });

  describe('createRoom', () => {
    it('allows a principal or admin to create a chat channel', async () => {
      const mockRoom = {
        id: 'room-1',
        name: 'Boys Grade 9-A Official Group',
        roomType: 'CLASS_GROUP',
        postMode: 'TEACHERS_ONLY',
      };
      prismaMock.chatRoom.create.mockResolvedValue(mockRoom);

      const result = await service.createRoom(principalUser, {
        name: 'Boys Grade 9-A Official Group',
        roomType: 'CLASS_GROUP',
        postMode: 'TEACHERS_ONLY',
      });

      expect(result).toEqual(mockRoom);
      expect(prismaMock.chatRoom.create).toHaveBeenCalled();
    });

    it('rejects room creation from a parent lacking CHAT_ROOM_CREATE', async () => {
      await expect(
        service.createRoom(parentUser, {
          name: 'Unauthorized Parent Group',
          roomType: 'CLASS_GROUP',
          postMode: 'OPEN_DISCUSSION',
        })
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('sendMessage (Safeguards & PostMode)', () => {
    const mockClassRoom = {
      id: 'room-class-1',
      schoolId: 'school-uuid-lcphs',
      name: 'Boys Grade 9-A Official Group',
      roomType: 'CLASS_GROUP',
      postMode: 'TEACHERS_ONLY',
      participants: [
        { userId: 'teacher-uuid-1', role: 'MODERATOR', isMuted: false },
        { userId: 'parent-uuid-1', role: 'MEMBER', isMuted: false },
      ],
    };

    it('blocks parents from sending messages when room is in TEACHERS_ONLY mode', async () => {
      prismaMock.chatRoom.findUnique.mockResolvedValue(mockClassRoom);

      await expect(
        service.sendMessage(parentUser, 'room-class-1', {
          content: 'Hello, I have a question about homework.',
          messageType: 'TEXT',
        })
      ).rejects.toThrow(ForbiddenException);
    });

    it('allows teachers to send messages in TEACHERS_ONLY mode', async () => {
      prismaMock.chatRoom.findUnique.mockResolvedValue(mockClassRoom);
      prismaMock.chatMessage.create.mockResolvedValue({
        id: 'msg-1',
        roomId: 'room-class-1',
        senderId: 'teacher-uuid-1',
        content: 'Please submit your science notebooks by tomorrow.',
      });
      prismaMock.chatRoom.update.mockResolvedValue({});

      const result = await service.sendMessage(teacherUser, 'room-class-1', {
        content: 'Please submit your science notebooks by tomorrow.',
        messageType: 'TEXT',
      });

      expect(result.id).toBe('msg-1');
      expect(prismaMock.chatMessage.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          content: 'Please submit your science notebooks by tomorrow.',
        }),
      });
    });

    it('blocks muted participants from sending messages', async () => {
      const mutedParentRoom = {
        ...mockClassRoom,
        postMode: 'OPEN_DISCUSSION',
        participants: [
          {
            userId: 'parent-uuid-1',
            role: 'MEMBER',
            isMuted: true,
            mutedUntil: new Date(Date.now() + 600000), // Muted for 10 min
          },
        ],
      };
      prismaMock.chatRoom.findUnique.mockResolvedValue(mutedParentRoom);

      await expect(
        service.sendMessage(parentUser, 'room-class-1', {
          content: 'Trying to post while muted',
          messageType: 'TEXT',
        })
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('moderation & reporting', () => {
    it('allows a teacher to delete an inappropriate message', async () => {
      prismaMock.chatParticipant.findUnique.mockResolvedValue({
        id: 'part-1',
        role: 'MODERATOR',
      });
      prismaMock.chatMessage.findUnique.mockResolvedValue({
        id: 'msg-bad-1',
        roomId: 'room-1',
        content: 'Inappropriate advertisement',
      });
      prismaMock.chatMessage.update.mockResolvedValue({
        id: 'msg-bad-1',
        isDeleted: true,
        content: '[Message deleted by moderator]',
      });

      const result = await service.moderateMessage(
        teacherUser,
        'room-1',
        'msg-bad-1',
        { action: 'DELETE' }
      );

      expect(result.isDeleted).toBe(true);
      expect(result.content).toBe('[Message deleted by moderator]');
    });

    it('allows users to report messages for review', async () => {
      prismaMock.chatMessage.findUnique.mockResolvedValue({
        id: 'msg-report-1',
        room: { schoolId: 'school-uuid-lcphs' },
      });
      prismaMock.messageReport.create.mockResolvedValue({
        id: 'report-1',
        messageId: 'msg-report-1',
        status: 'PENDING',
      });

      const report = await service.reportMessage(parentUser, 'msg-report-1', {
        reason: 'Spam / Commercial link',
      });

      expect(report.id).toBe('report-1');
      expect(prismaMock.messageReport.create).toHaveBeenCalledWith({
        data: {
          messageId: 'msg-report-1',
          reportedByUserId: 'parent-uuid-1',
          reason: 'Spam / Commercial link',
          status: 'PENDING',
        },
      });
    });

    it('allows moderators to switch post mode', async () => {
      prismaMock.chatParticipant.findUnique.mockResolvedValue({
        id: 'part-1',
        role: 'MODERATOR',
      });
      prismaMock.chatRoom.update.mockResolvedValue({
        id: 'room-1',
        postMode: 'OPEN_DISCUSSION',
      });

      const updated = await service.updatePostMode(teacherUser, 'room-1', {
        postMode: 'OPEN_DISCUSSION',
      });

      expect(updated.postMode).toBe('OPEN_DISCUSSION');
    });
  });
});
