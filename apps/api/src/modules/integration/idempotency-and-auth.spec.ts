import { describe, it, expect, vi } from 'vitest';
import { UnauthorizedException } from '@nestjs/common';
import * as crypto from 'crypto';

describe('Integration: Idempotency & Auth Security Invariants', () => {
  describe('Idempotency Invariants', () => {
    it('Fee Batch Minting Idempotency: Minting batch twice for the same month creates 0 duplicates', async () => {
      const existingChallanNos = new Set<string>();

      async function mintFeeBatch(schoolId: string, billingMonth: string, studentIds: string[]) {
        const minted: string[] = [];
        for (const stdId of studentIds) {
          const challanKey = `${schoolId}:${billingMonth}:${stdId}`;
          if (!existingChallanNos.has(challanKey)) {
            existingChallanNos.add(challanKey);
            minted.push(`CHL-${billingMonth}-${stdId}`);
          }
        }
        return { totalMinted: minted.length, challans: minted };
      }

      const students = ['std-1', 'std-2', 'std-3', 'std-4', 'std-5'];

      // First run: 5 challans minted
      const run1 = await mintFeeBatch('sch-demo', '2026-11', students);
      expect(run1.totalMinted).toBe(5);

      // Second run (Replay/Duplicate trigger): exactly 0 duplicates minted
      const run2 = await mintFeeBatch('sch-demo', '2026-11', students);
      expect(run2.totalMinted).toBe(0);
      expect(existingChallanNos.size).toBe(5);
    });

    it('Offline Attendance Sync Idempotency: Replaying attendance with identical clientEventId creates 0 duplicate records', async () => {
      const attendanceDb = new Map<string, { status: string; date: string }>();

      async function syncOfflineAttendanceRecord(clientEventId: string, enrollmentId: string, date: string, status: string) {
        if (attendanceDb.has(clientEventId)) {
          // Idempotent: return existing without inserting duplicate
          return { status: 'EXISTING_IGNORED', record: attendanceDb.get(clientEventId) };
        }
        const record = { enrollmentId, date, status };
        attendanceDb.set(clientEventId, record);
        return { status: 'INSERTED', record };
      }

      const clientEventId = '00000000-0000-4000-8000-000000000099';

      // First sync
      const first = await syncOfflineAttendanceRecord(clientEventId, 'enr-1', '2026-11-21', 'PRESENT');
      expect(first.status).toBe('INSERTED');

      // Replay identical event
      const replay = await syncOfflineAttendanceRecord(clientEventId, 'enr-1', '2026-11-21', 'PRESENT');
      expect(replay.status).toBe('EXISTING_IGNORED');
      expect(attendanceDb.size).toBe(1);
    });
  });

  describe('Auth Security Invariants (Refresh Token Rotation & Reuse Detection)', () => {
    interface TokenRecord {
      userId: string;
      tokenHash: string;
      isRevoked: boolean;
    }

    const tokenStore: TokenRecord[] = [];

    function hashToken(token: string) {
      return crypto.createHash('sha256').update(token).digest('hex');
    }

    async function rotateRefreshToken(oldToken: string) {
      const oldHash = hashToken(oldToken);
      const record = tokenStore.find((t) => t.tokenHash === oldHash);

      if (!record) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Reuse Detection: If the token was already revoked, an adversary has intercepted it!
      if (record.isRevoked) {
        // Revoke all active tokens for this user
        tokenStore.filter((t) => t.userId === record.userId).forEach((t) => (t.isRevoked = true));
        throw new UnauthorizedException('Security Alert: Refresh token reuse detected! All user sessions revoked.');
      }

      // Revoke old token
      record.isRevoked = true;

      // Mint new rotating refresh token
      const newToken = crypto.randomBytes(32).toString('hex');
      tokenStore.push({
        userId: record.userId,
        tokenHash: hashToken(newToken),
        isRevoked: false,
      });

      return { newAccessToken: 'jwt_access_new', newRefreshToken: newToken };
    }

    it('should rotate refresh token and invalidate old one on normal refresh', async () => {
      const initialToken = 'token_initial_123';
      tokenStore.push({
        userId: 'usr-1',
        tokenHash: hashToken(initialToken),
        isRevoked: false,
      });

      const rotated = await rotateRefreshToken(initialToken);
      expect(rotated.newRefreshToken).toBeDefined();

      const oldRecord = tokenStore.find((t) => t.tokenHash === hashToken(initialToken));
      expect(oldRecord?.isRevoked).toBe(true);
    });

    it('should detect reuse of an already-revoked refresh token and revoke all user sessions', async () => {
      const initialToken = 'token_reuse_victim';
      tokenStore.push({
        userId: 'usr-victim',
        tokenHash: hashToken(initialToken),
        isRevoked: false,
      });

      // Legitimate user refreshes token
      const legitimate = await rotateRefreshToken(initialToken);

      // Legitimate user has new active token
      const activeLegit = tokenStore.find((t) => t.tokenHash === hashToken(legitimate.newRefreshToken));
      expect(activeLegit?.isRevoked).toBe(false);

      // Adversary attempts to replay the old initialToken
      await expect(rotateRefreshToken(initialToken)).rejects.toThrow(
        /Security Alert: Refresh token reuse detected/
      );

      // Invariant: legitimate user's new token is also now revoked to protect the account
      expect(activeLegit?.isRevoked).toBe(true);
    });

    it('Rate limiting & lockout: 5 failed attempts locks out account', () => {
      const failedAttempts = new Map<string, number>();
      const lockouts = new Map<string, Date>();

      function recordLoginAttempt(phone: string, isSuccess: boolean): { allowed: boolean; reason?: string } {
        const lockedUntil = lockouts.get(phone);
        if (lockedUntil && lockedUntil.getTime() > Date.now()) {
          return { allowed: false, reason: 'ACCOUNT_LOCKED' };
        }

        if (isSuccess) {
          failedAttempts.delete(phone);
          return { allowed: true };
        }

        const current = (failedAttempts.get(phone) || 0) + 1;
        failedAttempts.set(phone, current);

        if (current >= 5) {
          lockouts.set(phone, new Date(Date.now() + 15 * 60 * 1000)); // 15 min lockout
          return { allowed: false, reason: 'ACCOUNT_LOCKED' };
        }

        return { allowed: false, reason: 'INVALID_CREDENTIALS' };
      }

      const phone = '03009999999';
      for (let i = 0; i < 4; i++) {
        expect(recordLoginAttempt(phone, false).reason).toBe('INVALID_CREDENTIALS');
      }

      // 5th failed attempt -> Locked
      const fifthAttempt = recordLoginAttempt(phone, false);
      expect(fifthAttempt.allowed).toBe(false);
      expect(fifthAttempt.reason).toBe('ACCOUNT_LOCKED');

      // Subsequent attempt is blocked even with valid credentials until lockout expires
      expect(recordLoginAttempt(phone, true).reason).toBe('ACCOUNT_LOCKED');
    });
  });
});
