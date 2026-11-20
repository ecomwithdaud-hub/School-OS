import { ApiProperty } from '@nestjs/swagger';
import { CsvStudentRow } from '@school-os/validation';

export class BulkImportStudentsDto {
  @ApiProperty({ description: 'Raw CSV text or array of parsed student rows' })
  csvData?: string;

  @ApiProperty({ type: [Object], required: false, description: 'Pre-parsed rows if sending structured JSON' })
  rows?: CsvStudentRow[];

  @ApiProperty({ example: true, default: true, description: 'Dry run flag: validates data without persisting to DB' })
  dryRun: boolean = true;
}
