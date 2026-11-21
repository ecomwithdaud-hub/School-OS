import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { FamiliesService } from './families.service';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { Permission } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Families & Guardians')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('families')
export class FamiliesController {
  constructor(private readonly familiesService: FamiliesService) {}

  @Get()
  @RequirePermission(Permission.FAMILY_VIEW)
  @ApiOperation({ summary: 'List families with multi-campus sibling indicators' })
  @ApiQuery({ name: 'search', required: false })
  async listFamilies(
    @CurrentUser() user: UserContext,
    @Query('search') search?: string
  ) {
    return this.familiesService.listFamilies(user, search);
  }

  @Get(':id')
  @RequirePermission(Permission.FAMILY_VIEW)
  @ApiOperation({ summary: 'Get unified family dashboard across Boys and Girls campuses' })
  async getFamilyById(
    @CurrentUser() user: UserContext,
    @Param('id') familyId: string
  ) {
    return this.familiesService.getFamilyById(user, familyId);
  }
}
