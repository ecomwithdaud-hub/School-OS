import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { AssetCategory, AssetCondition } from '@school-os/shared-types';

export class CreateAssetDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsEnum(AssetCategory)
  category!: AssetCategory;

  @IsOptional()
  @IsEnum(AssetCondition)
  condition?: AssetCondition;

  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  roomName!: string;

  @IsOptional()
  @IsString()
  custodianStaffId?: string;

  @IsOptional()
  @IsString()
  serialNumber?: string;

  @IsOptional()
  @IsString()
  makeModel?: string;

  @IsString()
  @IsNotEmpty()
  purchaseDate!: string; // YYYY-MM-DD

  @IsNumber()
  @Min(0)
  purchasePricePaisa!: number; // Integer Paisa

  @IsNumber()
  @Min(1)
  lifespanYears!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  salvageValuePaisa?: number;

  @IsOptional()
  @IsString()
  vendorName?: string;

  @IsOptional()
  @IsString()
  invoiceNumber?: string;

  @IsOptional()
  @IsString()
  poNumber?: string;

  @IsOptional()
  postProcurementGl?: boolean;
}
