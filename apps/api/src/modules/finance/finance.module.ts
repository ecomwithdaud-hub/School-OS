import { Module } from '@nestjs/common';
import { FinanceService } from './finance.service';
import { FinanceController } from './finance.controller';
import { ChallanGeneratorService } from './challan-generator.service';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [FinanceController],
  providers: [FinanceService, ChallanGeneratorService, PrismaService],
  exports: [FinanceService, ChallanGeneratorService],
})
export class FinanceModule {}
