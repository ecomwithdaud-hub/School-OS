import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

export interface ExpoPushMessage {
  to: string | string[];
  title: string;
  body: string;
  data?: Record<string, any>;
  sound?: 'default' | null;
  priority?: 'default' | 'normal' | 'high';
  badge?: number;
  channelId?: string;
}

export interface ExpoPushTicket {
  id?: string;
  status: 'ok' | 'error';
  message?: string;
  details?: {
    error?: 'DeviceNotRegistered' | 'MessageTooBig' | 'MessageRateExceeded' | 'InvalidCredentials' | string;
  };
}

export interface ExpoPushReceipt {
  status: 'ok' | 'error';
  message?: string;
  details?: {
    error?: 'DeviceNotRegistered' | 'MessageTooBig' | 'MessageRateExceeded' | 'InvalidCredentials' | string;
  };
}

export interface ExpoPushDeliveryResult {
  totalRequested: number;
  dispatchedTickets: number;
  failedTickets: number;
  prunedTokens: string[];
  tickets: ExpoPushTicket[];
  mode: 'LIVE_EXPO_API' | 'DRY_RUN_MOCK';
}

@Injectable()
export class ExpoPushService {
  private readonly logger = new Logger(ExpoPushService.name);
  private readonly expoApiUrl = 'https://exp.host/--/api/v2/push/send';
  private readonly expoReceiptsUrl = 'https://exp.host/--/api/v2/push/getReceipts';

  constructor(private readonly prisma?: PrismaService) {}

