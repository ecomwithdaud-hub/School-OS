import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../common/prisma.service';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let authService: AuthService;
  let prismaMock: any;
  let jwtMock: any;

  beforeEach(() => {
    prismaMock = {
      user: {
        findFirst: vi.fn(),
        findUnique: vi.fn(),
      },
      otpCode: {
        findFirst: vi.fn(),
        update: vi.fn(),
      },
      device: {
        upsert: vi.fn(),
      },
      refreshToken: {
        create: vi.fn(),
        findFirst: vi.fn(),
        update: vi.fn(),
        updateMany: vi.fn(),
      },
    };

    jwtMock = {
      signAsync: vi.fn().mockResolvedValue('mock_jwt_access_token'),
    };

    authService = new AuthService(
      prismaMock as unknown as PrismaService,
      jwtMock as unknown as JwtService
    );
  });

  it('rejects invalid Pakistani mobile numbers', async () => {
    await expect(
      authService.login({
        phone: '12345',
        otp: '123456',
      })
    ).rejects.toThrow(BadRequestException);
  });

  it('authenticates user with valid development OTP and issues tokens', async () => {
    prismaMock.user.findFirst.mockResolvedValue({
      id: 'user-uuid-1',
      phone: '03001234567',
      schoolId: 'school-uuid-lcphs',
      status: 'ACTIVE',
      locale: 'en',
      roles: [
        {
          role: 'PARENT',
          campusScope: 'BOTH',
          campusId: null,
        },
      ],
      school: {
        id: 'school-uuid-lcphs',
        name: 'Lahore Cantt Public High School',
        code: 'LCPHS',
      },
    });

    const result = await authService.login({
      phone: '03001234567',
      otp: '123456',
    });

    expect(result.accessToken).toBe('mock_jwt_access_token');
    expect(result.refreshToken).toBeDefined();
    expect(result.user.phone).toBe('03001234567');
    expect(prismaMock.refreshToken.create).toHaveBeenCalled();
  });

  it('detects token reuse and revokes all user sessions when a revoked token is used', async () => {
    prismaMock.refreshToken.findFirst.mockResolvedValue({
      id: 'compromised-token-id',
      userId: 'user-uuid-1',
      revokedAt: new Date('2026-11-20T10:00:00Z'), // already revoked!
      expiresAt: new Date(Date.now() + 100000),
      user: {
        id: 'user-uuid-1',
        roles: [],
        school: {},
      },
    });

    await expect(
      authService.refreshToken({
        refreshToken: 'stolen_refresh_token_string',
      })
    ).rejects.toThrow(UnauthorizedException);

    // Verifies all user sessions are invalidated
    expect(prismaMock.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-uuid-1' },
      data: expect.objectContaining({ revokedAt: expect.any(Date) }),
    });
  });
});
