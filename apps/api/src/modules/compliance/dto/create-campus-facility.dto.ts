import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, IsBoolean, Min, IsArray } from 'class-validator';
import { FacilityTypeEnum } from '@prisma/client';

export class CreateCampusFacilityDto {
  @IsUUID('4')
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  nameEn!: string;

  @IsString()
  @IsNotEmpty()
  nameUr!: string;

  @IsString()
  @IsNotEmpty()
  descriptionEn!: string;

  @IsString()
  @IsNotEmpty()
  descriptionUr!: string;

  @IsEnum(FacilityTypeEnum)
  facilityType!: FacilityTypeEnum;

  @IsInt()
  @Min(1)
  capacity!: number;

  @IsBoolean()
  @IsOptional()
  safetyCertified?: boolean;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  photos?: string[];
}
