import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NotificationsService } from './notifications.service';
import { ExpoPushService } from './expo-push.service';
import { PrismaService } from '../../common/prisma.service';

describe('NotificationsService Outbox Processing', () => {
  let service: NotificationsService;
  let prisma: any;
  let expoPushService: any;

  beforeEach(() => {
    prisma = {
      outboxEvent: {
        findMany: vi.fn(),
        update: vi.fn(),
      },
    };

    expoPushService = {
      sendPushNotifications: vi.fn().mockResolvedValue({
        totalRequested: 1,
        dispatchedTickets: 1,
        failedTickets: 0,
        prunedTokens: [],
        tickets: [{ id: 'ticket-1', status: 'ok' }],
        mode: 'LIVE_EXPO_API',
      }),
    };

    service = new NotificationsService(
      prisma as unknown as PrismaService,
      expoPushService as unknown as ExpoPushService
    );
  });

  it('should process pending outbox events and dispatch push notifications', async () => {
    prisma.outboxEvent.findMany.mockResolvedValue([
      {
        id: 'evt-1',
        eventType: 'ATTENDANCE_ABSENT',
        schoolId: 'sch-1',
        retryCount: 0,
        payload: {
          studentName: 'Demo Student 01',
          pushTokens: ['ExponentPushToken[abc123xyz]'],
          title: 'Absent Alert',
          body: 'Student was marked absent today.',
        },
      },
    ]);

    prisma.outboxEvent.update.mockResolvedValue({ id: 'evt-1', status: 'DISPATCHED' });

    const result = await service.processPendingOutboxEvents(10);

    expect(result.processed).toBe(1);
    expect(result.dispatched).toBe(1);
    expect(expoPushService.sendPushNotifications).toHaveBeenCalledWith([
      expect.objectContaining({
        to: 'ExponentPushToken[abc123xyz]',
        title: 'Absent Alert',
        body: 'Student was marked absent today.',
      }),
    ]);
    expect(prisma.outboxEvent.update).toHaveBeenCalledWith({
      where: { id: 'evt-1' },
      data: { status: 'DISPATCHED' },
    });
  });

  it('should handle zero pending events gracefully', async () => {
    prisma.outboxEvent.findMany.mockResolvedValue([]);

    const result = await service.processPendingOutboxEvents(10);

    expect(result.processed).toBe(0);
    expect(result.dispatched).toBe(0);
    expect(expoPushService.sendPushNotifications).not.toHaveBeenCalled();
  });
});
