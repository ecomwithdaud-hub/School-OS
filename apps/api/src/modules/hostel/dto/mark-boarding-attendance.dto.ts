import { IsArray, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { BoardingAttendanceType, BoardingAttendanceStatus } from '@school-os/shared-types';

export class BoardingAttendanceItemDto {
  studentId!: string;
  studentName!: string;
  roomNumber!: string;
  bedLabel!: string;
  status!: BoardingAttendanceStatus;
  remarks?: string;
}

export class MarkBoardingAttendanceDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  date!: string; // YYYY-MM-DD

  @IsEnum(BoardingAttendanceType)
  @IsNotEmpty()
  checkpoint!: BoardingAttendanceType;

  @IsArray()
  records!: BoardingAttendanceItemDto[];
}
