import { IsNotEmpty, IsString } from 'class-validator';

export class GenerateMessBillDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  billingMonth!: string; // "2026-11"
}
