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
import { InventoryService } from './inventory.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { TransferAssetDto } from './dto/transfer-asset.dto';
import { LogMaintenanceDto } from './dto/log-maintenance.dto';
import { RunDepreciationDto } from './dto/run-depreciation.dto';
import { RecordAuditDto } from './dto/record-audit.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { FeatureFlagGuard } from '../../common/guards/feature-flag.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { RequireFeature } from '../../common/decorators/require-feature.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permission, AssetCategory, FeatureModule } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Campus Inventory, Fixed Assets & Procurement')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard, FeatureFlagGuard)
@RequireFeature(FeatureModule.FIXED_ASSETS)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('assets')
  @RequirePermission(Permission.INVENTORY_VIEW)
  @ApiOperation({ summary: 'List all campus fixed assets with filter criteria' })
  @ApiQuery({ name: 'campusId', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, enum: AssetCategory })
  @ApiQuery({ name: 'roomName', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Filtered list of campus assets' })
  async listAssets(
    @CurrentUser() user: UserContext,
    @Query('campusId') campusId?: string,
    @Query('category') category?: AssetCategory,
    @Query('roomName') roomName?: string,
    @Query('search') search?: string
  ) {
    return this.inventoryService.listAssets(user, campusId, category, roomName, search);
  }

  @Get('assets/:id')
  @RequirePermission(Permission.INVENTORY_VIEW)
  @ApiOperation({ summary: 'Get single asset details by ID' })
  @ApiResponse({ status: 200, description: 'Detailed asset profile with depreciation' })
  async getAssetById(@CurrentUser() user: UserContext, @Param('id') id: string) {
    return this.inventoryService.getAssetById(user, id);
  }

  @Post('assets')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.ASSET_ACQUIRE)
  @ApiOperation({ summary: 'Register a new fixed asset with auto-tag and optional GL capitalization' })
  @ApiResponse({ status: 201, description: 'Asset registered successfully' })
  async createAsset(@CurrentUser() user: UserContext, @Body() dto: CreateAssetDto) {
    return this.inventoryService.createAsset(user, dto);
  }

  @Post('assets/:id/transfer')
  @HttpCode(HttpStatus.OK)
  @RequirePermission(Permission.ASSET_TRANSFER)
  @ApiOperation({ summary: 'Transfer asset to another room, campus, or custodian' })
  @ApiResponse({ status: 200, description: 'Asset transferred with audit trail' })
  async transferAsset(
    @CurrentUser() user: UserContext,
    @Param('id') id: string,
    @Body() dto: TransferAssetDto
  ) {
    return this.inventoryService.transferAsset(user, id, dto);
  }

  @Post('assets/:id/maintenance')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.ASSET_MAINTAIN)
  @ApiOperation({ summary: 'Log asset maintenance/repair with optional GL expense posting' })
  @ApiResponse({ status: 201, description: 'Maintenance record created' })
  async logMaintenance(
    @CurrentUser() user: UserContext,
    @Param('id') id: string,
    @Body() dto: LogMaintenanceDto
  ) {
    return this.inventoryService.logMaintenance(user, id, dto);
  }

  @Post('depreciation/run')
  @HttpCode(HttpStatus.OK)
  @RequirePermission(Permission.DEPRECIATION_POST)
  @ApiOperation({ summary: 'Execute deterministic straight-line monthly depreciation and post GL entries' })
  @ApiResponse({ status: 200, description: 'Depreciation run results' })
  async runDepreciation(@CurrentUser() user: UserContext, @Body() dto: RunDepreciationDto) {
    return this.inventoryService.calculateAndRunDepreciation(user, dto);
  }

  @Post('audits')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.ASSET_AUDIT)
  @ApiOperation({ summary: 'Record physical room audit and flag missing or damaged assets' })
  @ApiResponse({ status: 201, description: 'Room audit recorded' })
  async recordRoomAudit(@CurrentUser() user: UserContext, @Body() dto: RecordAuditDto) {
    return this.inventoryService.recordRoomAudit(user, dto);
  }

  @Get('transfers')
  @RequirePermission(Permission.INVENTORY_VIEW)
  @ApiOperation({ summary: 'List historical asset transfer logs' })
  @ApiQuery({ name: 'assetId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Transfer records' })
  async listTransfers(@CurrentUser() user: UserContext, @Query('assetId') assetId?: string) {
    return this.inventoryService.listTransfers(user, assetId);
  }

  @Get('maintenance')
  @RequirePermission(Permission.INVENTORY_VIEW)
  @ApiOperation({ summary: 'List maintenance and repair logs' })
  @ApiQuery({ name: 'assetId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Maintenance history' })
  async listMaintenance(@CurrentUser() user: UserContext, @Query('assetId') assetId?: string) {
    return this.inventoryService.listMaintenanceLogs(user, assetId);
  }

  @Get('audits')
  @RequirePermission(Permission.INVENTORY_VIEW)
  @ApiOperation({ summary: 'List historical room audits' })
  @ApiQuery({ name: 'campusId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Historical audit summaries' })
  async listAudits(@CurrentUser() user: UserContext, @Query('campusId') campusId?: string) {
    return this.inventoryService.listAudits(user, campusId);
  }
}
