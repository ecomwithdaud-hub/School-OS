import { Module } from '@nestjs/common';
import { RulesController } from './rules.controller';
import { RulesService } from './rules.service';
import { RulesParserService } from './rules-parser.service';
import { RulesSimulationService } from './rules-simulation.service';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [RulesController],
  providers: [RulesService, RulesParserService, RulesSimulationService, PrismaService],
  exports: [RulesService, RulesParserService, RulesSimulationService],
})
export class RulesModule {}
