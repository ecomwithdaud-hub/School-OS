import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { Permission } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Notifications & Transactional Outbox')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('outbox')
  @RequirePermission(Permission.ANNOUNCEMENT_VIEW)
  @ApiOperation({ summary: 'List recent outbox notification events and delivery states' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async listOutbox(
    @CurrentUser() user: UserContext,
    @Query('limit') limit?: string
  ) {
    return this.notificationsService.listOutboxEvents(
      user,
      limit ? parseInt(limit, 10) : 50
    );
  }

  @Post('process-outbox')
  @RequirePermission(Permission.ANNOUNCEMENT_CREATE)
  @ApiOperation({ summary: 'Trigger processing batch of pending outbox events (Worker simulation)' })
  async triggerProcessOutbox() {
    return this.notificationsService.processPendingOutboxEvents();
  }
}
