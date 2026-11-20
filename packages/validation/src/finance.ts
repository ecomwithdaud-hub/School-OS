import { z } from 'zod';

export const PaisaSchema = z.number().int().nonnegative({
  message: 'Monetary amounts must be non-negative integer paisa',
});

export const JournalLineInputSchema = z.object({
  accountId: z.string().uuid(),
  debitPaisa: PaisaSchema,
  creditPaisa: PaisaSchema,
  memo: z.string().max(255).optional(),
}).refine(
  (line) => (line.debitPaisa > 0 && line.creditPaisa === 0) || (line.creditPaisa > 0 && line.debitPaisa === 0),
  { message: 'A journal line must specify either a debit or a credit, never both or neither.' }
);

export const JournalEntryInputSchema = z.object({
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  reference: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  lines: z.array(JournalLineInputSchema).min(2),
}).refine(
  (entry) => {
    const totalDebit = entry.lines.reduce((sum, l) => sum + l.debitPaisa, 0);
    const totalCredit = entry.lines.reduce((sum, l) => sum + l.creditPaisa, 0);
    return totalDebit === totalCredit;
  },
  { message: 'Double-entry invariant violated: total debits must equal total credits.' }
);

export type JournalEntryInput = z.infer<typeof JournalEntryInputSchema>;
