import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AdmissionsService } from './admissions.service';
import { CreateAdmissionApplicationDto } from './dto/create-application.dto';
import { ScheduleTestDto } from './dto/schedule-test.dto';
import { RecordTestScoreDto } from './dto/record-test-score.dto';
import { GenerateMeritListDto } from './dto/generate-merit-list.dto';
import { ConvertEnrollmentDto } from './dto/convert-enrollment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permission, AdmissionStatus } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Student Admissions, Assessments & Merit Lists')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('admissions')
export class AdmissionsController {
  constructor(private readonly admissionsService: AdmissionsService) {}

  @Get('applications')
  @RequirePermission(Permission.ADMISSION_VIEW)
  @ApiOperation({ summary: 'List student admission applications with filters' })
  @ApiQuery({ name: 'campusId', required: false, type: String })
  @ApiQuery({ name: 'sessionYear', required: false, type: String })
  @ApiQuery({ name: 'targetGrade', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: AdmissionStatus })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Filtered admission applications' })
  async listApplications(
    @CurrentUser() user: UserContext,
    @Query('campusId') campusId?: string,
    @Query('sessionYear') sessionYear?: string,
    @Query('targetGrade') targetGrade?: string,
    @Query('status') status?: AdmissionStatus,
    @Query('search') search?: string
  ) {
    return this.admissionsService.listApplications(user, campusId, sessionYear, targetGrade, status, search);
  }

  @Get('applications/:id')
  @RequirePermission(Permission.ADMISSION_VIEW)
  @ApiOperation({ summary: 'Get single admission application details by ID' })
  @ApiResponse({ status: 200, description: 'Application profile with scores and merit' })
  async getApplicationById(@CurrentUser() user: UserContext, @Param('id') id: string) {
    return this.admissionsService.getApplicationById(user, id);
  }

  @Post('applications')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.ADMISSION_APPLY)
  @ApiOperation({ summary: 'Register a new student admission application with sibling detection' })
  @ApiResponse({ status: 201, description: 'Application registered successfully' })
  async createApplication(@CurrentUser() user: UserContext, @Body() dto: CreateAdmissionApplicationDto) {
    return this.admissionsService.createApplication(user, dto);
  }

  @Post('applications/:id/schedule-test')
  @HttpCode(HttpStatus.OK)
  @RequirePermission(Permission.ADMISSION_MANAGE)
  @ApiOperation({ summary: 'Schedule entrance assessment and mint roll number' })
  @ApiResponse({ status: 200, description: 'Entrance test scheduled' })
  async scheduleTest(
    @CurrentUser() user: UserContext,
    @Param('id') id: string,
    @Body() dto: ScheduleTestDto
  ) {
    return this.admissionsService.scheduleTest(user, id, dto);
  }

  @Post('applications/:id/record-score')
  @HttpCode(HttpStatus.OK)
  @RequirePermission(Permission.ADMISSION_ASSESS)
  @ApiOperation({ summary: 'Record entrance test scores (Urdu, English, Math, Science)' })
  @ApiResponse({ status: 200, description: 'Test scores recorded' })
  async recordTestScore(
    @CurrentUser() user: UserContext,
    @Param('id') id: string,
    @Body() dto: RecordTestScoreDto
  ) {
    return this.admissionsService.recordTestScore(user, id, dto);
  }

  @Post('merit-list')
  @HttpCode(HttpStatus.OK)
  @RequirePermission(Permission.MERIT_LIST_GENERATE)
  @ApiOperation({ summary: 'Generate ranked merit list and issue offers based on cutoffs' })
  @ApiResponse({ status: 200, description: 'Ranked merit list' })
  async generateMeritList(@CurrentUser() user: UserContext, @Body() dto: GenerateMeritListDto) {
    return this.admissionsService.generateMeritList(user, dto);
  }

  @Post('applications/:id/convert-enrollment')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.ENROLLMENT_CONVERT)
  @ApiOperation({ summary: '1-Click enrollment confirmation, Student ID minting & Admission Fee Challan generation' })
  @ApiResponse({ status: 201, description: 'Student enrolled and challan generated' })
  async convertEnrollment(
    @CurrentUser() user: UserContext,
    @Param('id') id: string,
    @Body() dto: ConvertEnrollmentDto
  ) {
    return this.admissionsService.convertEnrollment(user, id, dto);
  }

  @Patch('applications/:id/confirm-sibling')
  @HttpCode(HttpStatus.OK)
  @RequirePermission(Permission.ADMISSION_MANAGE)
  @ApiOperation({ summary: 'Campus Admin confirmation of suggested sibling link' })
  async confirmSibling(
    @CurrentUser() user: UserContext,
    @Param('id') id: string,
    @Body() body: { confirmedSiblingStudentId?: string }
  ) {
    return this.admissionsService.confirmSiblingLink(user, id, body?.confirmedSiblingStudentId);
  }

  @Patch('applications/:id/unlink-sibling')
  @HttpCode(HttpStatus.OK)
  @RequirePermission(Permission.ADMISSION_MANAGE)
  @ApiOperation({ summary: 'Campus Admin unlinking or rejection of sibling link' })
  async unlinkSibling(
    @CurrentUser() user: UserContext,
    @Param('id') id: string,
    @Body() body: { reason?: string }
  ) {
    return this.admissionsService.unlinkSibling(user, id, body?.reason);
  }
}
