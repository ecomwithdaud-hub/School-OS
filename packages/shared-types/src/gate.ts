export type GatePassType = 'DISMISSAL_PICKUP' | 'EARLY_LEAVE' | 'VISITOR';
export type GatePassStatus = 'ACTIVE' | 'USED' | 'EXPIRED' | 'REVOKED';
export type SecurityAlertType = 'MISMATCH_PICKUP' | 'EXPIRED_PASS' | 'UNAUTHORIZED_ENTRY' | 'REPEATED_FAILED_SCANS';
export type AlertResolutionStatus = 'PENDING' | 'INVESTIGATED' | 'RESOLVED';

export interface GatePassDto {
  id: string;
  schoolId: string;
  campusId: string;
  studentId?: string | null;
  familyId?: string | null;
  authorizedPickupId?: string | null;
  passType: GatePassType;
  status: GatePassStatus;
  passCode: string;
  reason?: string | null;
  validFrom: Date;
  validUntil: Date;
  usedAt?: Date | null;
  verifiedByUserId?: string | null;
  createdAt: Date;
}

export interface GateLogDto {
  id: string;
  schoolId: string;
  campusId: string;
  visitorName: string;
  cnic?: string | null;
  phone?: string | null;
  purpose: string;
  timeIn: Date;
  timeOut?: Date | null;
  vehicleNo?: string | null;
  studentId?: string | null;
  passId?: string | null;
  loggedByUserId: string;
  createdAt: Date;
}

export interface SecurityAlertDto {
  id: string;
  schoolId: string;
  campusId: string;
  alertType: SecurityAlertType;
  details: string;
  status: AlertResolutionStatus;
  loggedByUserId: string;
  resolvedByUserId?: string | null;
  createdAt: Date;
}
