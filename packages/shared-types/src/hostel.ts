export enum HostelType {
  BOYS_HOSTEL = 'BOYS_HOSTEL',
  GIRLS_HOSTEL = 'GIRLS_HOSTEL',
}

export enum HostelRoomType {
  DORMITORY_4BED = 'DORMITORY_4BED',
  DORMITORY_6BED = 'DORMITORY_6BED',
  CUBICLE_2BED = 'CUBICLE_2BED',
  SINGLE_ROOM = 'SINGLE_ROOM',
}

export enum BedStatus {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
  MAINTENANCE = 'MAINTENANCE',
}

export enum BoardingAttendanceType {
  MORNING_WAKEUP = 'MORNING_WAKEUP', // 06:30 AM PT / Assembly
  EVENING_PREP = 'EVENING_PREP',     // 06:00 PM - 08:00 PM Supervised Study
  NIGHT_CURFEW = 'NIGHT_CURFEW',     // 10:00 PM Lights Out & Headcount
}

export enum BoardingAttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  ON_LEAVE = 'ON_LEAVE',
  SICK_BAY = 'SICK_BAY',
}

export enum OutpassType {
  DAY_LEAVE = 'DAY_LEAVE',
  WEEKEND_HOME = 'WEEKEND_HOME',
  MEDICAL_OUTPASS = 'MEDICAL_OUTPASS',
  EMERGENCY_LEAVE = 'EMERGENCY_LEAVE',
}

export enum OutpassStatus {
  REQUESTED = 'REQUESTED',
  APPROVED = 'APPROVED',
  DEPARTED = 'DEPARTED',
  RETURNED = 'RETURNED',
  OVERDUE = 'OVERDUE',
  REJECTED = 'REJECTED',
}

export enum MealType {
  BREAKFAST = 'BREAKFAST',
  LUNCH = 'LUNCH',
  DINNER = 'DINNER',
}

export interface HostelRoomDto {
  id: string;
  campusId: string;
  hostelName: string; // e.g. "Jinnah Hall (Senior Boys)"
  wingName: string;   // e.g. "East Wing - 1st Floor"
  roomNumber: string; // e.g. "R-104"
  roomType: HostelRoomType;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  createdAt: string;
}

export interface BedAllocationDto {
  id: string;
  campusId: string;
  roomId: string;
  roomNumber: string;
  hostelName: string;
  bedLabel: string; // e.g. "BED-JINNAH-R104-B2"
  studentId: string;
  studentName: string;
  admissionNumber: string;
  gradeTier: string;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate?: string | null;
  status: BedStatus;
  monthlyHostelFeePaisa: number; // e.g. 800,000 Paisa = Rs. 8,000
  monthlyMessFeePaisa: number;   // e.g. 1,200,000 Paisa = Rs. 12,000
  createdAt: string;
}

export interface BoardingAttendanceRecordDto {
  id: string;
  campusId: string;
  date: string; // YYYY-MM-DD
  checkpoint: BoardingAttendanceType;
  studentId: string;
  studentName: string;
  roomNumber: string;
  bedLabel: string;
  status: BoardingAttendanceStatus;
  remarks?: string;
  markedById: string;
  markedByName: string;
  createdAt: string;
}

export interface HostelOutpassDto {
  id: string;
  campusId: string;
  outpassNumber: string; // e.g. "LCPHS-OP-2026-0042"
  studentId: string;
  studentName: string;
  roomNumber: string;
  outpassType: OutpassType;
  departureTime: string; // ISO
  expectedReturnTime: string; // ISO
  actualReturnTime?: string | null;
  escortName: string;
  escortCnic: string;
  escortPhone: string;
  destinationAddress: string;
  reason: string;
  status: OutpassStatus;
  approvedById?: string;
  approvedByName?: string;
  gateGuardDepartureId?: string;
  gateGuardReturnId?: string;
  qrPayload: string;
  createdAt: string;
}

export interface MessMenuItemDto {
  id: string;
  campusId: string;
  dayOfWeek: string;
  mealType: MealType;
  dishName: string; // e.g. "Daal Mash & Chicken Qorma with Tandoori Roti"
  nutritionNotes?: string;
}

export interface CreateHostelRoomDto {
  campusId: string;
  hostelName: string;
  wingName: string;
  roomNumber: string;
  roomType: HostelRoomType;
  totalBeds: number;
}

export interface AllocateBedDto {
  campusId: string;
  roomId: string;
  bedLabel: string;
  studentId: string;
  studentName: string;
  admissionNumber: string;
  gradeTier: string;
  checkInDate: string;
  monthlyHostelFeePaisa?: number;
  monthlyMessFeePaisa?: number;
}

export interface MarkBoardingAttendanceDto {
  campusId: string;
  date: string;
  checkpoint: BoardingAttendanceType;
  records: Array<{
    studentId: string;
    studentName: string;
    roomNumber: string;
    bedLabel: string;
    status: BoardingAttendanceStatus;
    remarks?: string;
  }>;
}

export interface CreateHostelOutpassDto {
  campusId: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  outpassType: OutpassType;
  departureTime: string;
  expectedReturnTime: string;
  escortName: string;
  escortCnic: string;
  escortPhone: string;
  destinationAddress: string;
  reason: string;
}

export interface VerifyOutpassDto {
  campusId: string;
  outpassNumber: string;
  action: 'DEPART' | 'RETURN';
  gateGuardName: string;
}

export interface GenerateMessBillDto {
  campusId: string;
  billingMonth: string; // "2026-11"
}

export interface MessBillResultDto {
  billingMonth: string;
  totalBoardersBilled: number;
  totalMessPaisa: number;
  totalRoomRentPaisa: number;
  totalBilledPaisa: number;
  journalEntryId: string;
  isBalanced: boolean;
  debits: { account: string; amountPaisa: number }[];
  credits: { account: string; amountPaisa: number }[];
}
