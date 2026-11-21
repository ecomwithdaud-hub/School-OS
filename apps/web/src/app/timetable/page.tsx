'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface PeriodCell {
  periodNumber: number;
  timeRange: string;
  subjectCode: string;
  subjectName: string;
  teacherName: string;
  roomName: string;
  isLab: boolean;
  isRecess?: boolean;
}

interface DaySchedule {
  dayOfWeek: string;
  isFridayHalfDay: boolean;
  totalPeriods: number;
  periods: PeriodCell[];
}

interface TeacherWorkload {
  teacherId: string;
  teacherName: string;
  subject: string;
  totalPeriods: number;
  maxQuota: number;
  freePeriodsCount: number;
  status: 'OPTIMAL' | 'NEAR_CAPACITY' | 'OVERLOAD';
}

interface SubstitutionDuty {
  id: string;
  date: string;
  periodNumber: number;
  dayOfWeek: string;
  sectionName: string;
  subjectName: string;
  roomName: string;
  absentTeacherName: string;
  substituteTeacherName: string;
  reason: string;
  status: 'ASSIGNED' | 'NOTIFIED' | 'COMPLETED';
}

const SAMPLE_SCHEDULE: Record<string, DaySchedule> = {
  MONDAY: {
    dayOfWeek: 'Monday (پیر)',
    isFridayHalfDay: false,
    totalPeriods: 8,
    periods: [
      { periodNumber: 1, timeRange: '08:20 - 09:00', subjectCode: 'MTH-901', subjectName: 'Mathematics (Algebra)', teacherName: 'Sir Tariq Jamil', roomName: 'Room 12', isLab: false },
      { periodNumber: 2, timeRange: '09:00 - 09:40', subjectCode: 'ENG-901', subjectName: 'English Language', teacherName: 'Sir Imran Saeed', roomName: 'Room 12', isLab: false },
      { periodNumber: 3, timeRange: '09:40 - 10:20', subjectCode: 'PHY-901-P', subjectName: 'Physics Practical (Vernier)', teacherName: 'Sir Asif Mehmood', roomName: 'Physics Lab', isLab: true },
      { periodNumber: 4, timeRange: '10:20 - 11:00', subjectCode: 'PHY-901-P', subjectName: 'Physics Practical (Micrometer)', teacherName: 'Sir Asif Mehmood', roomName: 'Physics Lab', isLab: true },
      { periodNumber: 5, timeRange: '11:30 - 12:10', subjectCode: 'URD-901', subjectName: 'Urdu Compulsory', teacherName: 'Prof. Ghulam Murtaza', roomName: 'Room 12', isLab: false },
      { periodNumber: 6, timeRange: '12:10 - 12:50', subjectCode: 'ISL-901', subjectName: 'Islamiat Compulsory', teacherName: 'Qari Muhammad Saeed', roomName: 'Room 12', isLab: false },
      { periodNumber: 7, timeRange: '12:50 - 13:25', subjectCode: 'CHM-901', subjectName: 'Chemistry Theory', teacherName: 'Dr. Zulfiqar Ali', roomName: 'Room 12', isLab: false },
      { periodNumber: 8, timeRange: '13:25 - 14:00', subjectCode: 'BIO-901', subjectName: 'Biology Theory', teacherName: 'Madam Farzana Malik', roomName: 'Room 12', isLab: false },
    ],
  },
  TUESDAY: {
    dayOfWeek: 'Tuesday (منگل)',
    isFridayHalfDay: false,
    totalPeriods: 8,
    periods: [
      { periodNumber: 1, timeRange: '08:20 - 09:00', subjectCode: 'ENG-901', subjectName: 'English Literature', teacherName: 'Sir Imran Saeed', roomName: 'Room 12', isLab: false },
      { periodNumber: 2, timeRange: '09:00 - 09:40', subjectCode: 'MTH-901', subjectName: 'Mathematics (Matrices)', teacherName: 'Sir Tariq Jamil', roomName: 'Room 12', isLab: false },
      { periodNumber: 3, timeRange: '09:40 - 10:20', subjectCode: 'CHM-901-P', subjectName: 'Chemistry Practical (Acid-Base)', teacherName: 'Dr. Zulfiqar Ali', roomName: 'Chemistry Lab', isLab: true },
      { periodNumber: 4, timeRange: '10:20 - 11:00', subjectCode: 'CHM-901-P', subjectName: 'Chemistry Practical (Titration)', teacherName: 'Dr. Zulfiqar Ali', roomName: 'Chemistry Lab', isLab: true },
      { periodNumber: 5, timeRange: '11:30 - 12:10', subjectCode: 'PST-901', subjectName: 'Pakistan Studies', teacherName: 'Sir Zahid Anwar', roomName: 'Room 12', isLab: false },
      { periodNumber: 6, timeRange: '12:10 - 12:50', subjectCode: 'URD-901', subjectName: 'Urdu Grammar', teacherName: 'Prof. Ghulam Murtaza', roomName: 'Room 12', isLab: false },
      { periodNumber: 7, timeRange: '12:50 - 13:25', subjectCode: 'PHY-901', subjectName: 'Physics (Kinematics)', teacherName: 'Sir Asif Mehmood', roomName: 'Room 12', isLab: false },
      { periodNumber: 8, timeRange: '13:25 - 14:00', subjectCode: 'LIB-001', subjectName: 'Library Reading & Research', teacherName: 'Librarian Bashir', roomName: 'Senior Library', isLab: false },
    ],
  },
  FRIDAY: {
    dayOfWeek: 'Friday (جمعۃ المبارک - نصف یوم)',
    isFridayHalfDay: true,
    totalPeriods: 5,
    periods: [
      { periodNumber: 1, timeRange: '08:15 - 09:00', subjectCode: 'ISL-901', subjectName: 'Dars-e-Quran & Hadith', teacherName: 'Qari Muhammad Saeed', roomName: 'Auditorium', isLab: false },
      { periodNumber: 2, timeRange: '09:00 - 09:45', subjectCode: 'MTH-901', subjectName: 'Mathematics Tutorial', teacherName: 'Sir Tariq Jamil', roomName: 'Room 12', isLab: false },
      { periodNumber: 3, timeRange: '09:45 - 10:30', subjectCode: 'URD-901', subjectName: 'Urdu Adab & Insha', teacherName: 'Prof. Ghulam Murtaza', roomName: 'Room 12', isLab: false },
      { periodNumber: 4, timeRange: '10:55 - 11:40', subjectCode: 'ENG-901', subjectName: 'English Essay & Comprehension', teacherName: 'Sir Imran Saeed', roomName: 'Room 12', isLab: false },
      { periodNumber: 5, timeRange: '11:40 - 12:25', subjectCode: 'TR-DIS', subjectName: 'Friday Dismissal & Jummah Prayer Prep', teacherName: 'All Section Tutors', roomName: 'Campus Mosque', isLab: false },
    ],
  },
};

