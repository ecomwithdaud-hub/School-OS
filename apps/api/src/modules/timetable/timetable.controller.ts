import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { TimetableService } from './timetable.service';
import { CreateTimetableEntryDto } from './dto/create-timetable-entry.dto';
import { BulkScheduleTimetableDto } from './dto/bulk-schedule-timetable.dto';
import { AssignSubstitutionDto } from './dto/assign-substitution.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { Permission, DayOfWeek } from '@school-os/shared-types';

@ApiTags('Timetable, Master Scheduling & Teacher Substitution')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('timetable')
export class TimetableController {
  constructor(private readonly timetableService: TimetableService) {}

  @Post('entries')
  @RequirePermission(Permission.TIMETABLE_MANAGE)
  @ApiOperation({ summary: 'Schedule a single timetable period with hard collision check' })
  @ApiResponse({ status: 201, description: 'Timetable entry scheduled successfully' })
  async createEntry(@Body() dto: CreateTimetableEntryDto) {
    return this.timetableService.createEntry(dto);
  }

  @Post('bulk')
  @RequirePermission(Permission.TIMETABLE_GENERATE)
  @ApiOperation({ summary: 'Bulk schedule timetable entries for a class section' })
  @ApiResponse({ status: 201, description: 'Bulk schedule results with detected clashes' })
  async bulkSchedule(@Body() dto: BulkScheduleTimetableDto) {
    return this.timetableService.bulkSchedule(dto);
  }

  @Get('conflicts/check')
  @RequirePermission(Permission.TIMETABLE_VIEW)
  @ApiOperation({ summary: 'Pre-flight check for timetable teacher, room, and section conflicts' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  @ApiQuery({ name: 'academicYear', required: true, type: String })
  @ApiQuery({ name: 'dayOfWeek', required: true, enum: DayOfWeek })
  @ApiQuery({ name: 'periodNumber', required: true, type: Number })
  @ApiQuery({ name: 'teacherId', required: false, type: String })
  @ApiQuery({ name: 'roomId', required: false, type: String })
  @ApiQuery({ name: 'sectionId', required: false, type: String })
  async checkConflicts(
    @Query('campusId') campusId: string,
    @Query('academicYear') academicYear: string,
    @Query('dayOfWeek') dayOfWeek: DayOfWeek,
    @Query('periodNumber') periodNumber: number,
    @Query('teacherId') teacherId?: string,
    @Query('roomId') roomId?: string,
    @Query('sectionId') sectionId?: string,
  ) {
    return this.timetableService.checkSlotConflicts({
      campusId,
      academicYear,
      dayOfWeek,
      periodNumber: Number(periodNumber),
      teacherId,
      roomId,
      sectionId,
    });
  }

  @Get('section/:sectionId')
  @RequirePermission(Permission.TIMETABLE_VIEW)
  @ApiOperation({ summary: 'Get weekly timetable schedule for a section' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  @ApiQuery({ name: 'academicYear', required: true, type: String })
  async getSectionTimetable(
    @Param('sectionId') sectionId: string,
    @Query('campusId') campusId: string,
    @Query('academicYear') academicYear: string,
  ) {
    return this.timetableService.getSectionTimetable(campusId, sectionId, academicYear);
  }

  @Get('teacher/:teacherId')
  @RequirePermission(Permission.TIMETABLE_VIEW)
  @ApiOperation({ summary: 'Get weekly timetable and teaching workload for a faculty member' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  @ApiQuery({ name: 'academicYear', required: true, type: String })
  async getTeacherTimetable(
    @Param('teacherId') teacherId: string,
    @Query('campusId') campusId: string,
    @Query('academicYear') academicYear: string,
  ) {
    return this.timetableService.getTeacherTimetable(campusId, teacherId, academicYear);
  }

  @Get('room/:roomId')
  @RequirePermission(Permission.TIMETABLE_VIEW)
  @ApiOperation({ summary: 'Get weekly occupancy schedule for a classroom or science laboratory' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  @ApiQuery({ name: 'academicYear', required: true, type: String })
  async getRoomTimetable(
    @Param('roomId') roomId: string,
    @Query('campusId') campusId: string,
    @Query('academicYear') academicYear: string,
  ) {
    return this.timetableService.getRoomTimetable(campusId, roomId, academicYear);
  }

  @Get('substitution/suggest')
  @RequirePermission(Permission.SUBSTITUTION_ASSIGN)
  @ApiOperation({ summary: 'Suggest available substitute teachers for an absent teacher slot' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  @ApiQuery({ name: 'academicYear', required: true, type: String })
  @ApiQuery({ name: 'dayOfWeek', required: true, enum: DayOfWeek })
  @ApiQuery({ name: 'periodNumber', required: true, type: Number })
  @ApiQuery({ name: 'absentTeacherId', required: true, type: String })
  async suggestSubstitutes(
    @Query('campusId') campusId: string,
    @Query('academicYear') academicYear: string,
    @Query('dayOfWeek') dayOfWeek: DayOfWeek,
    @Query('periodNumber') periodNumber: number,
    @Query('absentTeacherId') absentTeacherId: string,
  ) {
    return this.timetableService.suggestSubstitutes({
      campusId,
      academicYear,
      dayOfWeek,
      periodNumber: Number(periodNumber),
      absentTeacherId,
    });
  }

  @Post('substitution/assign')
  @RequirePermission(Permission.SUBSTITUTION_ASSIGN)
  @ApiOperation({ summary: 'Assign substitute teacher for a period' })
  @ApiResponse({ status: 201, description: 'Substitution allocated successfully' })
  async assignSubstitution(@Body() dto: AssignSubstitutionDto) {
    return this.timetableService.assignSubstitution(dto);
  }

  @Get('substitution/date/:date')
  @RequirePermission(Permission.SUBSTITUTION_VIEW)
  @ApiOperation({ summary: 'List substitutions allocated for a specific date' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  async listSubstitutions(@Param('date') date: string, @Query('campusId') campusId: string) {
    return this.timetableService.listSubstitutions(campusId, date);
  }

  @Delete('entries/:id')
  @RequirePermission(Permission.TIMETABLE_MANAGE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a timetable slot entry' })
  async deleteEntry(@Param('id') id: string, @Query('campusId') campusId: string) {
    return this.timetableService.deleteEntry(campusId, id);
  }
}
