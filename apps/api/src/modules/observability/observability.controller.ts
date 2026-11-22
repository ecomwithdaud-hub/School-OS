import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserContext } from '@school-os/rbac';
import { Permission } from '@school-os/shared-types';
import { ObservabilityService } from './observability.service';

@ApiTags('Observability')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('observability')
export class ObservabilityController {
  constructor(private readonly observabilityService: ObservabilityService) {}

  @Get('metrics')
  @RequirePermission(Permission.AUDIT_VIEW)
  @ApiOperation({ summary: 'Get aggregated system metrics (memory, queues, errors)' })
  @ApiResponse({ status: 200, description: 'Aggregated system metrics' })
  async getMetrics(@CurrentUser() user: UserContext) {
    return this.observabilityService.getSystemMetrics(user.schoolId);
  }

  @Get('queues')
  @RequirePermission(Permission.AUDIT_VIEW)
  @ApiOperation({ summary: 'Get outbox and BullMQ queue statuses' })
  @ApiResponse({ status: 200, description: 'Queue depths and statuses' })
  async getQueues(@CurrentUser() user: UserContext) {
    return this.observabilityService.getQueueMetrics(user.schoolId);
  }

  @Get('push')
  @RequirePermission(Permission.AUDIT_VIEW)
  @ApiOperation({ summary: 'Get Expo push notification delivery metrics' })
  @ApiResponse({ status: 200, description: 'Push notification metrics' })
  async getPush() {
    return this.observabilityService.getPushMetrics();
  }

  @Get('alerts')
  @RequirePermission(Permission.AUDIT_VIEW)
  @ApiOperation({ summary: 'Get active system alerts and anomalies' })
  @ApiResponse({ status: 200, description: 'List of active alerts' })
  async getAlerts(@CurrentUser() user: UserContext) {
    return this.observabilityService.getActiveAlerts(user.schoolId);
  }
}
