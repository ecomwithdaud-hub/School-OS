'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface ApplicationItem {
  id: string;
  applicationNumber: string; // e.g. APP-2026-0042
  campus: 'BOYS' | 'GIRLS';
  academicSessionYear: string;
  targetGrade: string;
  studentName: string;
  studentNameUrdu?: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE';
  bFormNumber: string;
  fatherName: string;
  fatherCnic: string;
  fatherOccupation?: string;
  guardianPhone: string;
  homeAddress: string;
  cantonmentWard?: string;
  quotaCategory: 'OPEN_MERIT' | 'CANTONMENT_RESIDENT' | 'ARMED_FORCES' | 'STAFF_CHILD' | 'SIBLING_CONCESSION';
  siblingStudentId?: string;
  siblingName?: string;
  status: 'APPLIED' | 'DOCS_VERIFIED' | 'TEST_SCHEDULED' | 'TEST_COMPLETED' | 'MERIT_LISTED' | 'OFFERED' | 'ENROLLED' | 'REJECTED';
  testRollNumber?: string;
  testDate?: string;
  testRoom?: string;
  testMarksUrdu?: number;
  testMarksEnglish?: number;
  testMarksMath?: number;
  testMarksScience?: number;
  totalScore?: number;
  percentageScore?: number;
  meritRank?: number;
  enrolledAdmissionNo?: string;
  challanNumber?: string;
}

