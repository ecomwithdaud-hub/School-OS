'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface BedItem {
  bedLabel: string;
  studentName?: string;
  admissionNumber?: string;
  grade?: string;
  checkInDate?: string;
  isOccupied: boolean;
}

interface RoomCard {
  id: string;
  hostelName: string;
  wingName: string;
  roomNumber: string;
  roomType: string;
  totalBeds: number;
  occupiedBeds: number;
  beds: BedItem[];
}

interface OutpassItem {
  outpassNumber: string;
  studentName: string;
  roomNumber: string;
  outpassType: string;
  departureTime: string;
  expectedReturnTime: string;
  escortName: string;
  escortCnic: string;
  destination: string;
  status: 'APPROVED' | 'DEPARTED' | 'RETURNED' | 'OVERDUE';
}

const SAMPLE_ROOMS: RoomCard[] = [
  {
    id: 'r-101',
    hostelName: 'Jinnah Hall (Senior Boys)',
    wingName: 'East Wing - 1st Floor',
    roomNumber: 'R-101',
    roomType: 'Dormitory (4-Bed)',
    totalBeds: 4,
    occupiedBeds: 3,
    beds: [
      { bedLabel: 'BED-JINNAH-R101-B1', studentName: 'Ali Ahmed', admissionNumber: 'LCPHS-BC-2026-0042', grade: 'Grade 9-A', checkInDate: '2026-08-15', isOccupied: true },
      { bedLabel: 'BED-JINNAH-R101-B2', studentName: 'Hamza Farooq', admissionNumber: 'LCPHS-BC-2026-0045', grade: 'Grade 9-A', checkInDate: '2026-08-15', isOccupied: true },
      { bedLabel: 'BED-JINNAH-R101-B3', studentName: 'Daniyal Khan', admissionNumber: 'LCPHS-BC-2026-0048', grade: 'Grade 9-B', checkInDate: '2026-08-18', isOccupied: true },
      { bedLabel: 'BED-JINNAH-R101-B4', isOccupied: false },
    ],
  },
  {
    id: 'r-102',
    hostelName: 'Jinnah Hall (Senior Boys)',
    wingName: 'East Wing - 1st Floor',
    roomNumber: 'R-102',
    roomType: 'Dormitory (4-Bed)',
    totalBeds: 4,
    occupiedBeds: 4,
    beds: [
      { bedLabel: 'BED-JINNAH-R102-B1', studentName: 'Zain Ali', admissionNumber: 'LCPHS-BC-2026-0105', grade: 'Grade 9-A', checkInDate: '2026-11-20', isOccupied: true },
      { bedLabel: 'BED-JINNAH-R102-B2', studentName: 'Usman Ghani', admissionNumber: 'LCPHS-BC-2026-0091', grade: 'Grade 10-A', checkInDate: '2026-08-15', isOccupied: true },
      { bedLabel: 'BED-JINNAH-R102-B3', studentName: 'Saad Malik', admissionNumber: 'LCPHS-BC-2026-0093', grade: 'Grade 10-A', checkInDate: '2026-08-15', isOccupied: true },
      { bedLabel: 'BED-JINNAH-R102-B4', studentName: 'Taimoor Shah', admissionNumber: 'LCPHS-BC-2026-0098', grade: 'Grade 10-B', checkInDate: '2026-09-01', isOccupied: true },
    ],
  },
  {
    id: 'r-201',
    hostelName: 'Iqbal Hall (Junior Boys)',
    wingName: 'North Wing - 2nd Floor',
    roomNumber: 'R-201',
    roomType: 'Dormitory (6-Bed)',
    totalBeds: 6,
    occupiedBeds: 5,
    beds: [
      { bedLabel: 'BED-IQBAL-R201-B1', studentName: 'Bilal Tariq', admissionNumber: 'LCPHS-BC-2026-0112', grade: 'Grade 6-A', checkInDate: '2026-08-20', isOccupied: true },
      { bedLabel: 'BED-IQBAL-R201-B2', studentName: 'Hassan Raza', admissionNumber: 'LCPHS-BC-2026-0115', grade: 'Grade 6-A', checkInDate: '2026-08-20', isOccupied: true },
      { bedLabel: 'BED-IQBAL-R201-B3', studentName: 'Omer Farooq', admissionNumber: 'LCPHS-BC-2026-0118', grade: 'Grade 7-A', checkInDate: '2026-08-22', isOccupied: true },
      { bedLabel: 'BED-IQBAL-R201-B4', studentName: 'Zubair Akram', admissionNumber: 'LCPHS-BC-2026-0120', grade: 'Grade 7-B', checkInDate: '2026-08-22', isOccupied: true },
      { bedLabel: 'BED-IQBAL-R201-B5', studentName: 'Fahad Asif', admissionNumber: 'LCPHS-BC-2026-0124', grade: 'Grade 8-A', checkInDate: '2026-08-25', isOccupied: true },
      { bedLabel: 'BED-IQBAL-R201-B6', isOccupied: false },
    ],
  },
];

