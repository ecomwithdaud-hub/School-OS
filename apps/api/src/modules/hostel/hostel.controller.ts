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
import { HostelService } from './hostel.service';
import { CreateHostelRoomDto } from './dto/create-hostel-room.dto';
import { AllocateBedDto } from './dto/allocate-bed.dto';
import { MarkBoardingAttendanceDto } from './dto/mark-boarding-attendance.dto';
import { CreateHostelOutpassDto } from './dto/create-hostel-outpass.dto';
import { VerifyOutpassDto } from './dto/verify-outpass.dto';
import { GenerateMessBillDto } from './dto/generate-mess-bill.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { FeatureFlagGuard } from '../../common/guards/feature-flag.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { RequireFeature } from '../../common/decorators/require-feature.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permission, FeatureModule } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Hostel & Boarding House Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard, FeatureFlagGuard)
@RequireFeature(FeatureModule.HOSTEL)
@Controller('hostel')
export class HostelController {
  constructor(private readonly hostelService: HostelService) {}

  @Post('rooms')
  @RequirePermission(Permission.HOSTEL_MANAGE)
  @ApiOperation({ summary: 'Create a new hostel room' })
  async createRoom(@Body() dto: CreateHostelRoomDto) {
    return this.hostelService.createRoom(dto);
  }

  @Get('rooms')
  @RequirePermission(Permission.HOSTEL_VIEW)
  @ApiOperation({ summary: 'List hostel rooms with live bed occupancy' })
  @ApiQuery({ name: 'campusId', required: true, type: String })
  async listRooms(@Query('campusId') campusId: string) {
    return this.hostelService.listRooms(campusId);
  }

  @Post('beds/allocate')
  @RequirePermission(Permission.BED_ALLOCATE)
  @ApiOperation({ summary: 'Allocate a bed to an enrolled student' })
  async allocateBed(@Body() dto: AllocateBedDto) {
    return this.hostelService.allocateBed(dto);
  }

  @Post('beds/:id/checkout')
  @RequirePermission(Permission.BED_ALLOCATE)
  @ApiOperation({ summary: 'Vacate / checkout a bed allocation' })
  async checkoutBed(@Param('id') id: string, @Query('campusId') campusId: string) {
    return this.hostelService.checkoutBed(campusId, id);
  }

  @Post('attendance')
  @RequirePermission(Permission.HOSTEL_ATTENDANCE_MARK)
  @ApiOperation({ summary: 'Record daily boarding roll call (Morning PT, Evening Prep, Night Curfew)' })
  async markBoardingAttendance(
    @Body() dto: MarkBoardingAttendanceDto,
    @CurrentUser() user: UserContext,
  ) {
    const markedByName = user?.userId || 'Hostel Warden';
    return this.hostelService.markBoardingAttendance(dto, user?.userId || 'warden-id', markedByName);
  }

  @Post('outpass')
  @RequirePermission(Permission.HOSTEL_OUTPASS_MANAGE)
  @ApiOperation({ summary: 'Issue a hostel outpass / weekend leave slip' })
  async createOutpass(
    @Body() dto: CreateHostelOutpassDto,
    @CurrentUser() user: UserContext,
  ) {
    return this.hostelService.createOutpass(dto, user?.userId, 'Hostel Warden');
  }

  @Post('outpass/verify')
  @RequirePermission(Permission.HOSTEL_OUTPASS_MANAGE)
  @ApiOperation({ summary: 'Verify and log outpass departure or return at campus gate' })
  async verifyOutpass(@Body() dto: VerifyOutpassDto) {
    return this.hostelService.verifyOutpass(dto);
  }

  @Post('mess/bill')
  @RequirePermission(Permission.HOSTEL_FEE_POST)
  @ApiOperation({ summary: 'Generate monthly mess billing with balanced double-entry GL journal entry' })
  async generateMonthlyMessBill(@Body() dto: GenerateMessBillDto) {
    return this.hostelService.generateMonthlyMessBill(dto);
  }

  @Post('mess/expense')
  @RequirePermission(Permission.MESS_MANAGE)
  @ApiOperation({ summary: 'Log mess ration procurement expense with balanced GL entry' })
  async logMessRationExpense(
    @Body()
    body: {
      campusId: string;
      vendorName: string;
      invoiceNumber: string;
      amountPaisa: number;
      description: string;
    },
  ) {
    return this.hostelService.logMessRationExpense(body);
  }
}
