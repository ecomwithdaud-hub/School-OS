'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface PtmSessionItem {
  id: string;
  title: string;
  term: 'TERM_1' | 'MIDTERM' | 'TERM_2' | 'FINAL_TERM' | 'MATRIC_MOCK';
  academicYear: string;
  ptmDate: string;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  status: 'PUBLISHED' | 'COMPLETED' | 'IN_PROGRESS';
  totalSlots: number;
  bookedSlots: number;
}

interface PtmSlotItem {
  id: string;
  sessionId: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  gradeSection: string;
  startTime: string;
  endTime: string;
  slotLabel: string;
  status: 'AVAILABLE' | 'BOOKED' | 'COMPLETED';
  parentId?: string | null;
  parentName?: string | null;
  studentId?: string | null;
  studentName?: string | null;
  meetingNotes?: string | null;
}

interface PtmFeedbackItem {
  id: string;
  slotId: string;
  studentName: string;
  teacherName: string;
  subject: string;
  academicRating: 'OUTSTANDING' | 'GOOD' | 'SATISFACTORY' | 'NEEDS_ATTENTION' | 'CRITICAL';
  conductRating: 'OUTSTANDING' | 'GOOD' | 'SATISFACTORY' | 'NEEDS_ATTENTION' | 'CRITICAL';
  homeworkConsistency: 'OUTSTANDING' | 'GOOD' | 'SATISFACTORY' | 'NEEDS_ATTENTION' | 'CRITICAL';
  strengthsNotes: string;
  areasOfImprovement: string;
  actionPlanNotes: string;
  followUpRequired: boolean;
  date: string;
}

const SAMPLE_SESSIONS: PtmSessionItem[] = [
  {
    id: 'sess-1',
    title: 'Term 1 Midterm PTM (Grade 6–10)',
    term: 'MIDTERM',
    academicYear: '2026-2027',
    ptmDate: '2026-11-28',
    startTime: '09:00',
    endTime: '13:30',
    slotDurationMinutes: 15,
    status: 'PUBLISHED',
    totalSlots: 64,
    bookedSlots: 48,
  },
  {
    id: 'sess-2',
    title: 'Matric BISE Board Exam Prep PTM (Grade 9 & 10)',
    term: 'MATRIC_MOCK',
    academicYear: '2026-2027',
    ptmDate: '2026-12-19',
    startTime: '09:00',
    endTime: '14:00',
    slotDurationMinutes: 15,
    status: 'PUBLISHED',
    totalSlots: 72,
    bookedSlots: 26,
  },
];

const SAMPLE_SLOTS: PtmSlotItem[] = [
  {
    id: 'slot-1',
    sessionId: 'sess-1',
    teacherId: 't-1',
    teacherName: 'Sir Asif Mehmood',
    subject: 'Physics',
    gradeSection: 'Grade 9-A',
    startTime: '09:00',
    endTime: '09:15',
    slotLabel: '09:00 - 09:15',
    status: 'COMPLETED',
    parentId: 'p-1',
    parentName: 'Tariq Mahmood',
    studentId: 'st-1',
    studentName: 'Zaid Tariq',
    meetingNotes: 'Discuss Physics Practical & numerical problem speed',
  },
  {
    id: 'slot-2',
    sessionId: 'sess-1',
    teacherId: 't-1',
    teacherName: 'Sir Asif Mehmood',
    subject: 'Physics',
    gradeSection: 'Grade 9-A',
    startTime: '09:15',
    endTime: '09:30',
    slotLabel: '09:15 - 09:30',
    status: 'BOOKED',
    parentId: 'p-2',
    parentName: 'Ahmed Raza',
    studentId: 'st-2',
    studentName: 'Ali Ahmed',
    meetingNotes: 'Review midterm assessment paper marks',
  },
  {
    id: 'slot-3',
    sessionId: 'sess-1',
    teacherId: 't-1',
    teacherName: 'Sir Asif Mehmood',
    subject: 'Physics',
    gradeSection: 'Grade 9-A',
    startTime: '09:30',
    endTime: '09:45',
    slotLabel: '09:30 - 09:45',
    status: 'AVAILABLE',
  },
  {
    id: 'slot-4',
    sessionId: 'sess-1',
    teacherId: 't-2',
    teacherName: 'Sir Kamran Haider',
    subject: 'Mathematics',
    gradeSection: 'Grade 9-A',
    startTime: '09:15',
    endTime: '09:30',
    slotLabel: '09:15 - 09:30',
    status: 'AVAILABLE',
  },
  {
    id: 'slot-5',
    sessionId: 'sess-1',
    teacherId: 't-2',
    teacherName: 'Sir Kamran Haider',
    subject: 'Mathematics',
    gradeSection: 'Grade 9-A',
    startTime: '09:30',
    endTime: '09:45',
    slotLabel: '09:30 - 09:45',
    status: 'BOOKED',
    parentId: 'p-3',
    parentName: 'Farooq Azam',
    studentId: 'st-3',
    studentName: 'Hamza Farooq',
    meetingNotes: 'Quadratic equations and theorem memorization',
  },
  {
    id: 'slot-6',
    sessionId: 'sess-1',
    teacherId: 't-3',
    teacherName: 'Madam Samina Tahir',
    subject: 'Chemistry',
    gradeSection: 'Grade 9-A',
    startTime: '09:45',
    endTime: '10:00',
    slotLabel: '09:45 - 10:00',
    status: 'AVAILABLE',
  },
];

