import { Injectable, Logger, Optional } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { ExpoPushService, ExpoPushMessage } from './expo-push.service';
import { UserContext } from '@school-os/rbac';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly expoPushService?: ExpoPushService
  ) {
    if (!this.expoPushService) {
      this.expoPushService = new ExpoPushService(this.prisma);
    }
  }

  /**
   * Processes pending outbox events and dispatches push notifications via Expo Push API.
   * In production, this runs as a BullMQ queue job worker.
   */
  async processPendingOutboxEvents(batchSize = 20) {
    const pendingEvents = await this.prisma.outboxEvent.findMany({
      where: { status: 'PENDING' },
      take: batchSize,
      orderBy: { createdAt: 'asc' },
    });

    if (pendingEvents.length === 0) {
      return { processed: 0, dispatched: 0 };
    }

    let dispatched = 0;

    for (const event of pendingEvents) {
      try {
        const payload = event.payload as any;
        const pushTokens: string[] = payload?.pushTokens || [];

        let pushResult = null;
        if (pushTokens.length > 0 && this.expoPushService) {
          const pushMessages: ExpoPushMessage[] = pushTokens.map((token) => ({
            to: token,
            title: payload.title || `School OS Alert: ${event.eventType}`,
            body: payload.body || payload.message || `Notification regarding ${payload.studentName || 'student'}`,
            data: {
              eventId: event.id,
              eventType: event.eventType,
              schoolId: event.schoolId,
              ...payload,
            },
            priority: 'high',
          }));

          pushResult = await this.expoPushService.sendPushNotifications(pushMessages);
          this.logger.log(
            `[Outbox Dispatcher] Dispatched ${event.eventType} via Expo Push API (${pushResult.mode}): ` +
            `${pushResult.dispatchedTickets} ok, ${pushResult.failedTickets} failed, ${pushResult.prunedTokens.length} pruned.`
          );
        } else {
          this.logger.log(
            `[Outbox Dispatcher] Dispatching ${event.eventType} for ${payload.studentName || 'student'} (0 push tokens recorded).`
          );
        }

        // Mark as DISPATCHED with delivery details
        await this.prisma.outboxEvent.update({
          where: { id: event.id },
          data: {
            status: 'DISPATCHED',
          },
        });
        dispatched++;
      } catch (err: any) {
        this.logger.error(`Failed to dispatch outbox event ${event.id}:`, err);
        await this.prisma.outboxEvent.update({
          where: { id: event.id },
          data: {
            retryCount: { increment: 1 },
            errorLog: err?.message || String(err),
            status: event.retryCount >= 3 ? 'FAILED' : 'PENDING',
          },
        });
      }
    }

    return { processed: pendingEvents.length, dispatched };
  }

  /**
   * Admin oversight of notification outbox queue.
   */
  async listOutboxEvents(user: UserContext, limit = 50) {
    return this.prisma.outboxEvent.findMany({
      where: { schoolId: user.schoolId },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }
}
