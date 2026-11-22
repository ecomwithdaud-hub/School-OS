import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { TransportService } from './transport.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { CreateRouteDto } from './dto/create-route.dto';
import { IssueBusPassDto } from './dto/issue-bus-pass.dto';
import { RecordVehicleExpenseDto } from './dto/record-expense.dto';
import { MarkTripManifestDto } from './dto/trip-manifest.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { FeatureFlagGuard } from '../../common/guards/feature-flag.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { RequireFeature } from '../../common/decorators/require-feature.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permission, FeatureModule } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('School Transport, Fleet & Route Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard, FeatureFlagGuard)
@RequireFeature(FeatureModule.TRANSPORT)
@Controller('transport')
export class TransportController {
  constructor(private readonly transportService: TransportService) {}

  @Get('vehicles')
  @RequirePermission(Permission.TRANSPORT_VIEW)
  @ApiOperation({ summary: 'List all vehicles in fleet with driver and fitness information' })
  @ApiQuery({ name: 'campusId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'List of fleet vehicles' })
  async listVehicles(
    @CurrentUser() user: UserContext,
    @Query('campusId') campusId?: string
  ) {
    return this.transportService.listVehicles(user, campusId);
  }

  @Post('vehicles')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.TRANSPORT_MANAGE)
  @ApiOperation({ summary: 'Register a new vehicle in fleet' })
  @ApiResponse({ status: 201, description: 'Vehicle registered successfully' })
  async registerVehicle(
    @CurrentUser() user: UserContext,
    @Body() dto: CreateVehicleDto
  ) {
    return this.transportService.registerVehicle(user, dto);
  }

  @Get('routes')
  @RequirePermission(Permission.TRANSPORT_VIEW)
  @ApiOperation({ summary: 'List all transport routes with sequential stops and student allocations' })
  @ApiQuery({ name: 'campusId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'List of transport routes' })
  async listRoutes(
    @CurrentUser() user: UserContext,
    @Query('campusId') campusId?: string
  ) {
    return this.transportService.listRoutes(user, campusId);
  }

  @Post('routes')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.ROUTE_MANAGE)
  @ApiOperation({ summary: 'Create a new transport route with sequential stops network and fare tiers' })
  @ApiResponse({ status: 201, description: 'Route created successfully' })
  async createRoute(
    @CurrentUser() user: UserContext,
    @Body() dto: CreateRouteDto
  ) {
    return this.transportService.createRoute(user, dto);
  }

  @Post('passes/issue')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.BUS_PASS_ISSUE)
  @ApiOperation({ summary: 'Issue digital bus pass with QR code and enforce vehicle capacity constraints' })
  @ApiResponse({ status: 201, description: 'Bus pass issued successfully' })
  async issueBusPass(
    @CurrentUser() user: UserContext,
    @Body() dto: IssueBusPassDto
  ) {
    return this.transportService.issueBusPass(user, dto);
  }

  @Get('passes/student/:studentId')
  @RequirePermission(Permission.BUS_PASS_VIEW)
  @ApiOperation({ summary: 'Retrieve active bus pass with QR code for student' })
  @ApiResponse({ status: 200, description: 'Active student bus pass details' })
  async getStudentBusPass(
    @CurrentUser() user: UserContext,
    @Param('studentId') studentId: string
  ) {
    return this.transportService.getStudentBusPass(user, studentId);
  }

  @Post('expenses')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.VEHICLE_LOG_MANAGE)
  @ApiOperation({ summary: 'Record fleet fuel or maintenance expense and post balanced double-entry journal' })
  @ApiResponse({ status: 201, description: 'Fleet expense logged and posted to General Ledger' })
  async recordVehicleExpense(
    @CurrentUser() user: UserContext,
    @Body() dto: RecordVehicleExpenseDto
  ) {
    return this.transportService.recordVehicleExpense(user, dto);
  }

  @Get('expenses')
  @RequirePermission(Permission.TRANSPORT_VIEW)
  @ApiOperation({ summary: 'List fleet fuel and maintenance expenses' })
  @ApiQuery({ name: 'vehicleId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'List of vehicle expenses' })
  async listVehicleExpenses(
    @CurrentUser() user: UserContext,
    @Query('vehicleId') vehicleId?: string
  ) {
    return this.transportService.listVehicleExpenses(user, vehicleId);
  }

  @Post('trips/manifest')
  @HttpCode(HttpStatus.OK)
  @RequirePermission(Permission.VEHICLE_LOG_MANAGE)
  @ApiOperation({ summary: 'Conductor/Driver trip manifest boarding check' })
  @ApiResponse({ status: 200, description: 'Trip manifest updated successfully' })
  async markTripManifest(
    @CurrentUser() user: UserContext,
    @Body() dto: MarkTripManifestDto
  ) {
    return this.transportService.markTripManifest(user, dto);
  }
}
