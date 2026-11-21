import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class LogMaintenanceDto {
  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsString()
  @IsIn(['REPAIR', 'PREVENTATIVE', 'SERVICING', 'CALIBRATION'])
  maintenanceType!: 'REPAIR' | 'PREVENTATIVE' | 'SERVICING' | 'CALIBRATION';

  @IsOptional()
  @IsString()
  vendorName?: string;

  @IsNumber()
  @Min(0)
  costPaisa!: number; // Integer Paisa

  @IsString()
  @IsNotEmpty()
  maintenanceDate!: string; // YYYY-MM-DD

  @IsOptional()
  @IsString()
  nextScheduledDate?: string; // YYYY-MM-DD

  @IsOptional()
  postGlEntry?: boolean;
}
