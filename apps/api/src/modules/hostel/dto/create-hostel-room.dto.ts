import { IsEnum, IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';
import { HostelRoomType } from '@school-os/shared-types';

export class CreateHostelRoomDto {
  @IsString()
  @IsNotEmpty()
  campusId!: string;

  @IsString()
  @IsNotEmpty()
  hostelName!: string;

  @IsString()
  @IsNotEmpty()
  wingName!: string;

  @IsString()
  @IsNotEmpty()
  roomNumber!: string;

  @IsEnum(HostelRoomType)
  @IsNotEmpty()
  roomType!: HostelRoomType;

  @IsInt()
  @Min(1)
  @Max(8)
  totalBeds!: number;
}
