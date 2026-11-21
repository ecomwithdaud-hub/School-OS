import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { TransferAssetDto } from './dto/transfer-asset.dto';
import { LogMaintenanceDto } from './dto/log-maintenance.dto';
import { RunDepreciationDto } from './dto/run-depreciation.dto';
import { RecordAuditDto } from './dto/record-audit.dto';
import { UserContext } from '@school-os/rbac';
import {
  AssetDto,
  AssetCategory,
  AssetCondition,
  AssetStatus,
  AssetTransferRecordDto,
  AssetMaintenanceRecordDto,
  DepreciationCalculationResultDto,
  AssetAuditRecordDto,
} from '@school-os/shared-types';

@Injectable()
export class InventoryService {
  private readonly logger = new Logger(InventoryService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Helper: Category to Tag Code
   */
  private getCategoryCode(category: AssetCategory): string {
    switch (category) {
      case AssetCategory.CLASSROOM_FURNITURE:
        return 'FURN';
      case AssetCategory.IT_EQUIPMENT:
        return 'IT';
      case AssetCategory.SCIENCE_LAB:
        return 'SCI';
      case AssetCategory.SPORTS_EQUIPMENT:
        return 'SPT';
      case AssetCategory.PLANT_FACILITIES:
        return 'PLT';
      case AssetCategory.OFFICE_EQUIPMENT:
        return 'OFF';
      default:
        return 'GEN';
    }
  }

  /**
   * Helper: Category to Fixed Asset GL Account Code
   */
  private getCategoryAssetAccount(category: AssetCategory): { code: string; name: string } {
    switch (category) {
      case AssetCategory.IT_EQUIPMENT:
        return { code: '1510-IT-HARDWARE', name: 'Fixed Assets - IT & Computer Hardware' };
      case AssetCategory.SCIENCE_LAB:
        return { code: '1520-LAB-EQUIPMENT', name: 'Fixed Assets - Science & Lab Equipment' };
      default:
        return { code: '1500-FURNITURE-EQUIPMENT', name: 'Fixed Assets - Furniture & Fixtures' };
    }
  }

  /**
   * Helper: Ensure Chart of Account exists
   */
  private async ensureAccount(schoolId: string, accountCode: string, name: string, type: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE') {
    let acc = await this.prisma.chartOfAccount.findUnique({
      where: {
        schoolId_accountCode: {
          schoolId,
          accountCode,
        },
      },
    });

    if (!acc) {
      acc = await this.prisma.chartOfAccount.create({
        data: {
          schoolId,
          accountCode,
          name,
          accountType: type as any,
        },
      });
    }

    return acc;
  }

  /**
   * Lists all assets for a campus/school with filtering
   */
  async listAssets(
    user: UserContext,
    campusId?: string,
    category?: AssetCategory,
    roomName?: string,
    search?: string
  ): Promise<AssetDto[]> {
    const where: any = { schoolId: user.schoolId };
    if (campusId) where.campusId = campusId;
    if (category) where.category = category as any;
    if (roomName) where.roomName = { contains: roomName, mode: 'insensitive' };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { assetTag: { contains: search, mode: 'insensitive' } },
        { serialNumber: { contains: search, mode: 'insensitive' } },
        { roomName: { contains: search, mode: 'insensitive' } },
      ];
    }

    const assets = await this.prisma.asset.findMany({
      where,
      orderBy: { assetTag: 'asc' },
      include: {
        custodianStaff: true,
      },
    });

