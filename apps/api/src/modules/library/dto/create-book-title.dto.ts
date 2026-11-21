import { ApiProperty } from '@nestjs/swagger';
import { BookCategory } from '@school-os/shared-types';

export class CreateBookTitleDto {
  @ApiProperty({ example: 'campus-boys-uuid' })
  campusId!: string;

  @ApiProperty({ example: 'PCTB Biology Grade 9' })
  title!: string;

  @ApiProperty({ example: 'پنجاب کریکولم بیالوجی جماعت نہم', required: false })
  titleUrdu?: string;

  @ApiProperty({ example: 'Punjab Curriculum & Textbook Board (PCTB)' })
  author!: string;

  @ApiProperty({ example: 'Punjab Textbook Board Lahore', required: false })
  publisher?: string;

  @ApiProperty({ example: '2026 Edition', required: false })
  edition?: string;

  @ApiProperty({ example: '978-969-0-12345-6', required: false })
  isbn?: string;

  @ApiProperty({ example: 'PCTB_TEXTBOOK', enum: BookCategory })
  category!: BookCategory;

  @ApiProperty({ example: 'Grade 9', required: false })
  classGrade?: string;

  @ApiProperty({ example: '570.7 BIO', required: false })
  ddcNumber?: string;

  @ApiProperty({ example: 'Rack B2 - Shelf 3' })
  rackShelfLocation!: string;

  @ApiProperty({ example: 5, description: 'Number of physical copies to initialize', required: false })
  initialCopiesCount?: number;

  @ApiProperty({ example: 38000, description: 'Price in integer Paisa (e.g. Rs. 380 = 38000 Paisa)', required: false })
  pricePaisa?: number;
}
