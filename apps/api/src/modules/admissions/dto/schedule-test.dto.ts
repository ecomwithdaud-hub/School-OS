import { IsNotEmpty, IsString } from 'class-validator';

export class ScheduleTestDto {
  @IsString()
  @IsNotEmpty()
  testDate!: string; // YYYY-MM-DD

  @IsString()
  @IsNotEmpty()
  testRoom!: string; // e.g. "Hall A - Main Auditorium"
}