  /**
   * Validates whether a token matches the standard Expo push token pattern.
   * e.g. ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx] or ExpoPushToken[xxxxxxxxxxxxxxxxxxxxxx]
   */
  isExpoPushToken(token: string): boolean {
    if (!token || typeof token !== 'string') return false;
    return /^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]+\]$/.test(token.trim());
  }

  /**
   * Chunks push notifications into batches up to 100 (Expo API maximum per request).
   */
  chunkPushNotifications<T>(items: T[], chunkSize = 100): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < items.length; i += chunkSize) {
      chunks.push(items.slice(i, i + chunkSize));
    }
    return chunks;
  }

  /**
   * Dispatches push notifications to Expo Push API.
   * Handles chunking (max 100), exponential backoff, ticket parsing, and invalid token pruning.
   */
  async sendPushNotifications(
    messages: ExpoPushMessage[]
  ): Promise<ExpoPushDeliveryResult> {
    const isLiveEnabled = process.env.EXPO_PUSH_ENABLED === 'true';
    const accessToken = process.env.EXPO_PUSH_ACCESS_TOKEN;

    // Filter valid recipients
    const flattenedMessages: ExpoPushMessage[] = [];
    for (const msg of messages) {
      const targets = Array.isArray(msg.to) ? msg.to : [msg.to];
      for (const target of targets) {
        if (this.isExpoPushToken(target)) {
          flattenedMessages.push({
            ...msg,
            to: target,
            sound: msg.sound || 'default',
            priority: msg.priority || 'high',
          });
        } else {
          this.logger.warn(`Skipping invalid Expo push token format: ${target}`);
        }
      }
    }

    if (flattenedMessages.length === 0) {
      return {
        totalRequested: messages.length,
        dispatchedTickets: 0,
        failedTickets: 0,
        prunedTokens: [],
        tickets: [],
        mode: isLiveEnabled ? 'LIVE_EXPO_API' : 'DRY_RUN_MOCK',
      };
    }

    // In tests or when EXPO_PUSH_ENABLED is not 'true', run safe simulation
    if (!isLiveEnabled) {
      this.logger.log(
        `[ExpoPushService] EXPO_PUSH_ENABLED=false: Simulating delivery to ${flattenedMessages.length} recipient(s) in DRY_RUN mode.`
      );
      const mockTickets: ExpoPushTicket[] = flattenedMessages.map((m, idx) => ({
        id: `mock-ticket-${Date.now()}-${idx}`,
        status: 'ok',
      }));

      return {
        totalRequested: flattenedMessages.length,
        dispatchedTickets: mockTickets.length,
        failedTickets: 0,
        prunedTokens: [],
        tickets: mockTickets,
        mode: 'DRY_RUN_MOCK',
      };
    }

    // Live delivery through Expo Push API
    const chunks = this.chunkPushNotifications(flattenedMessages, 100);
    const allTickets: ExpoPushTicket[] = [];
    const deadTokensToPrune: string[] = [];

    for (const chunk of chunks) {
      let attempt = 0;
      const maxAttempts = 3;
      let chunkSuccess = false;

      while (attempt < maxAttempts && !chunkSuccess) {
        attempt++;
        try {
          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Accept-Encoding': 'gzip, deflate',
          };
          if (accessToken) {
            headers['Authorization'] = `Bearer ${accessToken}`;
          }

          const response = await fetch(this.expoApiUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify(chunk),
          });

          if (!response.ok) {
            throw new Error(`Expo Push API HTTP error ${response.status}: ${response.statusText}`);
          }

          const responseData = await response.json();
          const tickets: ExpoPushTicket[] = responseData?.data || [];

          // Correlate tickets to tokens to catch DeviceNotRegistered
          tickets.forEach((ticket, idx) => {
            allTickets.push(ticket);
            if (
              ticket.status === 'error' &&
              ticket.details?.error === 'DeviceNotRegistered'
            ) {
              const deadToken = chunk[idx].to as string;
              deadTokensToPrune.push(deadToken);
              this.logger.warn(`DeviceNotRegistered: Scheduling token ${deadToken} for pruning.`);
            }
          });

          chunkSuccess = true;
        } catch (err: any) {
          this.logger.error(
            `Push chunk dispatch attempt ${attempt}/${maxAttempts} failed: ${err.message}`
          );
          if (attempt < maxAttempts) {
            // Exponential backoff: 500ms, 1000ms
            await new Promise((res) => setTimeout(res, 500 * Math.pow(2, attempt - 1)));
          }
        }
      }
    }

    // Prune invalid/unregistered device tokens from DB if prisma is injected
    if (deadTokensToPrune.length > 0 && this.prisma) {
      try {
        await this.prisma.device.deleteMany({
          where: { pushToken: { in: deadTokensToPrune } },
        });
        this.logger.log(`Pruned ${deadTokensToPrune.length} dead device push tokens from database.`);
      } catch (pruneErr: any) {
        this.logger.error('Failed to prune dead device tokens:', pruneErr);
      }
    }

    const dispatchedCount = allTickets.filter((t) => t.status === 'ok').length;
    const failedCount = allTickets.filter((t) => t.status === 'error').length;

    return {
      totalRequested: flattenedMessages.length,
      dispatchedTickets: dispatchedCount,
      failedTickets: failedCount,
      prunedTokens: deadTokensToPrune,
      tickets: allTickets,
      mode: 'LIVE_EXPO_API',
    };
  }

  /**
   * Fetches push receipts by ticket IDs to confirm physical delivery to device.
   */
  async getReceipts(ticketIds: string[]): Promise<Record<string, ExpoPushReceipt>> {
    if (!ticketIds || ticketIds.length === 0) return {};
    if (process.env.EXPO_PUSH_ENABLED !== 'true') {
      // Mock receipts for dry-run
      const mockReceipts: Record<string, ExpoPushReceipt> = {};
      ticketIds.forEach((id) => {
        mockReceipts[id] = { status: 'ok' };
      });
      return mockReceipts;
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (process.env.EXPO_PUSH_ACCESS_TOKEN) {
      headers['Authorization'] = `Bearer ${process.env.EXPO_PUSH_ACCESS_TOKEN}`;
    }

    const response = await fetch(this.expoReceiptsUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({ ids: ticketIds }),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch receipts from Expo API: ${response.statusText}`);
    }

    const data = await response.json();
    return data?.data || {};
  }
}
