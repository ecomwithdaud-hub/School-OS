import { ApiProperty } from '@nestjs/swagger';
import { TripType } from '@school-os/shared-types';

export class TripManifestStudentItemDto {
  @ApiProperty({ example: 'student-uuid-1' })
  studentId!: string;

  @ApiProperty({ example: true, description: 'True if student boarded, False if absent' })
  boarded!: boolean;
}

export class MarkTripManifestDto {
  @ApiProperty({ example: 'route-uuid-1' })
  routeId!: string;

  @ApiProperty({ example: '2026-11-21', description: 'Date of trip YYYY-MM-DD' })
  tripDate!: string;

  @ApiProperty({ example: 'MORNING_PICKUP', enum: ['MORNING_PICKUP', 'AFTERNOON_DROPOFF'] })
  tripType!: TripType;

  @ApiProperty({ type: [TripManifestStudentItemDto] })
  records!: TripManifestStudentItemDto[];
}
