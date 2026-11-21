import { ApiProperty } from '@nestjs/swagger';
import { MessageType } from '@school-os/shared-types';

export class SendMessageDto {
  @ApiProperty({ example: 'Please note the revised science laboratory schedule for Thursday.', description: 'Message text content' })
  content!: string;

  @ApiProperty({ example: 'TEXT', enum: ['TEXT', 'IMAGE', 'DOCUMENT', 'SYSTEM_NOTICE'], default: 'TEXT' })
  messageType: MessageType = 'TEXT';

  @ApiProperty({ example: 'https://storage.lcphs.edu.pk/files/lab-schedule.pdf', required: false })
  mediaUrl?: string;
}
