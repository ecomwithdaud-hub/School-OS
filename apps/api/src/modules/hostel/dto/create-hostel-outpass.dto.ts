import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { OutpassType } from '@school-os/shared-types';

export class CreateHostelOutpassDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  studentId!: string;

  @IsString()
  @IsNotEmpty()
  studentName!: string;

  @IsString()
  @IsNotEmpty()
  roomNumber!: string;

  @IsEnum(OutpassType)
  @IsNotEmpty()
  outpassType!: OutpassType;

  @IsString()
  @IsNotEmpty()
  departureTime!: string; // ISO

  @IsString()
  @IsNotEmpty()
  expectedReturnTime!: string; // ISO

  @IsString()
  @IsNotEmpty()
  escortName!: string;

  @IsString()
  @IsNotEmpty()
  escortCnic!: string;

  @IsString()
  @IsNotEmpty()
  escortPhone!: string;

  @IsString()
  @IsNotEmpty()
  destinationAddress!: string;

  @IsString()
  @IsNotEmpty()
  reason!: string;
}
