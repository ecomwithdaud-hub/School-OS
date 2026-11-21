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
import { GateService } from './gate.service';
import { CreateGatePassDto } from './dto/create-gate-pass.dto';
import { VerifyPassDto } from './dto/verify-pass.dto';
import { LogVisitorDto } from './dto/log-visitor.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permission } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Gate Security & Visitor Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('gate')
export class GateController {
  constructor(private readonly gateService: GateService) {}

  @Post('passes')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.GATE_PASS_CREATE)
  @ApiOperation({ summary: 'Generate a short-lived digital gate/pickup pass with QR code' })
  @ApiResponse({ status: 201, description: 'Gate pass generated successfully' })
  async createGatePass(
    @CurrentUser() user: UserContext,
    @Body() dto: CreateGatePassDto
  ) {
    return this.gateService.createGatePass(user, dto);
  }

  @Post('passes/verify')
  @RequirePermission(Permission.GATE_PASS_VERIFY)
  @ApiOperation({ summary: 'Gate Guard: Scan and verify or reject a student pickup/dismissal pass' })
  @ApiResponse({ status: 200, description: 'Pass verified or rejected with security audit' })
  async verifyGatePass(
    @CurrentUser() user: UserContext,
    @Body() dto: VerifyPassDto
  ) {
    return this.gateService.verifyGatePass(user, dto);
  }

  @Get('passes/active')
  @RequirePermission(Permission.GATE_LOG_VIEW)
  @ApiOperation({ summary: 'List currently active valid passes for campus' })
  @ApiQuery({ name: 'campusCode', required: false, enum: ['BOYS', 'GIRLS'] })
  @ApiResponse({ status: 200, description: 'List of active gate passes' })
  async listActivePasses(
    @CurrentUser() user: UserContext,
    @Query('campusCode') campusCode?: 'BOYS' | 'GIRLS'
  ) {
    return this.gateService.listActivePasses(user, campusCode);
  }

  @Post('visitors')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.GATE_LOG_MANAGE)
  @ApiOperation({ summary: 'Log a visitor or contractor entering campus grounds' })
  @ApiResponse({ status: 201, description: 'Visitor entry recorded' })
  async logVisitorEntry(
    @CurrentUser() user: UserContext,
    @Body() dto: LogVisitorDto
  ) {
    return this.gateService.logVisitorEntry(user, dto);
  }

  @Patch('visitors/:id/exit')
  @RequirePermission(Permission.GATE_LOG_MANAGE)
  @ApiOperation({ summary: 'Record visitor departure timestamp' })
  @ApiResponse({ status: 200, description: 'Visitor exit recorded' })
  async logVisitorExit(
    @CurrentUser() user: UserContext,
    @Param('id') logId: string
  ) {
    return this.gateService.logVisitorExit(user, logId);
  }

  @Get('logs')
  @RequirePermission(Permission.GATE_LOG_VIEW)
  @ApiOperation({ summary: 'List daily gate entry and exit movement logs' })
  @ApiQuery({ name: 'date', required: false, description: 'Date (YYYY-MM-DD)' })
  @ApiResponse({ status: 200, description: 'Gate movement logs' })
  async listGateLogs(
    @CurrentUser() user: UserContext,
    @Query('date') date?: string
  ) {
    return this.gateService.listGateLogs(user, date);
  }

  @Get('alerts')
  @RequirePermission(Permission.SECURITY_ALERT_MANAGE)
  @ApiOperation({ summary: 'List campus security incidents and pass violation alerts' })
  @ApiResponse({ status: 200, description: 'Security alerts list' })
  async listSecurityAlerts(@CurrentUser() user: UserContext) {
    return this.gateService.listSecurityAlerts(user);
  }
}
