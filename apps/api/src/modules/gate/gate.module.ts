import { Module } from '@nestjs/common';
import { GateService } from './gate.service';
import { GateController } from './gate.controller';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [GateController],
  providers: [GateService, PrismaService],
  exports: [GateService],
})
export class GateModule {}
