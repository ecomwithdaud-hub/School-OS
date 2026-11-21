import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { ExpoPushService } from './expo-push.service';
import { PrismaService } from '../../common/prisma.service';

@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService, ExpoPushService, PrismaService],
  exports: [NotificationsService, ExpoPushService],
})
export class NotificationsModule {}
