import { ApiProperty } from '@nestjs/swagger';
import { StudentAttendanceStatus } from '@school-os/shared-types';

export class AttendanceRecordItemDto {
  @ApiProperty({ example: '11111111-1111-1111-1111-111111111111', description: 'Active enrollment UUID' })
  enrollmentId!: string;

  @ApiProperty({ example: 'PRESENT', enum: ['PRESENT', 'ABSENT', 'LATE', 'LEAVE'] })
  status!: StudentAttendanceStatus;

  @ApiProperty({ example: 'Sick leave requested', required: false })
  remarks?: string;
}

export class SubmitAttendanceDto {
  @ApiProperty({ example: '22222222-2222-2222-2222-222222222222', description: 'Class section UUID' })
  sectionId!: string;

  @ApiProperty({ example: '2026-11-21', description: 'Attendance date (YYYY-MM-DD)' })
  date!: string;

  @ApiProperty({ example: 1, description: 'Roster version snapshot number' })
  rosterVersion!: number;

  @ApiProperty({
    example: '33333333-3333-3333-3333-333333333333',
    description: 'Unique client event UUID generated offline for idempotency',
  })
  clientEventId!: string;

  @ApiProperty({ example: '2026-11-21T08:15:30.000Z', description: 'Device local timestamp' })
  deviceTimestamp!: string;

  @ApiProperty({ type: [AttendanceRecordItemDto], description: 'Explicit rows for every student in section' })
  records!: AttendanceRecordItemDto[];
}
