import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../common/prisma.service';

describe('Item 8: Mobile Token Storage, Device Registration & Remote Sign-Out', () => {
  let authService: AuthService;
  let prisma: any;
  let jwtService: any;

  beforeEach(() => {
    prisma = {
      device: {
        upsert: vi.fn(),
        findMany: vi.fn(),
        findFirst: vi.fn(),
        delete: vi.fn(),
      },
      refreshToken: {
        updateMany: vi.fn(),
      },
      $transaction: vi.fn(async (ops: any[]) => {
        return Promise.all(ops);
      }),
    };

    jwtService = {
      signAsync: vi.fn().mockResolvedValue('mock-jwt-token-xyz'),
    };

    authService = new AuthService(prisma as unknown as PrismaService, jwtService as unknown as JwtService);
  });

  it('should register a mobile device with push token and platform', async () => {
    const mockDevice = {
      id: 'dev-uuid-001',
      userId: 'user-uuid-1',
      pushToken: 'ExponentPushToken[ABC123XYZ456]',
      platform: 'android',
      lastSeenAt: new Date(),
      createdAt: new Date(),
    };

    prisma.device.upsert.mockResolvedValue(mockDevice);

    const result = await authService.registerDevice('user-uuid-1', {
      pushToken: 'ExponentPushToken[ABC123XYZ456]',
      platform: 'android',
      deviceName: 'Redmi Note 12 (Attendance Guard)',
    });

    expect(prisma.device.upsert).toHaveBeenCalledWith({
      where: {
        userId_pushToken: {
          userId: 'user-uuid-1',
          pushToken: 'ExponentPushToken[ABC123XYZ456]',
        },
      },
      update: {
        platform: 'android',
        lastSeenAt: expect.any(Date),
      },
      create: {
        userId: 'user-uuid-1',
        pushToken: 'ExponentPushToken[ABC123XYZ456]',
        platform: 'android',
      },
    });

    expect(result.deviceId).toBe('dev-uuid-001');
    expect(result.registered).toBe(true);
  });

  it('should list registered devices for a user with masked push tokens', async () => {
    prisma.device.findMany.mockResolvedValue([
      {
        id: 'dev-1',
        platform: 'android',
        pushToken: 'ExponentPushToken[1234567890abcdef]',
        lastSeenAt: new Date('2026-11-22T04:00:00Z'),
        createdAt: new Date('2026-11-20T04:00:00Z'),
      },
    ]);

    const devices = await authService.listDevices('user-uuid-1');

    expect(devices.length).toBe(1);
    expect(devices[0].id).toBe('dev-1');
    expect(devices[0].platform).toBe('android');
    // Token must be masked for security
    expect(devices[0].pushTokenMasked).toBe('Exponent...def]');
    expect((devices[0] as any).pushToken).toBeUndefined();
  });

  it('should revoke a device and invalidate active refresh tokens on remote sign-out', async () => {
    prisma.device.findFirst.mockResolvedValue({
      id: 'dev-1',
      userId: 'user-uuid-1',
    });
    prisma.device.delete.mockResolvedValue({ id: 'dev-1' });
    prisma.refreshToken.updateMany.mockResolvedValue({ count: 2 });

    const result = await authService.revokeDevice('user-uuid-1', 'dev-1');

    expect(result.success).toBe(true);
    expect(result.deviceId).toBe('dev-1');
    expect(result.message).toContain('remotely');

    expect(prisma.$transaction).toHaveBeenCalled();
  });

  it('should reject remote sign-out for unowned device', async () => {
    prisma.device.findFirst.mockResolvedValue(null);

    await expect(authService.revokeDevice('user-uuid-1', 'dev-foreign')).rejects.toThrow(
      'Device not found or not owned by user'
    );
  });
});
