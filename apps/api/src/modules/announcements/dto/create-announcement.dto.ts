import { ApiProperty } from '@nestjs/swagger';
import { CampusScope } from '@school-os/shared-types';

export class CreateAnnouncementDto {
  @ApiProperty({ example: 'Winter Smog Advisory & Timings Update', description: 'Announcement title' })
  title!: string;

  @ApiProperty({
    example: 'Due to severe smog in Lahore, school timings are updated to 08:30 AM - 01:30 PM starting Monday.',
    description: 'Detailed announcement body',
  })
  content!: string;

  @ApiProperty({ example: 'BOTH', enum: ['BOYS', 'GIRLS', 'BOTH'] })
  campusScope!: CampusScope;

  @ApiProperty({ example: true, default: false, description: 'If true, dispatches high-priority outbox notification to guardians' })
  isUrgent: boolean = false;
}
