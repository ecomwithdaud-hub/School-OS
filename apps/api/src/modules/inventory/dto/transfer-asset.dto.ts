import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class TransferAssetDto {
  @IsString()
  @IsNotEmpty()
  targetRoomName!: string;

  @IsOptional()
  @IsString()
  targetCampusId?: string;

  @IsOptional()
  @IsString()
  targetCustodianStaffId?: string;

  @IsString()
  @IsNotEmpty()
  reason!: string;
}
