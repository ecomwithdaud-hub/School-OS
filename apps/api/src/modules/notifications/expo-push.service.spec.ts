import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { ExpoPushService, ExpoPushMessage } from './expo-push.service';
import { PrismaService } from '../../common/prisma.service';

describe('Item 9: Real Expo Push Delivery Verification Suite', () => {
  let expoPushService: ExpoPushService;
  let prisma: any;
  const originalEnv = process.env.EXPO_PUSH_ENABLED;

  beforeEach(() => {
    prisma = {
      device: {
        deleteMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
    };
    expoPushService = new ExpoPushService(prisma as unknown as PrismaService);
  });

  afterEach(() => {
    process.env.EXPO_PUSH_ENABLED = originalEnv;
    vi.restoreAllMocks();
  });

  describe('1. Token Validation & Chunking', () => {
    it('should accurately validate Expo push token format', () => {
      expect(expoPushService.isExpoPushToken('ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]')).toBe(true);
      expect(expoPushService.isExpoPushToken('ExpoPushToken[ABC123456789]')).toBe(true);
      expect(expoPushService.isExpoPushToken('invalid-token-string')).toBe(false);
      expect(expoPushService.isExpoPushToken('')).toBe(false);
      expect(expoPushService.isExpoPushToken(null as any)).toBe(false);
    });

    it('should chunk push notifications into batches of maximum 100', () => {
      const messages: ExpoPushMessage[] = Array.from({ length: 250 }, (_, i) => ({
        to: `ExponentPushToken[tok_${i}]`,
        title: 'Emergency Drill Alert',
        body: 'Please proceed to Assembly Ground',
      }));

      const chunks = expoPushService.chunkPushNotifications(messages, 100);

      expect(chunks.length).toBe(3);
      expect(chunks[0].length).toBe(100);
      expect(chunks[1].length).toBe(100);
      expect(chunks[2].length).toBe(50);
    });
  });

  describe('2. Environment Switch & Dry-Run Mode', () => {
    it('should never make network calls when EXPO_PUSH_ENABLED=false (test/dev safety)', async () => {
      process.env.EXPO_PUSH_ENABLED = 'false';
      const fetchSpy = vi.spyOn(global, 'fetch');

      const messages: ExpoPushMessage[] = [
        {
          to: 'ExponentPushToken[valid_token_001]',
          title: 'Fee Challan Issued',
          body: 'Fee challan for November 2026 is ready',
        },
      ];

      const result = await expoPushService.sendPushNotifications(messages);

      expect(fetchSpy).not.toHaveBeenCalled();
      expect(result.mode).toBe('DRY_RUN_MOCK');
      expect(result.dispatchedTickets).toBe(1);
      expect(result.failedTickets).toBe(0);
      expect(result.tickets[0].status).toBe('ok');
    });
  });

  describe('3. Live Expo API Dispatch, Ticket Receipts & Dead Token Pruning', () => {
    it('should call Expo API, parse tickets, and automatically prune DeviceNotRegistered tokens', async () => {
      process.env.EXPO_PUSH_ENABLED = 'true';

      const mockApiResponse = {
        data: [
          { id: 'ticket-ok-1', status: 'ok' },
          {
            id: 'ticket-err-2',
            status: 'error',
            message: 'Device not registered',
            details: { error: 'DeviceNotRegistered' },
          },
        ],
      };

      vi.spyOn(global, 'fetch').mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockApiResponse,
      } as any);

      const messages: ExpoPushMessage[] = [
        {
          to: 'ExponentPushToken[active_token_1]',
          title: 'Daily Attendance Marked',
          body: 'Student marked Present',
        },
        {
          to: 'ExponentPushToken[unregistered_token_2]',
          title: 'Daily Attendance Marked',
          body: 'Student marked Present',
        },
      ];

      const result = await expoPushService.sendPushNotifications(messages);

      expect(result.mode).toBe('LIVE_EXPO_API');
      expect(result.dispatchedTickets).toBe(1);
      expect(result.failedTickets).toBe(1);
      expect(result.prunedTokens).toContain('ExponentPushToken[unregistered_token_2]');

      // Invariant: Prisma device.deleteMany must have been called to prune the dead token
      expect(prisma.device.deleteMany).toHaveBeenCalledWith({
        where: { pushToken: { in: ['ExponentPushToken[unregistered_token_2]'] } },
      });
    });

    it('should query receipts from Expo API for ticket IDs', async () => {
      process.env.EXPO_PUSH_ENABLED = 'true';

      const mockReceiptsResponse = {
        data: {
          'ticket-ok-1': { status: 'ok' },
        },
      };

      vi.spyOn(global, 'fetch').mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockReceiptsResponse,
      } as any);

      const receipts = await expoPushService.getReceipts(['ticket-ok-1']);

      expect(receipts['ticket-ok-1']).toBeDefined();
      expect(receipts['ticket-ok-1'].status).toBe('ok');
    });
  });
});
