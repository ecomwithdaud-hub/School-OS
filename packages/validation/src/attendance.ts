import { z } from 'zod';

export const AttendanceRecordItemSchema = z.object({
  enrollmentId: z.string().uuid(),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'LEAVE']),
  remarks: z.string().max(255).optional(),
});

export const AttendanceSubmissionSchema = z.object({
  sectionId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  rosterVersion: z.number().int().positive(),
  clientEventId: z.string().uuid({
    message: 'clientEventId must be a valid UUID for idempotent submission',
  }),
  deviceTimestamp: z.string().datetime(),
  records: z.array(AttendanceRecordItemSchema).min(1),
});

export type AttendanceSubmissionInput = z.infer<typeof AttendanceSubmissionSchema>;
