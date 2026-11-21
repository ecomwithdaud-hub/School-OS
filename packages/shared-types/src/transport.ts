import { Paisa } from './finance';

export type VehicleType = 'BUS' | 'COASTER' | 'VAN';
export type VehicleStatus = 'ACTIVE' | 'IN_MAINTENANCE' | 'OUT_OF_SERVICE';
export type RouteStatus = 'ACTIVE' | 'INACTIVE';
export type BusPassStatus = 'ACTIVE' | 'SUSPENDED' | 'EXPIRED';
export type TripType = 'MORNING_PICKUP' | 'AFTERNOON_DROPOFF';
export type TripStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface VehicleDto {
  id: string;
  schoolId: string;
  campusId: string;
  campusName?: string;
  registrationNo: string; // e.g. "LEA-26-8910"
  model: string;          // e.g. "Isuzu NPR 50-Seater", "Toyota Coaster 29-Seater"
  type: VehicleType;
  seatingCapacity: number;
  assignedDriverId?: string;
  driverName?: string;
  driverPhone?: string;
  driverCnic?: string;
  conductorName?: string; // Route Ayah / Attendant
  conductorPhone?: string;
  fitnessExpiry: string;  // YYYY-MM-DD
  insuranceExpiry?: string;
  odometerKm: number;
  status: VehicleStatus;
  createdAt: Date | string;
}

export interface CreateVehicleDto {
  campusId: string;
  registrationNo: string;
  model: string;
  type: VehicleType;
  seatingCapacity: number;
  driverName?: string;
  driverPhone?: string;
  driverCnic?: string;
  conductorName?: string;
  conductorPhone?: string;
  fitnessExpiry: string;
  odometerKm?: number;
}

export interface RouteStopDto {
  id: string;
  routeId: string;
  stopOrder: number;
  stopName: string;
  stopNameUrdu?: string;
  landmark?: string;
  morningPickupTime: string;  // e.g. "06:45 AM"
  afternoonDropoffTime: string;// e.g. "02:15 PM"
  monthlyFarePaisa: Paisa;     // Integer paisa (e.g. 350000 = Rs. 3,500)
}

export interface TransportRouteDto {
  id: string;
  schoolId: string;
  campusId: string;
  campusName: string;
  routeCode: string; // e.g. "ROUTE-101", "ROUTE-102"
  routeName: string; // e.g. "Saddar Cantt ⇄ RA Bazar Express"
  vehicleId: string;
  vehicleRegNo: string;
  vehicleModel: string;
  vehicleCapacity: number;
  driverName: string;
  driverPhone: string;
  conductorName?: string;
  status: RouteStatus;
  totalStops: number;
  allocatedStudentsCount: number;
  stops: RouteStopDto[];
  createdAt: Date | string;
}

export interface CreateRouteDto {
  campusId: string;
  routeCode: string;
  routeName: string;
  vehicleId: string;
  stops: Array<{
    stopOrder: number;
    stopName: string;
    stopNameUrdu?: string;
    landmark?: string;
    morningPickupTime: string;
    afternoonDropoffTime: string;
    monthlyFarePaisa: Paisa;
  }>;
}

export interface StudentBusPassDto {
  id: string;
  passNumber: string; // e.g. "BP-2026-101-042"
  studentId: string;
  studentName: string;
  admissionNo: string;
  familyCode: string;
  classGrade: string;
  campusName: string;
  routeId: string;
  routeCode: string;
  routeName: string;
  stopId: string;
  stopName: string;
  morningPickupTime: string;
  afternoonDropoffTime: string;
  vehicleRegNo: string;
  driverName: string;
  driverPhone: string;
  conductorName?: string;
  conductorPhone?: string;
  monthlyFarePaisa: Paisa;
  monthlyFarePKR: string;
  status: BusPassStatus;
  issuedAt: string;
  validUntil: string;
  emergencyContact: string;
  qrPayload: string;
}

export interface IssueBusPassDto {
  studentId: string;
  routeId: string;
  stopId: string;
  emergencyContact: string;
  validUntil: string;
}

export interface VehicleExpenseDto {
  id: string;
  vehicleId: string;
  vehicleRegNo: string;
  schoolId: string;
  expenseType: 'FUEL' | 'MAINTENANCE' | 'FITNESS_TOKEN';
  amountPaisa: Paisa;
  odometerKm: number;
  liters?: number;
  receiptNo: string;
  date: string;
  notes?: string;
  isPostedToLedger: boolean;
  journalEntryId?: string;
  createdAt: Date | string;
}

export interface RecordVehicleExpenseDto {
  vehicleId: string;
  expenseType: 'FUEL' | 'MAINTENANCE' | 'FITNESS_TOKEN';
  amountPaisa: Paisa;
  odometerKm: number;
  liters?: number;
  receiptNo: string;
  date: string;
  notes?: string;
}

export interface TripManifestBoardingRecord {
  studentId: string;
  studentName: string;
  admissionNo: string;
  stopName: string;
  boarded: boolean;
  boardedAt?: string;
}

export interface TripLogDto {
  id: string;
  routeId: string;
  routeCode: string;
  tripDate: string; // YYYY-MM-DD
  tripType: TripType;
  status: TripStatus;
  startedAt?: string;
  completedAt?: string;
  boardedCount: number;
  absentCount: number;
  records: TripManifestBoardingRecord[];
}

export interface MarkTripManifestDto {
  routeId: string;
  tripDate: string;
  tripType: TripType;
  records: Array<{
    studentId: string;
    boarded: boolean;
  }>;
}