const SAMPLE_FEEDBACKS: PtmFeedbackItem[] = [
  {
    id: 'fb-1',
    slotId: 'slot-1',
    studentName: 'Zaid Tariq (Grade 9-A)',
    teacherName: 'Sir Asif Mehmood',
    subject: 'Physics',
    academicRating: 'OUTSTANDING',
    conductRating: 'GOOD',
    homeworkConsistency: 'OUTSTANDING',
    strengthsNotes: 'Exceptional problem-solving in Physics Mechanics and laboratory vernier caliper measurements.',
    areasOfImprovement: 'Needs more consistent handwriting in long theoretical answers for BISE Board format.',
    actionPlanNotes: 'Assigned 2 previous board question papers per week. Target: 72+/75 marks in SSC-I.',
    followUpRequired: false,
    date: '2026-11-21',
  },
  {
    id: 'fb-2',
    slotId: 'slot-5',
    studentName: 'Hamza Farooq (Grade 9-A)',
    teacherName: 'Sir Kamran Haider',
    subject: 'Mathematics',
    academicRating: 'NEEDS_ATTENTION',
    conductRating: 'SATISFACTORY',
    homeworkConsistency: 'NEEDS_ATTENTION',
    strengthsNotes: 'Grasps algebraic factorization concepts well when guided.',
    areasOfImprovement: 'Misses zero-period remedial math homework submissions. Struggles in Circle geometry theorems.',
    actionPlanNotes: 'Mandatory attendance at Friday 0-period math support desk. Father agreed to monitor daily evening homework log.',
    followUpRequired: true,
    date: '2026-11-20',
  },
];

