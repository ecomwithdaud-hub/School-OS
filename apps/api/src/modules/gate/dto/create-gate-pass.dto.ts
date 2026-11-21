import { ApiProperty } from '@nestjs/swagger';
import { GatePassType } from '@school-os/shared-types';

export class CreateGatePassDto {
  @ApiProperty({ example: '11111111-1111-1111-1111-111111111111', required: false, description: 'Student UUID' })
  studentId?: string;

  @ApiProperty({ example: '22222222-2222-2222-2222-222222222222', required: false, description: 'Authorized Pickup UUID' })
  authorizedPickupId?: string;

  @ApiProperty({ example: 'DISMISSAL_PICKUP', enum: ['DISMISSAL_PICKUP', 'EARLY_LEAVE', 'VISITOR'] })
  passType!: GatePassType;

  @ApiProperty({ example: 'Doctor appointment early dismissal', required: false })
  reason?: string;

  @ApiProperty({ example: 30, description: 'Valid duration in minutes (max 120)', default: 30, required: false })
  validDurationMinutes?: number = 30;
}
