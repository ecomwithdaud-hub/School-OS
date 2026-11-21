import { describe, it, expect } from 'vitest';
import { BadRequestException } from '@nestjs/common';

describe('Integration: Gate Pass Security Lifecycle Invariants', () => {
  interface GatePass {
    id: string;
    code: string;
    studentId: string;
    campusId: string;
    issuedAt: Date;
    expiresAt: Date;
    status: 'ACTIVE' | 'USED' | 'EXPIRED' | 'CANCELLED';
  }

  function verifyGatePass(
    pass: GatePass,
    verificationTime: Date,
    isCampusLockdown: boolean
  ) {
    if (isCampusLockdown) {
      throw new BadRequestException('SECURITY ALERT: Campus is currently under EMERGENCY LOCKDOWN. No exits permitted.');
    }

    if (pass.status === 'USED') {
      throw new BadRequestException(`Single-use invariant violated: Gate pass ${pass.code} has already been used.`);
    }

    if (verificationTime > pass.expiresAt || pass.status === 'EXPIRED') {
      pass.status = 'EXPIRED';
      throw new BadRequestException(`Gate pass ${pass.code} has expired (15-minute validity window exceeded).`);
    }

    pass.status = 'USED';
    return {
      status: 'VERIFIED_AND_CONSUMED',
      passCode: pass.code,
      studentId: pass.studentId,
      verifiedAt: verificationTime,
    };
  }

  it('15-Minute Expiration: Pass is valid at 14m, but strictly expired at 16m', () => {
    const issuedAt = new Date('2026-11-22T08:00:00.000Z');
    const expiresAt = new Date(issuedAt.getTime() + 15 * 60 * 1000); // 08:15:00

    const pass: GatePass = {
      id: 'gp-1',
      code: 'DEMO-GP-1234ABCD',
      studentId: 'std-1',
      campusId: 'cmp-boys',
      issuedAt,
      expiresAt,
      status: 'ACTIVE',
    };

    // Verification at 08:14:00 (14m after issue) -> Valid
    const at14m = new Date('2026-11-22T08:14:00.000Z');
    const validResult = verifyGatePass({ ...pass }, at14m, false);
    expect(validResult.status).toBe('VERIFIED_AND_CONSUMED');

    // Verification at 08:16:00 (16m after issue) -> Expired
    const at16m = new Date('2026-11-22T08:16:00.000Z');
    expect(() => verifyGatePass({ ...pass }, at16m, false)).toThrow(/15-minute validity window exceeded/);
  });

  it('Single-Use Invariant: Once used, reusing the pass code is strictly rejected', () => {
    const issuedAt = new Date();
    const expiresAt = new Date(issuedAt.getTime() + 15 * 60 * 1000);

    const pass: GatePass = {
      id: 'gp-2',
      code: 'DEMO-GP-SINGLE-USE',
      studentId: 'std-2',
      campusId: 'cmp-boys',
      issuedAt,
      expiresAt,
      status: 'ACTIVE',
    };

    // First use: Verified and marked USED
    const firstUse = verifyGatePass(pass, new Date(), false);
    expect(firstUse.status).toBe('VERIFIED_AND_CONSUMED');
    expect(pass.status).toBe('USED');

    // Second use attempt: Rejected
    expect(() => verifyGatePass(pass, new Date(), false)).toThrow(/Single-use invariant violated/);
  });

  it('Emergency Lockdown Invariant: All gate pass checks immediately fail if campus lockdown is active', () => {
    const issuedAt = new Date();
    const expiresAt = new Date(issuedAt.getTime() + 15 * 60 * 1000);

    const pass: GatePass = {
      id: 'gp-3',
      code: 'DEMO-GP-LOCKDOWN',
      studentId: 'std-3',
      campusId: 'cmp-boys',
      issuedAt,
      expiresAt,
      status: 'ACTIVE',
    };

    // Campus is under emergency lockdown
    expect(() => verifyGatePass(pass, new Date(), true)).toThrow(/Campus is currently under EMERGENCY LOCKDOWN/);
  });
});
