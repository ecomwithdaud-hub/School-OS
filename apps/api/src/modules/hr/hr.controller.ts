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
import { HrService, AuthenticatedUser } from './hr.service';
import { CreateStaffDto } from './dto/create-staff.dto';
import { BiometricPunchSyncDto } from './dto/biometric-punch.dto';
import { CreateSalaryAdvanceDto } from './dto/salary-advance.dto';
import { GeneratePayrollDto } from './dto/generate-payroll.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permission, StaffCategory } from '@school-os/shared-types';

@ApiTags('Human Resources & Payroll')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('hr')
export class HrController {
  constructor(private readonly hrService: HrService) {}

  // 1. Staff Directory
  @Post('staff')
  @RequirePermission(Permission.STAFF_MANAGE)
  @ApiOperation({ summary: 'Register a new staff member (faculty or support staff)' })
  createStaff(@Req() req: { user: AuthenticatedUser }, @Body() dto: CreateStaffDto) {
    return this.hrService.createStaffProfile(req.user, dto);
  }

  @Get('staff')
  @RequirePermission(Permission.STAFF_VIEW)
  @ApiOperation({ summary: 'List all staff profiles with filters' })
  listStaff(
    @Req() req: { user: AuthenticatedUser },
    @Query('campusId') campusId?: string,
    @Query('category') category?: StaffCategory,
  ) {
    return this.hrService.listStaffProfiles(req.user.schoolId, campusId, category);
  }

  @Get('staff/:id')
  @RequirePermission(Permission.STAFF_VIEW)
  @ApiOperation({ summary: 'Get detailed staff profile by ID' })
  getStaff(@Param('id') id: string) {
    return this.hrService.getStaffProfile(id);
  }

  // 2. Biometric Punch Ingestion & Attendance
  @Post('biometric/sync')
  @RequirePermission(Permission.BIOMETRIC_SYNC)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ingest biometric punch batch from ZKTeco/Hikvision device' })
  syncBiometricPunches(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: BiometricPunchSyncDto,
  ) {
    return this.hrService.syncBiometricPunches(req.user.schoolId, dto);
  }

  @Get('attendance')
  @RequirePermission(Permission.STAFF_ATTENDANCE_VIEW)
  @ApiOperation({ summary: 'List staff daily attendance and late arrival records' })
  listAttendance(
    @Req() req: { user: AuthenticatedUser },
    @Query('campusId') campusId?: string,
    @Query('date') date?: string,
  ) {
    return this.hrService.listStaffAttendance(req.user.schoolId, campusId, date);
  }

  // 3. Salary Advance (Peshgi)
  @Post('advances')
  @RequirePermission(Permission.SALARY_ADVANCE_REQUEST)
  @ApiOperation({ summary: 'Request salary advance (peshgi) against future pay' })
  requestAdvance(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: CreateSalaryAdvanceDto,
  ) {
    return this.hrService.requestSalaryAdvance(req.user, dto);
  }

  @Get('advances')
  @RequirePermission(Permission.STAFF_VIEW)
  @ApiOperation({ summary: 'List salary advance requests' })
  listAdvances(
    @Req() req: { user: AuthenticatedUser },
    @Query('campusId') campusId?: string,
  ) {
    return this.hrService.listSalaryAdvances(req.user.schoolId, campusId);
  }

  @Post('advances/:id/approve')
  @RequirePermission(Permission.SALARY_ADVANCE_APPROVE)
  @ApiOperation({ summary: 'Approve salary advance and post disbursement to General Ledger' })
  approveAdvance(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
  ) {
    return this.hrService.approveSalaryAdvance(req.user, id);
  }

  // 4. Deterministic Payroll Run & Payslips
  @Post('payroll/generate')
  @RequirePermission(Permission.PAYROLL_GENERATE)
  @ApiOperation({ summary: 'Generate or recalculate draft monthly payroll with attendance and peshgi deductions' })
  generatePayroll(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: GeneratePayrollDto,
  ) {
    return this.hrService.generatePayroll(req.user, dto);
  }

  @Post('payroll/:id/approve')
  @RequirePermission(Permission.PAYROLL_APPROVE)
  @ApiOperation({ summary: 'Approve payroll and atomically post double-entry Journal Entry to General Ledger' })
  approvePayroll(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
  ) {
    return this.hrService.approvePayrollRun(req.user, id);
  }

  @Get('payroll')
  @RequirePermission(Permission.PAYSLIP_VIEW)
  @ApiOperation({ summary: 'List payroll runs' })
  listPayroll(
    @Req() req: { user: AuthenticatedUser },
    @Query('campusId') campusId?: string,
  ) {
    return this.hrService.listPayrollRuns(req.user.schoolId, campusId);
  }

  @Get('payslips/:id')
  @RequirePermission(Permission.PAYSLIP_VIEW)
  @ApiOperation({ summary: 'Get itemized pay slip with deduction breakdown' })
  getPaySlip(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
  ) {
    return this.hrService.getPaySlip(req.user, id);
  }
}
