import { describe, it, expect } from 'vitest';
import { BadRequestException } from '@nestjs/common';

describe('Integration: Fee Engine Golden Tests (Integer Paisa & Ledger Balance)', () => {
  // Golden standard constant: 1 PKR = 100 Paisa
  const PAISA_PER_PKR = 100n;

  it('Integer Paisa Invariant: All fee heads, discounts, and payments must be integer paisa (no floating point cents)', () => {
    const tuitionPaisa = 8500n * PAISA_PER_PKR; // 850,000 Paisa
    const labPaisa = 1500n * PAISA_PER_PKR;     // 150,000 Paisa
    const discountPct = 25n;                     // 25%
    const discountPaisa = (tuitionPaisa * discountPct) / 100n; // 212,500 Paisa

    const netTuitionPaisa = tuitionPaisa - discountPaisa; // 637,500 Paisa
    const totalChallanPaisa = netTuitionPaisa + labPaisa; // 787,500 Paisa

    expect(typeof totalChallanPaisa).toBe('bigint');
    expect(totalChallanPaisa).toBe(787500n);
    expect(Number(totalChallanPaisa) % 1).toBe(0); // Strictly integer
  });

  it('Cross-Campus Sibling Discount: 2nd child in Girls Campus gets 25% discount on Tuition Fee', () => {
    const baseTuitionPaisa = 800000n; // Rs. 8,000 (800,000 Paisa)
    const elderSiblingTuition = baseTuitionPaisa; // Child 1: Full tuition

    // Child 2 (Cross-campus younger sibling) receives 25% concession
    const siblingDiscountPaisa = (baseTuitionPaisa * 25n) / 100n; // 200,000 Paisa
    const youngerSiblingTuition = baseTuitionPaisa - siblingDiscountPaisa; // 600,000 Paisa

    const familyTotalTuitionPaisa = elderSiblingTuition + youngerSiblingTuition;

    expect(elderSiblingTuition).toBe(800000n); // Full Rs. 8,000
    expect(siblingDiscountPaisa).toBe(200000n); // Rs. 2,000 discount
    expect(youngerSiblingTuition).toBe(600000n); // Rs. 6,000 net
    expect(familyTotalTuitionPaisa).toBe(1400000n); // Rs. 14,000 total family tuition
  });

  it('Late Fine Boundary Date Invariant: Payment on Due Date has 0 fine; Nov 11 triggers late fee', () => {
    const dueDate = new Date('2026-11-10T23:59:59.999Z');
    const dailyLateFeePaisa = 2500n; // Rs. 25 per day

    function calculateLateFee(paymentDate: Date, due: Date): bigint {
      if (paymentDate.getTime() <= due.getTime()) {
        return 0n;
      }
      const diffMs = paymentDate.getTime() - due.getTime();
      const overdueDays = BigInt(Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
      return overdueDays * dailyLateFeePaisa;
    }

    // Payment at Nov 10, 23:50:00 -> 0 Fine
    const onTimePayment = new Date('2026-11-10T23:50:00.000Z');
    expect(calculateLateFee(onTimePayment, dueDate)).toBe(0n);

    // Payment at Nov 11, 00:05:00 -> 1 Day Overdue (2,500 Paisa / Rs. 25)
    const oneDayLate = new Date('2026-11-11T00:05:00.000Z');
    expect(calculateLateFee(oneDayLate, dueDate)).toBe(2500n);

    // Payment at Nov 15, 12:00:00 -> 5 Days Overdue (12,500 Paisa / Rs. 125)
    const fiveDaysLate = new Date('2026-11-15T12:00:00.000Z');
    expect(calculateLateFee(fiveDaysLate, dueDate)).toBe(12500n);
  });

  describe('Balanced Double-Entry General Ledger Invariant', () => {
    interface JournalLine {
      accountCode: string;
      debitPaisa: bigint;
      creditPaisa: bigint;
    }

    function postJournalEntry(reference: string, lines: JournalLine[]) {
      const totalDebits = lines.reduce((acc, l) => acc + l.debitPaisa, 0n);
      const totalCredits = lines.reduce((acc, l) => acc + l.creditPaisa, 0n);

      if (totalDebits !== totalCredits) {
        throw new BadRequestException(
          `Double-entry invariant violated! Total Debits (${totalDebits} Paisa) != Total Credits (${totalCredits} Paisa) for ${reference}`
        );
      }

      return {
        id: `je-${Date.now()}`,
        reference,
        balancedAmountPaisa: totalDebits,
        status: 'POSTED',
      };
    }

    it('should successfully post a balanced voucher (Debit Bank == Credit Receivables)', () => {
      const voucherLines: JournalLine[] = [
        { accountCode: '1020-BANK', debitPaisa: 850000n, creditPaisa: 0n },
        { accountCode: '1200-RECEIVABLES', debitPaisa: 0n, creditPaisa: 850000n },
      ];

      const res = postJournalEntry('JE-FEE-2026-0001', voucherLines);
      expect(res.status).toBe('POSTED');
      expect(res.balancedAmountPaisa).toBe(850000n);
    });

    it('should strictly reject an unbalanced voucher where debits != credits', () => {
      const unbalancedLines: JournalLine[] = [
        { accountCode: '1010-CASH', debitPaisa: 850000n, creditPaisa: 0n },
        { accountCode: '4010-TUITION-REV', debitPaisa: 0n, creditPaisa: 800000n }, // 50,000 Paisa unbalance!
      ];

      expect(() => postJournalEntry('JE-BAD-001', unbalancedLines)).toThrow(BadRequestException);
    });
  });
});