export default function PtmPage() {
  const [activeCampus, setActiveCampus] = useState<'BOYS' | 'GIRLS'>('BOYS');
  const [activeTab, setActiveTab] = useState<'SESSIONS' | 'BOOKING' | 'TEACHER_DESK' | 'FEEDBACK'>('SESSIONS');

  // Sessions state
  const [sessions, setSessions] = useState<PtmSessionItem[]>(SAMPLE_SESSIONS);
  const [showCreateSessionModal, setShowCreateSessionModal] = useState(false);
  const [newSession, setNewSession] = useState({
    title: '',
    term: 'MIDTERM' as 'TERM_1' | 'MIDTERM' | 'TERM_2' | 'FINAL_TERM' | 'MATRIC_MOCK',
    academicYear: '2026-2027',
    ptmDate: '2026-11-28',
    startTime: '09:00',
    endTime: '13:30',
    slotDurationMinutes: 15,
  });

  // Slots & Booking state
  const [slots, setSlots] = useState<PtmSlotItem[]>(SAMPLE_SLOTS);
  const [selectedTeacherFilter, setSelectedTeacherFilter] = useState('ALL');
  const [selectedSlotForBooking, setSelectedSlotForBooking] = useState<PtmSlotItem | null>(null);
  const [parentBookingForm, setParentBookingForm] = useState({
    parentName: '',
    studentName: '',
    meetingNotes: '',
  });

  // Sibling Coordinator state
  const [showSiblingWizard, setShowSiblingWizard] = useState(false);
  const [siblingResult, setSiblingResult] = useState<string | null>(null);

  // Teacher Meeting & Feedback state
  const [feedbacks, setFeedbacks] = useState<PtmFeedbackItem[]>(SAMPLE_FEEDBACKS);
  const [selectedSlotForFeedback, setSelectedSlotForFeedback] = useState<PtmSlotItem | null>(null);
  const [feedbackForm, setFeedbackForm] = useState({
    academicRating: 'GOOD' as 'OUTSTANDING' | 'GOOD' | 'SATISFACTORY' | 'NEEDS_ATTENTION' | 'CRITICAL',
    conductRating: 'GOOD' as 'OUTSTANDING' | 'GOOD' | 'SATISFACTORY' | 'NEEDS_ATTENTION' | 'CRITICAL',
    homeworkConsistency: 'GOOD' as 'OUTSTANDING' | 'GOOD' | 'SATISFACTORY' | 'NEEDS_ATTENTION' | 'CRITICAL',
    strengthsNotes: '',
    areasOfImprovement: '',
    actionPlanNotes: '',
    followUpRequired: false,
  });

  // Appointment Pass Print Preview
  const [appointmentPass, setAppointmentPass] = useState<PtmSlotItem | null>(null);

  // Handle Create Session
  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    const created: PtmSessionItem = {
      id: `sess-${Date.now()}`,
      ...newSession,
      status: 'PUBLISHED',
      totalSlots: 48,
      bookedSlots: 0,
    };
    setSessions([created, ...sessions]);
    setShowCreateSessionModal(false);
    alert(`PTM Session "${created.title}" published! Teachers can now have their slots auto-generated.`);
  };

  // Handle Book Slot
  const handleBookSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlotForBooking) return;

    // Check collision invariant simulation
    const collision = slots.find(
      (s) =>
        s.status === 'BOOKED' &&
        s.startTime === selectedSlotForBooking.startTime &&
        s.parentName?.toLowerCase() === parentBookingForm.parentName.toLowerCase(),
    );

    if (collision) {
      alert(`Booking Collision Invariant Triggered! Parent "${parentBookingForm.parentName}" already has an appointment booked at ${selectedSlotForBooking.startTime} with ${collision.teacherName} for student ${collision.studentName}. Please choose a different time slot.`);
      return;
    }

    const updated = slots.map((s) => {
      if (s.id === selectedSlotForBooking.id) {
        return {
          ...s,
          status: 'BOOKED' as const,
          parentName: parentBookingForm.parentName,
          studentName: parentBookingForm.studentName,
          meetingNotes: parentBookingForm.meetingNotes,
        };
      }
      return s;
    });

    setSlots(updated);
    const booked = updated.find((s) => s.id === selectedSlotForBooking.id);
    setSelectedSlotForBooking(null);
    setAppointmentPass(booked || null);
  };

  // Handle Sibling Auto Coordination
  const handleCoordinateSiblings = () => {
    // Parent Tariq has 2 children: Zaid in Grade 9 (Physics) and Bilal in Grade 6 (Math)
    setSiblingResult(
      'Sibling Coordination Successful! Coordinated back-to-back appointment times for Tariq Mahmood:\n\n1. 09:00 - 09:15: Sir Asif Mehmood (Physics) for Zaid Tariq (Grade 9)\n2. 09:15 - 09:30: Sir Kamran Haider (Mathematics) for Bilal Tariq (Grade 6)\n\nZero parent collision, contiguous schedule with zero idle waiting time!',
    );
  };

  // Handle Record Feedback
  const handleRecordFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlotForFeedback) return;

    const created: PtmFeedbackItem = {
      id: `fb-${Date.now()}`,
      slotId: selectedSlotForFeedback.id,
      studentName: selectedSlotForFeedback.studentName || 'Student',
      teacherName: selectedSlotForFeedback.teacherName,
      subject: selectedSlotForFeedback.subject,
      ...feedbackForm,
      date: new Date().toISOString().split('T')[0],
    };

    setFeedbacks([created, ...feedbacks]);

    // Mark slot completed
    setSlots(
      slots.map((s) => (s.id === selectedSlotForFeedback.id ? { ...s, status: 'COMPLETED' as const } : s)),
    );

    setSelectedSlotForFeedback(null);
    alert(`Confidential evaluation recorded for ${created.studentName}!`);
  };

  const filteredSlots = slots.filter((s) => {
    if (selectedTeacherFilter === 'ALL') return true;
    return s.teacherName === selectedTeacherFilter;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
            >
              ← Back to Hub
            </Link>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-2">
              <span className="text-xl">📅</span>
              <h1 className="text-lg font-bold text-slate-900">
                Parent-Teacher Meeting (PTM) Scheduler & Feedback Desk
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 font-medium">
                Sprint 19
              </span>
            </div>
          </div>

          {/* Campus Switcher */}
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveCampus('BOYS')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                activeCampus === 'BOYS'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Boys Campus (Saddar)
            </button>
            <button
              onClick={() => setActiveCampus('GIRLS')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                activeCampus === 'GIRLS'
                  ? 'bg-rose-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Girls Campus (Nishat Colony)
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-6 border-t border-slate-100">
          <button
            onClick={() => setActiveTab('SESSIONS')}
            className={`py-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'SESSIONS'
                ? 'border-cyan-600 text-cyan-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>🗓️</span> PTM Sessions & Slot Generator ({sessions.length})
          </button>
          <button
            onClick={() => setActiveTab('BOOKING')}
            className={`py-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'BOOKING'
                ? 'border-cyan-600 text-cyan-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>👥</span> Parent Booking & Sibling Coordinator
          </button>
          <button
            onClick={() => setActiveTab('TEACHER_DESK')}
            className={`py-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'TEACHER_DESK'
                ? 'border-cyan-600 text-cyan-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>👨‍🏫</span> Teacher Meeting Desk ({slots.filter((s) => s.status !== 'AVAILABLE').length} Bookings)
          </button>
          <button
            onClick={() => setActiveTab('FEEDBACK')}
            className={`py-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'FEEDBACK'
                ? 'border-cyan-600 text-cyan-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>📝</span> Academic Progress & Action Plans ({feedbacks.length})
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ========================================================= */}
        {/* TAB 1: PTM SESSIONS & SLOT GENERATOR */}
        {/* ========================================================= */}
        {activeTab === 'SESSIONS' && (
          <div className="space-y-6">
            {/* Top Bar */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900 text-base">
                  Parent-Teacher Meeting Master Schedule
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Schedule term PTM windows, slot duration (15 mins), and generate faculty meeting slot matrices.
                </p>
              </div>
              <button
                onClick={() => setShowCreateSessionModal(true)}
                className="px-4 py-2 rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white font-medium text-sm flex items-center gap-2 transition shadow-sm"
              >
                <span>➕</span> Schedule New PTM
              </button>
            </div>

            {/* Sessions Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {sessions.map((sess) => {
                const bookingRate = Math.round((sess.bookedSlots / sess.totalSlots) * 100);
                return (
                  <div
                    key={sess.id}
                    className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:border-cyan-300 transition"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200">
                          {sess.term.replace('_', ' ')} • {sess.academicYear}
                        </span>
                        <h3 className="font-bold text-slate-900 text-base mt-2">{sess.title}</h3>
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800">
                        {sess.status}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs border-t border-slate-100 pt-3">
                      <div>
                        <span className="text-slate-500 block">Meeting Date:</span>
                        <strong className="text-slate-800">📅 {sess.ptmDate}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Time Window:</span>
                        <strong className="text-slate-800">⏰ {sess.startTime} – {sess.endTime}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Slot Duration:</span>
                        <strong className="text-slate-800">⏱️ {sess.slotDurationMinutes} Minutes</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Booking Status:</span>
                        <strong className="text-cyan-800">{sess.bookedSlots} / {sess.totalSlots} Slots ({bookingRate}%)</strong>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-4">
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-cyan-600 h-2 rounded-full transition-all"
                          style={{ width: `${bookingRate}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <button
                        onClick={() => {
                          alert(`Slot matrix regenerated for 24 faculty members across ${sess.startTime} - ${sess.endTime} in ${sess.slotDurationMinutes}-minute intervals!`);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition"
                      >
                        ⚡ Re-Generate Faculty Slots
                      </button>

                      <button
                        onClick={() => setActiveTab('BOOKING')}
                        className="px-3 py-1.5 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-800 font-medium transition"
                      >
                        View Available Slots →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: PARENT BOOKING & SIBLING COORDINATOR */}
        {/* ========================================================= */}
        {activeTab === 'BOOKING' && (
          <div className="space-y-6">
            {/* Sibling Auto-Coordinator Banner */}
            <div className="bg-gradient-to-r from-cyan-900 to-indigo-900 text-white rounded-2xl p-6 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-400/20 text-cyan-200 font-semibold border border-cyan-400/30">
                  Zero-Overlap Guarantee
                </span>
                <h3 className="text-lg font-bold mt-2">
                  Multi-Child Sibling PTM Coordinator
                </h3>
                <p className="text-xs text-cyan-100 mt-1 max-w-2xl">
                  Have multiple children enrolled at LCPHS? Our smart coordinator automatically computes non-overlapping, sequential back-to-back appointment times so you meet all subject teachers in one smooth visit.
                </p>
              </div>

              <button
                onClick={handleCoordinateSiblings}
                className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-900 font-bold text-xs whitespace-nowrap shadow transition"
              >
                ⚡ Auto-Coordinate Siblings
              </button>
            </div>

            {siblingResult && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-900 whitespace-pre-line font-medium leading-relaxed">
                {siblingResult}
              </div>
            )}

            {/* Filter by Faculty */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">Filter by Teacher:</span>
                <select
                  value={selectedTeacherFilter}
                  onChange={(e) => setSelectedTeacherFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-cyan-500 w-full sm:w-64"
                >
                  <option value="ALL">All Subject Teachers</option>
                  <option value="Sir Asif Mehmood">Sir Asif Mehmood (Physics — Grade 9-A)</option>
                  <option value="Sir Kamran Haider">Sir Kamran Haider (Mathematics — Grade 9-A)</option>
                  <option value="Madam Samina Tahir">Madam Samina Tahir (Chemistry — Grade 9-A)</option>
                </select>
              </div>

              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Available
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Booked
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Completed
                </span>
              </div>
            </div>

            {/* Slots Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSlots.map((slot) => {
                const isAvail = slot.status === 'AVAILABLE';
                const isBooked = slot.status === 'BOOKED';
                const isComp = slot.status === 'COMPLETED';

                return (
                  <div
                    key={slot.id}
                    className={`rounded-xl border p-5 shadow-sm transition ${
                      isAvail
                        ? 'bg-white border-slate-200 hover:border-cyan-400'
                        : isBooked
                          ? 'bg-blue-50/40 border-blue-200'
                          : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                          ⏰ {slot.slotLabel}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm mt-2">{slot.teacherName}</h4>
                        <span className="text-xs text-cyan-800 font-medium">
                          {slot.subject} • {slot.gradeSection}
                        </span>
                      </div>

                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                          isAvail
                            ? 'bg-emerald-100 text-emerald-800'
                            : isBooked
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {slot.status}
                      </span>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600">
                      {isAvail ? (
                        <p className="text-emerald-700 font-medium">Ready for parent appointment booking.</p>
                      ) : (
                        <div>
                          <div>Parent: <strong>{slot.parentName}</strong></div>
                          <div>Student: <strong>{slot.studentName}</strong></div>
                          {slot.meetingNotes && (
                            <div className="text-[11px] text-slate-500 italic mt-1">&quot;{slot.meetingNotes}&quot;</div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      {isAvail ? (
                        <button
                          onClick={() => {
                            setSelectedSlotForBooking(slot);
                            setParentBookingForm({
                              parentName: 'Tariq Mahmood',
                              studentName: 'Zaid Tariq',
                              meetingNotes: '',
                            });
                          }}
                          className="w-full py-2 bg-cyan-700 hover:bg-cyan-800 text-white rounded-lg text-xs font-bold transition shadow-sm"
                        >
                          Book Appointment
                        </button>
                      ) : isBooked ? (
                        <button
                          onClick={() => setAppointmentPass(slot)}
                          className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition"
                        >
                          🎟️ View Appointment Pass
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 font-semibold text-center w-full block">
                          Meeting Completed ✓
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: TEACHER MEETING DESK */}
        {/* ========================================================= */}
        {activeTab === 'TEACHER_DESK' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900 text-base">
                  Teacher Meeting Roster (Live Desk)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  View your booked parent appointments, check student academic records, and record confidential evaluation feedback.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                    <th className="py-3 px-4">Time Slot</th>
                    <th className="py-3 px-4">Subject & Teacher</th>
                    <th className="py-3 px-4">Student & Grade</th>
                    <th className="py-3 px-4">Parent / Guardian</th>
                    <th className="py-3 px-4">Parent Discussion Topic</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {slots
                    .filter((s) => s.status !== 'AVAILABLE')
                    .map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-4 font-mono font-bold text-slate-800">
                          {s.slotLabel}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          {s.subject}
                          <div className="text-[11px] text-slate-500">{s.teacherName}</div>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">
                          {s.studentName}
                          <div className="text-[11px] text-slate-500">{s.gradeSection}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {s.parentName}
                        </td>
                        <td className="py-3 px-4 text-slate-600 italic">
                          {s.meetingNotes || 'General academic review'}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold ${
                              s.status === 'BOOKED'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {s.status === 'BOOKED' ? (
                            <button
                              onClick={() => {
                                setSelectedSlotForFeedback(s);
                                setFeedbackForm({
                                  academicRating: 'GOOD',
                                  conductRating: 'GOOD',
                                  homeworkConsistency: 'GOOD',
                                  strengthsNotes: '',
                                  areasOfImprovement: '',
                                  actionPlanNotes: '',
                                  followUpRequired: false,
                                });
                              }}
                              className="px-3 py-1.5 rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white font-medium text-xs transition shadow-sm"
                            >
                              📝 Conduct Meeting
                            </button>
                          ) : (
                            <span className="text-emerald-700 font-semibold">Feedback Recorded</span>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: ACADEMIC PROGRESS & ACTION PLANS */}
        {/* ========================================================= */}
        {activeTab === 'FEEDBACK' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900 text-base">
                  Confidential Teacher Meeting Evaluations & Action Plans
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Recorded strengths, improvement goals, homework ratings, and scheduled follow-ups for parent collaboration.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {feedbacks.map((fb) => (
                <div
                  key={fb.id}
                  className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:border-cyan-300 transition space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{fb.studentName}</h3>
                      <span className="text-xs text-cyan-800 font-medium">
                        Evaluation by {fb.teacherName} ({fb.subject})
                      </span>
                    </div>

                    {fb.followUpRequired ? (
                      <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-rose-100 text-rose-800 border border-rose-200">
                        ⚠️ Follow-Up Required
                      </span>
                    ) : (
                      <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-emerald-100 text-emerald-800">
                        ✓ On Track
                      </span>
                    )}
                  </div>

                  {/* Ratings Row */}
                  <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-slate-100">
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <span className="text-slate-500 block text-[10px]">Academic</span>
                      <strong className="text-slate-800">{fb.academicRating}</strong>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <span className="text-slate-500 block text-[10px]">Conduct</span>
                      <strong className="text-slate-800">{fb.conductRating}</strong>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <span className="text-slate-500 block text-[10px]">Homework</span>
                      <strong className="text-slate-800">{fb.homeworkConsistency}</strong>
                    </div>
                  </div>

                  {/* Detailed Qualitative Feedback */}
                  <div className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                    <div>
                      <strong className="text-emerald-800 block">💪 Subject Strengths:</strong>
                      <p className="text-slate-600 mt-0.5">{fb.strengthsNotes}</p>
                    </div>

                    <div>
                      <strong className="text-amber-800 block">🎯 Areas for Improvement:</strong>
                      <p className="text-slate-600 mt-0.5">{fb.areasOfImprovement}</p>
                    </div>

                    <div>
                      <strong className="text-indigo-800 block">📋 30-Day Joint Action Plan:</strong>
                      <p className="text-slate-600 mt-0.5">{fb.actionPlanNotes}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Recorded Date: {fb.date}</span>
                    <button
                      onClick={() => window.print()}
                      className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                    >
                      🖨️ Print Summary
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* MODAL: CREATE PTM SESSION */}
      {/* ========================================================= */}
      {showCreateSessionModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Schedule New PTM Window</h3>
              <button onClick={() => setShowCreateSessionModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreateSession} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Session Title</label>
                <input
                  type="text"
                  required
                  value={newSession.title}
                  onChange={(e) => setNewSession({ ...newSession, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan-500"
                  placeholder="e.g. Term 2 Midterm PTM 2026"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Academic Term</label>
                  <select
                    value={newSession.term}
                    onChange={(e) => setNewSession({ ...newSession, term: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="TERM_1">Term 1</option>
                    <option value="MIDTERM">Midterm</option>
                    <option value="TERM_2">Term 2</option>
                    <option value="FINAL_TERM">Final Term</option>
                    <option value="MATRIC_MOCK">Matric BISE Mock</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Meeting Date</label>
                  <input
                    type="date"
                    required
                    value={newSession.ptmDate}
                    onChange={(e) => setNewSession({ ...newSession, ptmDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={newSession.startTime}
                    onChange={(e) => setNewSession({ ...newSession, startTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={newSession.endTime}
                    onChange={(e) => setNewSession({ ...newSession, endTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Slot Duration</label>
                  <select
                    value={newSession.slotDurationMinutes}
                    onChange={(e) => setNewSession({ ...newSession, slotDurationMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value={10}>10 Mins</option>
                    <option value={15}>15 Mins (Standard)</option>
                    <option value={20}>20 Mins</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateSessionModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white font-medium shadow-sm"
                >
                  Publish Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: BOOK SLOT */}
      {/* ========================================================= */}
      {selectedSlotForBooking && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Book Meeting Appointment</h3>
              <button onClick={() => setSelectedSlotForBooking(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="my-3 p-3 bg-cyan-50 border border-cyan-200 rounded-lg text-xs space-y-1">
              <div>Teacher: <strong>{selectedSlotForBooking.teacherName}</strong> ({selectedSlotForBooking.subject})</div>
              <div>Time Window: <strong>⏰ {selectedSlotForBooking.slotLabel}</strong></div>
              <div>Grade: <strong>{selectedSlotForBooking.gradeSection}</strong></div>
            </div>

            <form onSubmit={handleBookSlot} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Parent / Guardian Full Name</label>
                <input
                  type="text"
                  required
                  value={parentBookingForm.parentName}
                  onChange={(e) => setParentBookingForm({ ...parentBookingForm, parentName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Student Full Name</label>
                <input
                  type="text"
                  required
                  value={parentBookingForm.studentName}
                  onChange={(e) => setParentBookingForm({ ...parentBookingForm, studentName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Parent Discussion Topic / Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={parentBookingForm.meetingNotes}
                  onChange={(e) => setParentBookingForm({ ...parentBookingForm, meetingNotes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan-500"
                  placeholder="e.g. Inquire about Physics practicals preparation"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedSlotForBooking(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white font-medium shadow-sm"
                >
                  Confirm Slot Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: APPOINTMENT PASS */}
      {/* ========================================================= */}
      {appointmentPass && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center relative">
            <button
              onClick={() => setAppointmentPass(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold"
            >
              ✕
            </button>

            <div className="text-3xl mb-1">🎟️</div>
            <h3 className="font-bold text-slate-900 text-base">LCPHS Official PTM Pass</h3>
            <span className="text-[11px] text-slate-500">Lahore Cantt Public High School</span>

            <div className="my-4 p-4 bg-cyan-50 border border-cyan-200 rounded-xl text-left space-y-2 text-xs">
              <div className="flex justify-between border-b border-cyan-100 pb-1">
                <span className="text-slate-500">Scheduled Time:</span>
                <strong className="text-cyan-900 font-mono">⏰ {appointmentPass.slotLabel}</strong>
              </div>
              <div className="flex justify-between border-b border-cyan-100 pb-1">
                <span className="text-slate-500">Teacher:</span>
                <strong className="text-slate-900">{appointmentPass.teacherName}</strong>
              </div>
              <div className="flex justify-between border-b border-cyan-100 pb-1">
                <span className="text-slate-500">Subject / Room:</span>
                <strong className="text-slate-900">{appointmentPass.subject}</strong>
              </div>
              <div className="flex justify-between border-b border-cyan-100 pb-1">
                <span className="text-slate-500">Parent:</span>
                <strong className="text-slate-900">{appointmentPass.parentName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Student:</span>
                <strong className="text-slate-900">{appointmentPass.studentName}</strong>
              </div>
            </div>

            <div className="text-center p-2 bg-slate-50 rounded border border-slate-200 text-[10px] text-slate-500 font-mono">
              QR AUTH: LCPHS-PTM-{appointmentPass.id.substring(0, 8).toUpperCase()}
            </div>

            <button
              onClick={() => window.print()}
              className="w-full mt-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition"
            >
              Print Appointment Slip
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: TEACHER RECORD FEEDBACK */}
      {/* ========================================================= */}
      {selectedSlotForFeedback && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Record Confidential Meeting Evaluation</h3>
              <button onClick={() => setSelectedSlotForFeedback(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="my-3 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-0.5">
              <div>Student: <strong>{selectedSlotForFeedback.studentName}</strong> ({selectedSlotForFeedback.gradeSection})</div>
              <div>Parent: <strong>{selectedSlotForFeedback.parentName}</strong></div>
              <div>Teacher: <strong>{selectedSlotForFeedback.teacherName}</strong> ({selectedSlotForFeedback.subject})</div>
            </div>

            <form onSubmit={handleRecordFeedback} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Academic Rating</label>
                  <select
                    value={feedbackForm.academicRating}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, academicRating: e.target.value as any })}
                    className="w-full px-2 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="OUTSTANDING">Outstanding</option>
                    <option value="GOOD">Good</option>
                    <option value="SATISFACTORY">Satisfactory</option>
                    <option value="NEEDS_ATTENTION">Needs Attention</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Conduct Rating</label>
                  <select
                    value={feedbackForm.conductRating}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, conductRating: e.target.value as any })}
                    className="w-full px-2 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="OUTSTANDING">Outstanding</option>
                    <option value="GOOD">Good</option>
                    <option value="SATISFACTORY">Satisfactory</option>
                    <option value="NEEDS_ATTENTION">Needs Attention</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Homework</label>
                  <select
                    value={feedbackForm.homeworkConsistency}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, homeworkConsistency: e.target.value as any })}
                    className="w-full px-2 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="OUTSTANDING">Outstanding</option>
                    <option value="GOOD">Good</option>
                    <option value="SATISFACTORY">Satisfactory</option>
                    <option value="NEEDS_ATTENTION">Needs Attention</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">💪 Student Strengths</label>
                <textarea
                  required
                  rows={2}
                  value={feedbackForm.strengthsNotes}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, strengthsNotes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan-500"
                  placeholder="e.g. Strong conceptual grasp in Physics mechanics & practical calculations"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">🎯 Areas for Improvement</label>
                <textarea
                  required
                  rows={2}
                  value={feedbackForm.areasOfImprovement}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, areasOfImprovement: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan-500"
                  placeholder="e.g. Presentation and timing in 5-mark subjective board exam questions"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">📋 30-Day Joint Action Plan</label>
                <textarea
                  required
                  rows={2}
                  value={feedbackForm.actionPlanNotes}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, actionPlanNotes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-cyan-500"
                  placeholder="e.g. 2 weekly past paper question sets; parent verifies daily evening study slot"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="followUp"
                  checked={feedbackForm.followUpRequired}
                  onChange={(e) => setFeedbackForm({ ...feedbackForm, followUpRequired: e.target.checked })}
                  className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                />
                <label htmlFor="followUp" className="font-semibold text-slate-700">
                  Tag for follow-up review (Requires secondary meeting before finals)
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedSlotForFeedback(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white font-medium shadow-sm"
                >
                  Save Feedback & Complete Meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
