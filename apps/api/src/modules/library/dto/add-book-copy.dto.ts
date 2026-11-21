import { ApiProperty } from '@nestjs/swagger';

export class AddBookCopyDto {
  @ApiProperty({ example: 'book-title-uuid' })
  bookTitleId!: string;

  @ApiProperty({ example: 'ACC-BC-2026-0042', description: 'Unique Accession Number barcode' })
  accessionNo!: string;

  @ApiProperty({ example: 45000, description: 'Procurement price in integer Paisa' })
  procurementPricePaisa!: number;
}
