export enum AssetCategory {
  CLASSROOM_FURNITURE = 'CLASSROOM_FURNITURE', // Dual desks, podiums, whiteboards, pinboards, ceiling fans
  IT_EQUIPMENT = 'IT_EQUIPMENT', // Workstations, monitors, UPS, networking racks, multimedia projectors
  SCIENCE_LAB = 'SCIENCE_LAB', // Microscopes, glassware, Bunsen burners, digital balances, fume hoods
  SPORTS_EQUIPMENT = 'SPORTS_EQUIPMENT', // Cricket kits, footballs, table tennis tables, gymnastics mats
  PLANT_FACILITIES = 'PLANT_FACILITIES', // Diesel generators, water filtration plant, solar inverters, ACs
  OFFICE_EQUIPMENT = 'OFFICE_EQUIPMENT', // Photocopiers, laser printers, steel safes, almirahs
}

export enum AssetCondition {
  EXCELLENT = 'EXCELLENT',
  GOOD = 'GOOD',
  FAIR = 'FAIR',
  NEEDS_REPAIR = 'NEEDS_REPAIR',
  DAMAGED = 'DAMAGED',
  SCRAPPED = 'SCRAPPED',
}

export enum AssetStatus {
  IN_SERVICE = 'IN_SERVICE',
  IN_MAINTENANCE = 'IN_MAINTENANCE',
  IN_TRANSIT = 'IN_TRANSIT',
  AUDIT_MISSING = 'AUDIT_MISSING',
  DISPOSED = 'DISPOSED',
}

export interface AssetDto {
  id: string;
  assetTag: string; // e.g. LCPHS-BC-IT-0042
  name: string;
  category: AssetCategory;
  condition: AssetCondition;
  status: AssetStatus;
  campusId: string;
  roomName: string;
  custodianStaffId?: string | null;
  custodianName?: string | null;
  serialNumber?: string | null;
  makeModel?: string | null;
  purchaseDate: Date | string;
  purchasePricePaisa: number; // Stored strictly in integer Paisa
  lifespanYears: number; // Stored in full years
  salvageValuePaisa: number; // Stored in integer Paisa
  accumulatedDepreciationPaisa: number; // Stored in integer Paisa
  netBookValuePaisa: number; // Stored in integer Paisa: purchasePricePaisa - accumulatedDepreciationPaisa
  lastAuditedAt?: Date | string | null;
  vendorName?: string | null;
  invoiceNumber?: string | null;
  poNumber?: string | null;
  qrCodePayload: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface CreateAssetDto {
  name: string;
  category: AssetCategory;
  condition?: AssetCondition;
  campusId: string;
  roomName: string;
  custodianStaffId?: string;
  serialNumber?: string;
  makeModel?: string;
  purchaseDate: string;
  purchasePricePaisa: number; // Integer Paisa
  lifespanYears: number;
  salvageValuePaisa?: number;
  vendorName?: string;
  invoiceNumber?: string;
  poNumber?: string;
  postProcurementGl?: boolean; // If true, posts balanced GL journal entry (Debit Asset vs Credit Cash)
}

export interface TransferAssetDto {
  targetRoomName: string;
  targetCampusId?: string;
  targetCustodianStaffId?: string;
  reason: string;
}

export interface AssetTransferRecordDto {
  id: string;
  assetId: string;
  assetTag: string;
  fromCampusId: string;
  toCampusId: string;
  fromRoomName: string;
  toRoomName: string;
  fromCustodianStaffId?: string | null;
  toCustodianStaffId?: string | null;
  transferredByUserId: string;
  reason: string;
  transferredAt: Date | string;
}

export interface LogMaintenanceDto {
  description: string;
  maintenanceType: 'REPAIR' | 'PREVENTATIVE' | 'SERVICING' | 'CALIBRATION';
  vendorName?: string;
  costPaisa: number; // Integer Paisa
  maintenanceDate: string;
  nextScheduledDate?: string;
  postGlEntry?: boolean; // If true, posts Debit 5050-REPAIRS-MAINT vs Credit 1010-CASH
}

export interface AssetMaintenanceRecordDto {
  id: string;
  assetId: string;
  assetTag: string;
  description: string;
  maintenanceType: string;
  vendorName?: string | null;
  costPaisa: number;
  maintenanceDate: Date | string;
  nextScheduledDate?: Date | string | null;
  journalEntryId?: string | null;
  createdAt: Date | string;
}

export interface RunDepreciationDto {
  campusId: string;
  fiscalYear: number;
  fiscalMonth: number; // 1 - 12
}

export interface DepreciationCalculationResultDto {
  fiscalPeriod: string; // e.g. "2026-11"
  assetsProcessedCount: number;
  totalMonthlyDepreciationPaisa: number;
  journalEntryId?: string;
  items: {
    assetId: string;
    assetTag: string;
    assetName: string;
    monthlyDepreciationPaisa: number;
    newAccumulatedDepreciationPaisa: number;
    newNetBookValuePaisa: number;
  }[];
}

export interface RecordAuditDto {
  campusId: string;
  roomName: string;
  auditorStaffId: string;
  auditedAssetTags: {
    assetTag: string;
    condition: AssetCondition;
    status: AssetStatus;
    notes?: string;
  }[];
}

export interface AssetAuditRecordDto {
  id: string;
  campusId: string;
  roomName: string;
  auditorStaffId: string;
  auditorName: string;
  auditDate: Date | string;
  totalAssetsRecorded: number;
  totalAssetsVerified: number;
  missingAssetsCount: number;
  damagedAssetsCount: number;
  notes?: string | null;
  createdAt: Date | string;
}
