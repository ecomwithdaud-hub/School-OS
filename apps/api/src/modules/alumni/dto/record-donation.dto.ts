import { IsEmail, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';
import { EndowmentFundType, DonationPaymentMethod } from '@school-os/shared-types';

export class RecordDonationDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  donorName!: string;

  @IsOptional()
  @IsString()
  donorAlumniId?: string;

  @IsOptional()
  @IsEmail()
  donorEmail?: string;

  @IsOptional()
  @IsString()
  donorPhone?: string;

  @IsOptional()
  @IsInt()
  @Min(1980)
  @Max(2035)
  matricBatchYear?: number;

  @IsEnum(EndowmentFundType)
  @IsNotEmpty()
  fundType!: EndowmentFundType;

  @IsInt()
  @Min(10000) // Minimum Rs. 100
  amountPaisa!: number;

  @IsEnum(DonationPaymentMethod)
  @IsNotEmpty()
  paymentMethod!: DonationPaymentMethod;

  @IsString()
  @IsNotEmpty()
  transactionReference!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
