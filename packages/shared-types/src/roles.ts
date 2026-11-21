import { CampusScope } from './tenancy';

export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  BOARD_MEMBER = 'BOARD_MEMBER',
  PRINCIPAL = 'PRINCIPAL',
  VICE_PRINCIPAL = 'VICE_PRINCIPAL',
  CAMPUS_ADMIN = 'CAMPUS_ADMIN',
  ACCOUNTS_OFFICER = 'ACCOUNTS_OFFICER',
  TEACHER = 'TEACHER',
  PARENT = 'PARENT',
  STUDENT = 'STUDENT',
  SUPPORT_STAFF = 'SUPPORT_STAFF',
  GATE_GUARD = 'GATE_GUARD',
}

export enum Permission {
  // Tenancy & School
  SCHOOL_VIEW = 'school:view',
  SCHOOL_MANAGE = 'school:manage',
  CAMPUS_VIEW = 'campus:view',
  CAMPUS_MANAGE = 'campus:manage',

  // Students & Families
  STUDENT_CREATE = 'student:create',
  STUDENT_VIEW = 'student:view',
  STUDENT_UPDATE = 'student:update',
  FAMILY_VIEW = 'family:view',
  FAMILY_MANAGE = 'family:manage',
  ENROLLMENT_MANAGE = 'enrollment:manage',

  // Attendance
  ATTENDANCE_MARK = 'attendance:mark',
  ATTENDANCE_VIEW = 'attendance:view',
  ATTENDANCE_OVERRIDE = 'attendance:override',

  // Finance & Ledger
  FEE_STRUCTURE_VIEW = 'fee_structure:view',
  FEE_STRUCTURE_MANAGE = 'fee_structure:manage',
  CHALLAN_PREVIEW = 'challan:preview',
  CHALLAN_MINT = 'challan:mint',
  PAYMENT_VERIFY = 'payment:verify',
  LEDGER_VIEW = 'ledger:view',

  // Communications & Native Chat
  ANNOUNCEMENT_CREATE = 'announcement:create',
  ANNOUNCEMENT_VIEW = 'announcement:view',
  CHAT_ROOM_CREATE = 'chat_room:create',
  CHAT_ROOM_VIEW = 'chat_room:view',
  CHAT_MESSAGE_SEND = 'chat_message:send',
  CHAT_MODERATE = 'chat:moderate',

  // Audit
  AUDIT_VIEW = 'audit:view',
}

export interface UserRoleAssignment {
  id: string;
  userId: string;
  role: Role;
  campusScope: CampusScope;
  campusId?: string | null;
  createdAt: Date;
}
