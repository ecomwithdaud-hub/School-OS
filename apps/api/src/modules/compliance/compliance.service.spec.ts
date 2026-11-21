import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ConflictException, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { ComplianceService } from './compliance.service';
import {
  CmsArticleCategoryEnum,
  CmsArticleStatusEnum,
  ComplianceStatusEnum,
  CampusCode,
  FacilityTypeEnum,
} from '@prisma/client';

describe('ComplianceService (Sprint 20 CMS, Public Portal & Cantonment Compliance)', () => {
  let service: ComplianceService;
  let mockPrisma: any;

  const mockSchoolId = 'school-demo-1';
  const mockCampusBoys = {
    id: 'campus-boys-1',
    schoolId: mockSchoolId,
    code: CampusCode.BOYS,
    name: 'DEMO CAMPUS BOYS',
  };
  const mockCampusGirls = {
    id: 'campus-girls-1',
    schoolId: mockSchoolId,
    code: CampusCode.GIRLS,
    name: 'DEMO CAMPUS GIRLS',
  };

  beforeEach(() => {
    mockPrisma = {
      schoolSettings: {
        findUnique: vi.fn().mockResolvedValue({
          statutoryStrThreshold: 30.0,
          concessionQuotaMinPct: 10.0,
        }),
      },
      campus: {
        findMany: vi.fn().mockResolvedValue([mockCampusBoys, mockCampusGirls]),
        findFirst: vi.fn().mockResolvedValue(mockCampusBoys),
      },
      cmsArticle: {
        findUnique: vi.fn().mockResolvedValue(null),
        findFirst: vi.fn().mockResolvedValue(null),
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockImplementation(({ data }) =>
          Promise.resolve({ id: 'article-uuid-1', ...data, createdAt: new Date(), updatedAt: new Date() }),
        ),
        update: vi.fn().mockImplementation(({ where, data }) =>
          Promise.resolve({ id: where.id, ...data, updatedAt: new Date() }),
        ),
        delete: vi.fn().mockResolvedValue({ id: 'article-uuid-1' }),
      },
      campusFacility: {
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockImplementation(({ data }) =>
          Promise.resolve({ id: 'facility-uuid-1', ...data, createdAt: new Date() }),
        ),
      },
      student: {
        count: vi.fn().mockImplementation(({ where }) => {
          if (where?.enrollments?.some?.section?.campusId === mockCampusBoys.id) {
            return Promise.resolve(1100);
          }
          if (where?.enrollments?.some?.section?.campusId === mockCampusGirls.id) {
            return Promise.resolve(900);
          }
          return Promise.resolve(2000);
        }),
      },
      staffProfile: {
        count: vi.fn().mockResolvedValue(80), // 80 teachers -> STR = 2000 / 80 = 25.0 <= 30:1
      },
      admissionApplication: {
        count: vi.fn().mockImplementation(({ where }) => {
          if (where?.quotaCategory === 'ARMED_FORCES') {
            return Promise.resolve(140); // 7%
          }
          return Promise.resolve(100); // 5% -> Total = 240 (12% >= 10%)
        }),
      },
      cantonmentComplianceLog: {
        create: vi.fn().mockImplementation(({ data }) =>
          Promise.resolve({
            id: 'log-uuid-1',
            ...data,
            generatedAt: new Date('2026-11-20T10:00:00Z'),
          }),
        ),
        findUnique: vi.fn().mockResolvedValue(null),
        findMany: vi.fn().mockResolvedValue([]),
      },
    };

    service = new ComplianceService(mockPrisma);
  });

  // ==========================================
  // 1. MULTILINGUAL CMS TESTS
  // ==========================================
  describe('Multilingual CMS & Public Portal', () => {
    it('should successfully publish a bilingual article in English and Nastaliq Urdu', async () => {
      const article = await service.createArticle(mockSchoolId, 'author-1', {
        slug: 'annual-sports-gala-2026',
        titleEn: 'Annual Sports Gala 2026 Scheduled at Ayub Stadium',
        titleUr: 'سالانہ سپورٹس گالا 2026 کا ایوب اسٹیڈیم میں انعقاد',
        contentEn: 'DEMO SCHOOL Boys and Girls campuses will compete in track & field.',
        contentUr: 'لاہور کینٹ پبلک ہائی اسکول کے طلبہ و طالبات کے درمیان اتھلیٹکس مقابلے۔',
        category: CmsArticleCategoryEnum.EVENT,
        isPinned: true,
      });

      expect(article.id).toBe('article-uuid-1');
      expect(article.slug).toBe('annual-sports-gala-2026');
      expect(article.titleEn).toContain('Sports Gala');
      expect(article.titleUr).toContain('سپورٹس گالا');
      expect(article.status).toBe(CmsArticleStatusEnum.PUBLISHED);
      expect(article.isPinned).toBe(true);
      expect(mockPrisma.cmsArticle.create).toHaveBeenCalled();
    });

    it('should throw ConflictException if slug already exists', async () => {
      mockPrisma.cmsArticle.findUnique.mockResolvedValueOnce({ id: 'existing-id', slug: 'sports-day' });

      await expect(
        service.createArticle(mockSchoolId, 'author-1', {
          slug: 'sports-day',
          titleEn: 'Sports',
          titleUr: 'کھیل',
          contentEn: 'Content',
          contentUr: 'مواد',
          category: CmsArticleCategoryEnum.EVENT,
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should retrieve published articles ordered by isPinned and date', async () => {
      mockPrisma.cmsArticle.findMany.mockResolvedValueOnce([
        { id: 'art-1', isPinned: true, titleEn: 'Pinned Notice' },
        { id: 'art-2', isPinned: false, titleEn: 'General News' },
      ]);

      const articles = await service.getArticles(mockSchoolId, {
        category: CmsArticleCategoryEnum.NOTICE,
      });

      expect(articles.length).toBe(2);
      expect(articles[0].isPinned).toBe(true);
    });

    it('should retrieve a single article by slug and throw NotFoundException if not found', async () => {
      mockPrisma.cmsArticle.findFirst.mockResolvedValueOnce(null);

      await expect(service.getArticleBySlug(mockSchoolId, 'non-existent-slug')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ==========================================
  // 2. CAMPUS FACILITIES SHOWCASE TESTS
  // ==========================================
  describe('Campus Facilities Showcase', () => {
    it('should register a science/computer lab facility with safety certification', async () => {
      const facility = await service.createFacility(mockSchoolId, {
        campusId: mockCampusBoys.id,
        nameEn: 'Dr. Abdus Salam Advanced Physics & Robotics Lab',
        nameUr: 'ڈاکٹر عبدالسلام ایڈوانسڈ فزکس اور روبوٹکس لیب',
        descriptionEn: 'State of the art matric science laboratory with 40 workstations',
        descriptionUr: 'میٹرک اور روبوٹکس کے لیے 40 ورک اسٹیشنز پر مشتمل جدید ترین لیبارٹری',
        facilityType: FacilityTypeEnum.SCIENCE_LAB,
        capacity: 40,
        safetyCertified: true,
        photos: ['https://demo.test/facilities/physics-lab-1.jpg'],
      });

      expect(facility.id).toBe('facility-uuid-1');
      expect(facility.facilityType).toBe(FacilityTypeEnum.SCIENCE_LAB);
      expect(facility.safetyCertified).toBe(true);
      expect(facility.capacity).toBe(40);
    });
  });

  // ==========================================
  // 3. CANTONMENT BOARD ANNUAL COMPLIANCE INVARIANTS
  // ==========================================
  describe('Cantonment Board Annual Compliance Regulatory Engine', () => {
    it('INVARIANT: Should enforce STR <= 30:1 and Mandatory 10% fee concession quota with SHA-256 seal', async () => {
      const report = await service.generateComplianceReport(mockSchoolId, 'Demo Station Inspector', {
        academicYear: '2026-2027',
        fireSafetyCertified: true,
        buildingFitnessCertified: true,
        inspectionDate: '2026-11-20',
      });

      // Assert student strength breakdown
      expect(report.totalEnrolledStudents).toBe(2000);
      expect(report.boysCampusEnrolled).toBe(1100);
      expect(report.girlsCampusEnrolled).toBe(900);

      // Assert STR invariant <= 30:1 (2000 students / 80 teachers = 25.0)
      expect(report.totalFacultyMembers).toBe(80);
      expect(report.studentTeacherRatio).toBe(25.0);
      expect(report.strCompliant).toBe(true);

      // Assert Mandatory 10% Cantonment Board Quota (240 beneficiaries / 2000 = 12.0% >= 10%)
      expect(report.totalConcessionBeneficiaries).toBe(240);
      expect(report.concessionQuotaPercentage).toBe(12.0);
      expect(report.concessionQuotaCompliant).toBe(true);

      // Assert Full Compliance
      expect(report.fireSafetyCertified).toBe(true);
      expect(report.buildingFitnessCertified).toBe(true);
      expect(report.complianceStatus).toBe(ComplianceStatusEnum.COMPLIANT);

      // Assert Deterministic SHA-256 seal
      expect(report.digitalSealHash).toHaveLength(64);

      // Verify the digital seal manually
      const expectedPayload = [
        mockSchoolId,
        'ALL',
        '2026-2027',
        2000,
        1100,
        900,
        80,
        '25.00',
        240,
        '12.00',
        true,
        true,
        ComplianceStatusEnum.COMPLIANT,
        '2026-11-20',
        'Demo Station Inspector',
      ].join('|');
      const expectedHash = crypto.createHash('sha256').update(expectedPayload).digest('hex');
      expect(report.digitalSealHash).toBe(expectedHash);
    });

    it('INVARIANT: Should flag NON_COMPLIANT when Student-Teacher Ratio exceeds 30:1 or quotas fail', async () => {
      // Setup failing condition: 50 teachers for 2000 students => STR = 40.0 (> 30:1)
      mockPrisma.staffProfile.count.mockResolvedValueOnce(50);
      // Concessions: 100 beneficiaries / 2000 = 5.0% (< 10% quota)
      mockPrisma.admissionApplication.count
        .mockResolvedValueOnce(60) // Armed forces
        .mockResolvedValueOnce(40); // Needy

      const report = await service.generateComplianceReport(mockSchoolId, 'Demo Auditor B', {
        academicYear: '2026-2027',
        fireSafetyCertified: false,
        buildingFitnessCertified: true,
        inspectionDate: '2026-11-20',
      });

      expect(report.studentTeacherRatio).toBe(40.0);
      expect(report.strCompliant).toBe(false);
      expect(report.concessionQuotaPercentage).toBe(5.0);
      expect(report.concessionQuotaCompliant).toBe(false);
      expect(report.fireSafetyCertified).toBe(false);
      expect(report.complianceStatus).toBe(ComplianceStatusEnum.NON_COMPLIANT);
    });

    it('INVARIANT: Should verify cryptographic inspection seal and detect any payload tampering', async () => {
      const legitHash = 'a1b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef0';
      const storedReport = {
        id: 'log-uuid-1',
        schoolId: mockSchoolId,
        campusId: null,
        academicYear: '2026-2027',
        inspectionDate: '2026-11-20',
        totalEnrolledStudents: 2000,
        boysCampusEnrolled: 1100,
        girlsCampusEnrolled: 900,
        totalFacultyMembers: 80,
        studentTeacherRatio: 25.0,
        strCompliant: true,
        totalConcessionBeneficiaries: 240,
        militaryWardBeneficiaries: 140,
        needyOrphanBeneficiaries: 100,
        concessionQuotaPercentage: 12.0,
        concessionQuotaCompliant: true,
        fireSafetyCertified: true,
        buildingFitnessCertified: true,
        complianceStatus: ComplianceStatusEnum.COMPLIANT,
        digitalSealHash: '',
        generatedBy: 'Demo Auditor A',
      };

      // Compute valid hash
      const payload = [
        mockSchoolId,
        'ALL',
        '2026-2027',
        2000,
        1100,
        900,
        80,
        '25.00',
        240,
        '12.00',
        true,
        true,
        ComplianceStatusEnum.COMPLIANT,
        '2026-11-20',
        'Demo Auditor A',
      ].join('|');
      storedReport.digitalSealHash = crypto.createHash('sha256').update(payload).digest('hex');

      mockPrisma.cantonmentComplianceLog.findUnique.mockResolvedValueOnce(storedReport);

      const verification = await service.verifyComplianceSeal('log-uuid-1');
      expect(verification.isSealIntact).toBe(true);
      expect(verification.tamperDetected).toBe(false);

      // Now simulate a tampered report in DB (e.g., student count changed to 3000 without updating hash)
      const tamperedReport = { ...storedReport, totalEnrolledStudents: 3000 };
      mockPrisma.cantonmentComplianceLog.findUnique.mockResolvedValueOnce(tamperedReport);

      const tamperedVerification = await service.verifyComplianceSeal('log-uuid-1');
      expect(tamperedVerification.isSealIntact).toBe(false);
      expect(tamperedVerification.tamperDetected).toBe(true);
    });
  });

  // ==========================================
  // 4. DISASTER RECOVERY & BACKUP VALIDATION TESTS
  // ==========================================
  describe('Automated Disaster Recovery Runbook Validation', () => {
    it('should return NOT_VERIFIED until physical restore drill has been run', async () => {
      const dr = await service.verifyDisasterRecovery();

      expect(dr.rpoTargetMinutes).toBe(15);
      expect(dr.rtoTargetMinutes).toBe(60);
      expect(dr.coldStorageVerified).toBe(false);
      expect(dr.checksumVerified).toBe(false);
      expect(dr.automatedDrDrillStatus).toBe('NOT_VERIFIED');
      expect(dr.lastBackupTimestamp).toBeNull();
      expect(new Date(dr.verifiedAt).getTime()).toBeGreaterThan(0);
    });
  });
});
