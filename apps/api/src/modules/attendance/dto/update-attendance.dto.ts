import { ApiProperty } from '@nestjs/swagger';
import { StudentAttendanceStatus } from '@school-os/shared-types';

export class OverrideAttendanceDto {
  @ApiProperty({ example: 'PRESENT', enum: ['PRESENT', 'ABSENT', 'LATE', 'LEAVE'] })
  status!: StudentAttendanceStatus;

  @ApiProperty({ example: 'Parent called: student arrived late due to medical appointment', description: 'Mandatory reason for audit trail' })
  overrideReason!: string;
}