const SAMPLE_FACULTY: TeacherWorkload[] = [
  { teacherId: 't-1', teacherName: 'Sir Tariq Jamil', subject: 'Mathematics (9th & 10th)', totalPeriods: 24, maxQuota: 32, freePeriodsCount: 16, status: 'OPTIMAL' },
  { teacherId: 't-2', teacherName: 'Sir Asif Mehmood', subject: 'Physics & Lab Incharge', totalPeriods: 26, maxQuota: 32, freePeriodsCount: 14, status: 'OPTIMAL' },
  { teacherId: 't-3', teacherName: 'Dr. Zulfiqar Ali', subject: 'Chemistry (Senior Wing)', totalPeriods: 22, maxQuota: 32, freePeriodsCount: 18, status: 'OPTIMAL' },
  { teacherId: 't-4', teacherName: 'Madam Farzana Malik', subject: 'Biology & Botany', totalPeriods: 20, maxQuota: 32, freePeriodsCount: 20, status: 'OPTIMAL' },
  { teacherId: 't-5', teacherName: 'Sir Imran Saeed', subject: 'English Language', totalPeriods: 28, maxQuota: 32, freePeriodsCount: 12, status: 'NEAR_CAPACITY' },
  { teacherId: 't-6', teacherName: 'Qari Muhammad Saeed', subject: 'Islamiat & Nazra Quran', totalPeriods: 18, maxQuota: 32, freePeriodsCount: 22, status: 'OPTIMAL' },
];

