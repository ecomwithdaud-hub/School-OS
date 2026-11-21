import { Module } from '@nestjs/common';
import { AcademicsController } from './academics.controller';
import { AcademicsService } from './academics.service';
import { CurriculumService } from './curriculum.service';
import { BiseGazetteParserService } from './bise-gazette-parser.service';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [AcademicsController],
  providers: [
    AcademicsService,
    CurriculumService,
    BiseGazetteParserService,
    PrismaService,
  ],
  exports: [AcademicsService, CurriculumService, BiseGazetteParserService],
})
export class AcademicsModule {}
