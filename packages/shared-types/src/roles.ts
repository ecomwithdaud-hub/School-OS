import { CampusScope } from './tenancy';

export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  BOARD_MEMBER = 'BOARD_MEMBER',
  PRINCIPAL = 'PRINCIPAL',
  VICE_PRINCIPAL = 'VICE_PRINCIPAL',
  CAMPUS_ADMIN = 'CAMPUS_ADMIN',
  ACADEMIC_COORDINATOR = 'ACADEMIC_COORDINATOR',
  ACCOUNTS_OFFICER = 'ACCOUNTS_OFFICER',
  TEACHER = 'TEACHER',
  PARENT = 'PARENT',
  STUDENT = 'STUDENT',
  SUPPORT_STAFF = 'SUPPORT_STAFF',
  GATE_GUARD = 'GATE_GUARD',
  TRANSPORT_MANAGER = 'TRANSPORT_MANAGER',
  DRIVER = 'DRIVER',
  LIBRARIAN = 'LIBRARIAN',
  ESTATE_MANAGER = 'ESTATE_MANAGER',
  ADMISSIONS_OFFICER = 'ADMISSIONS_OFFICER',
  HOSTEL_WARDEN = 'HOSTEL_WARDEN',
  ALUMNI_OFFICER = 'ALUMNI_OFFICER',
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

  // Gate Security & Visitor Operations
  GATE_PASS_CREATE = 'gate_pass:create',
  GATE_PASS_VERIFY = 'gate_pass:verify',
  GATE_LOG_VIEW = 'gate_log:view',
  GATE_LOG_MANAGE = 'gate_log:manage',
  SECURITY_ALERT_MANAGE = 'security_alert:manage',

  // Staff HR, Biometric & Payroll
  STAFF_VIEW = 'staff:view',
  STAFF_MANAGE = 'staff:manage',
  BIOMETRIC_SYNC = 'biometric:sync',
  STAFF_ATTENDANCE_VIEW = 'staff_attendance:view',
  STAFF_ATTENDANCE_MANAGE = 'staff_attendance:manage',
  SALARY_ADVANCE_REQUEST = 'salary_advance:request',
  SALARY_ADVANCE_APPROVE = 'salary_advance:approve',
  PAYROLL_GENERATE = 'payroll:generate',
  PAYROLL_APPROVE = 'payroll:approve',
  PAYSLIP_VIEW = 'payslip:view',

  // Natural Language Rules & Fee Exceptions
  FEE_RULE_COMPILE = 'fee_rule:compile',
  FEE_RULE_SIMULATE = 'fee_rule:simulate',
  FEE_RULE_APPROVE = 'fee_rule:approve',

  // Academics, Grading & Matric BISE Engine
  CURRICULUM_MANAGE = 'curriculum:manage',
  EXAM_TERM_MANAGE = 'exam_term:manage',
  MARKS_ENTRY = 'marks:entry',
  REPORT_CARD_VIEW = 'report_card:view',
  REPORT_CARD_GENERATE = 'report_card:generate',
  BISE_MATRIC_MANAGE = 'bise_matric:manage',
  BISE_GAZETTE_INGEST = 'bise_gazette:ingest',

  // School Transport, Fleet, Routes & Bus Passes
  TRANSPORT_VIEW = 'transport:view',
  TRANSPORT_MANAGE = 'transport:manage',
  ROUTE_MANAGE = 'route:manage',
  VEHICLE_LOG_MANAGE = 'vehicle_log:manage',
  BUS_PASS_ISSUE = 'bus_pass:issue',
  BUS_PASS_VIEW = 'bus_pass:view',

  // Library Management, Catalog & Circulation
  LIBRARY_VIEW = 'library:view',
  LIBRARY_MANAGE = 'library:manage',
  BOOK_LEND = 'book:lend',
  BOOK_RETURN = 'book:return',
  LIBRARY_FINE_MANAGE = 'library_fine:manage',

  // Campus Inventory, Fixed Assets & Procurement
  INVENTORY_VIEW = 'inventory:view',
  INVENTORY_MANAGE = 'inventory:manage',
  ASSET_ACQUIRE = 'asset:acquire',
  ASSET_TRANSFER = 'asset:transfer',
  ASSET_MAINTAIN = 'asset:maintain',
  ASSET_DISPOSE = 'asset:dispose',
  ASSET_AUDIT = 'asset:audit',
  DEPRECIATION_POST = 'depreciation:post',

  // Admissions Lifecycle, Entrance Assessment & Merit Lists
  ADMISSION_APPLY = 'admission:apply',
  ADMISSION_VIEW = 'admission:view',
  ADMISSION_MANAGE = 'admission:manage',
  ADMISSION_ASSESS = 'admission:assess',
  MERIT_LIST_GENERATE = 'merit_list:generate',
  ENROLLMENT_CONVERT = 'enrollment:convert',

  // Timetable, Master Scheduling & Teacher Substitution
  TIMETABLE_VIEW = 'timetable:view',
  TIMETABLE_MANAGE = 'timetable:manage',
  TIMETABLE_GENERATE = 'timetable:generate',
  SUBSTITUTION_ASSIGN = 'substitution:assign',
  SUBSTITUTION_VIEW = 'substitution:view',

  // Hostel & Boarding House Management
  HOSTEL_VIEW = 'hostel:view',
  HOSTEL_MANAGE = 'hostel:manage',
  BED_ALLOCATE = 'bed:allocate',
  HOSTEL_ATTENDANCE_MARK = 'hostel_attendance:mark',
  HOSTEL_OUTPASS_MANAGE = 'hostel_outpass:manage',
  MESS_MANAGE = 'mess:manage',
  HOSTEL_FEE_POST = 'hostel_fee:post',

  // Alumni Network, Document Certification & Endowment Fund
  ALUMNI_VIEW = 'alumni:view',
  ALUMNI_MANAGE = 'alumni:manage',
  CERTIFICATE_ISSUE = 'certificate:issue',
  CERTIFICATE_VERIFY = 'certificate:verify',
  ENDOWMENT_DONATE = 'endowment:donate',
  ENDOWMENT_VIEW = 'endowment:view',
  ENDOWMENT_POST = 'endowment:post',

  // Parent-Teacher Meeting (PTM) & Feedback Desk
  PTM_VIEW = 'ptm:view',
  PTM_SCHEDULE = 'ptm:schedule',
  PTM_BOOK = 'ptm:book',
  PTM_FEEDBACK = 'ptm:feedback',

  // Multilingual CMS, Public Portal & Cantonment Board Compliance
  CMS_MANAGE = 'cms:manage',
  COMPLIANCE_VIEW = 'compliance:view',
  COMPLIANCE_GENERATE = 'compliance:generate',
  SYSTEM_BACKUP_EXECUTE = 'system_backup:execute',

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
