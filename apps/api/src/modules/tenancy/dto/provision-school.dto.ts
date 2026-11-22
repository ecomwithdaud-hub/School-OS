import { IsNotEmpty, IsString, IsOptional, IsObject } from 'class-validator';

export class ProvisionSchoolDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  code!: string; // e.g. "DEMO2"

  @IsOptional()
  @IsString()
  nameUrdu?: string;

  @IsOptional()
  @IsString()
  currency?: string; // Default: PKR

  @IsOptional()
  @IsString()
  timezone?: string; // Default: Asia/Karachi

  @IsOptional()
  @IsObject()
  brandingConfig?: {
    primaryColor?: string;
    secondaryColor?: string;
    logoUrl?: string;
    motto?: string;
  };
}
