import { z } from 'zod';

// Pakistani mobile numbers: e.g. +923001234567 or 03001234567
export const PakistaniPhoneSchema = z
  .string()
  .trim()
  .regex(/^((\+92)|(0092)|(92)|(0))?3[0-9]{9}$/, {
    message: 'Invalid Pakistani mobile phone number format',
  });

export const LoginRequestSchema = z.object({
  phone: PakistaniPhoneSchema,
  password: z.string().min(6).optional(),
  otp: z.string().length(6).optional(),
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;
