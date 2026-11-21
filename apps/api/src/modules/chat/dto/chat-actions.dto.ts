import { ApiProperty } from '@nestjs/swagger';
import { PostMode } from '@school-os/shared-types';

export class ModerateMessageDto {
  @ApiProperty({ example: 'PIN', enum: ['PIN', 'UNPIN', 'DELETE'] })
  action!: 'PIN' | 'UNPIN' | 'DELETE';
}

export class ReportMessageDto {
  @ApiProperty({ example: 'Inappropriate language and unauthorized advertisement', description: 'Reason for report' })
  reason!: string;
}

export class MuteParticipantDto {
  @ApiProperty({ example: 60, description: 'Mute duration in minutes (0 to unmute)' })
  durationMinutes!: number;
}

export class UpdatePostModeDto {
  @ApiProperty({ example: 'TEACHERS_ONLY', enum: ['TEACHERS_ONLY', 'OPEN_DISCUSSION'] })
  postMode!: PostMode;
}
