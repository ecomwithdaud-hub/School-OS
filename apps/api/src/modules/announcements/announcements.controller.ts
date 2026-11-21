import { Controller, Post, Get, Body, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AnnouncementsService } from './announcements.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permission, CampusScope } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Announcements')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('announcements')
export class AnnouncementsController {
  constructor(private readonly announcementsService: AnnouncementsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.ANNOUNCEMENT_CREATE)
  @ApiOperation({ summary: 'Publish school or campus announcement' })
  @ApiResponse({ status: 201, description: 'Announcement created successfully' })
  async createAnnouncement(
    @CurrentUser() user: UserContext,
    @Body() dto: CreateAnnouncementDto
  ) {
    return this.announcementsService.createAnnouncement(user, dto);
  }

  @Get()
  @RequirePermission(Permission.ANNOUNCEMENT_VIEW)
  @ApiOperation({ summary: 'List announcements matching user scope and filters' })
  @ApiQuery({ name: 'campusScope', required: false, enum: ['BOYS', 'GIRLS', 'BOTH'] })
  @ApiResponse({ status: 200, description: 'List of announcements' })
  async listAnnouncements(
    @CurrentUser() user: UserContext,
    @Query('campusScope') campusScope?: CampusScope
  ) {
    return this.announcementsService.listAnnouncements(user, campusScope);
  }
}
