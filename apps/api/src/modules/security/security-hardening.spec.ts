import { describe, it, expect, beforeEach } from 'vitest';
import { FieldEncryptionService } from './field-encryption.service';
import { FileUploadValidator } from './file-upload.validator';
import { BadRequestException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

describe('Item 7: Security Hardening Verification Suite', () => {
  let encryptionService: FieldEncryptionService;
  let uploadValidator: FileUploadValidator;

  beforeEach(() => {
    encryptionService = new FieldEncryptionService();
    uploadValidator = new FileUploadValidator();
  });

  describe('1. Field-Level Encryption (AES-256-GCM)', () => {
    it('should encrypt and decrypt sensitive fields (CNIC, B-Form, Medical Notes) deterministically', () => {
      const originalCnic = '35201-1234567-1';
      const encrypted = encryptionService.encrypt(originalCnic);

      expect(encrypted).not.toBe(originalCnic);
      // Format should be iv:authTag:ciphertext (3 parts delimited by :)
      const parts = encrypted.split(':');
      expect(parts.length).toBe(3);
      expect(parts[0].length).toBe(24); // 12-byte IV = 24 hex characters
      expect(parts[1].length).toBe(32); // 16-byte auth tag = 32 hex characters

      const decrypted = encryptionService.decrypt(encrypted);
      expect(decrypted).toBe(originalCnic);
    });

    it('should mask CNIC and B-Form values preserving only first 5 and last 1 digit', () => {
      const cnic = '35202-9876543-5';
      const masked = encryptionService.maskCnic(cnic);
      expect(masked).toBe('35202-******-5');
    });

    it('should deeply mask sensitive fields in audit log payloads and log JSON', () => {
      const payload = {
        studentId: 'st-001',
        name: 'Demo Student',
        bForm: '35201-9988776-3',
        medicalNotes: 'Severe peanut allergy requiring EpiPen',
        guardian: {
          name: 'Demo Guardian',
          cnic: '35201-1122334-9',
          visitorCnic: '35201-5566778-1',
          contact: '+923000000000',
        },
      };

      const masked = encryptionService.maskSensitiveJson(payload);

      expect(masked.studentId).toBe('st-001');
      expect(masked.name).toBe('Demo Student');
      expect(masked.bForm).toBe('35201-******-3');
      expect(masked.medicalNotes).toBe('[REDACTED]');
      expect(masked.guardian.cnic).toBe('35201-******-9');
      expect(masked.guardian.visitorCnic).toBe('35201-******-1');
      expect(masked.guardian.contact).toBe('+923000000000');
    });
  });

  describe('2. File Upload Validation & Private Signed URLs', () => {
    it('should allow valid image and PDF uploads within size limits', () => {
      expect(() => {
        uploadValidator.validateUpload(
          { filename: 'challan_slip.jpg', mimetype: 'image/jpeg', sizeBytes: 2 * 1024 * 1024 },
          'IMAGE'
        );
      }).not.toThrow();

      expect(() => {
        uploadValidator.validateUpload(
          { filename: 'bise_gazette.pdf', mimetype: 'application/pdf', sizeBytes: 8 * 1024 * 1024 },
          'DOCUMENT'
        );
      }).not.toThrow();
    });

    it('should strictly reject executable or script extensions', () => {
      const dangerousFiles = [
        'malware.exe',
        'script.sh',
        'payload.bat',
        'exploit.ps1',
        'inject.js',
        'backdoor.php',
      ];

      for (const dangerous of dangerousFiles) {
        expect(() => {
          uploadValidator.validateUpload(
            { filename: dangerous, mimetype: 'image/jpeg', sizeBytes: 500 },
            'IMAGE'
          );
        }).toThrow(BadRequestException);
      }
    });

    it('should reject unpermitted MIME types and oversize uploads', () => {
      expect(() => {
        uploadValidator.validateUpload(
          { filename: 'data.csv', mimetype: 'text/csv', sizeBytes: 1000 },
          'IMAGE'
        );
      }).toThrow(/MIME type/);

      // Oversize image (> 5 MB)
      expect(() => {
        uploadValidator.validateUpload(
          { filename: 'huge_photo.png', mimetype: 'image/png', sizeBytes: 6 * 1024 * 1024 },
          'IMAGE'
        );
      }).toThrow(/exceeds maximum allowed limit/);
    });

    it('should generate short-lived signed URLs with 15-minute expiration and verify signature', () => {
      const key = 'challans/CHL-2026-001/slip.png';
      const { url, expiresAt } = uploadValidator.generateSignedDownloadUrl(key);

      expect(url).toContain('/api/v1/storage/private/' + key);
      expect(url).toContain('signature=');
      expect(url).toContain('expires=');

      const urlObj = new URL('http://localhost' + url);
      const expires = Number(urlObj.searchParams.get('expires'));
      const signature = urlObj.searchParams.get('signature')!;

      // Expiration must be approximately 15 minutes ahead
      const diffSec = expires - Math.floor(Date.now() / 1000);
      expect(diffSec).toBeGreaterThan(880);
      expect(diffSec).toBeLessThanOrEqual(900);

      // Signature verification should pass
      const isValid = uploadValidator.verifySignedDownloadUrl(key, expires, signature);
      expect(isValid).toBe(true);

      // Tampered signature must fail
      const isTamperedValid = uploadValidator.verifySignedDownloadUrl(key, expires, 'invalid-signature-hex');
      expect(isTamperedValid).toBe(false);

      // Expired timestamp must fail
      const isExpiredValid = uploadValidator.verifySignedDownloadUrl(key, expires - 1000, signature);
      expect(isExpiredValid).toBe(false);
    });
  });

  describe('3. Append-Only Audit Log Invariants in RLS DDL', () => {
    it('should verify that rls.sql revokes UPDATE and DELETE on audit_logs from school_app role', () => {
      const rlsPath = path.resolve(__dirname, '../../../prisma/rls.sql');
      const sqlContent = fs.readFileSync(rlsPath, 'utf8');

      expect(sqlContent).toContain('REVOKE UPDATE, DELETE ON "audit_logs" FROM school_app');
      expect(sqlContent).toContain('GRANT SELECT, INSERT ON "audit_logs" TO school_app');
      expect(sqlContent).toContain('enforce_audit_logs_append_only()');
      expect(sqlContent).toContain('audit_logs table is append-only');
    });
  });
});