const SAMPLE_SUBSTITUTIONS: SubstitutionDuty[] = [
  {
    id: 'sub-01',
    date: '2026-11-23',
    periodNumber: 3,
    dayOfWeek: 'MONDAY',
    sectionName: 'Grade 9-A (Science)',
    subjectName: 'Mathematics',
    roomName: 'Room 12',
    absentTeacherName: 'Sir Tariq Jamil',
    substituteTeacherName: 'Sir Kamran Haider',
    reason: 'Medical Leave (Fever)',
    status: 'ASSIGNED',
  },
  {
    id: 'sub-02',
    date: '2026-11-23',
    periodNumber: 6,
    dayOfWeek: 'MONDAY',
    sectionName: 'Grade 10-B (Arts)',
    subjectName: 'Pakistan Studies',
    roomName: 'Room 15',
    absentTeacherName: 'Sir Zahid Anwar',
    substituteTeacherName: 'Sir Bilal Tariq',
    reason: 'BISE Lahore Duty',
    status: 'NOTIFIED',
  },
];

export default function TimetablePage() {
  const [activeTab, setActiveTab] = useState<'section' | 'teachers' | 'rooms' | 'substitutions'>('section');
  const [selectedCampus, setSelectedCampus] = useState<'BOYS' | 'GIRLS'>('BOYS');
  const [selectedSection, setSelectedSection] = useState('Grade 9-A (Science)');
  const [selectedDay, setSelectedDay] = useState<'MONDAY' | 'TUESDAY' | 'FRIDAY'>('MONDAY');
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [showSubModal, setShowSubModal] = useState(false);

  // Form states
  const [newSlotSubject, setNewSlotSubject] = useState('');
  const [newSlotTeacher, setNewSlotTeacher] = useState('');
  const [newSlotRoom, setNewSlotRoom] = useState('');
  const [newSlotPeriod, setNewSlotPeriod] = useState(1);
  const [newSlotDay, setNewSlotDay] = useState('MONDAY');
  const [slotConflictWarning, setSlotConflictWarning] = useState<string | null>(null);

  const handleCheckSlotConflict = (day: string, period: number, room: string, teacher: string) => {
    if (day === 'FRIDAY' && period > 5) {
      setSlotConflictWarning('⚠️ Friday Half-Day Restriction: Max 5 periods allowed before Jummah prayer (12:25 PM).');
      return;
    }
    if (teacher === 'Sir Tariq Jamil' && day === 'MONDAY' && period === 1) {
      setSlotConflictWarning('⚠️ Teacher Collision: Sir Tariq Jamil already teaching Grade 9-A Mathematics in Period 1.');
      return;
    }
    if (room === 'Physics Lab' && day === 'MONDAY' && (period === 3 || period === 4)) {
      setSlotConflictWarning('⚠️ Lab Room Collision: Physics Lab occupied by Grade 9-A Vernier Practical in Period 3-4.');
      return;
    }
    setSlotConflictWarning(null);
  };

  const currentDayData = SAMPLE_SCHEDULE[selectedDay];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-sm font-semibold text-violet-600 hover:text-violet-800">
              ← Dashboard
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-2xl">📅</span>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Timetable & Master Class Scheduling Engine
              </h1>
              <p className="text-xs text-slate-500">
                Lahore Cantt Public High School • 8-Period Day & Friday Jummah Half-Day Invariant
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
                Boys Campus (Saddar)
              </button>
              <button
                onClick={() => setSelectedCampus('GIRLS')}
                className={`px-3 py-1 rounded-md transition ${
                  selectedCampus === 'GIRLS' ? 'bg-rose-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Girls Campus (Sarwar Rd)
              </button>
            </div>

            <button
              onClick={() => setShowSlotModal(true)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-violet-600 text-white hover:bg-violet-700 shadow-sm transition"
            >
              + Schedule Period Slot
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-100 flex gap-6 text-sm font-medium">
          <button
            onClick={() => setActiveTab('section')}
            className={`py-3 border-b-2 transition ${
              activeTab === 'section'
                ? 'border-violet-600 text-violet-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            📅 Master Section Timetable
          </button>
          <button
            onClick={() => setActiveTab('teachers')}
            className={`py-3 border-b-2 transition ${
              activeTab === 'teachers'
                ? 'border-violet-600 text-violet-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            👨‍🏫 Faculty Workload & Free Periods
          </button>
          <button
            onClick={() => setActiveTab('rooms')}
            className={`py-3 border-b-2 transition ${
              activeTab === 'rooms'
                ? 'border-violet-600 text-violet-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🔬 Laboratories & Rooms
          </button>
          <button
            onClick={() => setActiveTab('substitutions')}
            className={`py-3 border-b-2 transition ${
              activeTab === 'substitutions'
                ? 'border-violet-600 text-violet-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🔄 Teacher Substitution Desk
            <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">
              2 Active
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* TAB 1: SECTION TIMETABLE */}
        {activeTab === 'section' && (
          <div className="space-y-6">
            {/* Top Filter Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-500 uppercase">Section:</span>
                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  className="text-sm font-semibold border border-slate-300 rounded-lg px-3 py-1.5 bg-slate-50"
                >
                  <option value="Grade 9-A (Science)">Grade 9-A (Science - Matric)</option>
                  <option value="Grade 9-B (General)">Grade 9-B (General / Arts)</option>
                  <option value="Grade 10-A (Science)">Grade 10-A (Science - Matric)</option>
                  <option value="Grade 10-B (Arts)">Grade 10-B (Arts / CS)</option>
                  <option value="Grade 8-A">Grade 8-A (Middle Wing)</option>
                </select>
              </div>

              {/* Day Selector */}
              <div className="flex items-center gap-2">
                {(['MONDAY', 'TUESDAY', 'FRIDAY'] as const).map((dayKey) => (
                  <button
                    key={dayKey}
                    onClick={() => setSelectedDay(dayKey)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                      selectedDay === dayKey
                        ? dayKey === 'FRIDAY'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-violet-600 text-white border-violet-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {dayKey === 'FRIDAY' ? '🕌 Friday (Half-Day)' : dayKey}
                  </button>
                ))}
              </div>

              {/* Invariant badge */}
              <div className="flex items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                  ✓ 0 Hard Collisions Detected
                </span>
              </div>
            </div>

            {/* Friday Special Notification Banner if Friday selected */}
            {selectedDay === 'FRIDAY' && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🕌</span>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-900">
                      Friday Half-Day & Jummah Prayer Safeguard Active
                    </h4>
                    <p className="text-xs text-emerald-700 mt-0.5">
                      Schedule strictly restricted to 5 periods (08:15 to 12:25). Early dismissal ensures all students and faculty attend Cantonment Jummah congregation at 12:30 PM.
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-200 text-emerald-900">
                  5 Periods Only
                </span>
              </div>
            )}

            {/* Period Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {currentDayData.periods.map((period) => (
                <div
                  key={period.periodNumber}
                  className={`rounded-xl border p-4 bg-white transition hover:shadow-md relative ${
                    period.isLab
                      ? 'border-cyan-300 ring-1 ring-cyan-200'
                      : period.subjectCode === 'TR-DIS'
                      ? 'border-emerald-300 bg-emerald-50/30'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
                    <span className="font-bold text-slate-700">Period {period.periodNumber}</span>
                    <span className="font-mono text-slate-500">{period.timeRange}</span>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {period.subjectCode}
                      </span>
                      {period.isLab && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
                          🔬 Lab Practical
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 mt-1.5">{period.subjectName}</h3>

                    <div className="mt-3 pt-3 border-t border-slate-100 text-xs space-y-1">
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Teacher:</span>
                        <span className="font-semibold text-slate-800">{period.teacherName}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Room:</span>
                        <span className="font-semibold text-slate-800">{period.roomName}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Weekly Recess Information */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 text-xs text-amber-900 flex items-center justify-between">
              <div>
                <strong>Daily Recess Schedule:</strong> Monday–Thursday & Saturday: 11:00 AM – 11:30 AM (Between P4 & P5). Friday Short Break: 10:30 AM – 10:55 AM (Between P3 & P4).
              </div>
              <span className="font-semibold text-amber-800">Canteen & Playground Monitored</span>
            </div>
          </div>
        )}

        {/* TAB 2: FACULTY WORKLOAD */}
        {activeTab === 'teachers' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Faculty Period Quota & Workload Balance</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Standard weekly teaching load limit: 32 periods/week (Monday to Saturday)
                </p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Secondary Faculty Wing
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {SAMPLE_FACULTY.map((faculty) => {
                const percentage = Math.round((faculty.totalPeriods / faculty.maxQuota) * 100);
                return (
                  <div key={faculty.teacherId} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{faculty.teacherName}</h4>
                        <p className="text-xs text-slate-500">{faculty.subject}</p>
                      </div>
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800">
                        {faculty.freePeriodsCount} Free Slots
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-slate-600">Weekly Quota:</span>
                        <span className="font-bold text-slate-800">
                          {faculty.totalPeriods} / {faculty.maxQuota} Periods ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`h-2.5 rounded-full ${
                            percentage > 85 ? 'bg-amber-500' : 'bg-violet-600'
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Substitution Status:</span>
                      <span className="font-semibold text-emerald-600">Available</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: LABORATORIES & ROOM OCCUPANCY */}
        {activeTab === 'rooms' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Science Labs & Classroom Occupancy Grid</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Conflict-free room scheduling ensuring physics, chemistry, biology & computer labs are not double-booked
                </p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200">
                4 Dedicated Science & IT Labs
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🧲</span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Physics Laboratory</h4>
                      <p className="text-xs text-slate-500">Senior Science Wing • Capacity: 40 Students</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    Occupied P3-P4
                  </span>
                </div>
                <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1">
                  <div className="text-slate-600 font-medium">Currently Allocated Classes:</div>
                  <div className="text-slate-800 font-semibold">• Mon P3-P4: Grade 9-A (Sir Asif Mehmood)</div>
                  <div className="text-slate-800 font-semibold">• Wed P1-P2: Grade 10-A (Sir Asif Mehmood)</div>
                  <div className="text-slate-800 font-semibold">• Thu P5-P6: Grade 9-B (Sir Asif Mehmood)</div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🧪</span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Chemistry Laboratory</h4>
                      <p className="text-xs text-slate-500">Senior Science Wing • Acid/Base Fume Hood</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    Occupied Tue P3-P4
                  </span>
                </div>
                <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1">
                  <div className="text-slate-600 font-medium">Currently Allocated Classes:</div>
                  <div className="text-slate-800 font-semibold">• Tue P3-P4: Grade 9-A (Dr. Zulfiqar Ali)</div>
                  <div className="text-slate-800 font-semibold">• Thu P3-P4: Grade 10-A (Dr. Zulfiqar Ali)</div>
                  <div className="text-slate-800 font-semibold">• Sat P2-P3: Grade 10-B (Dr. Zulfiqar Ali)</div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🔬</span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Biology Laboratory</h4>
                      <p className="text-xs text-slate-500">Specimen Cabinets & Compound Microscopes</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                    Free Today P1-P4
                  </span>
                </div>
                <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1">
                  <div className="text-slate-600 font-medium">Currently Allocated Classes:</div>
                  <div className="text-slate-800 font-semibold">• Wed P3-P4: Grade 9-A (Madam Farzana)</div>
                  <div className="text-slate-800 font-semibold">• Fri P2-P3: Grade 10-A (Madam Farzana)</div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">💻</span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Computer Science Lab 1</h4>
                      <p className="text-xs text-slate-500">Core i7 Desktops, C++ & Python Programming</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    Occupied Mon P7-P8
                  </span>
                </div>
                <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1">
                  <div className="text-slate-600 font-medium">Currently Allocated Classes:</div>
                  <div className="text-slate-800 font-semibold">• Mon P7-P8: Grade 10-B (Sir Waqas Ahmad)</div>
                  <div className="text-slate-800 font-semibold">• Tue P5-P6: Grade 9-B (Sir Waqas Ahmad)</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: TEACHER SUBSTITUTION DESK */}
        {activeTab === 'substitutions' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Morning Absenteeism & Automated Substitution Desk</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Detects un-punched faculty by 08:30 AM and suggests free teachers ranked by lowest weekly workload
                </p>
              </div>

              <button
                onClick={() => setShowSubModal(true)}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 text-white hover:bg-amber-700 shadow-sm transition"
              >
                + Assign Substitution Slip
              </button>
            </div>

            {/* Active Substitution Duties Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase">
                  Today&apos;s Substitution Roster ({SAMPLE_SUBSTITUTIONS.length} Allocated)
                </span>
                <span className="text-xs text-slate-500">Date: 23 November 2026</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-3">Period</th>
                      <th className="p-3">Class / Section</th>
                      <th className="p-3">Subject</th>
                      <th className="p-3">Absent Teacher</th>
                      <th className="p-3">Reason</th>
                      <th className="p-3">Assigned Substitute</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {SAMPLE_SUBSTITUTIONS.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50/60">
                        <td className="p-3 font-bold font-mono">Period {sub.periodNumber}</td>
                        <td className="p-3 font-semibold text-slate-800">{sub.sectionName}</td>
                        <td className="p-3 text-slate-700">{sub.subjectName}</td>
                        <td className="p-3 text-rose-600 font-medium">{sub.absentTeacherName}</td>
                        <td className="p-3 text-slate-500 italic">{sub.reason}</td>
                        <td className="p-3 font-bold text-violet-700">{sub.substituteTeacherName}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              sub.status === 'ASSIGNED'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {sub.status}
                          </span>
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

      {/* MODAL 1: SCHEDULE PERIOD SLOT */}
      {showSlotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Schedule New Timetable Slot</h3>
              <button
                onClick={() => setShowSlotModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Class Section</label>
                <input
                  type="text"
                  disabled
                  value={selectedSection}
                  className="w-full mt-1 border border-slate-200 rounded-lg p-2 bg-slate-100 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Day of Week</label>
                  <select
                    value={newSlotDay}
                    onChange={(e) => {
                      setNewSlotDay(e.target.value);
                      handleCheckSlotConflict(e.target.value, newSlotPeriod, newSlotRoom, newSlotTeacher);
                    }}
                    className="w-full mt-1 border border-slate-300 rounded-lg p-2"
                  >
                    <option value="MONDAY">Monday</option>
                    <option value="TUESDAY">Tuesday</option>
                    <option value="WEDNESDAY">Wednesday</option>
                    <option value="THURSDAY">Thursday</option>
                    <option value="FRIDAY">Friday (5 Periods Max)</option>
                    <option value="SATURDAY">Saturday</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700">Period Number</label>
                  <select
                    value={newSlotPeriod}
                    onChange={(e) => {
                      const p = Number(e.target.value);
                      setNewSlotPeriod(p);
                      handleCheckSlotConflict(newSlotDay, p, newSlotRoom, newSlotTeacher);
                    }}
                    className="w-full mt-1 border border-slate-300 rounded-lg p-2"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                      <option key={num} value={num}>
                        Period {num}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Subject Name & Code</label>
                <input
                  type="text"
                  placeholder="e.g. MTH-901 Mathematics (Algebra)"
                  value={newSlotSubject}
                  onChange={(e) => setNewSlotSubject(e.target.value)}
                  className="w-full mt-1 border border-slate-300 rounded-lg p-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Teacher</label>
                  <select
                    value={newSlotTeacher}
                    onChange={(e) => {
                      setNewSlotTeacher(e.target.value);
                      handleCheckSlotConflict(newSlotDay, newSlotPeriod, newSlotRoom, e.target.value);
                    }}
                    className="w-full mt-1 border border-slate-300 rounded-lg p-2"
                  >
                    <option value="">Select Faculty...</option>
                    <option value="Sir Tariq Jamil">Sir Tariq Jamil (Math)</option>
                    <option value="Sir Asif Mehmood">Sir Asif Mehmood (Physics)</option>
                    <option value="Dr. Zulfiqar Ali">Dr. Zulfiqar Ali (Chemistry)</option>
                    <option value="Madam Farzana Malik">Madam Farzana Malik (Biology)</option>
                    <option value="Sir Imran Saeed">Sir Imran Saeed (English)</option>
                    <option value="Qari Muhammad Saeed">Qari Muhammad Saeed (Islamiat)</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700">Room / Laboratory</label>
                  <select
                    value={newSlotRoom}
                    onChange={(e) => {
                      setNewSlotRoom(e.target.value);
                      handleCheckSlotConflict(newSlotDay, newSlotPeriod, e.target.value, newSlotTeacher);
                    }}
                    className="w-full mt-1 border border-slate-300 rounded-lg p-2"
                  >
                    <option value="">Select Room...</option>
                    <option value="Room 12">Room 12 (Grade 9 Classroom)</option>
                    <option value="Physics Lab">Physics Laboratory</option>
                    <option value="Chemistry Lab">Chemistry Laboratory</option>
                    <option value="Biology Lab">Biology Laboratory</option>
                    <option value="Computer Lab 1">Computer Lab 1</option>
                  </select>
                </div>
              </div>

              {slotConflictWarning && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs font-medium">
                  {slotConflictWarning}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3 text-xs">
              <button
                onClick={() => setShowSlotModal(false)}
                className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                disabled={Boolean(slotConflictWarning)}
                onClick={() => {
                  alert('Period slot saved without collisions!');
                  setShowSlotModal(false);
                }}
                className={`px-4 py-2 rounded-lg font-bold text-white transition ${
                  slotConflictWarning ? 'bg-slate-400 cursor-not-allowed' : 'bg-violet-600 hover:bg-violet-700'
                }`}
              >
                Schedule Slot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ASSIGN SUBSTITUTION */}
      {showSubModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Assign Daily Teacher Substitution</h3>
              <button
                onClick={() => setShowSubModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900">
                <strong>Algorithmic Suggester:</strong> Candidates are ranked by matching subject department and lowest current weekly teaching load.
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Date</label>
                  <input
                    type="date"
                    defaultValue="2026-11-23"
                    className="w-full mt-1 border border-slate-300 rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Period Slot</label>
                  <select className="w-full mt-1 border border-slate-300 rounded-lg p-2">
                    <option>Period 3 (09:40 - 10:20)</option>
                    <option>Period 4 (10:20 - 11:00)</option>
                    <option>Period 5 (11:30 - 12:10)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Absent Faculty Member</label>
                <select className="w-full mt-1 border border-slate-300 rounded-lg p-2">
                  <option>Sir Tariq Jamil (Mathematics - On Medical Leave)</option>
                  <option>Sir Zahid Anwar (Pak Studies - BISE Duty)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Recommended Substitute Faculty</label>
                <select className="w-full mt-1 border border-slate-300 rounded-lg p-2 font-bold text-violet-800">
                  <option>★ Sir Kamran Haider (Free Period 3 • 18 Periods/Week)</option>
                  <option>Sir Bilal Tariq (Free Period 3 • 20 Periods/Week)</option>
                  <option>Sir Waqas Ahmad (Free Period 3 • 22 Periods/Week)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Duty Remarks</label>
                <input
                  type="text"
                  placeholder="e.g. Conduct chapter 4 algebra practice questions"
                  defaultValue="Supervise mathematics exercise 3.2 practice"
                  className="w-full mt-1 border border-slate-300 rounded-lg p-2"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3 text-xs">
              <button
                onClick={() => setShowSubModal(false)}
                className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert('Substitution allocated & notification slip dispatched!');
                  setShowSubModal(false);
                }}
                className="px-4 py-2 rounded-lg font-bold bg-amber-600 text-white hover:bg-amber-700"
              >
                Dispatch Substitution Slip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
