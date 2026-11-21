import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { UserContext } from '@school-os/rbac';
import { AssetCategory, AssetCondition, AssetStatus } from '@school-os/shared-types';

describe('InventoryService (Sprint 14 Campus Inventory, Fixed Assets & Depreciation)', () => {
  let service: InventoryService;
  let mockPrisma: any;

  const mockUser: UserContext = {
    userId: 'u-estate-1',
    schoolId: 'sch-demo',
    roles: [
      {
        role: 'ESTATE_MANAGER' as any,
        campusScope: 'BOTH' as any,
      },
    ],
  };

  beforeEach(() => {
    mockPrisma = {
      schoolSettings: {
        findUnique: vi.fn().mockResolvedValue({ schoolCode: 'DEMO' }),
      },
      campus: {
        findUnique: vi.fn(),
      },
      asset: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        count: vi.fn(),
      },
      assetTransfer: {
        create: vi.fn(),
        findMany: vi.fn(),
      },
      assetMaintenance: {
        create: vi.fn(),
        findMany: vi.fn(),
      },
      assetAudit: {
        create: vi.fn(),
        findMany: vi.fn(),
      },
      staffProfile: {
        findUnique: vi.fn(),
        findMany: vi.fn(),
      },
      chartOfAccount: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
      journalEntry: {
        create: vi.fn(),
      },
      $transaction: vi.fn(async (callbackOrPromises) => {
        if (Array.isArray(callbackOrPromises)) {
          return Promise.all(callbackOrPromises);
        }
        return callbackOrPromises(mockPrisma);
      }),
    };

    service = new InventoryService(mockPrisma);
  });

  describe('Asset Registration & Capitalization', () => {
    it('should register a new IT asset with auto-minted sequence tag and QR payload', async () => {
      mockPrisma.campus.findUnique.mockResolvedValue({
        id: 'c-boys',
        code: 'BOYS',
        name: 'Boys Campus',
      });
      mockPrisma.asset.count.mockResolvedValue(41); // Next tag is 42

      mockPrisma.asset.create.mockImplementation((args: any) => ({
        id: 'ast-101',
        ...args.data,
        createdAt: new Date(),
        updatedAt: new Date(),
        custodianStaff: null,
      }));

      const res = await service.createAsset(mockUser, {
        campusId: 'c-boys',
        name: 'Core i7 Workstation (Lab 1)',
        category: AssetCategory.IT_EQUIPMENT,
        condition: AssetCondition.EXCELLENT,
        roomName: 'Computer Lab 1',
        purchaseDate: '2026-11-20',
        purchasePricePaisa: 8500000, // Rs. 85,000
        lifespanYears: 5,
        salvageValuePaisa: 500000, // Rs. 5,000
      });

      expect(res.assetTag).toBe('DEMO-BC-IT-0042');
      expect(res.name).toBe('Core i7 Workstation (Lab 1)');
      expect(res.purchasePricePaisa).toBe(8500000);
      expect(res.netBookValuePaisa).toBe(8500000);
      expect(res.accumulatedDepreciationPaisa).toBe(0);
      expect(JSON.parse(res.qrCodePayload).tag).toBe('DEMO-BC-IT-0042');
    });

    it('should post balanced double-entry GL journal entry when postProcurementGl is true', async () => {
      mockPrisma.campus.findUnique.mockResolvedValue({
        id: 'c-boys',
        code: 'BOYS',
        name: 'Boys Campus',
      });
      mockPrisma.asset.count.mockResolvedValue(9);

      mockPrisma.asset.create.mockImplementation((args: any) => ({
        id: 'ast-sci-1',
        ...args.data,
        createdAt: new Date(),
        updatedAt: new Date(),
        custodianStaff: null,
      }));

      mockPrisma.chartOfAccount.findUnique
        .mockResolvedValueOnce({ id: 'acc-lab-eq', accountCode: '1520-LAB-EQUIPMENT' })
        .mockResolvedValueOnce({ id: 'acc-cash', accountCode: '1010-CASH' });

      mockPrisma.journalEntry.create.mockResolvedValue({ id: 'je-proc-1' });

      const res = await service.createAsset(mockUser, {
        campusId: 'c-boys',
        name: 'Binocular Compound Microscope',
        category: AssetCategory.SCIENCE_LAB,
        condition: AssetCondition.EXCELLENT,
        roomName: 'Biology Lab',
        purchaseDate: '2026-11-20',
        purchasePricePaisa: 4500000, // Rs. 45,000
        lifespanYears: 7,
        postProcurementGl: true,
      });

      expect(res.assetTag).toBe('DEMO-BC-SCI-0010');
      expect(mockPrisma.journalEntry.create).toHaveBeenCalled();
      const callArgs = mockPrisma.journalEntry.create.mock.calls[0][0];
      expect(callArgs.data.lines.create).toHaveLength(2);
      expect(callArgs.data.lines.create[0].debitPaisa).toBe(BigInt(4500000));
      expect(callArgs.data.lines.create[1].creditPaisa).toBe(BigInt(4500000));
    });
  });

  describe('Asset Transfers & Custody', () => {
    it('should transfer asset from one room to another and record transfer log', async () => {
      mockPrisma.asset.findUnique.mockResolvedValue({
        id: 'ast-desk-1',
        schoolId: 'sch-demo',
        campusId: 'c-boys',
        assetTag: 'DEMO-BC-FURN-0110',
        roomName: 'Room 12 - Grade 9-A',
        custodianStaffId: null,
      });

      mockPrisma.assetTransfer.create.mockResolvedValue({
        id: 'trf-1',
        assetId: 'ast-desk-1',
        fromCampusId: 'c-boys',
        toCampusId: 'c-boys',
        fromRoomName: 'Room 12 - Grade 9-A',
        toRoomName: 'Room 14 - Grade 10-B',
        fromCustodianStaffId: null,
        toCustodianStaffId: null,
        transferredByUserId: 'u-estate-1',
        reason: 'Shifted desks for examination setup',
        transferredAt: new Date(),
      });

      mockPrisma.asset.update.mockResolvedValue({ id: 'ast-desk-1' });

      const res = await service.transferAsset(mockUser, 'ast-desk-1', {
        targetRoomName: 'Room 14 - Grade 10-B',
        reason: 'Shifted desks for examination setup',
      });

      expect(res.fromRoomName).toBe('Room 12 - Grade 9-A');
      expect(res.toRoomName).toBe('Room 14 - Grade 10-B');
      expect(mockPrisma.asset.update).toHaveBeenCalledWith({
        where: { id: 'ast-desk-1' },
        data: expect.objectContaining({
          roomName: 'Room 14 - Grade 10-B',
        }),
      });
    });
  });

  describe('Maintenance & Repairs', () => {
    it('should log maintenance repair and post balanced GL journal entry', async () => {
      mockPrisma.asset.findUnique.mockResolvedValue({
        id: 'ast-ups-1',
        schoolId: 'sch-demo',
        campusId: 'c-boys',
        assetTag: 'DEMO-BC-IT-0005',
        name: '20kVA Online UPS System',
        condition: 'DAMAGED',
      });

      mockPrisma.chartOfAccount.findUnique
        .mockResolvedValueOnce({ id: 'acc-rep', accountCode: '5050-REPAIRS-MAINT' })
        .mockResolvedValueOnce({ id: 'acc-cash', accountCode: '1010-CASH' });

      mockPrisma.journalEntry.create.mockResolvedValue({ id: 'je-maint-1' });

      mockPrisma.assetMaintenance.create.mockResolvedValue({
        id: 'mnt-1',
        assetId: 'ast-ups-1',
        assetTag: 'DEMO-BC-IT-0005',
        description: 'Replaced 4 dry battery cells and calibrated inverter output',
        maintenanceType: 'REPAIR',
        vendorName: 'Falcon Power Solutions Lahore',
        costPaisa: BigInt(6500000), // Rs. 65,000
        maintenanceDate: new Date('2026-11-21'),
        nextScheduledDate: null,
        journalEntryId: 'je-maint-1',
        createdAt: new Date(),
      });

      const res = await service.logMaintenance(mockUser, 'ast-ups-1', {
        description: 'Replaced 4 dry battery cells and calibrated inverter output',
        maintenanceType: 'REPAIR',
        vendorName: 'Falcon Power Solutions Lahore',
        costPaisa: 6500000,
        maintenanceDate: '2026-11-21',
        postGlEntry: true,
      });

      expect(res.costPaisa).toBe(6500000);
      expect(res.journalEntryId).toBe('je-maint-1');
      expect(mockPrisma.journalEntry.create).toHaveBeenCalled();
      const call = mockPrisma.journalEntry.create.mock.calls[0][0];
      expect(call.data.lines.create[0].debitPaisa).toBe(BigInt(6500000));
      expect(call.data.lines.create[1].creditPaisa).toBe(BigInt(6500000));
      // Condition restored to GOOD
      expect(mockPrisma.asset.update).toHaveBeenCalledWith({
        where: { id: 'ast-ups-1' },
        data: { condition: 'GOOD', status: 'IN_SERVICE' },
      });
    });
  });

  describe('Straight-Line Monthly Depreciation Engine', () => {
    it('should calculate monthly straight-line depreciation and post balanced GL entry', async () => {
      // 2 assets in Boys Campus:
      // Asset 1: Price = 120,000 PKR (12,000,000 Paisa), Salvage = 0, Lifespan = 5 years -> Annual = 2,400,000 -> Monthly = 200,000 Paisa
      // Asset 2: Price = 60,000 PKR (6,000,000 Paisa), Salvage = 6,000 PKR (600,000 Paisa), Lifespan = 3 years -> Annual = 1,800,000 -> Monthly = 150,000 Paisa
      mockPrisma.asset.findMany.mockResolvedValue([
        {
          id: 'ast-pc-1',
          assetTag: 'DEMO-BC-IT-0001',
          name: 'Staff Room Desktop PC',
          purchasePricePaisa: BigInt(12000000),
          salvageValuePaisa: BigInt(0),
          accumulatedDepreciationPaisa: BigInt(0),
          lifespanYears: 5,
        },
        {
          id: 'ast-prj-1',
          assetTag: 'DEMO-BC-IT-0002',
          name: 'Multimedia Projector',
          purchasePricePaisa: BigInt(6000000),
          salvageValuePaisa: BigInt(600000),
          accumulatedDepreciationPaisa: BigInt(0),
          lifespanYears: 3,
        },
      ]);

      mockPrisma.chartOfAccount.findUnique
        .mockResolvedValueOnce({ id: 'acc-dep-exp', accountCode: '5040-DEPRECIATION-EXP' })
        .mockResolvedValueOnce({ id: 'acc-accum-dep', accountCode: '1590-ACCUM-DEPRECIATION' });

      mockPrisma.journalEntry.create.mockResolvedValue({ id: 'je-dep-nov' });
      mockPrisma.asset.update.mockResolvedValue({});

      const res = await service.calculateAndRunDepreciation(mockUser, {
        campusId: 'c-boys',
        fiscalYear: 2026,
        fiscalMonth: 11,
      });

      expect(res.fiscalPeriod).toBe('2026-11');
      expect(res.assetsProcessedCount).toBe(2);
      // Asset 1: 200,000 Paisa (Rs. 2,000)
      // Asset 2: (6,000,000 - 600,000)/3/12 = 5,400,000 / 36 = 150,000 Paisa (Rs. 1,500)
      // Total = 350,000 Paisa (Rs. 3,500)
      expect(res.totalMonthlyDepreciationPaisa).toBe(350000);
      expect(res.journalEntryId).toBe('je-dep-nov');

      // Verify GL debits == credits
      const call = mockPrisma.journalEntry.create.mock.calls[0][0];
      expect(call.data.lines.create[0].debitPaisa).toBe(BigInt(350000));
      expect(call.data.lines.create[1].creditPaisa).toBe(BigInt(350000));
    });
  });

  describe('Physical Room Audit', () => {
    it('should audit room, flag verified items, and mark missing items as AUDIT_MISSING', async () => {
      mockPrisma.staffProfile.findUnique.mockResolvedValue({
        id: 'st-audit-1',
        fullName: 'Muhammad Usman (Estate Incharge)',
      });

      // 3 assets recorded in Computer Lab 1
      mockPrisma.asset.findMany.mockResolvedValue([
        { id: 'a1', assetTag: 'DEMO-BC-IT-0001', roomName: 'Computer Lab 1' },
        { id: 'a2', assetTag: 'DEMO-BC-IT-0002', roomName: 'Computer Lab 1' },
        { id: 'a3', assetTag: 'DEMO-BC-IT-0003', roomName: 'Computer Lab 1' },
      ]);

      mockPrisma.assetAudit.create.mockImplementation((args: any) => ({
        id: 'aud-1',
        ...args.data,
      }));

      // Auditor scans a1 (GOOD) and a2 (DAMAGED); a3 is missing!
      const res = await service.recordRoomAudit(mockUser, {
        campusId: 'c-boys',
        roomName: 'Computer Lab 1',
        auditorStaffId: 'st-audit-1',
        auditedAssetTags: [
          { assetTag: 'DEMO-BC-IT-0001', condition: AssetCondition.GOOD, status: AssetStatus.IN_SERVICE },
          { assetTag: 'DEMO-BC-IT-0002', condition: AssetCondition.DAMAGED, status: AssetStatus.IN_MAINTENANCE },
        ],
        notes: 'Annual pre-winter room physical audit',
      });

      expect(res.totalAssetsRecorded).toBe(3);
      expect(res.totalAssetsVerified).toBe(2);
      expect(res.missingAssetsCount).toBe(1);
      expect(res.damagedAssetsCount).toBe(1);

      // Verify a3 marked as AUDIT_MISSING
      expect(mockPrisma.asset.update).toHaveBeenCalledWith({
        where: { id: 'a3' },
        data: expect.objectContaining({
          status: 'AUDIT_MISSING',
        }),
      });
    });
  });
});
