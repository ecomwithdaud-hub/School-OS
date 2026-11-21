'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface SubjectItem {
  id: string;
  code: string;
  name: string;
  urduName: string;
  category: 'COMPULSORY' | 'ELECTIVE' | 'PRACTICAL';
  gradeTier: string;
  maxMarks: number;
  passMarks: number;
  hasPractical: boolean;
  practicalMaxMarks?: number;
}

interface StudentMarkRow {
  studentId: string;
  admissionNo: string;
  name: string;
  theoryMarks: number;
  practicalMarks: number;
  totalMarks: number;
  percentage: number;
  grade: string;
  status: 'PASS' | 'FAIL' | 'ABSENT';
  remarks: string;
}

interface BiseCandidate {
  studentId: string;
  rollNumber: string;
  registrationNo: string;
  candidateName: string;
  fatherName: string;
  bFormNo: string;
  stream: string;
  centerCode: string;
  centerName: string;
}

export default function AcademicsPage() {
  const [lang, setLang] = useState<'en' | 'ur'>('en');
  const [activeTab, setActiveTab] = useState<'CURRICULUM' | 'MARKS' | 'BISE' | 'REPORT_CARDS'>('CURRICULUM');
  const [selectedGradeTier, setSelectedGradeTier] = useState<string>('ALL');

  // Curriculum state
  const [subjects] = useState<SubjectItem[]>([
    {
      id: 'sub-1',
      code: 'ENG-MAT',
      name: 'English Compulsory',
      urduName: 'انگریزی لازمی',
      category: 'COMPULSORY',
      gradeTier: 'G9',
      maxMarks: 75,
      passMarks: 25,
      hasPractical: false,
    },
    {
      id: 'sub-2',
      code: 'URD-MAT',
      name: 'Urdu Compulsory',
      urduName: 'اردو لازمی',
      category: 'COMPULSORY',
      gradeTier: 'G9',
      maxMarks: 75,
      passMarks: 25,
      hasPractical: false,
    },
    {
      id: 'sub-3',
      code: 'TJQ-MAT',
      name: 'Tarjuma-tul-Quran-ul-Majeed',
      urduName: 'ترجمة القرآن المجيد',
      category: 'COMPULSORY',
      gradeTier: 'G9',
      maxMarks: 50,
      passMarks: 17,
      hasPractical: false,
    },
    {
      id: 'sub-4',
      code: 'ISL-MAT',
      name: 'Islamiyat Compulsory',
      urduName: 'اسلامیات لازمی',
      category: 'COMPULSORY',
      gradeTier: 'G9',
      maxMarks: 50,
      passMarks: 17,
      hasPractical: false,
    },
    {
      id: 'sub-5',
      code: 'PKS-MAT',
      name: 'Pakistan Studies',
      urduName: 'مطالعہ پاکستان',
      category: 'COMPULSORY',
      gradeTier: 'G9',
      maxMarks: 50,
      passMarks: 17,
      hasPractical: false,
    },
    {
      id: 'sub-6',
      code: 'MTH-MAT',
      name: 'Mathematics (Science)',
      urduName: 'ریاضی سائنس',
      category: 'ELECTIVE',
      gradeTier: 'G9',
      maxMarks: 75,
      passMarks: 25,
      hasPractical: false,
    },
    {
      id: 'sub-7',
      code: 'PHY-MAT',
      name: 'Physics (Theory + Practical)',
      urduName: 'طبیعیات نظریہ و عملی',
      category: 'PRACTICAL',
      gradeTier: 'G9',
      maxMarks: 75,
      passMarks: 25,
      hasPractical: true,
      practicalMaxMarks: 15,
    },
    {
      id: 'sub-8',
      code: 'CHM-MAT',
      name: 'Chemistry (Theory + Practical)',
      urduName: 'کیمیاء نظریہ و عملی',
      category: 'PRACTICAL',
      gradeTier: 'G9',
      maxMarks: 75,
      passMarks: 25,
      hasPractical: true,
      practicalMaxMarks: 15,
    },
    {
      id: 'sub-9',
      code: 'BIO-MAT',
      name: 'Biology (Theory + Practical)',
      urduName: 'حیاتیات نظریہ و عملی',
      category: 'PRACTICAL',
      gradeTier: 'G9',
      maxMarks: 75,
      passMarks: 25,
      hasPractical: true,
      practicalMaxMarks: 15,
    },
    {
      id: 'sub-10',
      code: 'CS-MAT',
      name: 'Computer Science (Theory + Practical)',
      urduName: 'کمپیوٹر سائنس نظریہ و عملی',
      category: 'PRACTICAL',
      gradeTier: 'G9',
      maxMarks: 75,
      passMarks: 25,
      hasPractical: true,
      practicalMaxMarks: 25,
    },
  ]);

  // Marks Entry state
  const [selectedTerm, setSelectedTerm] = useState('First Term Examination 2026');
  const [selectedSubject, setSelectedSubject] = useState('Physics (Theory + Practical)');
  const [selectedSection, setSelectedSection] = useState('Boys Grade 9-A');
  const [markRows, setMarkRows] = useState<StudentMarkRow[]>([
    {
      studentId: 's-1',
      admissionNo: 'LCPHS-2026-0042',
      name: 'Muhammad Ahmad',
      theoryMarks: 52,
      practicalMarks: 13,
      totalMarks: 65,
      percentage: 86.67,
      grade: 'A+',
      status: 'PASS',
      remarks: 'Outstanding experimental comprehension.',
    },
    {
      studentId: 's-2',
      admissionNo: 'LCPHS-2026-0081',
      name: 'Ali Raza Chaudhry',
      theoryMarks: 48,
      practicalMarks: 14,
      totalMarks: 62,
      percentage: 82.67,
      grade: 'A+',
      status: 'PASS',
      remarks: 'Strong conceptual grasp.',
    },
    {
      studentId: 's-3',
      admissionNo: 'LCPHS-2026-0112',
      name: 'Usman Tariq',
      theoryMarks: 44,
      practicalMarks: 12,
      totalMarks: 56,
      percentage: 74.67,
      grade: 'A',
      status: 'PASS',
      remarks: 'Good analytical skills.',
    },
    {
      studentId: 's-4',
      admissionNo: 'LCPHS-2026-0195',
      name: 'Hamza Farooq',
      theoryMarks: 36,
      practicalMarks: 11,
      totalMarks: 47,
      percentage: 62.67,
      grade: 'B',
      status: 'PASS',
      remarks: 'Satisfactory progress.',
    },
    {
      studentId: 's-5',
      admissionNo: 'LCPHS-2026-0240',
      name: 'Daniyal Khan',
      theoryMarks: 22,
      practicalMarks: 8,
      totalMarks: 30,
      percentage: 40.0,
      grade: 'D',
      status: 'PASS',
      remarks: 'Needs intensive numerical practice.',
    },
  ]);

  // BISE state
  const [candidates] = useState<BiseCandidate[]>([
    {
      studentId: 's-1',
      rollNumber: '582910',
      registrationNo: '26-B-104928',
      candidateName: 'Muhammad Ahmad',
      fatherName: 'Tariq Mahmood',
      bFormNo: '35201-4491028-1',
      stream: 'Science (Biology)',
      centerCode: 'LHR-842',
      centerName: 'Govt College of Science, Wahdat Road, Lahore',
    },
    {
      studentId: 's-2',
      rollNumber: '582911',
      registrationNo: '26-B-104929',
      candidateName: 'Ali Raza Chaudhry',
      fatherName: 'Chaudhry Ghulam Rasool',
      bFormNo: '35201-9876543-1',
      stream: 'Science (Biology)',
      centerCode: 'LHR-842',
      centerName: 'Govt College of Science, Wahdat Road, Lahore',
    },
    {
      studentId: 's-3',
      rollNumber: '582912',
      registrationNo: '26-B-104930',
      candidateName: 'Usman Tariq',
      fatherName: 'Tariq Javed',
      bFormNo: '35201-3810294-3',
      stream: 'Science (Computer)',
      centerCode: 'LHR-845',
      centerName: 'Govt Islamia High School, Cantt, Lahore',
    },
  ]);

  const [activeSlipCandidate, setActiveSlipCandidate] = useState<BiseCandidate | null>(null);

  // Gazette Parser state
  const [gazetteText, setGazetteText] = useState(
    `582910 MUHAMMAD AHMAD 1042 A+ PASS
582911 ALI RAZA CHAUDHRY 985 A+ PASS
582912 USMAN TARIQ 920 A PASS
582913 ZAIN UL ABIDEEN COMP(PHY) COMPARTMENT
582914 HAMZA MALIK 730 C PASS
582915 BILAL KHAN R/A ABSENT`
  );
  const [gazetteStats, setGazetteStats] = useState<{
    total: number;
    passed: number;
    compartments: number;
    failed: number;
    passPct: number;
  }>({
    total: 6,
    passed: 4,
    compartments: 1,
    failed: 1,
    passPct: 66.67,
  });

  const handleParseGazette = () => {
    const lines = gazetteText.split('\n').filter((l) => l.trim().length > 0);
    let p = 0;
    let c = 0;
    let f = 0;
    for (const l of lines) {
      if (l.includes('PASS')) p++;
      else if (l.includes('COMP')) c++;
      else f++;
    }
    const tot = lines.length;
    setGazetteStats({
      total: tot,
      passed: p,
      compartments: c,
      failed: f,
      passPct: tot > 0 ? Math.round((p / tot) * 10000) / 100 : 0,
    });
  };

  const calculateGradeFromTotal = (total: number, max: number) => {
    const pct = (total / max) * 100;
    if (pct >= 80) return 'A+';
    if (pct >= 70) return 'A';
    if (pct >= 60) return 'B';
    if (pct >= 50) return 'C';
    if (pct >= 40) return 'D';
    if (pct >= 33) return 'E';
    return 'F';
  };

  const handleTheoryChange = (studentId: string, val: string) => {
    const num = Math.min(60, Math.max(0, parseFloat(val) || 0));
    setMarkRows((prev) =>
      prev.map((r) => {
        if (r.studentId === studentId) {
          const tot = num + r.practicalMarks;
          const pct = Math.round((tot / 75) * 10000) / 100;
          return {
            ...r,
            theoryMarks: num,
            totalMarks: tot,
            percentage: pct,
            grade: calculateGradeFromTotal(tot, 75),
            status: tot >= 25 ? 'PASS' : 'FAIL',
          };
        }
        return r;
      })
    );
  };

  const handlePracticalChange = (studentId: string, val: string) => {
    const num = Math.min(15, Math.max(0, parseFloat(val) || 0));
    setMarkRows((prev) =>
      prev.map((r) => {
        if (r.studentId === studentId) {
          const tot = r.theoryMarks + num;
          const pct = Math.round((tot / 75) * 10000) / 100;
          return {
            ...r,
            practicalMarks: num,
            totalMarks: tot,
            percentage: pct,
            grade: calculateGradeFromTotal(tot, 75),
            status: tot >= 25 ? 'PASS' : 'FAIL',
          };
        }
        return r;
      })
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              ← Back to Portal
            </Link>
            <div className="h-4 w-px bg-slate-200" />
            <h1 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <span>📚 Academics, Grading & Matric BISE Engine</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                Sprint 10
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
              className="text-xs font-medium px-3 py-1 rounded-md border border-slate-300 hover:bg-slate-50 transition"
            >
              {lang === 'en' ? 'اردو (Urdu)' : 'English'}
            </button>
            <span className="text-xs text-slate-500 font-mono">LCPHS Cantonment</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Banner Section */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 mb-3">
                Playgroup to Matric Grade 10 • BISE Lahore Board Aligned
              </span>
              <h2 className="text-2xl font-black tracking-tight">
                {lang === 'en'
                  ? 'Academic Curriculum & Examination Management'
                  : 'تعلیمی نصاب، امتحانات اور میٹرک بورڈ انتظام'}
              </h2>
              <p className="text-sm text-emerald-100 mt-1.5 max-w-2xl leading-relaxed">
                {lang === 'en'
                  ? 'Manage continuous term assessments, instant section auto-grading, BISE Lahore Board candidate roll number slips, raw gazette parsing, and high-fidelity bilingual progress report cards.'
                  : 'مسلسل امتحانی جائزے، فوری آٹو گریڈنگ، لاہور بورڈ رول نمبر سلپس، گزٹ پارسنگ اور اردو/انگریزی کارکردگی رپورٹ کارڈز کا مکمل انتظام۔'}
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl p-4 text-xs space-y-1.5 min-w-[240px]">
              <div className="text-slate-300 font-semibold uppercase tracking-wider text-[10px]">
                Board & Assessment Context
              </div>
              <div className="flex items-center justify-between text-white font-mono">
                <span>Affiliation:</span>
                <span className="text-emerald-300 font-semibold">BISE Lahore</span>
              </div>
              <div className="flex items-center justify-between text-white font-mono">
                <span>Matric Streams:</span>
                <span>Bio / Comp / Arts</span>
              </div>
              <div className="flex items-center justify-between text-white font-mono">
                <span>Grading Scheme:</span>
                <span className="text-emerald-300">Punjab 7-Tier (A+ to F)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-slate-200">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('CURRICULUM')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === 'CURRICULUM'
                  ? 'border-emerald-600 text-emerald-600 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              📚 Curriculum & Subjects (نصاب)
            </button>
            <button
              onClick={() => setActiveTab('MARKS')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === 'MARKS'
                  ? 'border-emerald-600 text-emerald-600 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              📝 Marks Entry & Grading (نمبرات)
            </button>
            <button
              onClick={() => setActiveTab('BISE')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === 'BISE'
                  ? 'border-emerald-600 text-emerald-600 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              🎓 BISE Lahore Board Engine (میٹرک بورڈ)
            </button>
            <button
              onClick={() => setActiveTab('REPORT_CARDS')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === 'REPORT_CARDS'
                  ? 'border-emerald-600 text-emerald-600 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              📜 Terminal Report Cards (رپورٹ کارڈ)
            </button>
          </nav>
        </div>

        {/* Tab 1: Curriculum & Subjects */}
        {activeTab === 'CURRICULUM' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Institutional Subject Catalog (مضامین کی فہرست)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Standard curriculum mapped to Punjab Curriculum & Textbook Board (PCTB) and BISE Lahore.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 text-slate-700">
                  Total: {subjects.length} Subjects
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjects.map((s) => (
                <div
                  key={s.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 hover:border-emerald-400 hover:shadow-xs transition space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                      {s.code}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        s.category === 'COMPULSORY'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : s.category === 'PRACTICAL'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {s.category}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{s.name}</h4>
                    <p className="text-xs font-urdu text-slate-600 mt-0.5">{s.urduName}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                    <div>
                      <span>Max Marks: </span>
                      <strong className="text-slate-900">{s.maxMarks}</strong>
                    </div>
                    <div>
                      <span>Passing: </span>
                      <strong className="text-emerald-700">{s.passMarks}</strong>
                    </div>
                    {s.hasPractical && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                        Prac: {s.practicalMaxMarks}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Marks Entry & Grading */}
        {activeTab === 'MARKS' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Section Marks Assessment Sheet (امتحانی نمبرات)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Instant auto-grading into Punjab 7-Tier scale (A+, A, B, C, D, E, F) with theory & practical validation.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <select
                  value={selectedTerm}
                  onChange={(e) => setSelectedTerm(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium bg-slate-50"
                >
                  <option>First Term Examination 2026</option>
                  <option>Mid Term Examination 2026</option>
                  <option>Matric Pre-Board Mock 2026</option>
                </select>

                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium bg-slate-50"
                >
                  <option>Boys Grade 9-A</option>
                  <option>Boys Grade 9-B</option>
                  <option>Girls Grade 9-A</option>
                  <option>Girls Grade 10-A</option>
                </select>

                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium bg-slate-50"
                >
                  <option>Physics (Theory + Practical)</option>
                  <option>Mathematics (Science)</option>
                  <option>English Compulsory</option>
                  <option>Urdu Compulsory</option>
                </select>
              </div>
            </div>

            {/* Assessment Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-50 text-slate-700 font-semibold text-left">
                  <tr>
                    <th className="px-4 py-3">Roll No</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3 text-center">Theory (/60)</th>
                    <th className="px-4 py-3 text-center">Practical (/15)</th>
                    <th className="px-4 py-3 text-center">Total (/75)</th>
                    <th className="px-4 py-3 text-center">Percentage</th>
                    <th className="px-4 py-3 text-center">Grade</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3">Teacher Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {markRows.map((row) => (
                    <tr key={row.studentId} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-mono text-slate-500">{row.admissionNo}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{row.name}</td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="number"
                          max={60}
                          min={0}
                          value={row.theoryMarks}
                          onChange={(e) => handleTheoryChange(row.studentId, e.target.value)}
                          className="w-16 text-center border border-slate-300 rounded-md py-1 font-semibold focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="number"
                          max={15}
                          min={0}
                          value={row.practicalMarks}
                          onChange={(e) => handlePracticalChange(row.studentId, e.target.value)}
                          className="w-16 text-center border border-slate-300 rounded-md py-1 font-semibold focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                        />
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-slate-900">
                        {row.totalMarks}
                      </td>
                      <td className="px-4 py-3 text-center font-medium text-slate-600">
                        {row.percentage}%
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded font-black text-xs ${
                            row.grade === 'A+'
                              ? 'bg-emerald-100 text-emerald-800'
                              : row.grade === 'A'
                                ? 'bg-teal-100 text-teal-800'
                                : row.grade === 'B'
                                  ? 'bg-blue-100 text-blue-800'
                                  : row.grade === 'C'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {row.grade}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            row.status === 'PASS'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{row.remarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => alert('Marks sheet saved and committed to Academic Ledger!')}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition"
              >
                ✓ Save & Finalize Assessment Sheet
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: BISE Lahore Board Engine */}
        {activeTab === 'BISE' && (
          <div className="space-y-6">
            {/* Candidate Roll Number Directory */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    BISE Lahore Matriculation Candidates (میٹرک امیدواران)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Official candidate registrations with examination centers and theoretical/practical schedules.
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Annual Examination 2026
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-xs">
                  <thead className="bg-slate-50 text-slate-700 font-semibold text-left">
                    <tr>
                      <th className="px-4 py-3">Roll Number</th>
                      <th className="px-4 py-3">Registration No</th>
                      <th className="px-4 py-3">Candidate Name</th>
                      <th className="px-4 py-3">Father Name</th>
                      <th className="px-4 py-3">Stream</th>
                      <th className="px-4 py-3">Exam Center</th>
                      <th className="px-4 py-3 text-center">Roll Number Slip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {candidates.map((c) => (
                      <tr key={c.studentId} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3 font-mono font-bold text-indigo-700">
                          {c.rollNumber}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-600">{c.registrationNo}</td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{c.candidateName}</td>
                        <td className="px-4 py-3 text-slate-600">{c.fatherName}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-medium">
                            {c.stream}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          <span className="font-semibold text-slate-800">{c.centerCode}: </span>
                          {c.centerName}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => setActiveSlipCandidate(c)}
                            className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[11px] transition"
                          >
                            📄 View Slip
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Gazette Ingest & Parser Section */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    BISE Gazette Ingest & Result Parsing (گزٹ رزلٹ پارسر)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Paste raw text from board result gazette notifications. Instant pass, compartment, and failure classification.
                  </p>
                </div>
                <button
                  onClick={handleParseGazette}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition"
                >
                  ⚡ Parse Gazette Strings
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Raw Gazette Data Input:
                  </label>
                  <textarea
                    rows={6}
                    value={gazetteText}
                    onChange={(e) => setGazetteText(e.target.value)}
                    className="w-full font-mono text-xs p-3 rounded-xl border border-slate-300 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                  <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                    Gazette Analysis KPI
                  </h4>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">Candidates Processed:</span>
                    <strong className="text-slate-900">{gazetteStats.total}</strong>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">Passed Candidates:</span>
                    <strong className="text-emerald-700">{gazetteStats.passed}</strong>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">Compartments (Supply):</span>
                    <strong className="text-amber-700">{gazetteStats.compartments}</strong>
                  </div>
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-slate-500">Failures / Absent:</span>
                    <strong className="text-rose-700">{gazetteStats.failed}</strong>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="font-bold text-slate-700">Pass Percentage:</span>
                    <strong className="text-base text-emerald-800 font-black">
                      {gazetteStats.passPct}%
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal: Roll Number Slip Preview */}
            {activeSlipCandidate && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
                <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 my-8">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <div>
                      <h4 className="font-bold text-base text-slate-900">
                        BISE LAHORE — ROLL NUMBER SLIP (میٹرک امتحان)
                      </h4>
                      <p className="text-xs text-slate-500">
                        Secondary School Certificate (Part-II) Annual Examination 2026
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveSlipCandidate(null)}
                      className="text-slate-400 hover:text-slate-600 font-bold text-lg"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-slate-500">Roll Number:</span>
                      <div className="font-mono font-black text-indigo-700 text-sm">
                        {activeSlipCandidate.rollNumber}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">Registration No:</span>
                      <div className="font-mono font-bold text-slate-800">
                        {activeSlipCandidate.registrationNo}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">Stream:</span>
                      <div className="font-semibold text-slate-800">{activeSlipCandidate.stream}</div>
                    </div>
                    <div>
                      <span className="text-slate-500">Candidate Name:</span>
                      <div className="font-bold text-slate-900">
                        {activeSlipCandidate.candidateName}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">Father Name:</span>
                      <div className="font-semibold text-slate-800">
                        {activeSlipCandidate.fatherName}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">B-Form / CNIC:</span>
                      <div className="font-mono text-slate-700">{activeSlipCandidate.bFormNo}</div>
                    </div>
                    <div className="sm:col-span-3 pt-2 border-t border-slate-200">
                      <span className="text-slate-500">Examination Center:</span>
                      <div className="font-bold text-slate-900">
                        {activeSlipCandidate.centerCode} — {activeSlipCandidate.centerName}
                      </div>
                    </div>
                  </div>

                  {/* Timetable Snippet */}
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Theory Exam Timetable (08:30 AM - 11:30 AM)
                    </h5>
                    <div className="text-xs border border-slate-200 rounded-xl overflow-hidden">
                      <div className="grid grid-cols-3 bg-slate-100 p-2 font-semibold text-slate-700">
                        <span>Date</span>
                        <span>Subject</span>
                        <span>Paper Code</span>
                      </div>
                      <div className="divide-y divide-slate-100 bg-white">
                        <div className="grid grid-cols-3 p-2">
                          <span>02-Mar-2026</span>
                          <span>English (Compulsory)</span>
                          <span className="font-mono">01</span>
                        </div>
                        <div className="grid grid-cols-3 p-2">
                          <span>05-Mar-2026</span>
                          <span>Urdu (Compulsory)</span>
                          <span className="font-mono">02</span>
                        </div>
                        <div className="grid grid-cols-3 p-2">
                          <span>08-Mar-2026</span>
                          <span>Mathematics (Science)</span>
                          <span className="font-mono">03</span>
                        </div>
                        <div className="grid grid-cols-3 p-2">
                          <span>11-Mar-2026</span>
                          <span>Physics</span>
                          <span className="font-mono">04</span>
                        </div>
                        <div className="grid grid-cols-3 p-2">
                          <span>14-Mar-2026</span>
                          <span>Chemistry</span>
                          <span className="font-mono">05</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Urdu Instructions */}
                  <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-xs space-y-1 font-urdu text-amber-900">
                    <div className="font-bold">ضروری ہدایات برائے امیدواران:</div>
                    <p>• امیدوار کو امتحان شروع ہونے سے 30 منٹ قبل امتحانی مرکز میں پہنچنا لازمی ہے۔</p>
                    <p>• اصل رول نمبر سلپ اور بے فارم / شناختی کارڈ کے بغیر امتحانی ہال میں داخلے کی اجازت نہیں ہوگی۔</p>
                    <p>• موبائل فون، سمارٹ واچ یا کسی بھی قسم کے غیر متعلقہ مواد لانے کی سخت ممانعت ہے۔</p>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => alert('Printing Roll Number Slip...')}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs"
                    >
                      🖨️ Print Slip
                    </button>
                    <button
                      onClick={() => setActiveSlipCandidate(null)}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Terminal Report Cards */}
        {activeTab === 'REPORT_CARDS' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs space-y-8 max-w-4xl mx-auto">
            {/* Report Card Header */}
            <div className="text-center border-b-2 border-slate-900 pb-6 space-y-2">
              <div className="flex items-center justify-center gap-2">
                <span className="text-xl">🏫</span>
                <h3 className="text-xl font-black text-slate-900 tracking-wide uppercase">
                  Lahore Cantt Public High School
                </h3>
              </div>
              <div className="text-xs font-urdu font-semibold text-slate-600">
                لاہور کینٹ پبلک ہائی اسکول — نشاط کالونی کینٹ لاہور
              </div>
              <div className="inline-block px-4 py-1 rounded-full bg-slate-100 text-slate-800 font-bold text-xs uppercase tracking-wider">
                Progress Report Card • First Term Examination 2026-2027
              </div>
            </div>

            {/* Student Bio Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500">Student Name:</span>
                <div className="font-bold text-slate-900">Muhammad Ahmad</div>
              </div>
              <div>
                <span className="text-slate-500">Admission No:</span>
                <div className="font-mono font-bold text-slate-800">LCPHS-2026-0042</div>
              </div>
              <div>
                <span className="text-slate-500">Class & Section:</span>
                <div className="font-semibold text-slate-900">Grade 9 - A (Science)</div>
              </div>
              <div>
                <span className="text-slate-500">Campus:</span>
                <div className="font-semibold text-slate-900">Boys Campus, Cantt</div>
              </div>
            </div>

            {/* Subject Marks Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-100 text-slate-700 font-semibold text-left">
                  <tr>
                    <th className="px-4 py-2.5">Subject</th>
                    <th className="px-4 py-2.5 text-center">Max Marks</th>
                    <th className="px-4 py-2.5 text-center">Marks Obtained</th>
                    <th className="px-4 py-2.5 text-center">Percentage</th>
                    <th className="px-4 py-2.5 text-center">Grade</th>
                    <th className="px-4 py-2.5">Teacher Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  <tr>
                    <td className="px-4 py-2.5 font-bold text-slate-900">English Compulsory</td>
                    <td className="px-4 py-2.5 text-center font-mono">75</td>
                    <td className="px-4 py-2.5 text-center font-bold font-mono text-emerald-700">68</td>
                    <td className="px-4 py-2.5 text-center font-mono">90.67%</td>
                    <td className="px-4 py-2.5 text-center font-black text-emerald-800">A+</td>
                    <td className="px-4 py-2.5 text-slate-600">Excellent grammar & expression.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-bold text-slate-900">Urdu Compulsory</td>
                    <td className="px-4 py-2.5 text-center font-mono">75</td>
                    <td className="px-4 py-2.5 text-center font-bold font-mono text-emerald-700">64</td>
                    <td className="px-4 py-2.5 text-center font-mono">85.33%</td>
                    <td className="px-4 py-2.5 text-center font-black text-emerald-800">A+</td>
                    <td className="px-4 py-2.5 text-slate-600">بہترین تحریر اور املا۔</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-bold text-slate-900">Mathematics (Science)</td>
                    <td className="px-4 py-2.5 text-center font-mono">75</td>
                    <td className="px-4 py-2.5 text-center font-bold font-mono text-emerald-700">71</td>
                    <td className="px-4 py-2.5 text-center font-mono">94.67%</td>
                    <td className="px-4 py-2.5 text-center font-black text-emerald-800">A+</td>
                    <td className="px-4 py-2.5 text-slate-600">Outstanding problem solving.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-bold text-slate-900">Physics (Theory + Practical)</td>
                    <td className="px-4 py-2.5 text-center font-mono">75</td>
                    <td className="px-4 py-2.5 text-center font-bold font-mono text-emerald-700">65</td>
                    <td className="px-4 py-2.5 text-center font-mono">86.67%</td>
                    <td className="px-4 py-2.5 text-center font-black text-emerald-800">A+</td>
                    <td className="px-4 py-2.5 text-slate-600">Strong theoretical and lab skills.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-bold text-slate-900">Chemistry (Theory + Practical)</td>
                    <td className="px-4 py-2.5 text-center font-mono">75</td>
                    <td className="px-4 py-2.5 text-center font-bold font-mono text-emerald-700">62</td>
                    <td className="px-4 py-2.5 text-center font-mono">82.67%</td>
                    <td className="px-4 py-2.5 text-center font-black text-emerald-800">A+</td>
                    <td className="px-4 py-2.5 text-slate-600">Very good chemical equation accuracy.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Overall Aggregate KPI */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs">
              <div>
                <span className="text-emerald-800 font-semibold">Total Obtained:</span>
                <div className="text-xl font-black text-emerald-900 mt-1">330 / 375</div>
              </div>
              <div>
                <span className="text-emerald-800 font-semibold">Overall Percentage:</span>
                <div className="text-xl font-black text-emerald-900 mt-1">88.0%</div>
              </div>
              <div>
                <span className="text-emerald-800 font-semibold">Final Grade:</span>
                <div className="text-xl font-black text-emerald-700 mt-1">A+ (Exceptional)</div>
              </div>
              <div>
                <span className="text-emerald-800 font-semibold">Section Rank:</span>
                <div className="text-xl font-black text-indigo-900 mt-1">1st of 38 Students</div>
              </div>
            </div>

            {/* Principal Signature & Seal */}
            <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-slate-600">
              <div>
                <strong>Attendance Rate: </strong>96.2% (102 of 106 Days Present)
              </div>
              <div className="text-center sm:text-right space-y-1">
                <div className="font-bold text-slate-900">Principal / Examination Controller</div>
                <div className="text-[11px] text-slate-500 font-mono">Lahore Cantt Public High School</div>
                <div className="text-[10px] text-emerald-600 font-semibold">🔒 Digitally Signed & Sealed</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
