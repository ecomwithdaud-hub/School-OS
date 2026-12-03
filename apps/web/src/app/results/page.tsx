'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  GraduationCap,
  Search,
  Download,
  Printer,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

interface SubjectMark {
  subject: string;
  maxMarks: number;
  marksObtained: number;
  grade: string;
}

interface ResultData {
  id: string;
  rollNo: string;
  studentName: string;
  class: string;
  dateOfBirth: string;
  examName: string;
  subjects: SubjectMark[];
  totalMaxMarks: number;
  totalMarksObtained: number;
  percentage: number;
  grade: string;
  resultStatus: 'PASS' | 'FAIL';
  isPublished: boolean;
  publishedAt?: string;
}

export default function StudentResultPortal() {
  const [rollNo, setRollNo] = useState('101');
  const [dob, setDob] = useState('2015-04-12');
  const [className, setClassName] = useState('5-A');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResultData | null>(null);
  const [notDeclaredInfo, setNotDeclaredInfo] = useState<{
    studentName?: string;
    examName?: string;
    message?: string;
  } | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rollNo.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setNotDeclaredInfo(null);

    try {
      const params = new URLSearchParams({
        rollNo: rollNo.trim(),
      });
      if (dob) params.append('dob', dob.trim());
      if (className) params.append('class', className.trim());

      const res = await fetch(`/api/results?${params.toString()}`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Student result not found. Please verify roll number and DOB.');
        return;
      }

      if (data.isPublished === false) {
        setNotDeclaredInfo({
          studentName: data.studentName,
          examName: data.examName,
          message: data.message || 'Result Not Declared Yet',
        });
      } else {
        setResult(data.result);
      }
    } catch (err: any) {
      setError(err.message || 'Network error while checking result.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 text-slate-800">
      {/* Top Navbar */}
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-20 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight text-slate-900">Green Valley School</h1>
              <p className="text-xs text-emerald-600 font-medium tracking-wide">STUDENT RESULT PORTAL</p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Banner */}
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Official Academic Portal • No Login Required
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Check Student Examination Results
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            Enter the student Roll Number and Date of Birth to view the official scorecard and download the report card PDF.
          </p>
        </div>

        {/* Search Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-6 mb-8">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Roll Number *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    placeholder="e.g. 101"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-900"
                  />
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3.5" />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Try seed roll: 101 or 102</p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Class
                </label>
                <select
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-900 bg-white"
                >
                  <option value="5-A">Class 5-A</option>
                  <option value="5-B">Class 5-B</option>
                  <option value="6-A">Class 6-A</option>
                  <option value="7-A">Class 7-A</option>
                  <option value="8-A">Class 8-A</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-md shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verifying Records...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  View Examination Result
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
              <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-500 mt-0.5" />
              <div>
                <p className="font-semibold">Result Not Found</p>
                <p className="text-xs text-red-600 mt-0.5">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Not Declared Yet State */}
        {notDeclaredInfo && (
          <div className="bg-amber-50 rounded-2xl border border-amber-200 p-6 text-center shadow-lg shadow-amber-500/5 mb-8 animate-in fade-in duration-300">
            <div className="h-14 w-14 rounded-full bg-amber-100 text-amber-600 mx-auto flex items-center justify-center mb-3">
              <Clock className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-bold text-amber-900">Result Not Declared Yet</h3>
            <p className="text-sm text-amber-700 mt-1 max-w-md mx-auto">
              The evaluation for <span className="font-bold">{notDeclaredInfo.studentName || 'this student'}</span> in{' '}
              <span className="font-bold">{notDeclaredInfo.examName || 'Examination'}</span> is currently being finalized.
            </p>
            <p className="text-xs text-amber-600/80 mt-3">
              Please check back shortly or wait for the official WhatsApp announcement from the school.
            </p>
          </div>
        )}

        {/* Active Result View */}
        {result && (
          <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden mb-8 animate-in fade-in duration-300">
            {/* School Header Banner */}
            <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/20 text-emerald-200 uppercase tracking-wider mb-2">
                    OFFICIAL REPORT CARD
                  </div>
                  <h3 className="text-2xl font-black tracking-tight">{result.studentName}</h3>
                  <p className="text-sm text-emerald-200 mt-0.5">
                    Class {result.class} • Roll No: #{result.rollNo} • Exam: {result.examName}
                  </p>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 border-white/10 pt-3 sm:pt-0">
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black tracking-wider uppercase ${
                      result.resultStatus === 'PASS'
                        ? 'bg-emerald-400 text-emerald-950'
                        : 'bg-red-400 text-red-950'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> {result.resultStatus}
                  </span>
                  <p className="text-xs text-white/70 mt-1">Grade: <span className="font-bold text-white text-sm">{result.grade}</span></p>
                </div>
              </div>
            </div>

            {/* Subject-Wise Marks Table */}
            <div className="p-6 sm:p-8">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-emerald-600" /> Subject-wise Performance
              </h4>

              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 text-xs font-bold uppercase border-b border-slate-100">
                    <tr>
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4 text-center">Max Marks</th>
                      <th className="py-3 px-4 text-center">Marks Obtained</th>
                      <th className="py-3 px-4 text-right">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {result.subjects.map((sub, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-semibold text-slate-900">{sub.subject}</td>
                        <td className="py-3 px-4 text-center text-slate-500">{sub.maxMarks}</td>
                        <td className="py-3 px-4 text-center font-bold text-emerald-700">
                          {sub.marksObtained}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 text-slate-800">
                            {sub.grade}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Total & Percentage Highlights */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-100 text-center">
                <div>
                  <p className="text-[11px] font-semibold text-slate-400 uppercase">Total Marks</p>
                  <p className="text-lg font-black text-slate-900 mt-0.5">
                    {result.totalMarksObtained} <span className="text-xs font-normal text-slate-500">/ {result.totalMaxMarks}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400 uppercase">Percentage</p>
                  <p className="text-lg font-black text-emerald-600 mt-0.5">
                    {result.percentage.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400 uppercase">Overall Grade</p>
                  <p className="text-lg font-black text-teal-700 mt-0.5">{result.grade}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-400 uppercase">Result Status</p>
                  <p className={`text-lg font-black mt-0.5 ${result.resultStatus === 'PASS' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {result.resultStatus}
                  </p>
                </div>
              </div>

              {/* Download & Print Actions */}
              <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-slate-500 text-center sm:text-left">
                  Signed & verified by Principal, Green Valley School. Official document.
                </p>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <a
                    href={`/api/results/report-card?resultId=${result.id}&format=html`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Printer className="h-4 w-4" /> Print Preview
                  </a>
                  <a
                    href={`/api/results/report-card?resultId=${result.id}&format=pdf`}
                    download
                    className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all"
                  >
                    <Download className="h-4 w-4" /> Download PDF
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
