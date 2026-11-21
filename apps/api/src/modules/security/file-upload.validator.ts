import { Injectable, BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';

export interface FileMetadata {
  filename: string;
  mimetype: string;
  sizeBytes: number;
}

@Injectable()
export class FileUploadValidator {
  private readonly allowedMimeTypes = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
  ]);

  private readonly forbiddenExtensions = new Set([
    '.exe', '.bat', '.cmd', '.sh', '.ps1', '.js', '.vbs', '.msi',
    '.dll', '.com', '.scr', '.jar', '.php', '.py', '.rb', '.app',
  ]);

  private readonly maxImageSizeBytes = 5 * 1024 * 1024; // 5 MB for payment slips/photos
  private readonly maxDocSizeBytes = 10 * 1024 * 1024; // 10 MB for PDF documents

  /**
   * Validates file upload against allowlist, size limits, and forbidden extensions.
   */
  validateUpload(file: FileMetadata, category: 'IMAGE' | 'DOCUMENT' = 'IMAGE'): void {
    if (!file || !file.filename) {
      throw new BadRequestException('Invalid file: filename is required');
    }

    // Check extension
    const dotIndex = file.filename.lastIndexOf('.');
    if (dotIndex === -1) {
      throw new BadRequestException('File must have a valid file extension');
    }

    const ext = file.filename.slice(dotIndex).toLowerCase();
    if (this.forbiddenExtensions.has(ext)) {
      throw new BadRequestException(`Executable and script files (${ext}) are strictly forbidden`);
    }

    // Check MIME type allowlist
    if (!this.allowedMimeTypes.has(file.mimetype.toLowerCase())) {
      throw new BadRequestException(
        `MIME type '${file.mimetype}' is not permitted. Allowed: JPEG, PNG, WEBP, PDF`
      );
    }

    // Category-specific checks
    if (category === 'IMAGE' && file.mimetype === 'application/pdf') {
      throw new BadRequestException('PDF documents cannot be uploaded in image fields');
    }

    const maxSize = category === 'IMAGE' ? this.maxImageSizeBytes : this.maxDocSizeBytes;
    if (file.sizeBytes > maxSize) {
      const maxMb = Math.round(maxSize / (1024 * 1024));
      throw new BadRequestException(
        `File size (${(file.sizeBytes / (1024 * 1024)).toFixed(2)} MB) exceeds maximum allowed limit of ${maxMb} MB`
      );
    }
  }

  /**
   * Generates a secure, short-lived signed URL for private storage access.
   * TTL defaults to 15 minutes (900 seconds).
   */
  generateSignedDownloadUrl(
    storageKey: string,
    secret: string = process.env.STORAGE_SIGNING_SECRET || 'staging-storage-secret-key-school-os',
    expiresInSeconds: number = 900 // 15 minutes
  ): { url: string; expiresAt: string } {
    const expires = Math.floor(Date.now() / 1000) + expiresInSeconds;
    const stringToSign = `${storageKey}:${expires}`;
    
    const signature = crypto
      .createHmac('sha256', secret)
      .update(stringToSign)
      .digest('hex');

    const expiresAt = new Date(expires * 1000).toISOString();
    const url = `/api/v1/storage/private/${storageKey}?expires=${expires}&signature=${signature}`;

    return { url, expiresAt };
  }

  /**
   * Verifies the HMAC signature and timestamp of a signed private storage URL.
   */
  verifySignedDownloadUrl(
    storageKey: string,
    expires: number,
    signature: string,
    secret: string = process.env.STORAGE_SIGNING_SECRET || 'staging-storage-secret-key-school-os'
  ): boolean {
    const now = Math.floor(Date.now() / 1000);
    if (now > expires) {
      return false; // Expired
    }

    const stringToSign = `${storageKey}:${expires}`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(stringToSign)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'hex');
    const expectedBuf = Buffer.from(expectedSignature, 'hex');
    if (sigBuf.length !== expectedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(sigBuf, expectedBuf);
  }
}