    return assets.map((a) => {
      const purchasePrice = Number(a.purchasePricePaisa);
      const accumulatedDep = Number(a.accumulatedDepreciationPaisa);
      const netBookValue = Math.max(0, purchasePrice - accumulatedDep);

      return {
        id: a.id,
        assetTag: a.assetTag,
        name: a.name,
        category: a.category as unknown as AssetCategory,
        condition: a.condition as unknown as AssetCondition,
        status: a.status as unknown as AssetStatus,
        campusId: a.campusId,
        roomName: a.roomName,
        custodianStaffId: a.custodianStaffId,
        custodianName: a.custodianStaff?.fullName || null,
        serialNumber: a.serialNumber,
        makeModel: a.makeModel,
        purchaseDate: a.purchaseDate,
        purchasePricePaisa: purchasePrice,
        lifespanYears: a.lifespanYears,
        salvageValuePaisa: Number(a.salvageValuePaisa),
        accumulatedDepreciationPaisa: accumulatedDep,
        netBookValuePaisa: netBookValue,
        lastAuditedAt: a.lastAuditedAt,
        vendorName: a.vendorName,
        invoiceNumber: a.invoiceNumber,
        poNumber: a.poNumber,
        qrCodePayload: a.qrCodePayload,
        createdAt: a.createdAt,
        updatedAt: a.updatedAt,
      };
    });
  }

  /**
   * Gets a single asset by ID
   */
  async getAssetById(user: UserContext, assetId: string): Promise<AssetDto> {
    const a = await this.prisma.asset.findUnique({
      where: { id: assetId },
      include: { custodianStaff: true },
    });

    if (!a || a.schoolId !== user.schoolId) {
      throw new NotFoundException(`Asset with ID ${assetId} not found`);
    }

    const purchasePrice = Number(a.purchasePricePaisa);
    const accumulatedDep = Number(a.accumulatedDepreciationPaisa);

    return {
      id: a.id,
      assetTag: a.assetTag,
      name: a.name,
      category: a.category as unknown as AssetCategory,
      condition: a.condition as unknown as AssetCondition,
      status: a.status as unknown as AssetStatus,
      campusId: a.campusId,
      roomName: a.roomName,
      custodianStaffId: a.custodianStaffId,
      custodianName: a.custodianStaff?.fullName || null,
      serialNumber: a.serialNumber,
      makeModel: a.makeModel,
      purchaseDate: a.purchaseDate,
      purchasePricePaisa: purchasePrice,
      lifespanYears: a.lifespanYears,
      salvageValuePaisa: Number(a.salvageValuePaisa),
      accumulatedDepreciationPaisa: accumulatedDep,
      netBookValuePaisa: Math.max(0, purchasePrice - accumulatedDep),
      lastAuditedAt: a.lastAuditedAt,
      vendorName: a.vendorName,
      invoiceNumber: a.invoiceNumber,
      poNumber: a.poNumber,
      qrCodePayload: a.qrCodePayload,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    };
  }

  /**
   * Registers a new campus fixed asset with auto-generated tag & optional GL procurement journal entry
   */
  async createAsset(user: UserContext, dto: CreateAssetDto): Promise<AssetDto> {
    const campus = await this.prisma.campus.findUnique({
      where: { id: dto.campusId },
    });
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${dto.campusId} not found`);
    }

    const campusPrefix = campus.code === 'GIRLS' ? 'GC' : 'BC';
    const catCode = this.getCategoryCode(dto.category);

    // Count existing assets for sequence minting
    const count = await this.prisma.asset.count({
      where: {
        campusId: dto.campusId,
        category: dto.category as any,
      },
    });
    const seq = String(count + 1).padStart(4, '0');
    const settings = await this.prisma.schoolSettings.findUnique({
      where: { schoolId: campus.schoolId },
    });
    const prefix = settings?.schoolCode || 'DEMO';
    const assetTag = `${prefix}-${campusPrefix}-${catCode}-${seq}`;

    const qrCodePayload = JSON.stringify({
      tag: assetTag,
      name: dto.name,
      category: dto.category,
      campus: campus.name,
      room: dto.roomName,
    });

    const purchasePrice = Math.round(dto.purchasePricePaisa);
    const salvageValue = Math.round(dto.salvageValuePaisa || 0);

    const asset = await this.prisma.asset.create({
      data: {
        schoolId: user.schoolId,
        campusId: dto.campusId,
        assetTag,
        name: dto.name,
        category: dto.category as any,
        condition: (dto.condition || AssetCondition.GOOD) as any,
        status: AssetStatus.IN_SERVICE as any,
        roomName: dto.roomName,
        custodianStaffId: dto.custodianStaffId || null,
        serialNumber: dto.serialNumber || null,
        makeModel: dto.makeModel || null,
        purchaseDate: new Date(dto.purchaseDate),
        purchasePricePaisa: BigInt(purchasePrice),
        lifespanYears: dto.lifespanYears,
        salvageValuePaisa: BigInt(salvageValue),
        accumulatedDepreciationPaisa: BigInt(0),
        vendorName: dto.vendorName || null,
        invoiceNumber: dto.invoiceNumber || null,
        poNumber: dto.poNumber || null,
        qrCodePayload,
      },
      include: {
        custodianStaff: true,
      },
    });

    // Optional Double-Entry GL Journal Posting on Capital Acquisition
    if (dto.postProcurementGl && purchasePrice > 0) {
      const assetAccountInfo = this.getCategoryAssetAccount(dto.category);
      const fixedAssetAcc = await this.ensureAccount(
        user.schoolId,
        assetAccountInfo.code,
        assetAccountInfo.name,
        'ASSET'
      );
      const cashAcc = await this.ensureAccount(
        user.schoolId,
        '1010-CASH',
        'Cash in Hand (Operational Vault)',
        'ASSET'
      );

      await this.prisma.journalEntry.create({
        data: {
          schoolId: user.schoolId,
          campusId: dto.campusId,
          entryDate: new Date(dto.purchaseDate),
          reference: `ASSET-PROC:${assetTag}`,
          description: `Capital procurement of ${asset.name} (${assetTag})`,
          isPosted: true,
          postedAt: new Date(),
          lines: {
            create: [
              {
                accountId: fixedAssetAcc.id,
                debitPaisa: BigInt(purchasePrice),
                creditPaisa: BigInt(0),
                memo: `Capitalized asset acquisition ${assetTag}`,
              },
              {
                accountId: cashAcc.id,
                debitPaisa: BigInt(0),
                creditPaisa: BigInt(purchasePrice),
                memo: `Disbursement from cash vault for ${assetTag}`,
              },
            ],
          },
        },
      });

      this.logger.log(`Posted capital procurement journal entry for ${assetTag}: Rs. ${purchasePrice / 100}`);
    }

    this.logger.log(`Asset registered: tag=${asset.assetTag}, name="${asset.name}", room="${asset.roomName}"`);

    return {
      id: asset.id,
      assetTag: asset.assetTag,
      name: asset.name,
      category: asset.category as unknown as AssetCategory,
      condition: asset.condition as unknown as AssetCondition,
      status: asset.status as unknown as AssetStatus,
      campusId: asset.campusId,
      roomName: asset.roomName,
      custodianStaffId: asset.custodianStaffId,
      custodianName: asset.custodianStaff?.fullName || null,
      serialNumber: asset.serialNumber,
      makeModel: asset.makeModel,
      purchaseDate: asset.purchaseDate,
      purchasePricePaisa: purchasePrice,
      lifespanYears: asset.lifespanYears,
      salvageValuePaisa: salvageValue,
      accumulatedDepreciationPaisa: 0,
      netBookValuePaisa: purchasePrice,
      lastAuditedAt: asset.lastAuditedAt,
      vendorName: asset.vendorName,
      invoiceNumber: asset.invoiceNumber,
      poNumber: asset.poNumber,
      qrCodePayload: asset.qrCodePayload,
      createdAt: asset.createdAt,
      updatedAt: asset.updatedAt,
    };
  }

  /**
   * Transfers an asset to a new room, campus, or custodian with audit trail
   */
  async transferAsset(user: UserContext, assetId: string, dto: TransferAssetDto): Promise<AssetTransferRecordDto> {
    const asset = await this.prisma.asset.findUnique({
      where: { id: assetId },
    });
    if (!asset || asset.schoolId !== user.schoolId) {
      throw new NotFoundException(`Asset with ID ${assetId} not found`);
    }

    const fromCampusId = asset.campusId;
    const toCampusId = dto.targetCampusId || asset.campusId;
    const fromRoomName = asset.roomName;
    const toRoomName = dto.targetRoomName;
    const fromCustodianStaffId = asset.custodianStaffId;
    const toCustodianStaffId = dto.targetCustodianStaffId !== undefined ? dto.targetCustodianStaffId : asset.custodianStaffId;

    const [transfer] = await this.prisma.$transaction([
      this.prisma.assetTransfer.create({
        data: {
          assetId: asset.id,
          fromCampusId,
          toCampusId,
          fromRoomName,
          toRoomName,
          fromCustodianStaffId,
          toCustodianStaffId,
          transferredByUserId: user.userId,
          reason: dto.reason,
        },
      }),
      this.prisma.asset.update({
        where: { id: asset.id },
        data: {
          campusId: toCampusId,
          roomName: toRoomName,
          custodianStaffId: toCustodianStaffId,
          status: AssetStatus.IN_SERVICE as any,
        },
      }),
    ]);

    this.logger.log(`Asset ${asset.assetTag} transferred from "${fromRoomName}" to "${toRoomName}" (Reason: ${dto.reason})`);

    return {
      id: transfer.id,
      assetId: transfer.assetId,
      assetTag: asset.assetTag,
      fromCampusId: transfer.fromCampusId,
      toCampusId: transfer.toCampusId,
      fromRoomName: transfer.fromRoomName,
      toRoomName: transfer.toRoomName,
      fromCustodianStaffId: transfer.fromCustodianStaffId,
      toCustodianStaffId: transfer.toCustodianStaffId,
      transferredByUserId: transfer.transferredByUserId,
      reason: transfer.reason,
      transferredAt: transfer.transferredAt,
    };
  }

  /**
   * Logs an asset repair / maintenance event with optional General Ledger expense posting
   */
  async logMaintenance(user: UserContext, assetId: string, dto: LogMaintenanceDto): Promise<AssetMaintenanceRecordDto> {
    const asset = await this.prisma.asset.findUnique({
      where: { id: assetId },
    });
    if (!asset || asset.schoolId !== user.schoolId) {
      throw new NotFoundException(`Asset with ID ${assetId} not found`);
    }

    const costPaisa = Math.round(dto.costPaisa);
    let journalEntryId: string | null = null;

    if (dto.postGlEntry && costPaisa > 0) {
      const repairsExpAcc = await this.ensureAccount(
        user.schoolId,
        '5050-REPAIRS-MAINT',
        'Repairs & Maintenance Expense',
        'EXPENSE'
      );
      const cashAcc = await this.ensureAccount(
        user.schoolId,
        '1010-CASH',
        'Cash in Hand (Operational Vault)',
        'ASSET'
      );

      const journal = await this.prisma.journalEntry.create({
        data: {
          schoolId: user.schoolId,
          campusId: asset.campusId,
          entryDate: new Date(dto.maintenanceDate),
          reference: `ASSET-MAINT:${asset.assetTag}`,
          description: `Repairs/maintenance for ${asset.name} (${asset.assetTag}): ${dto.description}`,
          isPosted: true,
          postedAt: new Date(),
          lines: {
            create: [
              {
                accountId: repairsExpAcc.id,
                debitPaisa: BigInt(costPaisa),
                creditPaisa: BigInt(0),
                memo: `Repair expense for ${asset.assetTag}`,
              },
              {
                accountId: cashAcc.id,
                debitPaisa: BigInt(0),
                creditPaisa: BigInt(costPaisa),
                memo: `Cash disbursement for ${asset.assetTag} repair`,
              },
            ],
          },
        },
      });
      journalEntryId = journal.id;
    }

    const record = await this.prisma.assetMaintenance.create({
      data: {
        assetId: asset.id,
        description: dto.description,
        maintenanceType: dto.maintenanceType,
        vendorName: dto.vendorName || null,
        costPaisa: BigInt(costPaisa),
        maintenanceDate: new Date(dto.maintenanceDate),
        nextScheduledDate: dto.nextScheduledDate ? new Date(dto.nextScheduledDate) : null,
        isPostedToLedger: Boolean(journalEntryId),
        journalEntryId,
      },
    });

    // Restore condition to GOOD if previously damaged
    if (asset.condition === 'DAMAGED' || asset.condition === 'NEEDS_REPAIR') {
      await this.prisma.asset.update({
        where: { id: asset.id },
        data: { condition: 'GOOD', status: 'IN_SERVICE' },
      });
    }

    this.logger.log(`Maintenance logged for ${asset.assetTag}: type=${dto.maintenanceType}, cost=Rs.${costPaisa / 100}`);

    return {
      id: record.id,
      assetId: record.assetId,
      assetTag: asset.assetTag,
      description: record.description,
      maintenanceType: record.maintenanceType,
      vendorName: record.vendorName,
      costPaisa: Number(record.costPaisa),
      maintenanceDate: record.maintenanceDate,
      nextScheduledDate: record.nextScheduledDate,
      journalEntryId: record.journalEntryId,
      createdAt: record.createdAt,
    };
  }

  /**
   * Deterministic Straight-Line Monthly Depreciation Run
   *
   * Formula:
   * Annual Depreciation = (Purchase Price - Salvage Value) / Lifespan Years
   * Monthly Depreciation = Annual Depreciation / 12
   *
   * Balancing Double-Entry Ledger Entry:
   * Debit: 5040-DEPRECIATION-EXP (Expense increases)
   * Credit: 1590-ACCUM-DEPRECIATION (Contra-asset increases)
   * Invariant: Total Debits == Total Credits.
   */
  async calculateAndRunDepreciation(user: UserContext, dto: RunDepreciationDto): Promise<DepreciationCalculationResultDto> {
    const fiscalPeriod = `${dto.fiscalYear}-${String(dto.fiscalMonth).padStart(2, '0')}`;

    const assets = await this.prisma.asset.findMany({
      where: {
        schoolId: user.schoolId,
        campusId: dto.campusId,
        status: { in: ['IN_SERVICE', 'IN_MAINTENANCE'] },
      },
    });

    const items: DepreciationCalculationResultDto['items'] = [];
    let totalMonthlyDepreciationPaisa = 0;

    for (const a of assets) {
      const purchasePrice = Number(a.purchasePricePaisa);
      const salvageValue = Number(a.salvageValuePaisa);
      const currentAccum = Number(a.accumulatedDepreciationPaisa);
      const lifespanYears = Math.max(1, a.lifespanYears);

      // Total depreciable amount
      const totalDepreciable = Math.max(0, purchasePrice - salvageValue);
      // Annual straight-line amount
      const annualDepreciation = Math.floor(totalDepreciable / lifespanYears);
      // Monthly straight-line amount
      const monthlyDepreciation = Math.floor(annualDepreciation / 12);

      // Remaining un-depreciated capacity before hitting salvage value
      const remainingDepreciable = Math.max(0, totalDepreciable - currentAccum);
      const actualMonthlyDepreciation = Math.min(monthlyDepreciation, remainingDepreciable);

      if (actualMonthlyDepreciation > 0) {
        const newAccum = currentAccum + actualMonthlyDepreciation;
        const newNetBookValue = Math.max(0, purchasePrice - newAccum);

        await this.prisma.asset.update({
          where: { id: a.id },
          data: {
            accumulatedDepreciationPaisa: BigInt(newAccum),
          },
        });

        totalMonthlyDepreciationPaisa += actualMonthlyDepreciation;

        items.push({
          assetId: a.id,
          assetTag: a.assetTag,
          assetName: a.name,
          monthlyDepreciationPaisa: actualMonthlyDepreciation,
          newAccumulatedDepreciationPaisa: newAccum,
          newNetBookValuePaisa: newNetBookValue,
        });
      }
    }

    let journalEntryId: string | undefined;

    // Post Balanced Journal Entry if depreciation occurred
    if (totalMonthlyDepreciationPaisa > 0) {
      const depExpAcc = await this.ensureAccount(
        user.schoolId,
        '5040-DEPRECIATION-EXP',
        'Fixed Asset Depreciation Expense',
        'EXPENSE'
      );
      const accumDepAcc = await this.ensureAccount(
        user.schoolId,
        '1590-ACCUM-DEPRECIATION',
        'Accumulated Depreciation (Contra-Asset)',
        'ASSET'
      );

      const journal = await this.prisma.journalEntry.create({
        data: {
          schoolId: user.schoolId,
          campusId: dto.campusId,
          entryDate: new Date(),
          reference: `DEP-RUN:${fiscalPeriod}:${dto.campusId.slice(0, 8)}`,
          description: `Straight-Line Monthly Depreciation for period ${fiscalPeriod} across ${items.length} assets`,
          isPosted: true,
          postedAt: new Date(),
          lines: {
            create: [
              {
                accountId: depExpAcc.id,
                debitPaisa: BigInt(totalMonthlyDepreciationPaisa),
                creditPaisa: BigInt(0),
                memo: `Depreciation expense for ${fiscalPeriod}`,
              },
              {
                accountId: accumDepAcc.id,
                debitPaisa: BigInt(0),
                creditPaisa: BigInt(totalMonthlyDepreciationPaisa),
                memo: `Accumulated depreciation contra-asset for ${fiscalPeriod}`,
              },
            ],
          },
        },
      });

      journalEntryId = journal.id;
      this.logger.log(`Depreciation run complete for ${fiscalPeriod}: Total Paisa = ${totalMonthlyDepreciationPaisa}, journal=${journal.id}`);
    }

    return {
      fiscalPeriod,
      assetsProcessedCount: items.length,
      totalMonthlyDepreciationPaisa,
      journalEntryId,
      items,
    };
  }

  /**
   * Records a physical room audit and flags missing/damaged assets
   */
  async recordRoomAudit(user: UserContext, dto: RecordAuditDto): Promise<AssetAuditRecordDto> {
    const auditorStaff = await this.prisma.staffProfile.findUnique({
      where: { id: dto.auditorStaffId },
    });
    if (!auditorStaff) {
      throw new NotFoundException(`Auditor staff with ID ${dto.auditorStaffId} not found`);
    }

    // Get all assets recorded in this room
    const recordedAssets = await this.prisma.asset.findMany({
      where: {
        schoolId: user.schoolId,
        campusId: dto.campusId,
        roomName: dto.roomName,
      },
    });

    const auditedTagSet = new Set(dto.auditedAssetTags.map((t) => t.assetTag));
    let damagedCount = 0;
    const now = new Date();

    // Update verified assets
    for (const auditTag of dto.auditedAssetTags) {
      const existing = recordedAssets.find((a) => a.assetTag === auditTag.assetTag);
      if (existing) {
        if (auditTag.condition === AssetCondition.DAMAGED || auditTag.condition === AssetCondition.NEEDS_REPAIR) {
          damagedCount++;
        }
        await this.prisma.asset.update({
          where: { id: existing.id },
          data: {
            condition: auditTag.condition as any,
            status: auditTag.status as any,
            lastAuditedAt: now,
          },
        });
      }
    }

    // Flag assets recorded in the room but NOT seen during the audit
    const missingAssets = recordedAssets.filter((a) => !auditedTagSet.has(a.assetTag));
    for (const missing of missingAssets) {
      await this.prisma.asset.update({
        where: { id: missing.id },
        data: {
          status: 'AUDIT_MISSING',
          lastAuditedAt: now,
        },
      });
    }

    const auditRecord = await this.prisma.assetAudit.create({
      data: {
        schoolId: user.schoolId,
        campusId: dto.campusId,
        roomName: dto.roomName,
        auditorStaffId: dto.auditorStaffId,
        auditDate: now,
        totalAssetsRecorded: recordedAssets.length,
        totalAssetsVerified: dto.auditedAssetTags.length,
        missingAssetsCount: missingAssets.length,
        damagedAssetsCount: damagedCount,
        notes: dto.notes || null,
      },
    });

    this.logger.log(`Room audit recorded for "${dto.roomName}": recorded=${recordedAssets.length}, verified=${dto.auditedAssetTags.length}, missing=${missingAssets.length}, damaged=${damagedCount}`);

    return {
      id: auditRecord.id,
      campusId: auditRecord.campusId,
      roomName: auditRecord.roomName,
      auditorStaffId: auditRecord.auditorStaffId,
      auditorName: auditorStaff.fullName,
      auditDate: auditRecord.auditDate,
      totalAssetsRecorded: auditRecord.totalAssetsRecorded,
      totalAssetsVerified: auditRecord.totalAssetsVerified,
      missingAssetsCount: auditRecord.missingAssetsCount,
      damagedAssetsCount: auditRecord.damagedAssetsCount,
      notes: auditRecord.notes,
      createdAt: auditRecord.createdAt,
    };
  }

  /**
   * Lists historical asset transfers
   */
  async listTransfers(user: UserContext, assetId?: string): Promise<AssetTransferRecordDto[]> {
    const where: any = {};
    if (assetId) {
      where.assetId = assetId;
    } else {
      where.asset = { schoolId: user.schoolId };
    }

    const transfers = await this.prisma.assetTransfer.findMany({
      where,
      orderBy: { transferredAt: 'desc' },
      include: { asset: true },
    });

    return transfers.map((t) => ({
      id: t.id,
      assetId: t.assetId,
      assetTag: t.asset.assetTag,
      fromCampusId: t.fromCampusId,
      toCampusId: t.toCampusId,
      fromRoomName: t.fromRoomName,
      toRoomName: t.toRoomName,
      fromCustodianStaffId: t.fromCustodianStaffId,
      toCustodianStaffId: t.toCustodianStaffId,
      transferredByUserId: t.transferredByUserId,
      reason: t.reason,
      transferredAt: t.transferredAt,
    }));
  }

  /**
   * Lists maintenance and repair logs
   */
  async listMaintenanceLogs(user: UserContext, assetId?: string): Promise<AssetMaintenanceRecordDto[]> {
    const where: any = {};
    if (assetId) {
      where.assetId = assetId;
    } else {
      where.asset = { schoolId: user.schoolId };
    }

    const logs = await this.prisma.assetMaintenance.findMany({
      where,
      orderBy: { maintenanceDate: 'desc' },
      include: { asset: true },
    });

    return logs.map((m) => ({
      id: m.id,
      assetId: m.assetId,
      assetTag: m.asset.assetTag,
      description: m.description,
      maintenanceType: m.maintenanceType,
      vendorName: m.vendorName,
      costPaisa: Number(m.costPaisa),
      maintenanceDate: m.maintenanceDate,
      nextScheduledDate: m.nextScheduledDate,
      journalEntryId: m.journalEntryId,
      createdAt: m.createdAt,
    }));
  }

  /**
   * Lists historical physical room audits
   */
  async listAudits(user: UserContext, campusId?: string): Promise<AssetAuditRecordDto[]> {
    const where: any = { schoolId: user.schoolId };
    if (campusId) where.campusId = campusId;

    const audits = await this.prisma.assetAudit.findMany({
      where,
      orderBy: { auditDate: 'desc' },
    });

    // Populate auditor names
    const staffIds = audits.map((a) => a.auditorStaffId);
    const staffMembers = await this.prisma.staffProfile.findMany({
      where: { id: { in: staffIds } },
    });
    const staffMap = new Map(staffMembers.map((s) => [s.id, s.fullName]));

    return audits.map((a) => ({
      id: a.id,
      campusId: a.campusId,
      roomName: a.roomName,
      auditorStaffId: a.auditorStaffId,
      auditorName: staffMap.get(a.auditorStaffId) || 'Staff Member',
      auditDate: a.auditDate,
      totalAssetsRecorded: a.totalAssetsRecorded,
      totalAssetsVerified: a.totalAssetsVerified,
      missingAssetsCount: a.missingAssetsCount,
      damagedAssetsCount: a.damagedAssetsCount,
      notes: a.notes,
      createdAt: a.createdAt,
    }));
  }
}
