export type CmsArticleStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export type CmsArticleCategory =
  | 'NEWS'
  | 'CIRCULAR'
  | 'EVENT'
  | 'ADMISSION'
  | 'ACHIEVEMENT'
  | 'FACILITY'
  | 'NOTICE';

export interface CmsArticleDto {
  id: string;
  schoolId: string;
  campusId?: string | null;
  slug: string;
  titleEn: string;
  titleUr: string;
  excerptEn?: string | null;
  excerptUr?: string | null;
  contentEn: string;
  contentUr: string;
  category: CmsArticleCategory;
  status: CmsArticleStatus;
  isPinned: boolean;
  coverImageUrl?: string | null;
  publishedAt?: Date | string | null;
  authorId: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface CreateCmsArticleDto {
  schoolId: string;
  campusId?: string | null;
  slug: string;
  titleEn: string;
  titleUr: string;
  excerptEn?: string | null;
  excerptUr?: string | null;
  contentEn: string;
  contentUr: string;
  category: CmsArticleCategory;
  status?: CmsArticleStatus;
  isPinned?: boolean;
  coverImageUrl?: string | null;
}

export type FacilityType =
  | 'SCIENCE_LAB'
  | 'COMPUTER_LAB'
  | 'LIBRARY'
  | 'SPORTS_GROUND'
  | 'HOSTEL'
  | 'AUDITORIUM'
  | 'CAFETERIA'
  | 'CLINIC';

export interface FacilityShowcaseDto {
  id: string;
  campusId: string;
  nameEn: string;
  nameUr: string;
  descriptionEn: string;
  descriptionUr: string;
  facilityType: FacilityType;
  capacity: number;
  safetyCertified: boolean;
  lastInspectedAt: Date | string;
  photos: string[];
}

export type ComplianceStatus = 'COMPLIANT' | 'CONDITIONAL_APPROVAL' | 'NON_COMPLIANT';

export interface CantonmentComplianceReportDto {
  reportId: string;
  schoolId: string;
  campusId?: string | null;
  academicYear: string;
  inspectionDate: string;
  totalEnrolledStudents: number;
  boysCampusEnrolled: number;
  girlsCampusEnrolled: number;
  totalFacultyMembers: number;
  studentTeacherRatio: number;
  strCompliant: boolean;
  totalConcessionBeneficiaries: number;
  militaryWardBeneficiaries: number;
  needyOrphanBeneficiaries: number;
  concessionQuotaPercentage: number;
  concessionQuotaCompliant: boolean;
  fireSafetyCertified: boolean;
  buildingFitnessCertified: boolean;
  complianceStatus: ComplianceStatus;
  digitalSealHash: string;
  generatedAt: string;
  generatedBy: string;
}

export interface GenerateComplianceReportDto {
  schoolId: string;
  campusId?: string | null;
  academicYear: string;
  fireSafetyCertified: boolean;
  buildingFitnessCertified: boolean;
}

export interface DisasterRecoveryStatusDto {
  lastBackupTimestamp: string | null;
  rpoTargetMinutes: number;
  rtoTargetMinutes: number;
  coldStorageVerified: boolean;
  checksumVerified: boolean;
  automatedDrDrillStatus: 'NOT_VERIFIED' | 'PASSED' | 'FAILED';
  verifiedAt: string;
  message?: string;
}
