export interface Family {
  id: string;
  schoolId: string;
  familyCode: string;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Guardian {
  id: string;
  familyId: string;
  userId: string;
  relation: 'FATHER' | 'MOTHER' | 'LEGAL_GUARDIAN' | 'OTHER';
  isPrimary: boolean;
  canPickup: boolean;
  canViewFees: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Student {
  id: string;
  schoolId: string;
  familyId: string;
  admissionNo: string;
  fullName: string;
  dateOfBirth: Date;
  gender: 'MALE' | 'FEMALE';
  status: 'ACTIVE' | 'INACTIVE' | 'TRANSFERRED' | 'GRADUATED';
  createdAt: Date;
  updatedAt: Date;
}
