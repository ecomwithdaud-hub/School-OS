import { Injectable, BadRequestException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { UserContext } from '@school-os/rbac';
import { Role, CampusScope } from '@school-os/shared-types';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';

@Injectable()
export class AnnouncementsService {
  private readonly logger = new Logger(AnnouncementsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async createAnnouncement(user: UserContext, dto: CreateAnnouncementDto) {
    if (!dto.title || dto.title.trim().length === 0) {
      throw new BadRequestException('Announcement title is required');
    }
    if (!dto.content || dto.content.trim().length === 0) {
      throw new BadRequestException('Announcement content is required');
    }
    if (!['BOYS', 'GIRLS', 'BOTH'].includes(dto.campusScope)) {
      throw new BadRequestException('Invalid campusScope: must be BOYS, GIRLS, or BOTH');
    }

    // RBAC Scope Check: Single-campus staff cannot broadcast to other campus or school-wide
    const hasUniversalAccess = user.roles.some(
      (r) =>
        r.role === Role.SUPER_ADMIN ||
        r.role === Role.BOARD_MEMBER ||
        r.role === Role.PRINCIPAL ||
        r.campusScope === 'BOTH'
    );

    if (!hasUniversalAccess) {
      const userScopes = user.roles.map((r) => r.campusScope);
      if (dto.campusScope === 'BOTH' || !userScopes.includes(dto.campusScope)) {
        throw new ForbiddenException(
          `You only have authorization to publish announcements for your assigned campus scope (${userScopes.join(', ')}).`
        );
      }
    }

    return await this.prisma.$transaction(async (tx) => {
      const announcement = await tx.announcement.create({
        data: {
          schoolId: user.schoolId,
          campusScope: dto.campusScope,
          title: dto.title.trim(),
          content: dto.content.trim(),
          authorId: user.userId,
        },
      });

      // If marked as urgent, dispatch high-priority notification via outbox
      if (dto.isUrgent) {
        await tx.outboxEvent.create({
          data: {
            schoolId: user.schoolId,
            eventType: 'ANNOUNCEMENT_BROADCAST',
            payload: {
              announcementId: announcement.id,
              title: announcement.title,
              campusScope: announcement.campusScope,
              isUrgent: true,
              authorId: user.userId,
              timestamp: new Date().toISOString(),
            },
          },
        });
        this.logger.log(`Urgent announcement outbox event created for id=${announcement.id}`);
      }

      return announcement;
    });
  }

  async listAnnouncements(user: UserContext, campusScopeFilter?: CampusScope) {
    const hasUniversalAccess = user.roles.some(
      (r) =>
        r.role === Role.SUPER_ADMIN ||
        r.role === Role.BOARD_MEMBER ||
        r.role === Role.PRINCIPAL ||
        r.campusScope === 'BOTH'
    );

    let allowedScopes: CampusScope[] = ['BOTH'];
    if (hasUniversalAccess) {
      allowedScopes = ['BOYS', 'GIRLS', 'BOTH'];
    } else {
      for (const r of user.roles) {
        if (r.campusScope === 'BOYS' && !allowedScopes.includes('BOYS')) {
          allowedScopes.push('BOYS');
        }
        if (r.campusScope === 'GIRLS' && !allowedScopes.includes('GIRLS')) {
          allowedScopes.push('GIRLS');
        }
      }
    }

    let filterScopes = allowedScopes;
    if (campusScopeFilter) {
      if (!allowedScopes.includes(campusScopeFilter)) {
        throw new ForbiddenException(`You do not have access to announcements for campus scope ${campusScopeFilter}`);
      }
      filterScopes = [campusScopeFilter];
    }

    const announcements = await this.prisma.announcement.findMany({
      where: {
        schoolId: user.schoolId,
        campusScope: { in: filterScopes },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50,
    });

    const authorIds = Array.from(new Set(announcements.map((a) => a.authorId)));
    const authors = await this.prisma.user.findMany({
      where: { id: { in: authorIds } },
      select: { id: true, phone: true, email: true },
    });
    const authorMap = new Map(authors.map((u) => [u.id, u]));

    return announcements.map((a) => ({
      ...a,
      author: authorMap.get(a.authorId) || { phone: '', email: '' },
    }));
  }
}
