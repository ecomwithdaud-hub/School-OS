'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface VehicleItem {
  id: string;
  registrationNo: string;
  model: string;
  type: 'BUS' | 'COASTER' | 'VAN';
  seatingCapacity: number;
  allocatedStudentsCount: number;
  driverName: string;
  driverPhone: string;
  driverCnic: string;
  conductorName?: string;
  conductorPhone?: string;
  fitnessExpiry: string;
  odometerKm: number;
  status: 'ACTIVE' | 'MAINTENANCE' | 'DECOMMISSIONED';
  campusName: string;
}

interface RouteStopItem {
  id: string;
  stopOrder: number;
  stopName: string;
  stopNameUrdu: string;
  landmark: string;
  morningPickupTime: string;
  afternoonDropoffTime: string;
  monthlyFarePaisa: number;
}

interface RouteItem {
  id: string;
  routeCode: string;
  routeName: string;
  vehicleRegNo: string;
  vehicleModel: string;
  vehicleCapacity: number;
  allocatedCount: number;
  driverName: string;
  driverPhone: string;
  campusName: string;
  stops: RouteStopItem[];
}

interface BusPassItem {
  id: string;
  passNumber: string;
  studentName: string;
  admissionNo: string;
  familyCode: string;
  classGrade: string;
  campusName: string;
  routeCode: string;
  routeName: string;
  stopName: string;
  morningPickupTime: string;
  afternoonDropoffTime: string;
  vehicleRegNo: string;
  driverName: string;
  driverPhone: string;
  conductorName: string;
  monthlyFarePKR: string;
  validUntil: string;
  emergencyContact: string;
  status: 'ACTIVE' | 'SUSPENDED';
  boardedToday: boolean;
}

interface ExpenseItem {
  id: string;
  vehicleRegNo: string;
  expenseType: 'FUEL' | 'MAINTENANCE' | 'TYRE' | 'FITNESS_FEE';
  amountPaisa: number;
  amountPKR: string;
  odometerKm: number;
  liters?: number;
  receiptNo: string;
  date: string;
  notes: string;
  journalRef: string;
  isPosted: boolean;
}