const SAMPLE_OUTPASSES: OutpassItem[] = [
  {
    outpassNumber: 'LCPHS-OP-2026-0042',
    studentName: 'Zain Ali',
    roomNumber: 'R-102 (Jinnah Hall)',
    outpassType: 'WEEKEND_HOME',
    departureTime: 'Fri 21-Nov 03:00 PM',
    expectedReturnTime: 'Sun 23-Nov 07:00 PM',
    escortName: 'Muhammad Ali (Father)',
    escortCnic: '35201-1234567-1',
    destination: 'House 42, St 5, Cavalry Ground, Lahore Cantt',
    status: 'DEPARTED',
  },
  {
    outpassNumber: 'LCPHS-OP-2026-0043',
    studentName: 'Hamza Farooq',
    roomNumber: 'R-101 (Jinnah Hall)',
    outpassType: 'MEDICAL_OUTPASS',
    departureTime: 'Sat 22-Nov 09:30 AM',
    expectedReturnTime: 'Sat 22-Nov 01:00 PM',
    escortName: 'Dr. Farooq Ahmad (Uncle)',
    escortCnic: '35201-8765432-1',
    destination: 'Combined Military Hospital (CMH) Lahore Cantt',
    status: 'APPROVED',
  },
  {
    outpassNumber: 'LCPHS-OP-2026-0040',
    studentName: 'Daniyal Khan',
    roomNumber: 'R-101 (Jinnah Hall)',
    outpassType: 'DAY_LEAVE',
    departureTime: 'Fri 21-Nov 02:00 PM',
    expectedReturnTime: 'Fri 21-Nov 06:00 PM',
    escortName: 'Tariq Khan (Brother)',
    escortCnic: '35201-9988776-3',
    destination: 'Fortress Stadium, Lahore Cantt',
    status: 'RETURNED',
  },
];

const SAMPLE_MESS_MENU = [
  { day: 'Monday', breakfast: 'Halwa Puri & Channay with Chai', lunch: 'Daal Mash, Tandoori Roti & Salad', dinner: 'Chicken Biryani & Mint Raita' },
  { day: 'Tuesday', breakfast: 'Aloo Paratha, Omelette & Milk Tea', lunch: 'Aloo Gosht, Basmati Rice & Naan', dinner: 'Mix Sabzi, Daal Moong & Chapati' },
  { day: 'Wednesday', breakfast: 'Boiled Eggs, Butter Toast & Tea', lunch: 'Chicken Karahi with Zeera Roti', dinner: 'Kadhi Pakora & Steamed Rice' },
  { day: 'Thursday', breakfast: 'Fried Eggs, Paratha & Tea', lunch: 'Black Channay Shorba & Roti', dinner: 'Mutton Pulao & Cucumber Salad' },
  { day: 'Friday', breakfast: 'Channay & Kulcha with Special Chai', lunch: 'Special Friday Pulao & Kheer', dinner: 'Chicken Nihari with Roghani Naan' },
  { day: 'Saturday', breakfast: 'Plain Paratha, Dahi & Tea', lunch: 'Daal Chawal & Shami Kabab', dinner: 'Beef Qorma & Tandoori Roti' },
  { day: 'Sunday', breakfast: 'Sunday Special Halwa Puri Feast', lunch: 'Chicken Haleem & Naan', dinner: 'Egg Fried Rice & Chicken Manchurian' },
];

