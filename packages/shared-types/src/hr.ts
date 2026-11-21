export enum StaffCategory {
  TEACHING = 'TEACHING',
  ADMIN = 'ADMIN',
  ACCOUNTS = 'ACCOUNTS',
  AYAH = 'AYAH',
  GUARD = 'GUARD',
  SWEEPER = 'SWEEPER',
  CANTEEN = 'CANTEEN',
  DRIVER = 'DRIVER',
  LABOR = 'LABOR',
}

export enum StaffContractType {
  PERMANENT = 'PERMANENT',
  PROBATION = 'PROBATION',
  CONTRACT = 'CONTRACT',
  DAILY_WAGE = 'DAILY_WAGE',
}

export enum StaffStatus {
  ACTIVE = 'ACTIVE',
  ON_LEAVE = 'ON_LEAVE',
  RESIGNED = 'RESIGNED',
  TERMINATED = 'TERMINATED',
}

export enum StaffAttendanceStatus {
  PRESENT = 'PRESENT',
  LATE = 'LATE',
  HALF_DAY = 'HALF_DAY',
  ABSENT = 'ABSENT',
  ON_LEAVE = 'ON_LEAVE',
}

export enum BiometricPunchType {
  CHECK_IN = 'CHECK_IN',
  CHECK_OUT = 'CHECK_OUT',
  BREAK_OUT = 'BREAK_OUT',
  BREAK_IN = 'BREAK_IN',
}

export enum SalaryAdvanceStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  DISBURSED = 'DISBURSED',
  RECOVERED = 'RECOVERED',
  REJECTED = 'REJECTED',
}

export enum PayrollRunStatus {
  DRAFT = 'DRAFT',
  APPROVED = 'APPROVED',
  POSTED_TO_LEDGER = 'POSTED_TO_LEDGER',
  PAID = 'PAID',
}

export enum PaySlipStatus {
  UNPAID = 'UNPAID',
  PAID = 'PAID',
}

export enum SalaryDisbursementMethod {
  BANK_TRANSFER = 'BANK_TRANSFER',
  CASH = 'CASH',
  CHEQUE = 'CHEQUE',
}

export interface StaffProfileDto {
  id: string;
  userId: string;
  campusId: string;
  campusName?: string;
  employeeCode: string;
  fullName: string;
  cnic?: string;
  phone?: string;
  designation: string;
  department: string;
  category: StaffCategory;
  contractType: StaffContractType;
  status: StaffStatus;
  baseSalaryPaisa: string | number;
  shiftStart?: string;
  shiftEnd?: string;
  hireDate: string;
  biometricEnrollmentId?: string;
}

export interface BiometricDeviceDto {
  id: string;
  schoolId: string;
  campusId: string;
  deviceName: string;
  deviceIp?: string;
  deviceModel?: string;
  location: string;
  isActive: boolean;
  lastHeartbeatAt?: string;
}

export interface BiometricPunchItem {
  employeeCode: string;
  timestamp: string; // ISO string
  punchType: BiometricPunchType;
  terminalId?: string;
}

export interface BiometricPunchSyncDto {
  biometricDeviceId: string;
  punches: BiometricPunchItem[];
}

export interface StaffAttendanceRecordDto {
  id: string;
  staffProfileId: string;
  employeeCode?: string;
  employeeName?: string;
  date: string; // YYYY-MM-DD
  checkInTime?: string;
  checkOutTime?: string;
  status: StaffAttendanceStatus;
  lateMinutes: number;
  overtimeMinutes: number;
  remarks?: string;
}

export interface SalaryAdvanceRequestDto {
  staffProfileId: string;
  amountPaisa: number;
  recoveryMonths?: number;
  reason: string;
}

export interface SalaryAdvanceDto {
  id: string;
  schoolId: string;
  staffProfileId: string;
  employeeName?: string;
  employeeCode?: string;
  amountPaisa: string | number;
  recoveryMonths: number;
  monthlyDeductionPaisa: string | number;
  remainingBalancePaisa: string | number;
  reason: string;
  status: SalaryAdvanceStatus;
  disbursedDate?: string;
  approvedByUserId?: string;
  createdAt: string;
}

export interface GeneratePayrollDto {
  campusId?: string;
  billingMonth: string; // YYYY-MM
}

export interface PaySlipDto {
  id: string;
  payrollRunId: string;
  staffProfileId: string;
  employeeCode: string;
  employeeName: string;
  designation: string;
  category: StaffCategory;
  baseSalaryPaisa: string | number;
  allowancesPaisa: string | number;
  grossSalaryPaisa: string | number;
  absentDeductionPaisa: string | number;
  lateDeductionPaisa: string | number;
  advanceDeductionPaisa: string | number;
  otherDeductionsPaisa: string | number;
  totalDeductionsPaisa: string | number;
  netSalaryPaisa: string | number;
  paymentStatus: PaySlipStatus;
  paymentMethod: SalaryDisbursementMethod;
  paidAt?: string;
}

export interface PayrollRunDto {
  id: string;
  schoolId: string;
  campusId?: string;
  campusName?: string;
  billingMonth: string;
  totalGrossPaisa: string | number;
  totalDeductionsPaisa: string | number;
  totalNetPaisa: string | number;
  status: PayrollRunStatus;
  approvedByUserId?: string;
  journalEntryId?: string;
  createdAt: string;
  paySlips?: PaySlipDto[];
}