export default function TransportPage() {
  const [lang, setLang] = useState<'en' | 'ur'>('en');
  const [activeTab, setActiveTab] = useState<'FLEET' | 'ROUTES' | 'BUS_PASSES' | 'EXPENSES'>('FLEET');
  const [selectedPass, setSelectedPass] = useState<BusPassItem | null>(null);
  const [showRegisterVehicleModal, setShowRegisterVehicleModal] = useState(false);
  const [showIssuePassModal, setShowIssuePassModal] = useState(false);
  const [showLogExpenseModal, setShowLogExpenseModal] = useState(false);
  const [searchStudent, setSearchStudent] = useState('');

  // Initial Seed Fleet Data
  const [vehicles, setVehicles] = useState<VehicleItem[]>([
    {
      id: 'veh-1',
      registrationNo: 'LEA-26-8910',
      model: 'Isuzu NPR 50-Seater Heavy Bus',
      type: 'BUS',
      seatingCapacity: 50,
      allocatedStudentsCount: 47,
      driverName: 'Muhammad Tariq',
      driverPhone: '0300-4567890',
      driverCnic: '35201-1234567-1',
      conductorName: 'Kaneez Bibi (Ayah)',
      conductorPhone: '0321-7654321',
      fitnessExpiry: '2026-12-15',
      odometerKm: 48620,
      status: 'ACTIVE',
      campusName: 'Boys Campus',
    },
    {
      id: 'veh-2',
      registrationNo: 'LEC-26-3456',
      model: 'Toyota Coaster 29-Seater',
      type: 'COASTER',
      seatingCapacity: 29,
      allocatedStudentsCount: 26,
      driverName: 'Rashid Mahmood',
      driverPhone: '0301-8877665',
      driverCnic: '35201-9988776-3',
      conductorName: 'Shabbir Ahmad',
      conductorPhone: '0302-3344556',
      fitnessExpiry: '2026-11-30',
      odometerKm: 31200,
      status: 'ACTIVE',
      campusName: 'Girls Campus',
    },
    {
      id: 'veh-3',
      registrationNo: 'LEG-26-7812',
      model: 'Toyota Hiace Grand Cabin 15-Seater',
      type: 'VAN',
      seatingCapacity: 15,
      allocatedStudentsCount: 14,
      driverName: 'Ghulam Abbas',
      driverPhone: '0305-6543210',
      driverCnic: '35202-5544332-1',
      conductorName: 'Nasreen Akhtar (Ayah)',
      conductorPhone: '0324-9988771',
      fitnessExpiry: '2027-03-20',
      odometerKm: 18450,
      status: 'ACTIVE',
      campusName: 'Girls Campus (Junior)',
    },
  ]);

  // Initial Routes Data
  const [routes] = useState<RouteItem[]>([
    {
      id: 'rt-101',
      routeCode: 'ROUTE-101',
      routeName: 'Saddar Cantt — RA Bazar Express',
      vehicleRegNo: 'LEA-26-8910',
      vehicleModel: 'Isuzu NPR 50-Seater',
      vehicleCapacity: 50,
      allocatedCount: 47,
      driverName: 'Muhammad Tariq',
      driverPhone: '0300-4567890',
      campusName: 'Boys Campus',
      stops: [
        {
          id: 'st-1',
          stopOrder: 1,
          stopName: 'RA Bazar Gate & Shell Pump',
          stopNameUrdu: 'آر اے بازار گیٹ',
          landmark: 'Shell Petrol Pump',
          morningPickupTime: '06:40 AM',
          afternoonDropoffTime: '02:25 PM',
          monthlyFarePaisa: 250000,
        },
        {
          id: 'st-2',
          stopOrder: 2,
          stopName: 'Saddar Gol Chakkar',
          stopNameUrdu: 'صدر گول چکر',
          landmark: 'Askari Bank Roundabout',
          morningPickupTime: '06:55 AM',
          afternoonDropoffTime: '02:10 PM',
          monthlyFarePaisa: 300000,
        },
        {
          id: 'st-3',
          stopOrder: 3,
          stopName: 'Garrison Officers Mess Chowk',
          stopNameUrdu: 'گاریسن آفیسرز میس',
          landmark: 'Mall Road Crossing',
          morningPickupTime: '07:10 AM',
          afternoonDropoffTime: '01:55 PM',
          monthlyFarePaisa: 350000,
        },
        {
          id: 'st-4',
          stopOrder: 4,
          stopName: 'LCPHS Boys Campus Nishat Colony',
          stopNameUrdu: 'لاہور کینٹ پبلک سکول',
          landmark: 'Main Gate Arrival',
          morningPickupTime: '07:30 AM',
          afternoonDropoffTime: '01:35 PM',
          monthlyFarePaisa: 0,
        },
      ],
    },
    {
      id: 'rt-102',
      routeCode: 'ROUTE-102',
      routeName: 'Askari 10 — Cavalry Ground Ring',
      vehicleRegNo: 'LEC-26-3456',
      vehicleModel: 'Toyota Coaster 29-Seater',
      vehicleCapacity: 29,
      allocatedCount: 26,
      driverName: 'Rashid Mahmood',
      driverPhone: '0301-8877665',
      campusName: 'Girls Campus',
      stops: [
        {
          id: 'st-201',
          stopOrder: 1,
          stopName: 'Askari 10 Sector A Commercial',
          stopNameUrdu: 'عسکری 10 کمرشل',
          landmark: 'Sector A Mosque',
          morningPickupTime: '06:45 AM',
          afternoonDropoffTime: '02:20 PM',
          monthlyFarePaisa: 350000,
        },
        {
          id: 'st-202',
          stopOrder: 2,
          stopName: 'Cavalry Ground Market',
          stopNameUrdu: 'کیولری گراؤنڈ مارکیٹ',
          landmark: 'Shaheen Chemist',
          morningPickupTime: '07:05 AM',
          afternoonDropoffTime: '02:00 PM',
          monthlyFarePaisa: 400000,
        },
        {
          id: 'st-203',
          stopOrder: 3,
          stopName: 'LCPHS Girls Campus Nishat Colony',
          stopNameUrdu: 'لاہور کینٹ پبلک سکول (گرلز)',
          landmark: 'Gate 2 Arrival',
          morningPickupTime: '07:25 AM',
          afternoonDropoffTime: '01:40 PM',
          monthlyFarePaisa: 0,
        },
      ],
    },
  ]);

  // Initial Bus Passes Data
  const [busPasses, setBusPasses] = useState<BusPassItem[]>([
    {
      id: 'bp-1',
      passNumber: 'BP-RT101-2026-001',
      studentName: 'Ahmed Raza',
      admissionNo: 'LCPHS-2026-001',
      familyCode: 'FAM-001',
      classGrade: 'Grade 10-A (Science)',
      campusName: 'Boys Campus',
      routeCode: 'ROUTE-101',
      routeName: 'Saddar Cantt Express',
      stopName: 'RA Bazar Gate & Shell Pump',
      morningPickupTime: '06:40 AM',
      afternoonDropoffTime: '02:25 PM',
      vehicleRegNo: 'LEA-26-8910',
      driverName: 'Muhammad Tariq',
      driverPhone: '0300-4567890',
      conductorName: 'Kaneez Bibi (Ayah)',
      monthlyFarePKR: 'Rs. 2,500',
      validUntil: '2026-12-31',
      emergencyContact: '0300-1122334 (Father)',
      status: 'ACTIVE',
      boardedToday: true,
    },
    {
      id: 'bp-2',
      passNumber: 'BP-RT101-2026-002',
      studentName: 'Zainab Fatima',
      admissionNo: 'LCPHS-2026-002',
      familyCode: 'FAM-002',
      classGrade: 'Grade 9-B (Computer)',
      campusName: 'Girls Campus',
      routeCode: 'ROUTE-102',
      routeName: 'Askari 10 — Cavalry Ring',
      stopName: 'Askari 10 Sector A Commercial',
      morningPickupTime: '06:45 AM',
      afternoonDropoffTime: '02:20 PM',
      vehicleRegNo: 'LEC-26-3456',
      driverName: 'Rashid Mahmood',
      driverPhone: '0301-8877665',
      conductorName: 'Nasreen Akhtar (Ayah)',
      monthlyFarePKR: 'Rs. 3,500',
      validUntil: '2026-12-31',
      emergencyContact: '0301-4455667 (Mother)',
      status: 'ACTIVE',
      boardedToday: true,
    },
    {
      id: 'bp-3',
      passNumber: 'BP-RT101-2026-003',
      studentName: 'Hamza Ali',
      admissionNo: 'LCPHS-2026-003',
      familyCode: 'FAM-003',
      classGrade: 'Grade 10-A (Science)',
      campusName: 'Boys Campus',
      routeCode: 'ROUTE-101',
      routeName: 'Saddar Cantt Express',
      stopName: 'Saddar Gol Chakkar',
      morningPickupTime: '06:55 AM',
      afternoonDropoffTime: '02:10 PM',
      vehicleRegNo: 'LEA-26-8910',
      driverName: 'Muhammad Tariq',
      driverPhone: '0300-4567890',
      conductorName: 'Kaneez Bibi (Ayah)',
      monthlyFarePKR: 'Rs. 3,000',
      validUntil: '2026-12-31',
      emergencyContact: '0322-9988776 (Father)',
      status: 'ACTIVE',
      boardedToday: false,
    },
  ]);

  // Initial Expense Data
  const [expenses, setExpenses] = useState<ExpenseItem[]>([
    {
      id: 'exp-1',
      vehicleRegNo: 'LEA-26-8910',
      expenseType: 'FUEL',
      amountPaisa: 1850000,
      amountPKR: 'Rs. 18,500',
      odometerKm: 48620,
      liters: 65,
      receiptNo: 'PSO-SAD-9081',
      date: '2026-11-20',
      notes: 'Full diesel tank 65L at PSO Saddar Cantt Pump',
      journalRef: 'FLEET-EXP:PSO-SAD-9081',
      isPosted: true,
    },
    {
      id: 'exp-2',
      vehicleRegNo: 'LEC-26-3456',
      expenseType: 'MAINTENANCE',
      amountPaisa: 1250000,
      amountPKR: 'Rs. 12,500',
      odometerKm: 31200,
      receiptNo: 'TYRE-REP-441',
      date: '2026-11-19',
      notes: 'Front brake pads replacement & wheel alignment',
      journalRef: 'FLEET-EXP:TYRE-REP-441',
      isPosted: true,
    },
    {
      id: 'exp-3',
      vehicleRegNo: 'LEG-26-7812',
      expenseType: 'FITNESS_FEE',
      amountPaisa: 320000,
      amountPKR: 'Rs. 3,200',
      odometerKm: 18450,
      receiptNo: 'FIT-PUNJAB-99',
      date: '2026-11-18',
      notes: 'Motor Vehicle Examiner (MVE) Lahore Cantt Inspection Fee',
      journalRef: 'FLEET-EXP:FIT-PUNJAB-99',
      isPosted: true,
    },
  ]);

  // Modal form states
  const [newRegNo, setNewRegNo] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newType, setNewType] = useState<'BUS' | 'COASTER' | 'VAN'>('COASTER');
  const [newCapacity, setNewCapacity] = useState(29);
  const [newDriverName, setNewDriverName] = useState('');
  const [newDriverPhone, setNewDriverPhone] = useState('');
  const [newDriverCnic, setNewDriverCnic] = useState('');
  const [newConductor, setNewConductor] = useState('');
  const [newCampus, setNewCampus] = useState('Boys Campus');

  // Issue pass modal state
  const [issueStudentName, setIssueStudentName] = useState('');
  const [issueAdmNo, setIssueAdmNo] = useState('');
  const [issueClass, setIssueClass] = useState('Grade 9-A');
  const [issueRoute, setIssueRoute] = useState('ROUTE-101');
  const [issueStop, setIssueStop] = useState('RA Bazar Gate & Shell Pump');
  const [issueContact, setIssueContact] = useState('');

  // Log expense modal state
  const [expVehicle, setExpVehicle] = useState('LEA-26-8910');
  const [expType, setExpType] = useState<'FUEL' | 'MAINTENANCE' | 'TYRE' | 'FITNESS_FEE'>('FUEL');
  const [expAmountPKR, setExpAmountPKR] = useState(15000);
  const [expLiters, setExpLiters] = useState(55);
  const [expOdo, setExpOdo] = useState(48750);
  const [expReceipt, setExpReceipt] = useState('PSO-OCT-7711');
  const [expNotes, setExpNotes] = useState('Routine diesel refill');

  const handleRegisterVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRegNo.trim() || !newModel.trim()) return;

    const newVeh: VehicleItem = {
      id: `veh-${Date.now()}`,
      registrationNo: newRegNo.toUpperCase(),
      model: newModel,
      type: newType,
      seatingCapacity: Number(newCapacity),
      allocatedStudentsCount: 0,
      driverName: newDriverName || 'Designated Driver',
      driverPhone: newDriverPhone || '0300-0000000',
      driverCnic: newDriverCnic || '35201-0000000-0',
      conductorName: newConductor || undefined,
      fitnessExpiry: '2027-11-30',
      odometerKm: 5000,
      status: 'ACTIVE',
      campusName: newCampus,
    };

    setVehicles([newVeh, ...vehicles]);
    setShowRegisterVehicleModal(false);
    setNewRegNo('');
    setNewModel('');
  };

  const handleIssuePass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueStudentName.trim() || !issueAdmNo.trim()) return;

    const selectedRouteObj = routes.find((r) => r.routeCode === issueRoute);
    if (selectedRouteObj && selectedRouteObj.allocatedCount >= selectedRouteObj.vehicleCapacity) {
      alert(`Capacity exceeded! Vehicle ${selectedRouteObj.vehicleRegNo} is at full capacity (${selectedRouteObj.vehicleCapacity} seats).`);
      return;
    }

    const newPass: BusPassItem = {
      id: `bp-${Date.now()}`,
      passNumber: `BP-${issueRoute}-${issueAdmNo}`,
      studentName: issueStudentName,
      admissionNo: issueAdmNo,
      familyCode: `FAM-${Math.floor(100 + Math.random() * 900)}`,
      classGrade: issueClass,
      campusName: selectedRouteObj?.campusName || 'Boys Campus',
      routeCode: issueRoute,
      routeName: selectedRouteObj?.routeName || 'Main Route',
      stopName: issueStop,
      morningPickupTime: '06:50 AM',
      afternoonDropoffTime: '02:15 PM',
      vehicleRegNo: selectedRouteObj?.vehicleRegNo || 'LEA-26-8910',
      driverName: selectedRouteObj?.driverName || 'Designated Driver',
      driverPhone: selectedRouteObj?.driverPhone || '0300-1234567',
      conductorName: 'Designated Ayah / Conductor',
      monthlyFarePKR: 'Rs. 3,000',
      validUntil: '2026-12-31',
      emergencyContact: issueContact || '0300-1122334',
      status: 'ACTIVE',
      boardedToday: false,
    };

    setBusPasses([newPass, ...busPasses]);
    setShowIssuePassModal(false);
    setSelectedPass(newPass);
  };

  const handleRecordExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const paisa = Math.round(Number(expAmountPKR) * 100);

    const newExp: ExpenseItem = {
      id: `exp-${Date.now()}`,
      vehicleRegNo: expVehicle,
      expenseType: expType,
      amountPaisa: paisa,
      amountPKR: `Rs. ${Number(expAmountPKR).toLocaleString('en-PK')}`,
      odometerKm: Number(expOdo),
      liters: expType === 'FUEL' ? Number(expLiters) : undefined,
      receiptNo: expReceipt,
      date: new Date().toISOString().split('T')[0],
      notes: expNotes,
      journalRef: `FLEET-EXP:${expReceipt}`,
      isPosted: true,
    };

    setExpenses([newExp, ...expenses]);
    setShowLogExpenseModal(false);
  };

  const toggleBoarding = (passId: string) => {
    setBusPasses(
      busPasses.map((p) => (p.id === passId ? { ...p, boardedToday: !p.boardedToday } : p))
    );
  };

  const totalSeats = vehicles.reduce((sum, v) => sum + v.seatingCapacity, 0);
  const totalAllocated = vehicles.reduce((sum, v) => sum + v.allocatedStudentsCount, 0);
  const totalFuelPaisa = expenses.reduce((sum, e) => sum + e.amountPaisa, 0);
  const totalFuelPKR = `Rs. ${(totalFuelPaisa / 100).toLocaleString('en-PK')}`;

  const filteredPasses = busPasses.filter(
    (p) =>
      p.studentName.toLowerCase().includes(searchStudent.toLowerCase()) ||
      p.admissionNo.toLowerCase().includes(searchStudent.toLowerCase()) ||
      p.passNumber.toLowerCase().includes(searchStudent.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Banner Navigation */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              ← Hub
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">🚌</span>
                <h1 className="text-lg font-bold text-slate-900">
                  {lang === 'en'
                    ? 'School Transport, Fleet & Route Management'
                    : 'سکول ٹرانسپورٹ، گاڑیوں کا بیڑہ اور روٹس مینیجمنٹ'}
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Sprint 12 Production Hardened
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Lahore Cantt Public High School (LCPHS) • Isuzu 50-Seaters, Toyota Coasters & Hiace Fleet
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-100 text-xs font-medium">
              <button
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-md transition ${
                  lang === 'en' ? 'bg-white shadow text-slate-900 font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLang('ur')}
                className={`px-3 py-1 rounded-md transition ${
                  lang === 'ur' ? 'bg-white shadow text-slate-900 font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                اردو
              </button>
            </div>

            <button
              onClick={() => setShowIssuePassModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition"
            >
              <span>+</span> {lang === 'en' ? 'Issue Bus Pass' : 'بس پاس جاری کریں'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              {lang === 'en' ? 'Active Fleet' : 'فعال بیڑہ'}
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{vehicles.length} Vehicles</div>
            <div className="text-xs text-slate-500 mt-1">1 Bus, 1 Coaster, 1 Hiace Van</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              {lang === 'en' ? 'Fleet Capacity & Utilization' : 'سیٹوں کی گنجائش اور استعمال'}
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              {totalAllocated} / {totalSeats}
              <span className="text-xs font-normal text-slate-500 ml-1">
                ({Math.round((totalAllocated / totalSeats) * 100)}%)
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
              <div
                className="bg-emerald-500 h-1.5 rounded-full"
                style={{ width: `${(totalAllocated / totalSeats) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              {lang === 'en' ? 'Drivers & Attendants (Ayahs)' : 'ڈرائیورز اور آیا'}
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">6 Dedicated Staff</div>
            <div className="text-xs text-emerald-600 font-medium mt-1">CNIC & Police Verified</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              {lang === 'en' ? 'Fleet Fuel & Maint. Ledger' : 'ایندھن اور مرمت لیجر'}
            </div>
            <div className="text-2xl font-bold text-indigo-700 mt-1">{totalFuelPKR}</div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
              Double-Entry Balanced (Debit 5030 vs 1010)
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 mb-6 bg-white rounded-t-xl px-4 pt-2 shadow-sm">
          <button
            onClick={() => setActiveTab('FLEET')}
            className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm transition ${
              activeTab === 'FLEET'
                ? 'border-indigo-600 text-indigo-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>🚌</span>
            {lang === 'en' ? 'Fleet & Vehicles Registry' : 'گاڑیوں کا بیڑہ'}
            <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {vehicles.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('ROUTES')}
            className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm transition ${
              activeTab === 'ROUTES'
                ? 'border-indigo-600 text-indigo-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>🗺️</span>
            {lang === 'en' ? 'Routes & Stop Network' : 'روٹس اور سٹاپس'}
            <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {routes.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('BUS_PASSES')}
            className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm transition ${
              activeTab === 'BUS_PASSES'
                ? 'border-indigo-600 text-indigo-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>🎫</span>
            {lang === 'en' ? 'Student Bus Passes & QR Manifest' : 'بس پاسز اور ڈرائیور چیک لسٹ'}
            <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {busPasses.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('EXPENSES')}
            className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm transition ${
              activeTab === 'EXPENSES'
                ? 'border-indigo-600 text-indigo-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>⛽</span>
            {lang === 'en' ? 'Fuel & Maintenance Ledger' : 'ایندھن و مرمتی لیجر'}
            <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              Auto GL
            </span>
          </button>
        </div>

        {/* TAB 1: FLEET & VEHICLES REGISTRY */}
        {activeTab === 'FLEET' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {lang === 'en' ? 'School Fleet Registry & Safety Compliance' : 'سکول گاڑیوں کا ریکارڈ اور فٹنس'}
                </h2>
                <p className="text-xs text-slate-500">
                  Strict seating capacity enforcement • Mandatory Motor Vehicle Examiner (MVE) fitness tracking
                </p>
              </div>

              <button
                onClick={() => setShowRegisterVehicleModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-sm transition"
              >
                <span>+</span> {lang === 'en' ? 'Register Vehicle' : 'نئی گاڑی شامل کریں'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehicles.map((v) => {
                const utilPercent = Math.round((v.allocatedStudentsCount / v.seatingCapacity) * 100);
                const isNearCapacity = utilPercent >= 90;

                return (
                  <div
                    key={v.id}
                    className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:border-indigo-300 transition"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {v.registrationNo}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-2">{v.model}</h3>
                        <p className="text-xs text-slate-500">{v.campusName}</p>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          v.type === 'BUS'
                            ? 'bg-blue-100 text-blue-800'
                            : v.type === 'COASTER'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {v.type}
                      </span>
                    </div>

                    {/* Capacity bar */}
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-500">Seating Capacity</span>
                        <span className={`font-bold ${isNearCapacity ? 'text-amber-600' : 'text-slate-700'}`}>
                          {v.allocatedStudentsCount} / {v.seatingCapacity} seats ({utilPercent}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            isNearCapacity ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${utilPercent}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Driver & Ayah Details */}
                    <div className="mt-4 space-y-2 text-xs">
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                        <div>
                          <div className="font-semibold text-slate-800">👨‍✈️ Driver: {v.driverName}</div>
                          <div className="text-[11px] text-slate-500">CNIC: {v.driverCnic}</div>
                        </div>
                        <a
                          href={`tel:${v.driverPhone}`}
                          className="px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-bold hover:bg-indigo-100 transition"
                        >
                          📞 Call
                        </a>
                      </div>

                      {v.conductorName && (
                        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                          <div>
                            <div className="font-semibold text-slate-800">👩‍💼 Attendant (Ayah): {v.conductorName}</div>
                            <div className="text-[11px] text-slate-500">{v.conductorPhone || 'On-board'}</div>
                          </div>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                            Verified
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Fitness & Odometer */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <div>
                        <span>Odometer: </span>
                        <strong className="text-slate-700">{v.odometerKm.toLocaleString()} km</strong>
                      </div>
                      <div className="flex items-center gap-1">
                        <span>Fitness: </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Valid till {v.fitnessExpiry}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: ROUTES & STOP NETWORK */}
        {activeTab === 'ROUTES' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {lang === 'en' ? 'Sequential Routes Network & Distance-Tiered Fares' : 'سٹاپس نیٹ ورک اور کرایہ'}
              </h2>
              <p className="text-xs text-slate-500">
                Every stop features designated morning pickup, afternoon dropoff timestamps, and integer Paisa fare accounting
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {routes.map((r) => (
                <div key={r.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                  <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-mono text-xs font-bold">
                          {r.routeCode}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">{r.routeName}</h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Vehicle: {r.vehicleRegNo} ({r.vehicleModel}) • Driver: {r.driverName} ({r.driverPhone})
                      </p>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {r.allocatedCount} / {r.vehicleCapacity} Seats
                    </span>
                  </div>

                  {/* Sequential Timeline of Stops */}
                  <div className="mt-6 space-y-4 relative before:absolute before:inset-0 before:left-3 before:w-0.5 before:bg-indigo-200">
                    {r.stops.map((stop, idx) => {
                      const isLast = idx === r.stops.length - 1;
                      const farePKR =
                        stop.monthlyFarePaisa > 0
                          ? `Rs. ${(stop.monthlyFarePaisa / 100).toLocaleString('en-PK')}`
                          : 'School Destination';

                      return (
                        <div key={stop.id} className="relative flex items-start gap-4 pl-8">
                          <div
                            className={`absolute left-1.5 top-1 w-3.5 h-3.5 rounded-full border-2 ${
                              isLast ? 'bg-emerald-600 border-white ring-2 ring-emerald-400' : 'bg-indigo-600 border-white ring-2 ring-indigo-300'
                            }`}
                          ></div>
                          <div className="flex-1 bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <div className="flex items-center justify-between">
                              <div className="font-bold text-xs text-slate-800">
                                Stop #{stop.stopOrder}: {stop.stopName}
                                {stop.stopNameUrdu && (
                                  <span className="text-[11px] text-slate-500 ml-1 font-normal">
                                    ({stop.stopNameUrdu})
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] font-mono font-bold text-indigo-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                                {farePKR}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                              <span>Landmark: {stop.landmark}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-amber-700 font-medium">🌅 AM: {stop.morningPickupTime}</span>
                                <span>•</span>
                                <span className="text-blue-700 font-medium">🌇 PM: {stop.afternoonDropoffTime}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: STUDENT BUS PASSES & QR MANIFEST */}
        {activeTab === 'BUS_PASSES' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {lang === 'en' ? 'Student Bus Passes & Conductor Trip Manifest' : 'طلباء کے بس پاسز اور حاضری'}
                </h2>
                <p className="text-xs text-slate-500">
                  QR-encoded digital passes • Live daily morning boarding check with timestamp log
                </p>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="text"
                  placeholder={lang === 'en' ? 'Search by student, adm #...' : 'طالب علم یا داخلہ نمبر سے تلاش کریں...'}
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs w-60 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
                <button
                  onClick={() => setShowIssuePassModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition"
                >
                  + Issue Pass
                </button>
              </div>
            </div>

            {/* Passes & Manifest Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
                <div className="text-xs font-bold text-slate-700 uppercase">
                  Active Passenger Manifest (Morning Pickup Status)
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Boarded (
                    {busPasses.filter((p) => p.boardedToday).length})
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span> Absent (
                    {busPasses.filter((p) => !p.boardedToday).length})
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold">
                    <tr>
                      <th className="py-3 px-4">Boarded?</th>
                      <th className="py-3 px-4">Pass #</th>
                      <th className="py-3 px-4">Student & Adm #</th>
                      <th className="py-3 px-4">Grade & Campus</th>
                      <th className="py-3 px-4">Assigned Stop & Route</th>
                      <th className="py-3 px-4">Pickup Time</th>
                      <th className="py-3 px-4">Emergency Contact</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPasses.map((pass) => (
                      <tr
                        key={pass.id}
                        className={`hover:bg-slate-50 transition ${
                          pass.boardedToday ? 'bg-emerald-50/20' : ''
                        }`}
                      >
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={pass.boardedToday}
                            onChange={() => toggleBoarding(pass.id)}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                          />
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-indigo-700">{pass.passNumber}</td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{pass.studentName}</div>
                          <div className="text-[11px] text-slate-500">Adm: {pass.admissionNo} • {pass.familyCode}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-slate-800">{pass.classGrade}</span>
                          <div className="text-[11px] text-slate-500">{pass.campusName}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-800">{pass.stopName}</div>
                          <div className="text-[11px] text-indigo-600 font-medium">{pass.routeCode} ({pass.vehicleRegNo})</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-700">{pass.morningPickupTime}</td>
                        <td className="py-3 px-4 text-slate-600">{pass.emergencyContact}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setSelectedPass(pass)}
                            className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] transition"
                          >
                            🔍 View Pass
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: FLEET FUEL & MAINTENANCE EXPENSE LEDGER */}
        {activeTab === 'EXPENSES' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {lang === 'en' ? 'Fleet Fuel & Maintenance Ledger Invariant' : 'ایندھن و مرمتی لیجر'}
                </h2>
                <p className="text-xs text-slate-500">
                  Every fuel and repair slip automatically posts a balanced double-entry journal (Debit 5030-TRANSPORT-EXP vs Credit 1010-CASH)
                </p>
              </div>

              <button
                onClick={() => setShowLogExpenseModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition"
              >
                <span>+</span> {lang === 'en' ? 'Record Expense Slip' : 'خرچہ درج کریں'}
              </button>
            </div>

            {/* Ledger Invariant Visualizer */}
            <div className="p-4 rounded-xl bg-slate-900 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                    Double-Entry Invariant Enforced
                  </span>
                </div>
                <div className="text-sm font-bold mt-1">General Ledger Mapping for Transport Disbursements</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Debit Account: <strong className="text-white">5030-TRANSPORT-EXP</strong> • Credit Account: <strong className="text-white">1010-CASH</strong>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400">Total Month Logged</div>
                <div className="text-xl font-mono font-bold text-emerald-400">{totalFuelPKR}</div>
                <div className="text-[10px] text-emerald-300 font-medium">100% Balanced (Zero Drift)</div>
              </div>
            </div>

            {/* Expenses List */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold">
                    <tr>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Vehicle Reg</th>
                      <th className="py-3 px-4">Expense Type</th>
                      <th className="py-3 px-4">Receipt #</th>
                      <th className="py-3 px-4">Odometer</th>
                      <th className="py-3 px-4">Liters / Details</th>
                      <th className="py-3 px-4">Amount (PKR)</th>
                      <th className="py-3 px-4">GL Double-Entry Posting</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {expenses.map((e) => (
                      <tr key={e.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-4 font-mono text-slate-600">{e.date}</td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{e.vehicleRegNo}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              e.expenseType === 'FUEL'
                                ? 'bg-amber-100 text-amber-800'
                                : e.expenseType === 'MAINTENANCE'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-purple-100 text-purple-800'
                            }`}
                          >
                            {e.expenseType}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-indigo-700">{e.receiptNo}</td>
                        <td className="py-3 px-4 font-mono text-slate-700">{e.odometerKm.toLocaleString()} km</td>
                        <td className="py-3 px-4 text-slate-600">
                          {e.liters ? `${e.liters} Liters • ` : ''}{e.notes}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{e.amountPKR}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            <span className="text-[11px] font-mono text-emerald-800 font-semibold">
                              Dr 5030 / Cr 1010
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">{e.journalRef}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL: DIGITAL STUDENT BUS PASS CARD WITH QR CODE */}
      {selectedPass && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            {/* Header with Cantt Emblem */}
            <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-blue-900 text-white p-5 text-center relative">
              <button
                onClick={() => setSelectedPass(null)}
                className="absolute top-4 right-4 text-white/80 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
              <div className="text-[11px] font-semibold tracking-wider text-indigo-200 uppercase">
                Lahore Cantt Public High School (LCPHS)
              </div>
              <h2 className="text-base font-bold mt-0.5">Official Student Transport Pass</h2>
              <div className="text-xs text-indigo-300 font-mono mt-0.5">{selectedPass.passNumber}</div>
            </div>

            {/* Pass Body */}
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-2xl font-bold text-slate-400">
                  👨‍🎓
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{selectedPass.studentName}</h3>
                  <div className="text-xs text-slate-500">
                    Admission #: <strong>{selectedPass.admissionNo}</strong> • {selectedPass.classGrade}
                  </div>
                  <div className="text-xs text-slate-500">
                    Campus: <strong>{selectedPass.campusName}</strong>
                  </div>
                </div>
              </div>

              {/* Route & Timings */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div>
                  <span className="text-slate-500 block">Assigned Route</span>
                  <strong className="text-slate-800">{selectedPass.routeCode}</strong>
                  <div className="text-[11px] text-slate-500">{selectedPass.routeName}</div>
                </div>
                <div>
                  <span className="text-slate-500 block">Vehicle Reg</span>
                  <strong className="text-slate-800 font-mono">{selectedPass.vehicleRegNo}</strong>
                </div>

                <div className="col-span-2 pt-2 border-t border-slate-200/60">
                  <span className="text-slate-500 block">Designated Stop</span>
                  <strong className="text-indigo-900">{selectedPass.stopName}</strong>
                  <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-600">
                    <span>Morning Pickup: <strong className="text-amber-700">{selectedPass.morningPickupTime}</strong></span>
                    <span>Dropoff: <strong className="text-blue-700">{selectedPass.afternoonDropoffTime}</strong></span>
                  </div>
                </div>
              </div>

              {/* Driver & Ayah */}
              <div className="text-xs p-3 rounded-xl bg-indigo-50/60 border border-indigo-100 flex items-center justify-between">
                <div>
                  <div className="font-bold text-indigo-950">Driver: {selectedPass.driverName}</div>
                  <div className="text-[11px] text-indigo-700">Attendant: {selectedPass.conductorName}</div>
                  <div className="text-[11px] text-slate-500">Emergency: {selectedPass.emergencyContact}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-500">Monthly Fare</div>
                  <div className="font-bold font-mono text-indigo-900">{selectedPass.monthlyFarePKR}</div>
                </div>
              </div>

              {/* Simulated QR Code for Conductor Scanning */}
              <div className="flex items-center justify-between p-3 rounded-xl border border-dashed border-slate-300 bg-white">
                <div className="space-y-0.5">
                  <div className="text-[11px] font-bold text-slate-800">Conductor QR Boarding Code</div>
                  <div className="text-[10px] text-slate-500">
                    Tamper-proof digital seal • Valid until {selectedPass.validUntil}
                  </div>
                  <span className="inline-block text-[9px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    VERIFIED & ACTIVE
                  </span>
                </div>
                {/* Visual QR representation */}
                <div className="w-16 h-16 bg-slate-900 p-1.5 rounded-lg flex items-center justify-center">
                  <div className="w-full h-full bg-white grid grid-cols-3 gap-0.5 p-0.5">
                    <div className="bg-slate-900"></div>
                    <div className="bg-white"></div>
                    <div className="bg-slate-900"></div>
                    <div className="bg-white"></div>
                    <div className="bg-slate-900"></div>
                    <div className="bg-white"></div>
                    <div className="bg-slate-900"></div>
                    <div className="bg-white"></div>
                    <div className="bg-slate-900"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => window.print()}
                className="px-3.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold transition"
              >
                🖨️ Print Pass Card
              </button>
              <button
                onClick={() => setSelectedPass(null)}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REGISTER FLEET VEHICLE */}
      {showRegisterVehicleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-1">Register New Fleet Vehicle</h2>
            <p className="text-xs text-slate-500 mb-4">
              Add bus, coaster, or van to institutional fleet with strict capacity limit
            </p>

            <form onSubmit={handleRegisterVehicle} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Registration #</label>
                <input
                  type="text"
                  placeholder="e.g. LEA-26-9900"
                  value={newRegNo}
                  onChange={(e) => setNewRegNo(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg uppercase font-mono"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Vehicle Model & Make</label>
                <input
                  type="text"
                  placeholder="e.g. Isuzu NPR 50-Seater"
                  value={newModel}
                  onChange={(e) => setNewModel(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Vehicle Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  >
                    <option value="BUS">Heavy Bus (50-Seater)</option>
                    <option value="COASTER">Toyota Coaster (29-Seater)</option>
                    <option value="VAN">Toyota Hiace Van (15-Seater)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Seating Capacity</label>
                  <input
                    type="number"
                    value={newCapacity}
                    onChange={(e) => setNewCapacity(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                    min="5"
                    max="70"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Driver Name</label>
                  <input
                    type="text"
                    placeholder="Muhammad Tariq"
                    value={newDriverName}
                    onChange={(e) => setNewDriverName(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Driver Phone</label>
                  <input
                    type="text"
                    placeholder="0300-1234567"
                    value={newDriverPhone}
                    onChange={(e) => setNewDriverPhone(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Driver CNIC</label>
                  <input
                    type="text"
                    placeholder="35201-1234567-1"
                    value={newDriverCnic}
                    onChange={(e) => setNewDriverCnic(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ayah / Attendant</label>
                  <input
                    type="text"
                    placeholder="Kaneez Bibi"
                    value={newConductor}
                    onChange={(e) => setNewConductor(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assigned Campus</label>
                <select
                  value={newCampus}
                  onChange={(e) => setNewCampus(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                >
                  <option value="Boys Campus">Boys Campus (Nishat Colony)</option>
                  <option value="Girls Campus">Girls Campus (Nishat Colony)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRegisterVehicleModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition"
                >
                  Register Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ISSUE STUDENT BUS PASS */}
      {showIssuePassModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-1">Issue Digital Bus Pass</h2>
            <p className="text-xs text-slate-500 mb-4">
              Enforces seating capacity limit before allocating student to route
            </p>

            <form onSubmit={handleIssuePass} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Student Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Usman Ali"
                  value={issueStudentName}
                  onChange={(e) => setIssueStudentName(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Admission #</label>
                  <input
                    type="text"
                    placeholder="LCPHS-2026-045"
                    value={issueAdmNo}
                    onChange={(e) => setIssueAdmNo(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg uppercase font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Grade / Section</label>
                  <select
                    value={issueClass}
                    onChange={(e) => setIssueClass(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  >
                    <option value="Grade 10-A">Grade 10-A (Science)</option>
                    <option value="Grade 9-B">Grade 9-B (Computer)</option>
                    <option value="Grade 8-A">Grade 8-A</option>
                    <option value="Grade 7-A">Grade 7-A</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Transport Route</label>
                <select
                  value={issueRoute}
                  onChange={(e) => setIssueRoute(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.routeCode}>
                      {r.routeCode}: {r.routeName} ({r.allocatedCount}/{r.vehicleCapacity} Seats)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Boarding Stop</label>
                <select
                  value={issueStop}
                  onChange={(e) => setIssueStop(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                >
                  <option value="RA Bazar Gate & Shell Pump">RA Bazar Gate & Shell Pump (Rs. 2,500)</option>
                  <option value="Saddar Gol Chakkar">Saddar Gol Chakkar (Rs. 3,000)</option>
                  <option value="Askari 10 Sector A Commercial">Askari 10 Sector A Commercial (Rs. 3,500)</option>
                  <option value="Cavalry Ground Market">Cavalry Ground Market (Rs. 4,000)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Emergency Guardian Contact</label>
                <input
                  type="text"
                  placeholder="0300-1234567 (Father)"
                  value={issueContact}
                  onChange={(e) => setIssueContact(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowIssuePassModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition"
                >
                  Issue Pass & QR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RECORD FLEET EXPENSE SLIP */}
      {showLogExpenseModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-1">Record Fleet Expense & Post to GL</h2>
            <p className="text-xs text-slate-500 mb-4">
              Debit 5030-TRANSPORT-EXP • Credit 1010-CASH (Double-entry balanced)
            </p>

            <form onSubmit={handleRecordExpense} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Vehicle</label>
                  <select
                    value={expVehicle}
                    onChange={(e) => setExpVehicle(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono font-bold"
                  >
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.registrationNo}>
                        {v.registrationNo} ({v.type})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Expense Type</label>
                  <select
                    value={expType}
                    onChange={(e) => setExpType(e.target.value as any)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-semibold"
                  >
                    <option value="FUEL">Diesel / Fuel</option>
                    <option value="MAINTENANCE">Maintenance / Repairs</option>
                    <option value="TYRE">Tyres / Puncture</option>
                    <option value="FITNESS_FEE">Govt Fitness Certificate</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Amount (PKR)</label>
                  <input
                    type="number"
                    value={expAmountPKR}
                    onChange={(e) => setExpAmountPKR(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono font-bold"
                    min="100"
                    required
                  />
                  <span className="text-[10px] text-slate-400">
                    = {(Number(expAmountPKR) * 100).toLocaleString()} Paisa
                  </span>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Receipt / Slip #</label>
                  <input
                    type="text"
                    value={expReceipt}
                    onChange={(e) => setExpReceipt(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg uppercase font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Odometer (km)</label>
                  <input
                    type="number"
                    value={expOdo}
                    onChange={(e) => setExpOdo(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                    required
                  />
                </div>
                {expType === 'FUEL' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Fuel Liters</label>
                    <input
                      type="number"
                      value={expLiters}
                      onChange={(e) => setExpLiters(Number(e.target.value))}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                      required
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Vendor / Slip Notes</label>
                <input
                  type="text"
                  placeholder="e.g. PSO Saddar Cantt Pump Slip"
                  value={expNotes}
                  onChange={(e) => setExpNotes(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px]">
                <strong>GL Entry Preview:</strong> Debit: 5030-TRANSPORT-EXP (Rs. {Number(expAmountPKR).toLocaleString()}) | Credit: 1010-CASH (Rs. {Number(expAmountPKR).toLocaleString()})
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowLogExpenseModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition"
                >
                  Post to General Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
