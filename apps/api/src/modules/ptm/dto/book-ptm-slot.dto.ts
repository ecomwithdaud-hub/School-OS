import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class BookPtmSlotDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  slotId!: string;

  @IsString()
  @IsNotEmpty()
  parentId!: string;

  @IsString()
  @IsNotEmpty()
  parentName!: string;

  @IsString()
  @IsNotEmpty()
  studentId!: string;

  @IsString()
  @IsNotEmpty()
  studentName!: string;

  @IsOptional()
  @IsString()
  meetingNotes?: string;
}
