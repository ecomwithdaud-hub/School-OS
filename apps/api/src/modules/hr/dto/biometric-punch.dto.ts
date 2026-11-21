import { ApiProperty } from '@nestjs/swagger';
import { BiometricPunchType } from '@school-os/shared-types';

export class BiometricPunchItemDto {
  @ApiProperty({ example: 'LCPHS-T-101', description: 'Employee Code or Biometric Enrollment ID' })
  employeeCode!: string;

  @ApiProperty({ example: '2026-11-21T07:25:00.000Z', description: 'Punch Timestamp ISO string' })
  timestamp!: string;

  @ApiProperty({ example: 'CHECK_IN', enum: ['CHECK_IN', 'CHECK_OUT', 'BREAK_OUT', 'BREAK_IN'] })
  punchType: BiometricPunchType = BiometricPunchType.CHECK_IN;

  @ApiProperty({ example: 'TERM-01', required: false })
  terminalId?: string;
}

export class BiometricPunchSyncDto {
  @ApiProperty({ example: 'bbbbbbbb-1111-1111-1111-111111111111', description: 'Biometric Device UUID' })
  biometricDeviceId!: string;

  @ApiProperty({ type: [BiometricPunchItemDto], description: 'List of punches to sync' })
  punches!: BiometricPunchItemDto[];
}
