import { ApiProperty } from '@nestjs/swagger';
import { RoomType, PostMode } from '@school-os/shared-types';

export class CreateRoomDto {
  @ApiProperty({ example: 'Boys Grade 9-A Official Group', description: 'Chat room title' })
  name!: string;

  @ApiProperty({ example: 'CLASS_GROUP', enum: ['CLASS_GROUP', 'SUBJECT_GROUP', 'DIRECT_1ON1', 'STAFF_GROUP', 'BROADCAST'] })
  roomType!: RoomType;

  @ApiProperty({ example: 'TEACHERS_ONLY', enum: ['TEACHERS_ONLY', 'OPEN_DISCUSSION'], default: 'TEACHERS_ONLY' })
  postMode: PostMode = 'TEACHERS_ONLY';

  @ApiProperty({ example: '11111111-1111-1111-1111-111111111111', required: false, description: 'Campus UUID' })
  campusId?: string;

  @ApiProperty({ example: '22222222-2222-2222-2222-222222222222', required: false, description: 'Section UUID' })
  sectionId?: string;

  @ApiProperty({ example: '14:00', required: false, description: 'Office hours start (HH:mm)' })
  officeHoursStart?: string;

  @ApiProperty({ example: '17:00', required: false, description: 'Office hours end (HH:mm)' })
  officeHoursEnd?: string;

  @ApiProperty({ example: ['33333333-3333-3333-3333-333333333333'], required: false, description: 'User IDs to add' })
  initialParticipantUserIds?: string[];
}
