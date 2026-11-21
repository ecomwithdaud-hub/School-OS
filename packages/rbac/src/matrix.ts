import { Role, Permission } from '@school-os/shared-types';

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  [Role.SUPER_ADMIN]: Object.values(Permission),

  [Role.BOARD_MEMBER]: [
    Permission.SCHOOL_VIEW,
    Permission.CAMPUS_VIEW,
    Permission.STUDENT_VIEW,
    Permission.FAMILY_VIEW,
    Permission.ATTENDANCE_VIEW,
    Permission.LEDGER_VIEW,
    Permission.ANNOUNCEMENT_VIEW,
  ],

  [Role.PRINCIPAL]: [
    Permission.SCHOOL_VIEW,
    Permission.CAMPUS_VIEW,
    Permission.CAMPUS_MANAGE,
    Permission.STUDENT_VIEW,
    Permission.FAMILY_VIEW,
    Permission.ENROLLMENT_MANAGE,
    Permission.ATTENDANCE_VIEW,
    Permission.ATTENDANCE_OVERRIDE,
    Permission.FEE_STRUCTURE_VIEW,
    Permission.CHALLAN_PREVIEW,
    Permission.LEDGER_VIEW,
    Permission.ANNOUNCEMENT_CREATE,
    Permission.ANNOUNCEMENT_VIEW,
    Permission.CHAT_ROOM_CREATE,
    Permission.CHAT_ROOM_VIEW,
    Permission.CHAT_MESSAGE_SEND,
    Permission.CHAT_MODERATE,
    Permission.AUDIT_VIEW,
  ],

  [Role.VICE_PRINCIPAL]: [
    Permission.SCHOOL_VIEW,
    Permission.CAMPUS_VIEW,
    Permission.STUDENT_VIEW,
    Permission.FAMILY_VIEW,
    Permission.ATTENDANCE_VIEW,
    Permission.ATTENDANCE_OVERRIDE,
    Permission.ANNOUNCEMENT_CREATE,
    Permission.ANNOUNCEMENT_VIEW,
    Permission.CHAT_ROOM_CREATE,
    Permission.CHAT_ROOM_VIEW,
    Permission.CHAT_MESSAGE_SEND,
    Permission.CHAT_MODERATE,
  ],

  [Role.CAMPUS_ADMIN]: [
    Permission.CAMPUS_VIEW,
    Permission.STUDENT_CREATE,
    Permission.STUDENT_VIEW,
    Permission.STUDENT_UPDATE,
    Permission.FAMILY_VIEW,
    Permission.FAMILY_MANAGE,
    Permission.ENROLLMENT_MANAGE,
    Permission.ATTENDANCE_VIEW,
    Permission.ATTENDANCE_OVERRIDE,
    Permission.ANNOUNCEMENT_CREATE,
    Permission.ANNOUNCEMENT_VIEW,
    Permission.CHAT_ROOM_CREATE,
    Permission.CHAT_ROOM_VIEW,
    Permission.CHAT_MESSAGE_SEND,
    Permission.CHAT_MODERATE,
  ],

  [Role.ACCOUNTS_OFFICER]: [
    Permission.SCHOOL_VIEW,
    Permission.CAMPUS_VIEW,
    Permission.STUDENT_VIEW,
    Permission.FAMILY_VIEW,
    Permission.FEE_STRUCTURE_VIEW,
    Permission.FEE_STRUCTURE_MANAGE,
    Permission.CHALLAN_PREVIEW,
    Permission.CHALLAN_MINT,
    Permission.PAYMENT_VERIFY,
    Permission.LEDGER_VIEW,
  ],

  [Role.TEACHER]: [
    Permission.CAMPUS_VIEW,
    Permission.STUDENT_VIEW,
    Permission.ATTENDANCE_MARK,
    Permission.ATTENDANCE_VIEW,
    Permission.ANNOUNCEMENT_VIEW,
    Permission.CHAT_ROOM_VIEW,
    Permission.CHAT_MESSAGE_SEND,
    Permission.CHAT_MODERATE,
  ],

  [Role.PARENT]: [
    Permission.STUDENT_VIEW,
    Permission.FAMILY_VIEW,
    Permission.ATTENDANCE_VIEW,
    Permission.ANNOUNCEMENT_VIEW,
    Permission.CHAT_ROOM_VIEW,
    Permission.CHAT_MESSAGE_SEND,
  ],

  [Role.STUDENT]: [
    Permission.ATTENDANCE_VIEW,
    Permission.ANNOUNCEMENT_VIEW,
    Permission.CHAT_ROOM_VIEW,
    Permission.CHAT_MESSAGE_SEND,
  ],

  [Role.SUPPORT_STAFF]: [
    Permission.CAMPUS_VIEW,
  ],

  [Role.GATE_GUARD]: [
    Permission.CAMPUS_VIEW,
    Permission.STUDENT_VIEW,
  ],
};
