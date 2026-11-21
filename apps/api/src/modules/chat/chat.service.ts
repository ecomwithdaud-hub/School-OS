import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { UserContext, hasPermission } from '@school-os/rbac';
import { Permission, Role, PostMode, RoomType } from '@school-os/shared-types';
import { CreateRoomDto } from './dto/create-room.dto';
import { SendMessageDto } from './dto/send-message.dto';
import {
  ModerateMessageDto,
  ReportMessageDto,
  MuteParticipantDto,
  UpdatePostModeDto,
} from './dto/chat-actions.dto';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a new chat room with initial participants and settings.
   */
  async createRoom(user: UserContext, dto: CreateRoomDto) {
    if (!dto.name || dto.name.trim().length === 0) {
      throw new BadRequestException('Room name is required');
    }

    // RBAC: Verify user has CHAT_ROOM_CREATE
    if (!hasPermission(user, Permission.CHAT_ROOM_CREATE)) {
      throw new ForbiddenException('You do not have permission to create chat rooms');
    }

    const room = await this.prisma.chatRoom.create({
      data: {
        schoolId: user.schoolId,
        campusId: dto.campusId,
        sectionId: dto.sectionId,
        name: dto.name.trim(),
        roomType: dto.roomType,
        postMode: dto.postMode || 'TEACHERS_ONLY',
        officeHoursStart: dto.officeHoursStart || null,
        officeHoursEnd: dto.officeHoursEnd || null,
        participants: {
          create: [
            {
              userId: user.userId,
              role: 'OWNER',
            },
            ...(dto.initialParticipantUserIds || [])
              .filter((id) => id !== user.userId)
              .map((id) => ({
                userId: id,
                role: 'MEMBER' as const,
              })),
          ],
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: { id: true, email: true, roles: true },
            },
          },
        },
      },
    });

    this.logger.log(`Chat room created: id=${room.id}, name="${room.name}" by user=${user.userId}`);
    return room;
  }

  /**
   * Lists chat rooms that the user is an active participant in, or all school rooms for Principal/Admins.
   */
  async listRooms(user: UserContext) {
    const isSuperOrPrincipal = user.roles.some(
      (r) =>
        r.role === Role.SUPER_ADMIN ||
        r.role === Role.BOARD_MEMBER ||
        r.role === Role.PRINCIPAL
    );

    const whereClause: any = {
      schoolId: user.schoolId,
      isArchived: false,
    };

    if (!isSuperOrPrincipal) {
      whereClause.participants = {
        some: {
          userId: user.userId,
        },
      };
    }

    const rooms = await this.prisma.chatRoom.findMany({
      where: whereClause,
      include: {
        participants: {
          include: {
            user: {
              select: { id: true, email: true },
            },
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    // Strip any sensitive contact info to enforce Zero-WhatsApp privacy invariant
    return rooms.map((room) => {
      const myParticipant = room.participants.find((p) => p.userId === user.userId);
      return {
        id: room.id,
        name: room.name,
        roomType: room.roomType,
        postMode: room.postMode,
        campusId: room.campusId,
        sectionId: room.sectionId,
        isArchived: room.isArchived,
        officeHoursStart: room.officeHoursStart,
        officeHoursEnd: room.officeHoursEnd,
        participantCount: room.participants.length,
        myRole: myParticipant?.role || (isSuperOrPrincipal ? 'MODERATOR' : 'MEMBER'),
        isMuted: myParticipant?.isMuted || false,
        lastMessage: room.messages[0]
          ? {
              id: room.messages[0].id,
              content: room.messages[0].isDeleted
                ? '[Message deleted]'
                : room.messages[0].content,
              createdAt: room.messages[0].createdAt,
              isPinned: room.messages[0].isPinned,
            }
          : null,
      };
    });
  }

  /**
   * Retrieves paginated messages for a given room.
   */
  async getRoomMessages(user: UserContext, roomId: string, limit = 50) {
    await this.verifyRoomMembership(user, roomId);

    const messages = await this.prisma.chatMessage.findMany({
      where: { roomId },
      orderBy: { createdAt: 'asc' },
      take: Math.min(limit, 100),
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            roles: {
              select: { role: true, campusScope: true },
            },
          },
        },
      },
    });

    // Privacy formatting: Never leak parent phone numbers
    return messages.map((m) => ({
      id: m.id,
      roomId: m.roomId,
      senderId: m.senderId,
      senderRole: m.sender.roles[0]?.role || 'MEMBER',
      content: m.isDeleted ? '[Message deleted by moderator]' : m.content,
      messageType: m.messageType,
      mediaUrl: m.isDeleted ? null : m.mediaUrl,
      isPinned: m.isPinned,
      isDeleted: m.isDeleted,
      createdAt: m.createdAt,
    }));
  }

  /**
   * Sends a message into a chat room with PostMode and OfficeHours safeguards.
   */
  async sendMessage(user: UserContext, roomId: string, dto: SendMessageDto) {
    if (!dto.content || dto.content.trim().length === 0) {
      throw new BadRequestException('Message content cannot be empty');
    }

    const room = await this.prisma.chatRoom.findUnique({
      where: { id: roomId },
      include: {
        participants: true,
      },
    });

    if (!room || room.schoolId !== user.schoolId) {
      throw new NotFoundException('Chat room not found');
    }

    const participant = room.participants.find((p) => p.userId === user.userId);
    const isLeadership = user.roles.some(
      (r) =>
        r.role === Role.SUPER_ADMIN ||
        r.role === Role.PRINCIPAL ||
        r.role === Role.VICE_PRINCIPAL ||
        r.role === Role.CAMPUS_ADMIN
    );

    if (!participant && !isLeadership) {
      throw new ForbiddenException('You are not a participant in this chat room');
    }

    // 1. Check mute state
    if (participant?.isMuted) {
      if (participant.mutedUntil && participant.mutedUntil > new Date()) {
        throw new ForbiddenException(
          `You have been temporarily muted until ${participant.mutedUntil.toISOString()}`
        );
      }
      if (!participant.mutedUntil) {
        throw new ForbiddenException('You have been muted from posting in this channel');
      }
    }

    // 2. Check PostMode: In TEACHERS_ONLY, only teachers and leadership may post
    const isTeacherOrAdmin =
      isLeadership ||
      user.roles.some((r) => r.role === Role.TEACHER) ||
      participant?.role === 'MODERATOR' ||
      participant?.role === 'OWNER';

    if (room.postMode === 'TEACHERS_ONLY' && !isTeacherOrAdmin) {
      throw new ForbiddenException(
        'This channel is in Teachers-Only announcement mode. Only teachers may post.'
      );
    }

    // 3. Office hours check for 1-on-1 direct messaging
    let isOffHours = false;
    if (room.roomType === 'DIRECT_1ON1' && room.officeHoursStart && room.officeHoursEnd) {
      isOffHours = this.isOutsideOfficeHours(room.officeHoursStart, room.officeHoursEnd);
    }

    // 4. Create message and update room timestamp atomically
    return await this.prisma.$transaction(async (tx) => {
      const message = await tx.chatMessage.create({
        data: {
          roomId,
          senderId: user.userId,
          content: dto.content.trim(),
          messageType: dto.messageType || 'TEXT',
          mediaUrl: dto.mediaUrl,
        },
      });

      await tx.chatRoom.update({
        where: { id: roomId },
        data: { updatedAt: new Date() },
      });

      return {
        ...message,
        isOffHoursNotice: isOffHours,
      };
    });
  }

  /**
   * Moderates a message (Pin/Unpin or Delete).
   */
  async moderateMessage(
    user: UserContext,
    roomId: string,
    messageId: string,
    dto: ModerateMessageDto
  ) {
    await this.verifyModeratorAccess(user, roomId);

    const message = await this.prisma.chatMessage.findUnique({
      where: { id: messageId },
    });

    if (!message || message.roomId !== roomId) {
      throw new NotFoundException('Message not found in this room');
    }

    if (dto.action === 'DELETE') {
      return this.prisma.chatMessage.update({
        where: { id: messageId },
        data: {
          isDeleted: true,
          deletedByUserId: user.userId,
          content: '[Message deleted by moderator]',
        },
      });
    }

    if (dto.action === 'PIN') {
      return this.prisma.chatMessage.update({
        where: { id: messageId },
        data: { isPinned: true },
      });
    }

    if (dto.action === 'UNPIN') {
      return this.prisma.chatMessage.update({
        where: { id: messageId },
        data: { isPinned: false },
      });
    }

    throw new BadRequestException('Invalid moderation action');
  }

  /**
   * Submits a message report for abusive or inappropriate content.
   */
  async reportMessage(user: UserContext, messageId: string, dto: ReportMessageDto) {
    if (!dto.reason || dto.reason.trim().length === 0) {
      throw new BadRequestException('A reason for reporting is required');
    }

    const message = await this.prisma.chatMessage.findUnique({
      where: { id: messageId },
      include: { room: true },
    });

    if (!message || message.room.schoolId !== user.schoolId) {
      throw new NotFoundException('Message not found');
    }

    return this.prisma.messageReport.create({
      data: {
        messageId,
        reportedByUserId: user.userId,
        reason: dto.reason.trim(),
        status: 'PENDING',
      },
    });
  }

  /**
   * Mutes or unmutes a participant in a room.
   */
  async muteParticipant(
    user: UserContext,
    roomId: string,
    targetUserId: string,
    dto: MuteParticipantDto
  ) {
    await this.verifyModeratorAccess(user, roomId);

    const participant = await this.prisma.chatParticipant.findUnique({
      where: {
        roomId_userId: { roomId, userId: targetUserId },
      },
    });

    if (!participant) {
      throw new NotFoundException('Participant not found in this room');
    }

    if (participant.role === 'OWNER') {
      throw new ForbiddenException('Cannot mute the channel owner');
    }

    const isMuted = dto.durationMinutes > 0;
    const mutedUntil = isMuted
      ? new Date(Date.now() + dto.durationMinutes * 60 * 1000)
      : null;

    return this.prisma.chatParticipant.update({
      where: { id: participant.id },
      data: {
        isMuted,
        mutedUntil,
      },
    });
  }

  /**
   * Updates the posting mode of the room (e.g. TEACHERS_ONLY vs OPEN_DISCUSSION).
   */
  async updatePostMode(user: UserContext, roomId: string, dto: UpdatePostModeDto) {
    await this.verifyModeratorAccess(user, roomId);

    return this.prisma.chatRoom.update({
      where: { id: roomId },
      data: {
        postMode: dto.postMode,
      },
    });
  }

  /**
   * Auto-provisions an official section chat group for a class section.
   */
  async autoProvisionSectionGroup(schoolId: string, sectionId: string) {
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: {
        campus: true,
        enrollments: {
          include: {
            student: {
              include: {
                family: {
                  include: {
                    guardians: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!section) {
      throw new NotFoundException('Section not found for chat provisioning');
    }

    const roomName = `${section.campus.code} Grade ${section.gradeTier}-${section.name} Official`;

    // Check if room already exists
    const existing = await this.prisma.chatRoom.findFirst({
      where: {
        schoolId,
        sectionId,
        roomType: 'CLASS_GROUP',
      },
    });

    if (existing) {
      return existing;
    }

    // Collect all guardian user IDs enrolled in this section
    const guardianUserIds = new Set<string>();
    for (const enrollment of section.enrollments) {
      for (const g of enrollment.student.family.guardians) {
        guardianUserIds.add(g.userId);
      }
    }

    const participantsData = Array.from(guardianUserIds).map((userId) => ({
      userId,
      role: 'MEMBER' as const,
    }));

    return this.prisma.chatRoom.create({
      data: {
        schoolId,
        campusId: section.campusId,
        sectionId: section.id,
        name: roomName,
        roomType: 'CLASS_GROUP',
        postMode: 'TEACHERS_ONLY',
        participants: {
          create: participantsData,
        },
      },
    });
  }

  // --- Helper Methods ---

  private async verifyRoomMembership(user: UserContext, roomId: string) {
    const isLeadership = user.roles.some(
      (r) =>
        r.role === Role.SUPER_ADMIN ||
        r.role === Role.BOARD_MEMBER ||
        r.role === Role.PRINCIPAL
    );
    if (isLeadership) return;

    const participant = await this.prisma.chatParticipant.findUnique({
      where: {
        roomId_userId: { roomId, userId: user.userId },
      },
    });

    if (!participant) {
      throw new ForbiddenException('You do not have access to this chat room');
    }
  }

  private async verifyModeratorAccess(user: UserContext, roomId: string) {
    const hasGlobalModeration = hasPermission(user, Permission.CHAT_MODERATE);
    if (hasGlobalModeration) return;

    const participant = await this.prisma.chatParticipant.findUnique({
      where: {
        roomId_userId: { roomId, userId: user.userId },
      },
    });

    if (!participant || (participant.role !== 'MODERATOR' && participant.role !== 'OWNER')) {
      throw new ForbiddenException('Only channel moderators or administrators may perform this action');
    }
  }

  private isOutsideOfficeHours(startStr: string, endStr: string): boolean {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const [startH, startM] = startStr.split(':').map(Number);
    const [endH, endM] = endStr.split(':').map(Number);

    const startTotal = startH * 60 + (startM || 0);
    const endTotal = endH * 60 + (endM || 0);

    return currentMinutes < startTotal || currentMinutes > endTotal;
  }
}
