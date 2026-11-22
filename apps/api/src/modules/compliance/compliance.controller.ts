import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ComplianceService } from './compliance.service';
import { CreateCmsArticleDto } from './dto/create-cms-article.dto';
import { CreateCampusFacilityDto } from './dto/create-campus-facility.dto';
import { GenerateComplianceReportDto } from './dto/generate-compliance-report.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { FeatureFlagGuard } from '../../common/guards/feature-flag.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { RequireFeature } from '../../common/decorators/require-feature.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Permission, FeatureModule } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';
import { CmsArticleCategoryEnum, CmsArticleStatusEnum } from '@prisma/client';

@ApiTags('Multilingual CMS, Public Portal & Cantonment Compliance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard, FeatureFlagGuard)
@RequireFeature(FeatureModule.COMPLIANCE_ENGINE)
@Controller('compliance')
export class ComplianceController {
  constructor(private readonly complianceService: ComplianceService) {}

  // ==========================================
  // PUBLIC PORTAL ENDPOINTS
  // ==========================================

  @Public()
  @Get('public/articles')
  @ApiOperation({ summary: 'Get published multilingual CMS articles for public portal' })
  @ApiQuery({ name: 'schoolId', required: true, type: String })
  @ApiQuery({ name: 'campusId', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, enum: CmsArticleCategoryEnum })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getPublicArticles(
    @Query('schoolId') schoolId: string,
    @Query('campusId') campusId?: string,
    @Query('category') category?: CmsArticleCategoryEnum,
    @Query('limit') limit?: number,
  ) {
    return this.complianceService.getArticles(schoolId, {
      campusId,
      category,
      status: CmsArticleStatusEnum.PUBLISHED,
      limit,
    });
  }

  @Public()
  @Get('public/articles/:slug')
  @ApiOperation({ summary: 'Get published article by URL slug' })
  @ApiQuery({ name: 'schoolId', required: true, type: String })
  async getPublicArticleBySlug(
    @Param('slug') slug: string,
    @Query('schoolId') schoolId: string,
  ) {
    return this.complianceService.getArticleBySlug(schoolId, slug);
  }

  @Public()
  @Get('public/facilities')
  @ApiOperation({ summary: 'Get public campus facilities showcase' })
  @ApiQuery({ name: 'schoolId', required: true, type: String })
  @ApiQuery({ name: 'campusId', required: false, type: String })
  async getPublicFacilities(
    @Query('schoolId') schoolId: string,
    @Query('campusId') campusId?: string,
  ) {
    return this.complianceService.getFacilities(schoolId, campusId);
  }

  @Public()
  @Get('public/verify-seal/:reportId')
  @ApiOperation({ summary: 'Publicly verify Station Headquarters cryptographic SHA-256 seal' })
  async verifySealPublicly(@Param('reportId') reportId: string) {
    return this.complianceService.verifyComplianceSeal(reportId);
  }

  // ==========================================
  // PROTECTED CMS ENDPOINTS
  // ==========================================

  @Post('articles')
  @RequirePermission(Permission.CMS_MANAGE)
  @ApiOperation({ summary: 'Create a new bilingual CMS article/circular' })
  async createArticle(
    @Body() dto: CreateCmsArticleDto,
    @CurrentUser() user: UserContext,
  ) {
    return this.complianceService.createArticle(user.schoolId, user.userId, dto);
  }

  @Get('articles')
  @RequirePermission(Permission.CMS_MANAGE)
  @ApiOperation({ summary: 'List all CMS articles (drafts & published) with filters' })
  @ApiQuery({ name: 'campusId', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, enum: CmsArticleCategoryEnum })
  @ApiQuery({ name: 'status', required: false, enum: CmsArticleStatusEnum })
  async getArticles(
    @CurrentUser() user: UserContext,
    @Query('campusId') campusId?: string,
    @Query('category') category?: CmsArticleCategoryEnum,
    @Query('status') status?: CmsArticleStatusEnum,
  ) {
    return this.complianceService.getArticles(user.schoolId, {
      campusId,
      category,
      status,
    });
  }

  @Put('articles/:id')
  @RequirePermission(Permission.CMS_MANAGE)
  @ApiOperation({ summary: 'Update a CMS article' })
  async updateArticle(
    @Param('id') id: string,
    @Body() dto: Partial<CreateCmsArticleDto>,
    @CurrentUser() user: UserContext,
  ) {
    return this.complianceService.updateArticle(user.schoolId, id, dto);
  }

  @Delete('articles/:id')
  @RequirePermission(Permission.CMS_MANAGE)
  @ApiOperation({ summary: 'Delete a CMS article' })
  async deleteArticle(
    @Param('id') id: string,
    @CurrentUser() user: UserContext,
  ) {
    return this.complianceService.deleteArticle(user.schoolId, id);
  }

  @Post('facilities')
  @RequirePermission(Permission.CMS_MANAGE)
  @ApiOperation({ summary: 'Register a campus facility (Science lab, Sports ground, etc.)' })
  async createFacility(
    @Body() dto: CreateCampusFacilityDto,
    @CurrentUser() user: UserContext,
  ) {
    return this.complianceService.createFacility(user.schoolId, dto);
  }

  // ==========================================
  // CANTONMENT BOARD COMPLIANCE ENDPOINTS
  // ==========================================

  @Post('reports/generate')
  @RequirePermission(Permission.COMPLIANCE_GENERATE)
  @ApiOperation({ summary: 'Generate Station Headquarters Cantonment Board Annual Compliance Dossier' })
  async generateComplianceReport(
    @Body() dto: GenerateComplianceReportDto,
    @CurrentUser() user: UserContext,
  ) {
    const auditorLabel = `${user.roles[0]?.role || 'Staff'} (ID: ${user.userId.slice(0, 8)})`;
    return this.complianceService.generateComplianceReport(
      user.schoolId,
      auditorLabel,
      dto,
    );
  }

  @Get('reports')
  @RequirePermission(Permission.COMPLIANCE_VIEW)
  @ApiOperation({ summary: 'List generated Cantonment Board compliance inspection records' })
  @ApiQuery({ name: 'campusId', required: false, type: String })
  async getComplianceHistory(
    @CurrentUser() user: UserContext,
    @Query('campusId') campusId?: string,
  ) {
    return this.complianceService.getComplianceHistory(user.schoolId, campusId);
  }

  @Get('reports/:id/verify')
  @RequirePermission(Permission.COMPLIANCE_VIEW)
  @ApiOperation({ summary: 'Verify digital integrity of Cantonment Board inspection dossier seal' })
  async verifyReportSeal(@Param('id') id: string) {
    return this.complianceService.verifyComplianceSeal(id);
  }

  // ==========================================
  // DISASTER RECOVERY & BACKUP VALIDATION
  // ==========================================

  @Get('disaster-recovery/status')
  @RequirePermission(Permission.SYSTEM_BACKUP_EXECUTE)
  @ApiOperation({ summary: 'Validate automated disaster recovery runbook, RPO/RTO & backup checksums' })
  async getDisasterRecoveryStatus() {
    return this.complianceService.verifyDisasterRecovery();
  }
}
