import { ApiProperty } from '@nestjs/swagger';

export class IssueBusPassDto {
  @ApiProperty({ example: 'student-uuid-1' })
  studentId!: string;

  @ApiProperty({ example: 'route-uuid-1' })
  routeId!: string;

  @ApiProperty({ example: 'stop-uuid-1' })
  stopId!: string;

  @ApiProperty({ example: '+923001234567', description: 'Guardian emergency phone number' })
  emergencyContact!: string;

  @ApiProperty({ example: '2027-03-31', description: 'Academic term validity date' })
  validUntil!: string;
}
