import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AcademicsService } from './academics.service';
import {
  CreateExamTermDto,
  BulkEnterMarksRequestDto,
  RegisterBiseCandidateDto,
  IngestGazetteDto,
} from './dto/academics.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { Permission } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Academics, Grading & Matric BISE Engine')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('academics')
export class AcademicsController {
  constructor(private readonly academicsService: AcademicsService) {}

  @Post('subjects/seed')
  @RequirePermission(Permission.CURRICULUM_MANAGE)
  @ApiOperation({ summary: 'Seed default institutional subjects for school curriculum' })
  @HttpCode(HttpStatus.OK)
  seedSubjects(@Req() req: { user: UserContext }) {
    return this.academicsService.seedDefaultSubjects(req.user);
  }

  @Get('subjects')
  @RequirePermission(Permission.CURRICULUM_MANAGE)
  @ApiOperation({ summary: 'List subject catalog by grade tier' })
  getSubjects(@Req() req: { user: UserContext }, @Query('gradeTier') gradeTier?: string) {
    return this.academicsService.getSubjects(req.user, gradeTier);
  }

  @Post('terms')
  @RequirePermission(Permission.EXAM_TERM_MANAGE)
  @ApiOperation({ summary: 'Create a new academic examination term' })
  createExamTerm(@Req() req: { user: UserContext }, @Body() dto: CreateExamTermDto) {
    return this.academicsService.createExamTerm(req.user, dto);
  }

  @Get('terms')
  @RequirePermission(Permission.EXAM_TERM_MANAGE)
  @ApiOperation({ summary: 'List academic examination terms' })
  getExamTerms(@Req() req: { user: UserContext }, @Query('campusId') campusId?: string) {
    return this.academicsService.getExamTerms(req.user, campusId);
  }

  @Post('marks/bulk')
  @RequirePermission(Permission.MARKS_ENTRY)
  @ApiOperation({ summary: 'Enter and auto-grade bulk examination marks for a section' })
  @HttpCode(HttpStatus.OK)
  recordBulkMarks(@Req() req: { user: UserContext }, @Body() dto: BulkEnterMarksRequestDto) {
    return this.academicsService.recordBulkMarks(req.user, dto);
  }

  @Get('report-card/:studentId/:termId')
  @RequirePermission(Permission.REPORT_CARD_VIEW)
  @ApiOperation({ summary: 'Generate high-fidelity terminal progress report card with rank' })
  generateReportCard(
    @Req() req: { user: UserContext },
    @Param('studentId') studentId: string,
    @Param('termId') termId: string
  ) {
    return this.academicsService.generateReportCard(req.user, studentId, termId);
  }

  @Post('bise/register')
  @RequirePermission(Permission.BISE_MATRIC_MANAGE)
  @ApiOperation({ summary: 'Register a student as a Matric candidate for BISE Lahore Board' })
  registerBiseCandidate(
    @Req() req: { user: UserContext },
    @Body() dto: RegisterBiseCandidateDto
  ) {
    return this.academicsService.registerBiseCandidate(req.user, dto);
  }

  @Get('bise/slip/:studentId')
  @RequirePermission(Permission.REPORT_CARD_VIEW)
  @ApiOperation({ summary: 'Generate printable BISE candidate Roll Number Slip and timetable' })
  generateBiseSlip(@Req() req: { user: UserContext }, @Param('studentId') studentId: string) {
    return this.academicsService.generateBiseRollNumberSlip(req.user, studentId);
  }

  @Post('bise/gazette/ingest')
  @RequirePermission(Permission.BISE_GAZETTE_INGEST)
  @ApiOperation({ summary: 'Ingest and parse raw BISE examination gazette text format' })
  @HttpCode(HttpStatus.OK)
  ingestBiseGazette(@Req() req: { user: UserContext }, @Body() dto: IngestGazetteDto) {
    return this.academicsService.ingestBiseGazette(req.user, dto);
  }
}