export default function HostelPage() {
  const [activeTab, setActiveTab] = useState<'dorms' | 'rollcall' | 'outpass' | 'mess'>('dorms');
  const [selectedCampus, setSelectedCampus] = useState<'BOYS' | 'GIRLS'>('BOYS');
  const [selectedCheckpoint, setSelectedCheckpoint] = useState<'MORNING_WAKEUP' | 'EVENING_PREP' | 'NIGHT_CURFEW'>('NIGHT_CURFEW');
  const [showAllocModal, setShowAllocModal] = useState(false);
  const [showOutpassModal, setShowOutpassModal] = useState(false);
  const [showBillingModal, setShowBillingModal] = useState(false);
  const [activeOutpassSlip, setActiveOutpassSlip] = useState<OutpassItem | null>(null);

  const totalBoarders = 78; // Active Boarders count
  const monthlyHostelRentPaisa = 800000; // Rs. 8,000
  const monthlyMessFeePaisa = 1200000;   // Rs. 12,000
  const totalBilledPaisa = (monthlyHostelRentPaisa + monthlyMessFeePaisa) * totalBoarders; // Rs. 1,560,000

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-sm font-semibold text-teal-600 hover:text-teal-800">
              ← Dashboard
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-2xl">🏢</span>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Hostel & Boarding House Management Engine
              </h1>
              <p className="text-xs text-slate-500">
                Lahore Cantt Public High School • Dorm Allocations, 3-Daily Roll Calls & Balanced Mess Ledger
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex rounded-lg border border-slate-200 p-1 bg-slate-50 text-xs font-semibold">
              <button
                onClick={() => setSelectedCampus('BOYS')}
                className={`px-3 py-1 rounded-md transition ${
                  selectedCampus === 'BOYS' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Boys Boarding (Jinnah/Iqbal Hall)
              </button>
              <button
                onClick={() => setSelectedCampus('GIRLS')}
                className={`px-3 py-1 rounded-md transition ${
                  selectedCampus === 'GIRLS' ? 'bg-rose-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Girls Boarding (Fatima Hall)
              </button>
            </div>

            <button
              onClick={() => setShowAllocModal(true)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 shadow-sm transition"
            >
              + Allocate Bed
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-100 flex gap-6 text-sm font-medium">
          <button
            onClick={() => setActiveTab('dorms')}
            className={`py-3 border-b-2 transition ${
              activeTab === 'dorms'
                ? 'border-teal-600 text-teal-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🏢 Dorms & Bed Matrix
          </button>
          <button
            onClick={() => setActiveTab('rollcall')}
            className={`py-3 border-b-2 transition ${
              activeTab === 'rollcall'
                ? 'border-teal-600 text-teal-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            📋 Daily Roll Call (3 Checkpoints)
          </button>
          <button
            onClick={() => setActiveTab('outpass')}
            className={`py-3 border-b-2 transition ${
              activeTab === 'outpass'
                ? 'border-teal-600 text-teal-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🎫 Gate Outpass & Leaves
          </button>
          <button
            onClick={() => setActiveTab('mess')}
            className={`py-3 border-b-2 transition ${
              activeTab === 'mess'
                ? 'border-teal-600 text-teal-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🍽️ Mess Menu & Billing Ledger
            <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
              GL Invariant
            </span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* TAB 1: DORMS & BED MATRIX */}
        {activeTab === 'dorms' && (
          <div className="space-y-6">
            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <span className="text-xs text-slate-500 font-medium">Total Boarding Capacity</span>
                <p className="text-2xl font-bold text-slate-900 mt-1">96 Beds</p>
                <span className="text-xs text-slate-500">2 Hostels • 22 Rooms</span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <span className="text-xs text-slate-500 font-medium">Active Boarders</span>
                <p className="text-2xl font-bold text-teal-700 mt-1">{totalBoarders} Occupied</p>
                <span className="text-xs text-emerald-600 font-semibold">81% Occupancy Rate</span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <span className="text-xs text-slate-500 font-medium">Available Vacant Beds</span>
                <p className="text-2xl font-bold text-blue-600 mt-1">18 Vacant</p>
                <span className="text-xs text-blue-600 font-medium">Ready for allotment</span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <span className="text-xs text-slate-500 font-medium">Chief Warden on Duty</span>
                <p className="text-sm font-bold text-slate-800 mt-2">Major (R) Tariq Mahmood</p>
                <span className="text-xs text-slate-500">Jinnah Hall Incharge</span>
              </div>
            </div>

            {/* Room Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {SAMPLE_ROOMS.map((room) => (
                <div key={room.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-slate-900">{room.roomNumber}</span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {room.roomType}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{room.hostelName}</p>
                      <p className="text-[11px] text-slate-400">{room.wingName}</p>
                    </div>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                        room.occupiedBeds === room.totalBeds
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {room.occupiedBeds} / {room.totalBeds} Beds
                    </span>
                  </div>

                  {/* Bed list in room */}
                  <div className="space-y-2">
                    {room.beds.map((bed, idx) => (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                          bed.isOccupied
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-emerald-50/40 border-emerald-200 border-dashed'
                        }`}
                      >
                        <div>
                          <div className="font-mono font-bold text-slate-700">{bed.bedLabel}</div>
                          {bed.isOccupied ? (
                            <div className="mt-0.5">
                              <span className="font-semibold text-slate-900">{bed.studentName}</span>
                              <span className="text-slate-500 ml-1">({bed.grade})</span>
                              <div className="text-[10px] text-slate-400">Allotted: {bed.checkInDate}</div>
                            </div>
                          ) : (
                            <span className="text-emerald-700 font-semibold italic">● Vacant & Available</span>
                          )}
                        </div>

                        {bed.isOccupied ? (
                          <button
                            onClick={() => alert(`Bed ${bed.bedLabel} checked out for ${bed.studentName}`)}
                            className="text-[10px] font-bold text-slate-500 hover:text-rose-600 px-2 py-1 rounded bg-white border border-slate-200 hover:border-rose-300"
                          >
                            Checkout
                          </button>
                        ) : (
                          <button
                            onClick={() => setShowAllocModal(true)}
                            className="text-[10px] font-bold text-teal-700 bg-teal-100 px-2 py-1 rounded hover:bg-teal-200"
                          >
                            Assign
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: DAILY BOARDING ROLL CALL */}
        {activeTab === 'rollcall' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">3-Checkpoint Daily Boarding Roll Call</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Physical head count verification: Morning PT (06:30 AM), Evening Prep Study (06:00 PM), and Night Curfew (10:00 PM)
                </p>
              </div>

              {/* Checkpoint selector buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedCheckpoint('MORNING_WAKEUP')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                    selectedCheckpoint === 'MORNING_WAKEUP'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  🌅 Morning PT (06:30 AM)
                </button>
                <button
                  onClick={() => setSelectedCheckpoint('EVENING_PREP')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                    selectedCheckpoint === 'EVENING_PREP'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  📖 Evening Prep (06:00 PM)
                </button>
                <button
                  onClick={() => setSelectedCheckpoint('NIGHT_CURFEW')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                    selectedCheckpoint === 'NIGHT_CURFEW'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  🌙 Night Curfew (10:00 PM)
                </button>
              </div>
            </div>

            {/* Roll Call Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-700 uppercase">
                    Jinnah Hall (Senior Wing) — {selectedCheckpoint.replace('_', ' ')}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">Date: 21 November 2026 • Verified by Chief Warden</p>
                </div>
                <button
                  onClick={() => alert('Roll call locked and submitted to Campus Admin log!')}
                  className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-teal-600 text-white hover:bg-teal-700"
                >
                  ✓ Submit & Lock Attendance
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-3">Room / Bed</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Admission No</th>
                      <th className="p-3">Grade</th>
                      <th className="p-3">Attendance Status</th>
                      <th className="p-3">Remarks / Health Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      { room: 'R-101', bed: 'B1', name: 'Ali Ahmed', adm: 'LCPHS-BC-2026-0042', grade: 'Grade 9-A', status: 'PRESENT' },
                      { room: 'R-101', bed: 'B2', name: 'Hamza Farooq', adm: 'LCPHS-BC-2026-0045', grade: 'Grade 9-A', status: 'SICK_BAY', notes: 'Fever (101°F) - In Infirmary under CMO observation' },
                      { room: 'R-101', bed: 'B3', name: 'Daniyal Khan', adm: 'LCPHS-BC-2026-0048', grade: 'Grade 9-B', status: 'PRESENT' },
                      { room: 'R-102', bed: 'B1', name: 'Zain Ali', adm: 'LCPHS-BC-2026-0105', grade: 'Grade 9-A', status: 'ON_LEAVE', notes: 'Weekend Home Outpass (LCPHS-OP-2026-0042)' },
                      { room: 'R-102', bed: 'B2', name: 'Usman Ghani', adm: 'LCPHS-BC-2026-0091', grade: 'Grade 10-A', status: 'PRESENT' },
                    ].map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/60">
                        <td className="p-3 font-mono font-bold text-slate-700">{row.room} • {row.bed}</td>
                        <td className="p-3 font-semibold text-slate-900">{row.name}</td>
                        <td className="p-3 font-mono text-slate-500">{row.adm}</td>
                        <td className="p-3 text-slate-600">{row.grade}</td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              row.status === 'PRESENT'
                                ? 'bg-emerald-100 text-emerald-800'
                                : row.status === 'SICK_BAY'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="p-3 text-slate-500 italic">{row.notes || 'Normal attendance'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GATE OUTPASS & LEAVES */}
        {activeTab === 'outpass' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Hostel Gate Outpass & Weekend Leave Desk</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Warden-approved gate passes with biometric escort verification and departure/return QR timestamps
                </p>
              </div>

              <button
                onClick={() => setShowOutpassModal(true)}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 shadow-sm transition"
              >
                + Issue Gate Outpass Slip
              </button>
            </div>

            {/* Outpass Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-3">Outpass #</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Room</th>
                      <th className="p-3">Type</th>
                      <th className="p-3">Authorized Escort</th>
                      <th className="p-3">Departure & Expected Return</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {SAMPLE_OUTPASSES.map((op) => (
                      <tr key={op.outpassNumber} className="hover:bg-slate-50/60">
                        <td className="p-3 font-mono font-bold text-teal-700">{op.outpassNumber}</td>
                        <td className="p-3 font-semibold text-slate-900">{op.studentName}</td>
                        <td className="p-3 text-slate-600">{op.roomNumber}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                            {op.outpassType}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="font-semibold text-slate-800">{op.escortName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">CNIC: {op.escortCnic}</div>
                        </td>
                        <td className="p-3 text-slate-600">
                          <div>Dep: {op.departureTime}</div>
                          <div className="text-[11px] font-semibold text-slate-800">Exp: {op.expectedReturnTime}</div>
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              op.status === 'DEPARTED'
                                ? 'bg-amber-100 text-amber-800'
                                : op.status === 'RETURNED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {op.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            onClick={() => setActiveOutpassSlip(op)}
                            className="text-[10px] font-bold px-2.5 py-1 rounded bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 border border-slate-200"
                          >
                            🎫 View Slip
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

        {/* TAB 4: MESS MENU & BILLING LEDGER */}
        {activeTab === 'mess' && (
          <div className="space-y-6">
            {/* Top Accounting Invariant Banner */}
            <div className="bg-teal-900 text-white p-6 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-800 text-teal-200 border border-teal-700">
                  Strict Integer Paisa General Ledger Invariant
                </span>
                <h2 className="text-xl font-bold mt-2">
                  Hostel & Mess Monthly Fee Billing Engine
                </h2>
                <p className="text-xs text-teal-200 mt-1">
                  Balanced Journal Entry: Debit 1200-RECEIVABLES ≡ Credit 4030-MESS-REVENUE + 4050-HOSTEL-REVENUE
                </p>
              </div>

              <button
                onClick={() => setShowBillingModal(true)}
                className="px-5 py-2.5 rounded-xl font-bold text-xs bg-white text-teal-900 hover:bg-teal-50 shadow-sm transition whitespace-nowrap"
              >
                ⚡ Run Monthly Mess Billing (Nov 2026)
              </button>
            </div>

            {/* Financial Ledger Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <span className="text-xs font-semibold text-slate-500">Monthly Mess Charge / Student</span>
                <p className="text-2xl font-bold text-slate-900 mt-1">Rs. 12,000</p>
                <p className="text-xs text-slate-500 mt-1">1,200,000 Paisa (3 Meals + Evening Tea)</p>
                <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] font-mono text-teal-700">
                  Credit Account: 4030-MESS-REVENUE
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <span className="text-xs font-semibold text-slate-500">Monthly Room Rent / Student</span>
                <p className="text-2xl font-bold text-slate-900 mt-1">Rs. 8,000</p>
                <p className="text-xs text-slate-500 mt-1">800,000 Paisa (Dorm Maintenance & Utilities)</p>
                <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] font-mono text-teal-700">
                  Credit Account: 4050-HOSTEL-REVENUE
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <span className="text-xs font-semibold text-slate-500">Total Monthly Hostel Billing</span>
                <p className="text-2xl font-bold text-emerald-600 mt-1">Rs. 1,560,000</p>
                <p className="text-xs text-slate-500 mt-1">78 Active Boarders @ Rs. 20,000 each</p>
                <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] font-mono text-emerald-700 font-bold">
                  Debit Account: 1200-RECEIVABLES
                </div>
              </div>
            </div>

            {/* Weekly 3-Meal Menu */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Cantonment Mess Official 7-Day Menu</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Approved by School Medical Officer for nutritional balance</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-teal-50 text-teal-800">
                  Cycle A (Winter 2026)
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-3 w-28">Day</th>
                      <th className="p-3">Breakfast (07:00 – 07:45 AM)</th>
                      <th className="p-3">Lunch (01:45 – 02:45 PM)</th>
                      <th className="p-3">Dinner (07:45 – 08:45 PM)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {SAMPLE_MESS_MENU.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/60">
                        <td className="p-3 font-bold text-slate-900">{item.day}</td>
                        <td className="p-3 text-slate-700">{item.breakfast}</td>
                        <td className="p-3 text-slate-700">{item.lunch}</td>
                        <td className="p-3 text-slate-700 font-medium">{item.dinner}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL 1: PRINTABLE OUTPASS SLIP */}
      {activeOutpassSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            {/* Header */}
            <div className="text-center pb-3 border-b border-slate-200">
              <span className="text-xs font-bold tracking-widest text-teal-800 uppercase">
                Lahore Cantt Public High School
              </span>
              <h2 className="text-base font-bold text-slate-900 mt-0.5">OFFICIAL HOSTEL GATE OUTPASS</h2>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">{activeOutpassSlip.outpassNumber}</p>
            </div>

            {/* Outpass Details */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Boarder Student:</span>
                <span className="font-bold text-slate-900">{activeOutpassSlip.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Hostel & Room:</span>
                <span className="font-semibold text-slate-800">{activeOutpassSlip.roomNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Leave Category:</span>
                <span className="font-bold text-teal-700">{activeOutpassSlip.outpassType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Departure Time:</span>
                <span className="font-semibold text-slate-800">{activeOutpassSlip.departureTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Expected Return:</span>
                <span className="font-semibold text-rose-700">{activeOutpassSlip.expectedReturnTime}</span>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <span className="text-slate-500 block">Authorized Escort / Guardian:</span>
                <span className="font-bold text-slate-900 block mt-0.5">{activeOutpassSlip.escortName}</span>
                <span className="font-mono text-[10px] text-slate-500 block">CNIC: {activeOutpassSlip.escortCnic}</span>
              </div>
              <div className="pt-1">
                <span className="text-slate-500 block">Destination:</span>
                <span className="text-slate-700 block mt-0.5 italic">{activeOutpassSlip.destination}</span>
              </div>
            </div>

            {/* Simulated QR Code */}
            <div className="flex flex-col items-center justify-center p-3 bg-white border border-slate-200 rounded-xl">
              <div className="w-24 h-24 bg-slate-900 flex items-center justify-center rounded-lg text-white font-mono text-[9px] text-center p-2">
                [ QR SECURITY SEAL ]
                LCPHS-OP-2026-0042
              </div>
              <span className="text-[10px] text-slate-400 mt-2 font-mono">Scan at Gate 1 Guard Post</span>
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-4 text-center text-[10px] text-slate-500 pt-2 border-t border-slate-100">
              <div>
                <div className="h-6 border-b border-slate-300 mb-1" />
                <span>Chief Warden Signature</span>
              </div>
              <div>
                <div className="h-6 border-b border-slate-300 mb-1" />
                <span>Gate Guard Verification</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setActiveOutpassSlip(null)}
                className="w-full py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800"
              >
                Close Pass
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: RUN MONTHLY MESS BILLING */}
      {showBillingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Run Monthly Mess & Hostel Billing</h3>
              <button
                onClick={() => setShowBillingModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-teal-900 font-semibold">Billing Cycle:</span>
                <span className="font-bold text-teal-950">November 2026</span>
              </div>
              <div className="flex justify-between">
                <span className="text-teal-900 font-semibold">Active Boarding Students:</span>
                <span className="font-bold text-teal-950">{totalBoarders} Boarders</span>
              </div>
              <div className="flex justify-between">
                <span className="text-teal-900 font-semibold">Total Mess Billing (Rs. 12k/student):</span>
                <span className="font-bold text-teal-950">Rs. 936,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-teal-900 font-semibold">Total Room Rent (Rs. 8k/student):</span>
                <span className="font-bold text-teal-950">Rs. 624,000</span>
              </div>
              <div className="pt-2 border-t border-teal-200 flex justify-between font-bold text-sm text-teal-950">
                <span>Total Receivables:</span>
                <span>Rs. 1,560,000</span>
              </div>
            </div>

            {/* General Ledger Balancing Check */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs font-mono space-y-1">
              <div className="text-slate-600 font-bold mb-1">General Ledger Journal Entry:</div>
              <div className="text-emerald-700 font-bold">DR 1200-RECEIVABLES: Rs. 1,560,000.00</div>
              <div className="text-blue-700 ml-4 font-bold">CR 4030-MESS-REVENUE: Rs. 936,000.00</div>
              <div className="text-blue-700 ml-4 font-bold">CR 4050-HOSTEL-REVENUE: Rs. 624,000.00</div>
              <div className="mt-2 text-emerald-600 font-bold">✓ Debits ≡ Credits (Balanced Invariant Preserved)</div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3 text-xs">
              <button
                onClick={() => setShowBillingModal(false)}
                className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert('Hostel & Mess billing posted to General Ledger: JE-MESS-2026-11-98B2A');
                  setShowBillingModal(false);
                }}
                className="px-4 py-2 rounded-lg font-bold bg-teal-600 text-white hover:bg-teal-700"
              >
                Post to General Ledger
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: ALLOCATE BED */}
      {showAllocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Allot Dormitory Bed to Student</h3>
              <button
                onClick={() => setShowAllocModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Select Boarding Hostel & Room</label>
                <select className="w-full mt-1 border border-slate-300 rounded-lg p-2 font-semibold">
                  <option>Jinnah Hall • Room R-101 (1 Bed Available)</option>
                  <option>Iqbal Hall • Room R-201 (1 Bed Available)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Enrolled Student</label>
                <select className="w-full mt-1 border border-slate-300 rounded-lg p-2">
                  <option>LCPHS-BC-2026-0105 — Zain Ali (Grade 9-A Science)</option>
                  <option>LCPHS-BC-2026-0108 — Haris Rauf (Grade 9-B)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Bed Label</label>
                  <input
                    type="text"
                    defaultValue="BED-JINNAH-R101-B4"
                    className="w-full mt-1 border border-slate-300 rounded-lg p-2 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Check-in Date</label>
                  <input
                    type="date"
                    defaultValue="2026-11-21"
                    className="w-full mt-1 border border-slate-300 rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Monthly Mess Fee</label>
                  <input
                    type="text"
                    disabled
                    value="Rs. 12,000 / month"
                    className="w-full mt-1 border border-slate-200 rounded-lg p-2 bg-slate-100 font-semibold"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Monthly Room Rent</label>
                  <input
                    type="text"
                    disabled
                    value="Rs. 8,000 / month"
                    className="w-full mt-1 border border-slate-200 rounded-lg p-2 bg-slate-100 font-semibold"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3 text-xs">
              <button
                onClick={() => setShowAllocModal(false)}
                className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert('Bed allotted successfully! Student added to active boarding roster.');
                  setShowAllocModal(false);
                }}
                className="px-4 py-2 rounded-lg font-bold bg-teal-600 text-white hover:bg-teal-700"
              >
                Confirm Bed Allocation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: ISSUE OUTPASS */}
      {showOutpassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Issue Hostel Gate Outpass</h3>
              <button
                onClick={() => setShowOutpassModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Boarder Student</label>
                <select className="w-full mt-1 border border-slate-300 rounded-lg p-2 font-semibold">
                  <option>Zain Ali (Grade 9-A • Room R-102 Jinnah Hall)</option>
                  <option>Hamza Farooq (Grade 9-A • Room R-101 Jinnah Hall)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Leave Type</label>
                  <select className="w-full mt-1 border border-slate-300 rounded-lg p-2">
                    <option value="WEEKEND_HOME">Weekend Home Visit</option>
                    <option value="MEDICAL_OUTPASS">Medical / Hospital</option>
                    <option value="DAY_LEAVE">Day Leave (Cantonment)</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Departure Time</label>
                  <input
                    type="datetime-local"
                    defaultValue="2026-11-21T15:00"
                    className="w-full mt-1 border border-slate-300 rounded-lg p-2"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Expected Return Time</label>
                <input
                  type="datetime-local"
                  defaultValue="2026-11-23T19:00"
                  className="w-full mt-1 border border-slate-300 rounded-lg p-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Authorized Escort Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Muhammad Ali (Father)"
                    defaultValue="Muhammad Ali (Father)"
                    className="w-full mt-1 border border-slate-300 rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Escort CNIC</label>
                  <input
                    type="text"
                    placeholder="35201-XXXXXXX-X"
                    defaultValue="35201-1234567-1"
                    className="w-full mt-1 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Destination Address</label>
                <input
                  type="text"
                  defaultValue="House 42, St 5, Cavalry Ground, Lahore Cantt"
                  className="w-full mt-1 border border-slate-300 rounded-lg p-2"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3 text-xs">
              <button
                onClick={() => setShowOutpassModal(false)}
                className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert('Outpass generated with QR code and approved by Chief Warden!');
                  setShowOutpassModal(false);
                }}
                className="px-4 py-2 rounded-lg font-bold bg-teal-600 text-white hover:bg-teal-700"
              >
                Issue Outpass
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
