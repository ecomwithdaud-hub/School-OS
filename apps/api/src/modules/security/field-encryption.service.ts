import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class FieldEncryptionService {
  private readonly logger = new Logger(FieldEncryptionService.name);
  private readonly algorithm = 'aes-256-gcm';
  private readonly key: Buffer;

  constructor() {
    // 32-byte (256-bit) encryption key from environment or deterministic staging fallback
    const envKey = process.env.FIELD_ENCRYPTION_KEY;
    if (envKey && envKey.length === 64) {
      this.key = Buffer.from(envKey, 'hex');
    } else if (envKey && envKey.length === 32) {
      this.key = Buffer.from(envKey, 'utf8');
    } else {
      // Deterministic staging fallback key (sha256 of 'school-os-staging-field-encryption-key')
      this.key = crypto
        .createHash('sha256')
        .update('school-os-staging-field-encryption-key-salt')
        .digest();
      if (process.env.NODE_ENV === 'production') {
        throw new Error('FIELD_ENCRYPTION_KEY must be provided as a 64-hex-char string in production');
      }
    }
  }

  /**
   * Encrypts plaintext string using AES-256-GCM.
   * Output format: `${ivHex}:${authTagHex}:${cipherHex}`
   */
  encrypt(plaintext: string): string {
    if (!plaintext) return plaintext;
    const iv = crypto.randomBytes(12); // 96-bit IV recommended for GCM
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    
    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag().toString('hex');
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  }

  /**
   * Decrypts ciphertext produced by encrypt().
   */
  decrypt(encryptedData: string): string {
    if (!encryptedData || !encryptedData.includes(':')) {
      return encryptedData;
    }

    const parts = encryptedData.split(':');
    if (parts.length !== 3) {
      return encryptedData;
    }

    const [ivHex, authTagHex, cipherHex] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');

    const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(cipherHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }

  /**
   * Masks a Pakistani CNIC (e.g. 12345-1234567-1 -> 12345-******-1)
   */
  maskCnic(cnic: string): string {
    if (!cnic) return '';
    const clean = cnic.replace(/[^0-9]/g, '');
    if (clean.length === 13) {
      return `${clean.slice(0, 5)}-******-${clean.slice(12)}`;
    }
    return '*****-******-*';
  }

  /**
   * Masks B-Form (identical format to CNIC)
   */
  maskBForm(bForm: string): string {
    return this.maskCnic(bForm);
  }

  /**
   * Masks medical notes or sensitive text for audit logging.
   */
  maskSensitiveText(text: string): string {
    if (!text) return '';
    if (text.length <= 4) return '***';
    return `${text.slice(0, 2)}***${text.slice(-2)} (REDACTED)`;
  }

  /**
   * Deeply traverses an object or audit payload and masks sensitive field values.
   */
  maskSensitiveJson(payload: any): any {
    if (payload === null || payload === undefined) return payload;
    if (typeof payload !== 'object') return payload;

    if (Array.isArray(payload)) {
      return payload.map((item) => this.maskSensitiveJson(item));
    }

    const masked: Record<string, any> = {};
    const sensitiveKeys = [
      'cnic',
      'bform',
      'b_form',
      'visitorcnic',
      'visitor_cnic',
      'medicalnotes',
      'medical_notes',
      'allergies',
      'password',
      'refreshtoken',
      'token',
    ];

    for (const [key, value] of Object.entries(payload)) {
      const lowerKey = key.toLowerCase();
      if (sensitiveKeys.some((s) => lowerKey.includes(s))) {
        if (typeof value === 'string') {
          if (lowerKey.includes('cnic') || lowerKey.includes('bform')) {
            masked[key] = this.maskCnic(value);
          } else {
            masked[key] = '[REDACTED]';
          }
        } else {
          masked[key] = '[REDACTED]';
        }
      } else if (typeof value === 'object') {
        masked[key] = this.maskSensitiveJson(value);
      } else {
        masked[key] = value;
      }
    }

    return masked;
  }
}
