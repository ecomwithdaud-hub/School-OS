import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TenantProvisioningService } from './tenant-provisioning.service';
import { ProvisionSchoolDto } from './dto/provision-school.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permission } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Tenancy & Multi-School Governance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('schools')
export class TenancyController {
  constructor(private readonly provisioningService: TenantProvisioningService) {}

  @Post('provision')
  @RequirePermission(Permission.CAMPUS_MANAGE)
  @ApiOperation({ summary: 'Provision a new empty school tenant with isolated database settings' })
  async provisionSchool(@Body() dto: ProvisionSchoolDto) {
    return this.provisioningService.provisionNewSchool(dto);
  }

  @Get('current/settings')
  @RequirePermission(Permission.STUDENT_VIEW)
  @ApiOperation({ summary: 'Fetch dynamic per-school branding, currency, timezone, and flags' })
  async getCurrentSettings(@CurrentUser() user: UserContext) {
    return this.provisioningService.getSchoolSettings(user.schoolId);
  }
}
