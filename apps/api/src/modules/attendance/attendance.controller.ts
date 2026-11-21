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
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { SubmitAttendanceDto } from './dto/submit-attendance.dto';
import { OverrideAttendanceDto } from './dto/update-attendance.dto';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { Permission } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';
import { CampusCode } from '@prisma/client';

@ApiTags('Attendance & Absence Alerts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get('sections/:sectionId/roster')
  @RequirePermission(Permission.ATTENDANCE_VIEW)
  @ApiOperation({ summary: 'Get section roster for marking attendance (defaults to PRESENT draft)' })
  @ApiQuery({ name: 'date', required: true, example: '2026-11-21' })
  async getRoster(
    @CurrentUser() user: UserContext,
    @Param('sectionId') sectionId: string,
    @Query('date') date: string
  ) {
    return this.attendanceService.getSectionRoster(user, sectionId, date);
  }

  @Post('submit')
  @RequirePermission(Permission.ATTENDANCE_MARK)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Submit 30-sec class attendance with offline clientEventId and atomic Outbox absence alerts',
  })
  async submitAttendance(
    @CurrentUser() user: UserContext,
    @Body() dto: SubmitAttendanceDto
  ) {
    return this.attendanceService.submitAttendance(user, dto);
  }

  @Patch(':id/override')
  @RequirePermission(Permission.ATTENDANCE_OVERRIDE)
  @ApiOperation({ summary: 'Admin override of locked attendance record with mandatory audit reason' })
  async overrideAttendance(
    @CurrentUser() user: UserContext,
    @Param('id') attendanceId: string,
    @Body() dto: OverrideAttendanceDto
  ) {
    return this.attendanceService.overrideAttendance(user, attendanceId, dto);
  }

  @Get('stats')
  @RequirePermission(Permission.ATTENDANCE_VIEW)
  @ApiOperation({ summary: 'Get daily attendance rate, present, and absence statistics' })
  @ApiQuery({ name: 'date', required: true, example: '2026-11-21' })
  @ApiQuery({ name: 'campusCode', enum: CampusCode, required: false })
  async getDailyStats(
    @CurrentUser() user: UserContext,
    @Query('date') date: string,
    @Query('campusCode') campusCode?: CampusCode
  ) {
    return this.attendanceService.getDailyStats(user, date, campusCode);
  }
}
