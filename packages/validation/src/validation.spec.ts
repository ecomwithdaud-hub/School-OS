import { describe, it, expect } from 'vitest';
import { PakistaniPhoneSchema } from './auth';
import { AttendanceSubmissionSchema } from './attendance';
import { JournalEntryInputSchema } from './finance';

describe('Validation Schemas', () => {
  describe('PakistaniPhoneSchema', () => {
    it('accepts valid Pakistani mobile phone numbers', () => {
      expect(PakistaniPhoneSchema.safeParse('03001234567').success).toBe(true);
      expect(PakistaniPhoneSchema.safeParse('+923219876543').success).toBe(true);
      expect(PakistaniPhoneSchema.safeParse('923451122334').success).toBe(true);
    });

    it('rejects invalid phone numbers', () => {
      expect(PakistaniPhoneSchema.safeParse('12345').success).toBe(false);
      expect(PakistaniPhoneSchema.safeParse('0211234567').success).toBe(false); // landline prefix
      expect(PakistaniPhoneSchema.safeParse('abcdefghijk').success).toBe(false);
    });
  });

  describe('AttendanceSubmissionSchema', () => {
    it('accepts valid offline idempotent attendance batch', () => {
      const validBatch = {
        sectionId: '11111111-1111-1111-1111-111111111111',
        date: '2026-11-21',
        rosterVersion: 1,
        clientEventId: '22222222-2222-2222-2222-222222222222',
        deviceTimestamp: new Date().toISOString(),
        records: [
          {
            enrollmentId: '33333333-3333-3333-3333-333333333333',
            status: 'PRESENT',
          },
          {
            enrollmentId: '44444444-4444-4444-4444-444444444444',
            status: 'ABSENT',
            remarks: 'Sick leave requested',
          },
        ],
      };

      const result = AttendanceSubmissionSchema.safeParse(validBatch);
      expect(result.success).toBe(true);
    });

    it('rejects attendance batch without clientEventId UUID', () => {
      const invalidBatch = {
        sectionId: '11111111-1111-1111-1111-111111111111',
        date: '2026-11-21',
        rosterVersion: 1,
        clientEventId: 'not-a-uuid',
        deviceTimestamp: new Date().toISOString(),
        records: [],
      };

      const result = AttendanceSubmissionSchema.safeParse(invalidBatch);
      expect(result.success).toBe(false);
    });
  });

  describe('JournalEntryInputSchema (Double-Entry Invariant)', () => {
    it('accepts balanced journal entry (sum debits == sum credits)', () => {
      const balancedEntry = {
        entryDate: '2026-11-21',
        reference: 'CHALLAN:2026-11-0001',
        description: 'Monthly tuition fee minted',
        lines: [
          {
            accountId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', // Accounts Receivable (Debit)
            debitPaisa: 500000, // Rs. 5,000.00
            creditPaisa: 0,
            memo: 'Tuition Receivable',
          },
          {
            accountId: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', // Tuition Revenue (Credit)
            debitPaisa: 0,
            creditPaisa: 500000, // Rs. 5,000.00
            memo: 'Tuition Revenue Earned',
          },
        ],
      };

      const result = JournalEntryInputSchema.safeParse(balancedEntry);
      expect(result.success).toBe(true);
    });

    it('rejects unbalanced journal entry where debits != credits', () => {
      const unbalancedEntry = {
        entryDate: '2026-11-21',
        reference: 'CHALLAN:2026-11-0002',
        description: 'Unbalanced faulty posting attempt',
        lines: [
          {
            accountId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
            debitPaisa: 500000,
            creditPaisa: 0,
          },
          {
            accountId: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
            debitPaisa: 0,
            creditPaisa: 400000, // Rs. 4,000.00 (mismatched by 1,000!)
          },
        ],
      };

      const result = JournalEntryInputSchema.safeParse(unbalancedEntry);
      expect(result.success).toBe(false);
    });
  });
});
