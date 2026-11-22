import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { PtmService } from './ptm.service';
import { CreatePtmSessionDto } from './dto/create-ptm-session.dto';
import { GenerateTeacherSlotsDto } from './dto/generate-teacher-slots.dto';
import { BookPtmSlotDto } from './dto/book-ptm-slot.dto';
import { RecordPtmFeedbackDto } from './dto/record-ptm-feedback.dto';
import { SiblingPtmCoordinateRequestDto } from './dto/sibling-coordinate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { FeatureFlagGuard } from '../../common/guards/feature-flag.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { RequireFeature } from '../../common/decorators/require-feature.decorator';
import { Permission, PtmSessionStatus, PtmSlotStatus, FeatureModule } from '@school-os/shared-types';

@ApiTags('Parent-Teacher Meeting (PTM) & Feedback Desk')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard, FeatureFlagGuard)
@RequireFeature(FeatureModule.PTM_SCHEDULER)
@Controller('ptm')
export class PtmController {
  constructor(private readonly ptmService: PtmService) {}

  @Post('sessions')
  @RequirePermission(Permission.PTM_SCHEDULE)
  @ApiOperation({ summary: 'Create a new PTM session (Midterm, Term 1, Final, etc.)' })
  async createSession(@Body() dto: CreatePtmSessionDto) {
    return this.ptmService.createSession(dto);
  }

  @Get('sessions')
  @RequirePermission(Permission.PTM_VIEW)
  @ApiOperation({ summary: 'List PTM sessions' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  @ApiQuery({ name: 'academicYear', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: PtmSessionStatus })
  async getSessions(
    @Query('campusId') campusId: string,
    @Query('academicYear') academicYear?: string,
    @Query('status') status?: PtmSessionStatus,
  ) {
    return this.ptmService.getSessions(campusId, { academicYear, status });
  }

  @Get('sessions/:id')
  @RequirePermission(Permission.PTM_VIEW)
  @ApiOperation({ summary: 'Get single PTM session with scheduled slots' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  async getSessionById(
    @Query('campusId') campusId: string,
    @Param('id') id: string,
  ) {
    return this.ptmService.getSessionById(campusId, id);
  }

  @Post('sessions/generate-slots')
  @RequirePermission(Permission.PTM_SCHEDULE)
  @ApiOperation({ summary: 'Generate 15-minute meeting slots for a teacher in a session' })
  async generateTeacherSlots(@Body() dto: GenerateTeacherSlotsDto) {
    return this.ptmService.generateTeacherSlots(dto);
  }

  @Get('slots')
  @RequirePermission(Permission.PTM_VIEW)
  @ApiOperation({ summary: 'List meeting slots with filters' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  @ApiQuery({ name: 'sessionId', required: false, type: String })
  @ApiQuery({ name: 'teacherId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: PtmSlotStatus })
  @ApiQuery({ name: 'parentId', required: false, type: String })
  @ApiQuery({ name: 'studentId', required: false, type: String })
  async getSlots(
    @Query('campusId') campusId: string,
    @Query('sessionId') sessionId?: string,
    @Query('teacherId') teacherId?: string,
    @Query('status') status?: PtmSlotStatus,
    @Query('parentId') parentId?: string,
    @Query('studentId') studentId?: string,
  ) {
    return this.ptmService.getSlots(campusId, {
      sessionId,
      teacherId,
      status,
      parentId,
      studentId,
    });
  }

  @Post('slots/book')
  @RequirePermission(Permission.PTM_BOOK)
  @ApiOperation({ summary: 'Book an available PTM slot with zero-collision invariant' })
  async bookSlot(@Body() dto: BookPtmSlotDto) {
    return this.ptmService.bookSlot(dto);
  }

  @Post('slots/:id/cancel')
  @RequirePermission(Permission.PTM_BOOK)
  @ApiOperation({ summary: 'Cancel a booked PTM slot' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  async cancelBooking(
    @Query('campusId') campusId: string,
    @Param('id') id: string,
  ) {
    return this.ptmService.cancelBooking(campusId, id);
  }

  @Post('coordinate-siblings')
  @RequirePermission(Permission.PTM_BOOK)
  @ApiOperation({ summary: 'Coordinate sequential back-to-back appointment times for multi-child parents' })
  async coordinateSiblingSlots(@Body() dto: SiblingPtmCoordinateRequestDto) {
    return this.ptmService.coordinateSiblingSlots(dto);
  }

  @Post('feedback')
  @RequirePermission(Permission.PTM_FEEDBACK)
  @ApiOperation({ summary: 'Record teacher confidential meeting evaluation and action plan' })
  async recordFeedback(@Body() dto: RecordPtmFeedbackDto) {
    return this.ptmService.recordFeedback(dto);
  }

  @Get('feedback/student/:studentId')
  @RequirePermission(Permission.PTM_VIEW)
  @ApiOperation({ summary: 'Get student PTM feedback history across terms' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  async getFeedbackForStudent(
    @Query('campusId') campusId: string,
    @Param('studentId') studentId: string,
  ) {
    return this.ptmService.getFeedbackForStudent(campusId, studentId);
  }

  @Get('sessions/:id/summary')
  @RequirePermission(Permission.PTM_VIEW)
  @ApiOperation({ summary: 'Get PTM session booking statistics and follow-up metrics' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  async getPtmSummary(
    @Query('campusId') campusId: string,
    @Param('id') id: string,
  ) {
    return this.ptmService.getPtmSummary(campusId, id);
  }
}
