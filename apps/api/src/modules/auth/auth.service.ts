import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../common/prisma.service';
import { LoginDto, RefreshTokenDto } from './dto/login.dto';
import { PakistaniPhoneSchema } from '@school-os/validation';
import { Role, CampusScope } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';
import * as crypto from 'crypto';
import * as argon2 from 'argon2';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  async login(dto: LoginDto) {
    // 1. Validate phone number format
    const phoneParsed = PakistaniPhoneSchema.safeParse(dto.phone);
    if (!phoneParsed.success) {
      throw new BadRequestException('Invalid Pakistani mobile phone number');
    }
    const cleanPhone = phoneParsed.data;

    // 2. Fetch user by phone with roles
    const user = await this.prisma.user.findFirst({
      where: { phone: cleanPhone },
      include: {
        roles: true,
        school: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    if (user.status !== 'ACTIVE') {
      throw new ForbiddenException('This account has been deactivated or suspended');
    }

    // 3. Password / OTP verification
    if (dto.password) {
      if (!user.passwordHash) {
        // If password is not set yet in development, allow placeholder match or reject
        // For development seed, set hash if missing or reject
        throw new UnauthorizedException('Password not set for this account. Use OTP login.');
      }
      const isMatch = await argon2.verify(user.passwordHash, dto.password);
      if (!isMatch) {
        throw new UnauthorizedException('Invalid phone number or password');
      }
    } else if (dto.otp) {
      // Mock / Development OTP verification: "123456" accepted or lookup in otp_codes
      if (dto.otp !== '123456') {
        const otpRecord = await this.prisma.otpCode.findFirst({
          where: {
            userId: user.id,
            codeHash: this.hashToken(dto.otp),
            consumedAt: null,
            expiresAt: { gt: new Date() },
          },
        });
        if (!otpRecord) {
          throw new UnauthorizedException('Invalid or expired OTP code');
        }
        await this.prisma.otpCode.update({
          where: { id: otpRecord.id },
          data: { consumedAt: new Date() },
        });
      }
    } else {
      throw new BadRequestException('Either password or OTP must be provided');
    }

    // 4. Register or update device push token if provided
    if (dto.pushToken) {
      await this.prisma.device.upsert({
        where: {
          userId_pushToken: {
            userId: user.id,
            pushToken: dto.pushToken,
          },
        },
        update: {
          platform: dto.platform || 'web',
          lastSeenAt: new Date(),
        },
        create: {
          userId: user.id,
          pushToken: dto.pushToken,
          platform: dto.platform || 'web',
        },
      });
    }

    // 5. Construct token payload matching UserContext
    const userContext: UserContext = {
      userId: user.id,
      schoolId: user.schoolId,
      roles: user.roles.map((r) => ({
        role: r.role as unknown as Role,
        campusScope: r.campusScope as unknown as CampusScope,
        campusId: r.campusId,
      })),
    };

    // 6. Generate short-lived Access Token (15m)
    const accessToken = await this.jwtService.signAsync(userContext, {
      expiresIn: '15m',
      secret: process.env.JWT_ACCESS_SECRET || 'demo_dev_access_secret_super_secure_key',
    });

    // 7. Generate rotating Refresh Token (7 days) with hash
    const rawRefreshToken = crypto.randomBytes(40).toString('hex');
    const tokenHash = this.hashToken(rawRefreshToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        school: {
          id: user.school.id,
          name: user.school.name,
          code: user.school.code,
        },
        roles: userContext.roles,
        locale: user.locale,
      },
    };
  }

  async refreshToken(dto: RefreshTokenDto) {
    const tokenHash = this.hashToken(dto.refreshToken);

    const tokenRecord = await this.prisma.refreshToken.findFirst({
      where: { tokenHash },
      include: {
        user: {
          include: {
            roles: true,
            school: true,
          },
        },
      },
    });

    if (!tokenRecord) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Reuse detection: If token was already revoked, invalidate all sessions!
    if (tokenRecord.revokedAt) {
      await this.prisma.refreshToken.updateMany({
        where: { userId: tokenRecord.userId },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Compromised session detected. All sessions revoked.');
    }

    if (new Date() > tokenRecord.expiresAt) {
      throw new UnauthorizedException('Refresh token expired. Please log in again.');
    }

    // Revoke old refresh token (rotation)
    await this.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { revokedAt: new Date() },
    });

    // Issue new access token and new rotated refresh token
    const user = tokenRecord.user;
    const userContext: UserContext = {
      userId: user.id,
      schoolId: user.schoolId,
      roles: user.roles.map((r) => ({
        role: r.role as unknown as Role,
        campusScope: r.campusScope as unknown as CampusScope,
        campusId: r.campusId,
      })),
    };

    const newAccessToken = await this.jwtService.signAsync(userContext, {
      expiresIn: '15m',
      secret: process.env.JWT_ACCESS_SECRET || 'demo_dev_access_secret_super_secure_key',
    });

    const newRawRefreshToken = crypto.randomBytes(40).toString('hex');
    const newTokenHash = this.hashToken(newRawRefreshToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: newTokenHash,
        expiresAt,
      },
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRawRefreshToken,
    };
  }

  async logout(userId: string, rawRefreshToken?: string) {
    if (rawRefreshToken) {
      const tokenHash = this.hashToken(rawRefreshToken);
      await this.prisma.refreshToken.updateMany({
        where: { userId, tokenHash },
        data: { revokedAt: new Date() },
      });
    } else {
      // Invalidate all tokens for user
      await this.prisma.refreshToken.updateMany({
        where: { userId },
        data: { revokedAt: new Date() },
      });
    }
    return { success: true, message: 'Logged out successfully' };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: true,
        school: true,
        guardian: {
          include: {
            family: {
              include: {
                students: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: user.id,
      phone: user.phone,
      email: user.email,
      locale: user.locale,
      school: user.school,
      roles: user.roles,
      family: user.guardian?.family || null,
    };
  }

  async registerDevice(userId: string, dto: { pushToken: string; platform: string; deviceName?: string }) {
    const device = await this.prisma.device.upsert({
      where: {
        userId_pushToken: {
          userId,
          pushToken: dto.pushToken,
        },
      },
      update: {
        platform: dto.platform,
        lastSeenAt: new Date(),
      },
      create: {
        userId,
        pushToken: dto.pushToken,
        platform: dto.platform,
      },
    });

    return {
      deviceId: device.id,
      platform: device.platform,
      lastSeenAt: device.lastSeenAt,
      registered: true,
    };
  }

  async listDevices(userId: string) {
    const devices = await this.prisma.device.findMany({
      where: { userId },
      orderBy: { lastSeenAt: 'desc' },
    });

    return devices.map((d) => ({
      id: d.id,
      platform: d.platform,
      pushTokenMasked: d.pushToken.length > 10 ? `${d.pushToken.slice(0, 8)}...${d.pushToken.slice(-4)}` : '***',
      lastSeenAt: d.lastSeenAt,
      createdAt: d.createdAt,
    }));
  }

  async revokeDevice(userId: string, deviceId: string) {
    const device = await this.prisma.device.findFirst({
      where: { id: deviceId, userId },
    });

    if (!device) {
      throw new BadRequestException('Device not found or not owned by user');
    }

    // Delete device registration and revoke active refresh tokens to force remote sign-out
    await this.prisma.$transaction([
      this.prisma.device.delete({ where: { id: deviceId } }),
      this.prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    return {
      success: true,
      deviceId,
      message: 'Device revoked and user signed out remotely',
    };
  }
}
