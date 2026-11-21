import { IsArray, IsEnum, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { AssetCondition, AssetStatus } from '@school-os/shared-types';

export class AuditedAssetTagDto {
  @IsString()
  @IsNotEmpty()
  assetTag!: string;

  @IsEnum(AssetCondition)
  condition!: AssetCondition;

  @IsEnum(AssetStatus)
  status!: AssetStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class RecordAuditDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  roomName!: string;

  @IsString()
  @IsNotEmpty()
  auditorStaffId!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AuditedAssetTagDto)
  auditedAssetTags!: AuditedAssetTagDto[];

  @IsOptional()
  @IsString()
  notes?: string;
}