export default function AdmissionsPage() {
  const [lang, setLang] = useState<'en' | 'ur'>('en');
  const [activeTab, setActiveTab] = useState<'APPLICATIONS' | 'ASSESSMENTS' | 'MERIT_LIST' | 'ENROLLMENT'>('APPLICATIONS');
  const [selectedCampus, setSelectedCampus] = useState<'ALL' | 'BOYS' | 'GIRLS'>('ALL');
  const [selectedGrade, setSelectedGrade] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals
  const [showNewAppModal, setShowNewAppModal] = useState<boolean>(false);
  const [showScheduleTestModal, setShowScheduleTestModal] = useState<boolean>(false);
  const [showScoreModal, setShowScoreModal] = useState<boolean>(false);
  const [selectedAppForRollSlip, setSelectedAppForRollSlip] = useState<ApplicationItem | null>(null);
  const [selectedAppForAction, setSelectedAppForAction] = useState<ApplicationItem | null>(null);

  // Form States
  const [newAppForm, setNewAppForm] = useState({
    campus: 'BOYS',
    targetGrade: 'Grade 9 (Science)',
    studentName: '',
    studentNameUrdu: '',
    dateOfBirth: '2011-04-15',
    gender: 'MALE',
    bFormNumber: '35201-9876543-1',
    fatherName: '',
    fatherCnic: '35201-1234567-1',
    fatherOccupation: 'Civil Engineer, MES Cantt',
    guardianPhone: '+923001234567',
    homeAddress: 'House 42, Street 7, RA Bazar, Lahore Cantt',
    cantonmentWard: 'Ward 3 (Saddar)',
    quotaCategory: 'CANTONMENT_RESIDENT',
  });

  const [scheduleForm, setScheduleForm] = useState({
    testDate: '2026-12-05',
    testRoom: 'Examination Hall A (Senior Wing)',
  });

  const [scoreForm, setScoreForm] = useState({
    testMarksUrdu: 22,
    testMarksEnglish: 23,
    testMarksMath: 24,
    testMarksScience: 21,
    interviewRemarks: 'Strong mental arithmetic, fluent comprehension, and confident demeanor.',
  });

  // State: Applications
  const [applications, setApplications] = useState<ApplicationItem[]>([
    {
      id: 'app-1',
      applicationNumber: 'APP-2026-0001',
      campus: 'BOYS',
      academicSessionYear: '2026-2027',
      targetGrade: 'Grade 9 (Science)',
      studentName: 'Ali Ahmed',
      studentNameUrdu: 'علی احمد',
      dateOfBirth: '2011-05-10',
      gender: 'MALE',
      bFormNumber: '35201-1122334-1',
      fatherName: 'Ahmed Bilal',
      fatherCnic: '35201-1234567-9',
      fatherOccupation: 'Executive Engineer, Cantonment Board',
      guardianPhone: '+923009988776',
      homeAddress: 'Askari 10, Sector C, Lahore Cantt',
      cantonmentWard: 'Ward 5 (Askari)',
      quotaCategory: 'CANTONMENT_RESIDENT',
      status: 'OFFERED',
      testRollNumber: 'ROLL-G9-0001',
      testDate: '2026-11-15',
      testRoom: 'Hall A',
      testMarksUrdu: 24,
      testMarksEnglish: 24,
      testMarksMath: 25,
      testMarksScience: 23,
      totalScore: 96,
      percentageScore: 96,
      meritRank: 1,
    },
    {
      id: 'app-2',
      applicationNumber: 'APP-2026-0002',
      campus: 'BOYS',
      academicSessionYear: '2026-2027',
      targetGrade: 'Grade 9 (Science)',
      studentName: 'Hamza Farooq',
      studentNameUrdu: 'حمزہ فاروق',
      dateOfBirth: '2011-03-12',
      gender: 'MALE',
      bFormNumber: '35201-4455667-1',
      fatherName: 'Farooq Azam',
      fatherCnic: '35201-7654321-3',
      fatherOccupation: 'Senior Auditor, Military Accounts',
      guardianPhone: '+923214455667',
      homeAddress: 'Street 14, Saddar Bazar, Lahore Cantt',
      cantonmentWard: 'Ward 2 (Saddar)',
      quotaCategory: 'ARMED_FORCES',
      status: 'MERIT_LISTED',
      testRollNumber: 'ROLL-G9-0002',
      testDate: '2026-11-15',
      testRoom: 'Hall A',
      testMarksUrdu: 21,
      testMarksEnglish: 22,
      testMarksMath: 23,
      testMarksScience: 22,
      totalScore: 88,
      percentageScore: 88,
      meritRank: 2,
    },
    {
      id: 'app-3',
      applicationNumber: 'APP-2026-0003',
      campus: 'BOYS',
      academicSessionYear: '2026-2027',
      targetGrade: 'Grade 9 (Science)',
      studentName: 'Zain Ali',
      studentNameUrdu: 'زین علی',
      dateOfBirth: '2011-07-22',
      gender: 'MALE',
      bFormNumber: '35201-9988776-1',
      fatherName: 'Tariq Mehmood',
      fatherCnic: '35201-8899001-1',
      fatherOccupation: 'Businessman, Cavalry Ground',
      guardianPhone: '+923331234567',
      homeAddress: 'Cavalry Ground, Commercial Zone, Lahore',
      cantonmentWard: 'Ward 8 (Cavalry)',
      quotaCategory: 'OPEN_MERIT',
      status: 'TEST_SCHEDULED',
      testRollNumber: 'ROLL-G9-0003',
      testDate: '2026-12-05',
      testRoom: 'Hall B',
    },
    {
      id: 'app-4',
      applicationNumber: 'APP-2026-0004',
      campus: 'GIRLS',
      academicSessionYear: '2026-2027',
      targetGrade: 'Grade 9 (Science)',
      studentName: 'Aiman Fatima',
      studentNameUrdu: 'ایمن فاطمہ',
      dateOfBirth: '2011-09-14',
      gender: 'FEMALE',
      bFormNumber: '35201-6677889-2',
      fatherName: 'Dr. Sajid Malik',
      fatherCnic: '35201-3344556-5',
      fatherOccupation: 'Professor, CMH Medical College',
      guardianPhone: '+923015566778',
      homeAddress: 'Sarwar Road, Officers Colony, Lahore Cantt',
      cantonmentWard: 'Ward 1 (Sarwar Road)',
      quotaCategory: 'STAFF_CHILD',
      status: 'OFFERED',
      testRollNumber: 'ROLL-G9G-0001',
      testDate: '2026-11-15',
      testRoom: 'Girls Wing Hall',
      testMarksUrdu: 23,
      testMarksEnglish: 25,
      testMarksMath: 24,
      testMarksScience: 24,
      totalScore: 96,
      percentageScore: 96,
      meritRank: 1,
    },
    {
      id: 'app-5',
      applicationNumber: 'APP-2026-0005',
      campus: 'BOYS',
      academicSessionYear: '2026-2027',
      targetGrade: 'Grade 6',
      studentName: 'Bilal Tariq',
      studentNameUrdu: 'بلال طارق',
      dateOfBirth: '2014-08-10',
      gender: 'MALE',
      bFormNumber: '35201-5544332-1',
      fatherName: 'Tariq Mehmood',
      fatherCnic: '35201-8899001-1',
      fatherOccupation: 'Businessman, Cavalry Ground',
      guardianPhone: '+923331234567',
      homeAddress: 'Cavalry Ground, Commercial Zone, Lahore',
      cantonmentWard: 'Ward 8',
      quotaCategory: 'SIBLING_CONCESSION',
      siblingStudentId: 'st-zain-1',
      siblingName: 'Zain Ali (Older Brother)',
      status: 'ENROLLED',
      testRollNumber: 'ROLL-G6-0001',
      totalScore: 82,
      percentageScore: 82,
      meritRank: 4,
      enrolledAdmissionNo: 'LCPHS-BC-2026-0098',
      challanNumber: 'CHL-2026-00441',
    },
  ]);

  // Success Notification Banner
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  // Filters
  const filteredApps = applications.filter((a) => {
    if (selectedCampus !== 'ALL' && a.campus !== selectedCampus) return false;
    if (selectedGrade !== 'ALL' && a.targetGrade !== selectedGrade) return false;
    if (selectedStatus !== 'ALL' && a.status !== selectedStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        a.studentName.toLowerCase().includes(q) ||
        a.applicationNumber.toLowerCase().includes(q) ||
        a.fatherName.toLowerCase().includes(q) ||
        a.bFormNumber.toLowerCase().includes(q) ||
        a.fatherCnic.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  // Metrics
  const totalReceived = applications.length;
  const testedCount = applications.filter((a) => a.totalScore !== undefined).length;
  const offeredCount = applications.filter((a) => a.status === 'OFFERED' || a.status === 'ENROLLED').length;
  const enrolledCount = applications.filter((a) => a.status === 'ENROLLED').length;
  const realizedRevenuePKR = enrolledCount * 31500; // Rs. 31,500 per enrolled student

  // Handlers
  const handleCreateApplication = (e: React.FormEvent) => {
    e.preventDefault();
    const count = applications.length;
    const appNum = `APP-2026-${String(count + 1).padStart(4, '0')}`;

    // Sibling detection check
    const existing = applications.find((a) => a.fatherCnic === newAppForm.fatherCnic);
    const quota = existing ? 'SIBLING_CONCESSION' : newAppForm.quotaCategory;

    const created: ApplicationItem = {
      id: `app-${Date.now()}`,
      applicationNumber: appNum,
      campus: newAppForm.campus as any,
      academicSessionYear: '2026-2027',
      targetGrade: newAppForm.targetGrade,
      studentName: newAppForm.studentName,
      studentNameUrdu: newAppForm.studentNameUrdu || undefined,
      dateOfBirth: newAppForm.dateOfBirth,
      gender: newAppForm.gender as any,
      bFormNumber: newAppForm.bFormNumber,
      fatherName: newAppForm.fatherName,
      fatherCnic: newAppForm.fatherCnic,
      fatherOccupation: newAppForm.fatherOccupation,
      guardianPhone: newAppForm.guardianPhone,
      homeAddress: newAppForm.homeAddress,
      cantonmentWard: newAppForm.cantonmentWard,
      quotaCategory: quota as any,
      siblingName: existing ? `${existing.studentName} (Sibling)` : undefined,
      status: 'APPLIED',
    };

    setApplications([created, ...applications]);
    setShowNewAppModal(false);
    setNotificationMsg(
      lang === 'en'
        ? `Application Registered Successfully!\nApplication Number: ${appNum}\nStudent: ${newAppForm.studentName}\nQuota: ${quota}`
        : `درخواست کامیابی سے جمع ہو گئی!\nدرخواست نمبر: ${appNum}\nطالب علم: ${newAppForm.studentName}`
    );
  };

  const handleScheduleTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppForAction) return;

    const gradeCode = selectedAppForAction.targetGrade.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase();
    const seq = selectedAppForAction.applicationNumber.split('-').pop() || '0001';
    const rollNo = `ROLL-${gradeCode}-${seq}`;

    setApplications(
      applications.map((a) =>
        a.id === selectedAppForAction.id
          ? {
              ...a,
              testRollNumber: rollNo,
              testDate: scheduleForm.testDate,
              testRoom: scheduleForm.testRoom,
              status: 'TEST_SCHEDULED',
            }
          : a
      )
    );
    setShowScheduleTestModal(false);
  };

  const handleRecordScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppForAction) return;

    const total = scoreForm.testMarksUrdu + scoreForm.testMarksEnglish + scoreForm.testMarksMath + scoreForm.testMarksScience;
    const pct = total;

    setApplications(
      applications.map((a) =>
        a.id === selectedAppForAction.id
          ? {
              ...a,
              testMarksUrdu: scoreForm.testMarksUrdu,
              testMarksEnglish: scoreForm.testMarksEnglish,
              testMarksMath: scoreForm.testMarksMath,
              testMarksScience: scoreForm.testMarksScience,
              totalScore: total,
              percentageScore: pct,
              status: 'TEST_COMPLETED',
            }
          : a
      )
    );
    setShowScoreModal(false);
  };

  const handleGenerateMeritList = () => {
    // Rank tested candidates
    const tested = applications.filter((a) => a.percentageScore !== undefined);
    tested.sort((a, b) => (b.percentageScore || 0) - (a.percentageScore || 0));

    const updated = applications.map((a) => {
      const idx = tested.findIndex((t) => t.id === a.id);
      if (idx !== -1) {
        const rank = idx + 1;
        const isOffered = rank <= 2; // Top 2 seats offered
        return {
          ...a,
          meritRank: rank,
          status: isOffered ? ('OFFERED' as const) : ('MERIT_LISTED' as const),
        };
      }
      return a;
    });

    setApplications(updated);
    setNotificationMsg(
      lang === 'en'
        ? `Official Merit List Generated!\nRanked ${tested.length} tested applicants. Top candidates offered admission.`
        : `سرکاری میرٹ لسٹ جاری کر دی گئی ہے۔`
    );
  };

  const handleEnrollCandidate = (app: ApplicationItem) => {
    const campusPrefix = app.campus === 'GIRLS' ? 'GC' : 'BC';
    const seq = String(enrolledCount + 105).padStart(4, '0');
    const admissionNo = `LCPHS-${campusPrefix}-2026-${seq}`;
    const chlNumber = `CHL-2026-${String(enrolledCount + 442).padStart(5, '0')}`;

    setApplications(
      applications.map((a) =>
        a.id === app.id
          ? {
              ...a,
              status: 'ENROLLED',
              enrolledAdmissionNo: admissionNo,
              challanNumber: chlNumber,
            }
          : a
      )
    );

    alert(
      lang === 'en'
        ? `Student Enrolled Successfully!\n• Admission ID: ${admissionNo}\n• 3-Part Challan: ${chlNumber}\n• Total Payable: Rs. 31,500\n\nGeneral Ledger Journal Entry Posted:\n- Debit 1010-CASH: Rs. 31,500\n- Credit 4020-ADMISSION-REV: Rs. 15,000\n- Credit 2030-SECURITY-DEPOSIT: Rs. 10,000 (Refundable)\n- Credit 4010-TUITION-REV: Rs. 6,500\n\nInvariant: Debits == Credits`
        : `طالب علم کا داخلہ مکمل ہو گیا!\nداخلہ نمبر: ${admissionNo}\nچالان نمبر: ${chlNumber}`
    );
  };

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-100 ${lang === 'ur' ? 'font-serif' : ''}`}>
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition">
              <span className="text-2xl">🏫</span>
              <span className="font-bold text-lg bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">
                School OS
              </span>
            </Link>
            <span className="text-slate-600">/</span>
            <span className="text-slate-300 font-medium flex items-center gap-1.5">
              <span>🎓</span>
              <span>{lang === 'en' ? 'Student Admissions & Merit Engine' : 'داخلہ جات، انٹری ٹیسٹ و میرٹ لسٹ'}</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Campus Selector */}
            <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700 text-xs">
              <button
                onClick={() => setSelectedCampus('ALL')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  selectedCampus === 'ALL' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'en' ? 'All Campuses' : 'تمام کیمپس'}
              </button>
              <button
                onClick={() => setSelectedCampus('BOYS')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  selectedCampus === 'BOYS' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'en' ? 'Boys Campus' : 'بوائز کیمپس'}
              </button>
              <button
                onClick={() => setSelectedCampus('GIRLS')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  selectedCampus === 'GIRLS' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'en' ? 'Girls Campus' : 'گرلز کیمپس'}
              </button>
            </div>

            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
              className="px-3 py-1 rounded-md bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 hover:bg-slate-700 transition"
            >
              {lang === 'en' ? 'اردو' : 'English'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-blue-950/60 via-slate-900 to-slate-900 border border-blue-800/40 rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  {lang === 'en' ? 'Sprint 15 Admissions Core' : 'داخلہ فینل و امتحانی میرٹ'}
                </span>
                <span className="text-xs text-slate-400">
                  {lang === 'en' ? 'Academic Session 2026-2027' : 'تعلیمی سال 2026-2027'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {lang === 'en'
                  ? 'Student Admissions Lifecycle & Entrance Assessment Engine'
                  : 'طالب علموں کے داخلے، انٹری ٹیسٹ اور میرٹ لسٹ نظام'}
              </h1>
              <p className="mt-1 text-sm text-slate-300 max-w-2xl">
                {lang === 'en'
                  ? 'End-to-end admission funnel from NADRA B-Form verification, entrance test scheduling, roll number slip minting, weighted scoring, official merit lists, and 1-click enrollment with balanced General Ledger challans.'
                  : 'نادرا ب-فارم تصدیق، انٹری ٹیسٹ رول نمبر سلپ، میرٹ لسٹ اور چالان کے ذریعے فوری داخلہ۔'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowNewAppModal(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm rounded-xl transition shadow-lg shadow-blue-900/30 flex items-center gap-2"
              >
                <span>➕</span>
                <span>{lang === 'en' ? 'New Admission Intake' : 'نئی درخواست درج کریں'}</span>
              </button>
              <button
                onClick={handleGenerateMeritList}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-sm rounded-xl transition flex items-center gap-2"
              >
                <span>🏆</span>
                <span>{lang === 'en' ? 'Generate Merit List' : 'میرٹ لسٹ بنائیں'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Notification Banner */}
        {notificationMsg && (
          <div className="bg-blue-950/70 border border-blue-700 p-4 rounded-xl text-blue-200 text-xs font-mono whitespace-pre-wrap flex items-center justify-between">
            <span>{notificationMsg}</span>
            <button onClick={() => setNotificationMsg(null)} className="text-blue-400 hover:text-white">
              ✕
            </button>
          </div>
        )}

        {/* 4 Key Stat Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow">
            <div className="text-xs text-slate-400">{lang === 'en' ? 'Total Applications Received' : 'موصول شدہ درخواستیں'}</div>
            <div className="mt-1 text-2xl font-bold text-white">{totalReceived}</div>
            <div className="text-xs text-blue-400 mt-1">NADRA B-Forms Verified</div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow">
            <div className="text-xs text-slate-400">{lang === 'en' ? 'Entrance Tests Evaluated' : 'ٹیسٹ مکمل'}</div>
            <div className="mt-1 text-2xl font-bold text-cyan-400">{testedCount}</div>
            <div className="text-xs text-slate-400 mt-1">Urdu, Eng, Math, Science</div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow">
            <div className="text-xs text-slate-400">{lang === 'en' ? 'Offers Extended on Merit' : 'میرٹ پر پیشکش'}</div>
            <div className="mt-1 text-2xl font-bold text-amber-400">{offeredCount}</div>
            <div className="text-xs text-slate-400 mt-1">Cantonment & Open Merit</div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow">
            <div className="text-xs text-slate-400">{lang === 'en' ? 'Enrolled & Fees Paid' : 'داخلے مکمل (فیس وصول)'}</div>
            <div className="mt-1 text-2xl font-bold text-emerald-400">{enrolledCount} Students</div>
            <div className="text-xs text-slate-400 mt-1">Rs. {realizedRevenuePKR.toLocaleString()} GL Realized</div>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('APPLICATIONS')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'APPLICATIONS'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>📝</span>
            <span>{lang === 'en' ? 'Applications Funnel' : 'درخواستوں کا ریکارڈ'}</span>
            <span className="px-1.5 py-0.5 text-xs rounded-full bg-slate-800 text-slate-300">
              {filteredApps.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('ASSESSMENTS')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'ASSESSMENTS'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>🎯</span>
            <span>{lang === 'en' ? 'Entrance Tests & Roll Slips' : 'ٹیسٹ و رول نمبر سلپ'}</span>
          </button>

          <button
            onClick={() => setActiveTab('MERIT_LIST')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'MERIT_LIST'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>🏆</span>
            <span>{lang === 'en' ? 'Merit Ranking & Offers' : 'میرٹ لسٹ اور پیشکش'}</span>
          </button>

          <button
            onClick={() => setActiveTab('ENROLLMENT')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'ENROLLMENT'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>🎓</span>
            <span>{lang === 'en' ? '1-Click Enrollment & Challans' : 'فوری داخلہ و چالان'}</span>
          </button>
        </div>

        {/* TAB 1: APPLICATIONS FUNNEL */}
        {activeTab === 'APPLICATIONS' && (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
              <input
                type="text"
                placeholder={lang === 'en' ? 'Search by app #, name, father, B-form, CNIC...' : 'نام، فارم یا شناختی کارڈ تلاش کریں...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-950 border border-slate-700 px-3 py-1.5 rounded-lg text-sm text-slate-200 placeholder-slate-500 w-full sm:w-80 focus:outline-none focus:border-blue-500"
              />

              <div className="flex flex-wrap items-center gap-2">
                {['ALL', 'APPLIED', 'TEST_SCHEDULED', 'TEST_COMPLETED', 'OFFERED', 'ENROLLED'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setSelectedStatus(st)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                      selectedStatus === st
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {st.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Applications Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950 text-slate-400 text-xs uppercase border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3">{lang === 'en' ? 'App Number' : 'درخواست نمبر'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Student & Target Grade' : 'طالب علم و جماعت'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Father & B-Form' : 'والد اور ب-فارم'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Quota / Residency' : 'کوٹہ'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Status' : 'حالت'}</th>
                      <th className="px-4 py-3 text-center">{lang === 'en' ? 'Actions' : 'کارروائی'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-200">
                    {filteredApps.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-800/40 transition">
                        <td className="px-4 py-3 font-mono font-semibold text-blue-400">
                          {app.applicationNumber}
                          <div className="text-xs font-sans text-slate-500">
                            {app.campus === 'BOYS' ? 'Boys Campus' : 'Girls Campus'}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-white">{app.studentName}</div>
                          {app.studentNameUrdu && (
                            <div className="text-xs text-slate-400 font-serif">{app.studentNameUrdu}</div>
                          )}
                          <div className="text-xs text-cyan-400 font-mono mt-0.5">{app.targetGrade}</div>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <div className="text-slate-300 font-medium">{app.fatherName}</div>
                          <div className="text-slate-400 font-mono">B-Form: {app.bFormNumber}</div>
                          <div className="text-slate-500">CNIC: {app.fatherCnic}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${
                              app.quotaCategory === 'CANTONMENT_RESIDENT'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : app.quotaCategory === 'SIBLING_CONCESSION'
                                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                : app.quotaCategory === 'STAFF_CHILD'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {app.quotaCategory.replace('_', ' ')}
                          </span>
                          {app.siblingName && (
                            <div className="text-[11px] text-purple-300 mt-1">🔗 {app.siblingName}</div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                              app.status === 'ENROLLED'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : app.status === 'OFFERED'
                                ? 'bg-cyan-500/20 text-cyan-300'
                                : app.status === 'MERIT_LISTED'
                                ? 'bg-purple-500/20 text-purple-300'
                                : app.status === 'TEST_COMPLETED'
                                ? 'bg-blue-500/20 text-blue-300'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {app.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {app.status === 'APPLIED' && (
                              <button
                                onClick={() => {
                                  setSelectedAppForAction(app);
                                  setShowScheduleTestModal(true);
                                }}
                                className="px-2.5 py-1 text-xs rounded bg-blue-600 hover:bg-blue-500 text-white font-medium"
                              >
                                📅 Schedule
                              </button>
                            )}

                            {app.testRollNumber && (
                              <button
                                onClick={() => setSelectedAppForRollSlip(app)}
                                className="px-2.5 py-1 text-xs rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-medium"
                              >
                                🎫 Slip
                              </button>
                            )}

                            {app.status === 'TEST_SCHEDULED' && (
                              <button
                                onClick={() => {
                                  setSelectedAppForAction(app);
                                  setShowScoreModal(true);
                                }}
                                className="px-2.5 py-1 text-xs rounded bg-amber-600 hover:bg-amber-500 text-white font-medium"
                              >
                                ✍️ Marks
                              </button>
                            )}

                            {app.status === 'OFFERED' && (
                              <button
                                onClick={() => handleEnrollCandidate(app)}
                                className="px-2.5 py-1 text-xs rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                              >
                                🎓 Enroll
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ENTRANCE ASSESSMENTS & ROLL SLIPS */}
        {activeTab === 'ASSESSMENTS' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  {lang === 'en' ? 'Scheduled Entrance Examinations' : 'شیڈول شدہ امتحانات'}
                </h3>
                <p className="text-xs text-slate-400">
                  {lang === 'en'
                    ? 'Assessment format: Urdu (25), English (25), Mathematics (25), General Science (25) = 100 Marks.'
                    : 'امتحانی پرچہ: اردو (25)، انگریزی (25)، ریاضی (25)، سائنس (25) = کل 100 نمبر۔'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {applications
                .filter((a) => a.testRollNumber)
                .map((a) => (
                  <div key={a.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 shadow">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="font-mono font-bold text-cyan-400 text-xs">{a.testRollNumber}</span>
                      <span className="text-[11px] bg-slate-800 px-2 py-0.5 rounded text-slate-300">
                        {a.testDate || 'Pending'}
                      </span>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-white">{a.studentName}</div>
                      <div className="text-xs text-slate-400">{a.targetGrade} • {a.campus} Campus</div>
                      <div className="text-xs text-slate-500 mt-1">Room: {a.testRoom || 'Auditorium Hall A'}</div>
                    </div>

                    {a.totalScore !== undefined ? (
                      <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
                        <div>
                          <div className="text-[11px] text-slate-400">Score Recorded:</div>
                          <div className="text-sm font-bold text-emerald-400">{a.totalScore} / 100 ({a.percentageScore}%)</div>
                        </div>
                        <span className="text-xs font-mono font-bold text-purple-400">Rank #{a.meritRank || '—'}</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedAppForAction(a);
                          setShowScoreModal(true);
                        }}
                        className="w-full py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-semibold"
                      >
                        ✍️ Record Test Marks
                      </button>
                    )}

                    <button
                      onClick={() => setSelectedAppForRollSlip(a)}
                      className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium border border-slate-700"
                    >
                      🖨️ View Roll Number Slip
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 3: MERIT RANKING & OFFERS */}
        {activeTab === 'MERIT_LIST' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white">
                  {lang === 'en' ? 'Official Merit Ranking & Cutoff Engine' : 'سرکاری میرٹ لسٹ اور کٹ آف'}
                </h3>
                <p className="text-xs text-slate-400">
                  {lang === 'en'
                    ? 'Automated ranking across tested applicants sorted by total test score percentage.'
                    : 'حاصل کردہ نمبروں کی بنیاد پر خودکار میرٹ اور پیشکش۔'}
                </p>
              </div>

              <button
                onClick={handleGenerateMeritList}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-lg shadow"
              >
                ⚡ Recalculate Merit Ranks
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950 text-slate-400 text-xs uppercase border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3 text-center">{lang === 'en' ? 'Merit Rank' : 'میرٹ نمبر'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Candidate Details' : 'امیدوار'}</th>
                      <th className="px-4 py-3 text-center">{lang === 'en' ? 'Urdu / Eng / Math / Sci' : 'مضامین'}</th>
                      <th className="px-4 py-3 text-right">{lang === 'en' ? 'Total (100)' : 'کل نمبر'}</th>
                      <th className="px-4 py-3 text-right">{lang === 'en' ? 'Percentage' : 'فیصد'}</th>
                      <th className="px-4 py-3 text-center">{lang === 'en' ? 'Admission Status' : 'صورتحال'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-200">
                    {applications
                      .filter((a) => a.meritRank !== undefined)
                      .sort((a, b) => (a.meritRank || 0) - (b.meritRank || 0))
                      .map((a) => (
                        <tr key={a.id} className="hover:bg-slate-800/40">
                          <td className="px-4 py-3 text-center">
                            <span
                              className={`inline-block w-8 h-8 rounded-full text-xs font-bold leading-8 text-center ${
                                a.meritRank === 1
                                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                                  : a.meritRank === 2
                                  ? 'bg-slate-300 text-slate-950'
                                  : a.meritRank === 3
                                  ? 'bg-amber-700 text-white'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              #{a.meritRank}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-white">{a.studentName}</div>
                            <div className="text-xs text-slate-400">Father: {a.fatherName}</div>
                            <div className="text-xs text-cyan-400 font-mono mt-0.5">{a.targetGrade}</div>
                          </td>
                          <td className="px-4 py-3 text-center font-mono text-xs text-slate-300">
                            {a.testMarksUrdu || 0} / {a.testMarksEnglish || 0} / {a.testMarksMath || 0} / {a.testMarksScience || 0}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-white">
                            {a.totalScore} / 100
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-emerald-400">
                            {a.percentageScore}%
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                a.status === 'ENROLLED'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : a.status === 'OFFERED'
                                  ? 'bg-cyan-500/20 text-cyan-300'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {a.status === 'OFFERED' ? '🎉 ADMISSION OFFERED' : a.status}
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

        {/* TAB 4: 1-CLICK ENROLLMENT & CHALLANS */}
        {activeTab === 'ENROLLMENT' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🎓</span>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {lang === 'en' ? 'Admission Confirmation & Challan Ledger Engine' : 'داخلہ تصدیق و چالان کھاتہ'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {lang === 'en'
                      ? 'Confirm offered candidates into active student registry and mint 3-part bank deposit challan with General Ledger double-entry balance.'
                      : 'پیشکش قبول کرنے والے طلباء کا داخلہ اور بینک چالان کا خودکار اندراج۔'}
                  </p>
                </div>
              </div>

              {/* Standard Admission Fee Breakdown Box */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="text-xs font-semibold text-slate-300">
                  Standard Cantonment Board Admission Fee Breakdown:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400">Admission Fee (One-Time):</span>
                    <div className="text-sm font-bold text-white mt-1">Rs. 15,000</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Credit: 4020-ADMISSION-REV</div>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400">Security Deposit (Refundable):</span>
                    <div className="text-sm font-bold text-amber-400 mt-1">Rs. 10,000</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Credit: 2030-SECURITY-DEP</div>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400">First Month Tuition:</span>
                    <div className="text-sm font-bold text-cyan-400 mt-1">Rs. 6,500</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Credit: 4010-TUITION-REV</div>
                  </div>
                </div>

                <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 rounded-lg flex items-center justify-between text-xs font-mono">
                  <span className="text-emerald-300">Total Admission Fee Challan:</span>
                  <span className="font-bold text-emerald-400 text-sm">Rs. 31,500 (Debit: 1010-CASH)</span>
                </div>
              </div>

              {/* Candidates Ready for Enrollment */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-white">Candidates Offered Admission (Awaiting Enrollment):</h4>
                {applications.filter((a) => a.status === 'OFFERED').length === 0 ? (
                  <div className="text-xs text-slate-500 py-4 text-center">
                    All offered candidates have been enrolled. Check Applications Funnel to issue more offers.
                  </div>
                ) : (
                  applications
                    .filter((a) => a.status === 'OFFERED')
                    .map((a) => (
                      <div
                        key={a.id}
                        className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-cyan-400 text-xs font-bold">{a.applicationNumber}</span>
                            <span className="text-xs bg-purple-950 text-purple-300 px-2 py-0.5 rounded border border-purple-800 font-bold">
                              Merit Rank #{a.meritRank}
                            </span>
                          </div>
                          <div className="text-base font-bold text-white mt-1">{a.studentName}</div>
                          <div className="text-xs text-slate-400">
                            {a.targetGrade} • Father: {a.fatherName} • CNIC: {a.fatherCnic}
                          </div>
                        </div>

                        <button
                          onClick={() => handleEnrollCandidate(a)}
                          className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-1.5"
                        >
                          <span>🎓</span>
                          <span>1-Click Enroll & Mint Challan</span>
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL 1: NEW ADMISSION APPLICATION */}
      {showNewAppModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">Student Admission Registration</h3>
              <button onClick={() => setShowNewAppModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateApplication} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Campus</label>
                  <select
                    value={newAppForm.campus}
                    onChange={(e) => setNewAppForm({ ...newAppForm, campus: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  >
                    <option value="BOYS">Boys Campus</option>
                    <option value="GIRLS">Girls Campus</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Target Grade</label>
                  <select
                    value={newAppForm.targetGrade}
                    onChange={(e) => setNewAppForm({ ...newAppForm, targetGrade: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  >
                    <option value="Playgroup">Playgroup</option>
                    <option value="Nursery">Nursery</option>
                    <option value="Prep">Prep</option>
                    <option value="Grade 1">Grade 1</option>
                    <option value="Grade 6">Grade 6</option>
                    <option value="Grade 9 (Science)">Grade 9 (Science)</option>
                    <option value="Grade 9 (Computer)">Grade 9 (Computer)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Student Full Name (English)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Zain Ali"
                    value={newAppForm.studentName}
                    onChange={(e) => setNewAppForm({ ...newAppForm, studentName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Student Name (Urdu)</label>
                  <input
                    type="text"
                    placeholder="e.g. زین علی"
                    value={newAppForm.studentNameUrdu}
                    onChange={(e) => setNewAppForm({ ...newAppForm, studentNameUrdu: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={newAppForm.dateOfBirth}
                    onChange={(e) => setNewAppForm({ ...newAppForm, dateOfBirth: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Gender</label>
                  <select
                    value={newAppForm.gender}
                    onChange={(e) => setNewAppForm({ ...newAppForm, gender: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">NADRA B-Form No.</label>
                  <input
                    type="text"
                    required
                    placeholder="35201-XXXXXXX-X"
                    value={newAppForm.bFormNumber}
                    onChange={(e) => setNewAppForm({ ...newAppForm, bFormNumber: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Father / Guardian Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tariq Mehmood"
                    value={newAppForm.fatherName}
                    onChange={(e) => setNewAppForm({ ...newAppForm, fatherName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Father CNIC</label>
                  <input
                    type="text"
                    required
                    placeholder="35201-XXXXXXX-X"
                    value={newAppForm.fatherCnic}
                    onChange={(e) => setNewAppForm({ ...newAppForm, fatherCnic: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Guardian Mobile Phone</label>
                  <input
                    type="text"
                    required
                    value={newAppForm.guardianPhone}
                    onChange={(e) => setNewAppForm({ ...newAppForm, guardianPhone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Quota / Category</label>
                  <select
                    value={newAppForm.quotaCategory}
                    onChange={(e) => setNewAppForm({ ...newAppForm, quotaCategory: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  >
                    <option value="CANTONMENT_RESIDENT">Cantonment Resident</option>
                    <option value="OPEN_MERIT">Open Merit (Civilian)</option>
                    <option value="ARMED_FORCES">Armed Forces Wards</option>
                    <option value="STAFF_CHILD">Staff Child</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Residential Address (Cantonment Area)</label>
                <input
                  type="text"
                  required
                  value={newAppForm.homeAddress}
                  onChange={(e) => setNewAppForm({ ...newAppForm, homeAddress: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowNewAppModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg">
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: SCHEDULE TEST */}
      {showScheduleTestModal && selectedAppForAction && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white">Schedule Entrance Assessment</h3>
              <button onClick={() => setShowScheduleTestModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleScheduleTest} className="space-y-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="font-semibold text-white">{selectedAppForAction.studentName}</div>
                <div className="text-slate-400">{selectedAppForAction.targetGrade} • {selectedAppForAction.applicationNumber}</div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Examination Date</label>
                <input
                  type="date"
                  required
                  value={scheduleForm.testDate}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, testDate: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Assigned Venue / Examination Hall</label>
                <input
                  type="text"
                  required
                  value={scheduleForm.testRoom}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, testRoom: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setShowScheduleTestModal(false)} className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded">
                  Cancel
                </button>
                <button type="submit" className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded font-semibold">
                  Confirm & Mint Roll No.
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: RECORD TEST SCORES */}
      {showScoreModal && selectedAppForAction && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white">Record Entrance Test Marks</h3>
              <button onClick={() => setShowScoreModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleRecordScore} className="space-y-3 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="font-semibold text-white">{selectedAppForAction.studentName}</div>
                <div className="text-slate-400 font-mono">{selectedAppForAction.testRollNumber || selectedAppForAction.applicationNumber}</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Urdu (Max 25)</label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    required
                    value={scoreForm.testMarksUrdu}
                    onChange={(e) => setScoreForm({ ...scoreForm, testMarksUrdu: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">English (Max 25)</label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    required
                    value={scoreForm.testMarksEnglish}
                    onChange={(e) => setScoreForm({ ...scoreForm, testMarksEnglish: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Mathematics (Max 25)</label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    required
                    value={scoreForm.testMarksMath}
                    onChange={(e) => setScoreForm({ ...scoreForm, testMarksMath: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Science (Max 25)</label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    required
                    value={scoreForm.testMarksScience}
                    onChange={(e) => setScoreForm({ ...scoreForm, testMarksScience: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Interview Assessment Notes</label>
                <textarea
                  rows={2}
                  value={scoreForm.interviewRemarks}
                  onChange={(e) => setScoreForm({ ...scoreForm, interviewRemarks: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setShowScoreModal(false)} className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded">
                  Cancel
                </button>
                <button type="submit" className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-semibold">
                  Save Marks
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: PRINTABLE ROLL NUMBER SLIP */}
      {selectedAppForRollSlip && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white">Candidate Entrance Roll Number Slip</h3>
              <button onClick={() => setSelectedAppForRollSlip(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {/* Printable Slip Paper */}
            <div className="bg-white text-slate-900 p-5 rounded-xl shadow-lg border-2 border-slate-300 space-y-3 text-xs">
              <div className="text-center border-b border-slate-300 pb-2">
                <div className="font-bold text-sm tracking-wider uppercase text-slate-900">
                  Lahore Cantt Public High School
                </div>
                <div className="text-[10px] text-slate-600 font-medium">
                  Cantonment Board Admissions Directorate • Session 2026-2027
                </div>
                <div className="text-[11px] font-bold text-blue-900 mt-1">
                  OFFICIAL ENTRANCE TEST ROLL NUMBER SLIP
                </div>
              </div>

              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div>
                    <span className="text-slate-500">Candidate Name: </span>
                    <strong className="text-slate-900">{selectedAppForRollSlip.studentName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Father Name: </span>
                    <span className="text-slate-800">{selectedAppForRollSlip.fatherName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Target Grade: </span>
                    <span className="font-semibold text-blue-800">{selectedAppForRollSlip.targetGrade}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">B-Form No: </span>
                    <span className="font-mono text-slate-800">{selectedAppForRollSlip.bFormNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Quota: </span>
                    <span className="text-slate-800 font-semibold">{selectedAppForRollSlip.quotaCategory}</span>
                  </div>
                </div>

                {/* Photo Placeholder */}
                <div className="w-20 h-24 border border-dashed border-slate-400 rounded bg-slate-100 flex flex-col items-center justify-center text-[9px] text-slate-400 flex-shrink-0 text-center p-1">
                  <span>📷</span>
                  <span>Affix 1x1 Photo</span>
                </div>
              </div>

              <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Roll Number:</span>
                  <strong className="font-mono text-sm text-blue-900">{selectedAppForRollSlip.testRollNumber}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Test Date & Time:</span>
                  <span className="font-semibold text-slate-800">{selectedAppForRollSlip.testDate || '05-Dec-2026'} @ 09:00 AM</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Exam Hall:</span>
                  <span className="text-slate-800">{selectedAppForRollSlip.testRoom || 'Auditorium Hall A'}</span>
                </div>
              </div>

              <div className="text-[10px] text-slate-500 border-t border-slate-200 pt-2 space-y-0.5">
                <div>• Candidates must bring original NADRA B-Form and this printed slip.</div>
                <div>• Blue/Black ballpoint pens and geometry boxes are permitted.</div>
                <div>• Mobile phones, smart watches, and calculators are strictly prohibited.</div>
              </div>
            </div>

            <button
              onClick={() => alert(`Print command dispatched for Roll Slip ${selectedAppForRollSlip.testRollNumber}`)}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold"
            >
              🖨️ Print Candidate Roll Slip
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
