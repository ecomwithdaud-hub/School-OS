import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, IsBoolean, Matches } from 'class-validator';
import { CmsArticleCategoryEnum, CmsArticleStatusEnum } from '@prisma/client';

export class CreateCmsArticleDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Slug must be lower-case alphanumeric with hyphens (e.g. annual-sports-day-2026)',
  })
  slug!: string;

  @IsString()
  @IsNotEmpty()
  titleEn!: string;

  @IsString()
  @IsNotEmpty()
  titleUr!: string;

  @IsString()
  @IsOptional()
  excerptEn?: string;

  @IsString()
  @IsOptional()
  excerptUr?: string;

  @IsString()
  @IsNotEmpty()
  contentEn!: string;

  @IsString()
  @IsNotEmpty()
  contentUr!: string;

  @IsEnum(CmsArticleCategoryEnum)
  category!: CmsArticleCategoryEnum;

  @IsEnum(CmsArticleStatusEnum)
  @IsOptional()
  status?: CmsArticleStatusEnum;

  @IsBoolean()
  @IsOptional()
  isPinned?: boolean;

  @IsString()
  @IsOptional()
  coverImageUrl?: string;

  @IsUUID('4')
  @IsOptional()
  campusId?: string;
}
