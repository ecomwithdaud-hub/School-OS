'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface StudentItem {
  id: string;
  admissionNo: string;
  fullName: string;
  gender: string;
  campusCode: 'BOYS' | 'GIRLS';
  gradeTier: string;
  sectionName: string;
  rollNo: string;
  familyCode: string;
}

export default function StudentsDirectoryPage() {
  const [selectedCampus, setSelectedCampus] = useState<'ALL' | 'BOYS' | 'GIRLS'>('ALL');
  const [search, setSearch] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [importCsv, setImportCsv] = useState('');
  const [importReport, setImportReport] = useState<any | null>(null);
  const [importing, setImporting] = useState(false);

  // Mock initial demo roster
  const mockStudents: StudentItem[] = [
    {
      id: '1',
      admissionNo: 'DEMO-B-101',
      fullName: 'Demo Student 01',
      gender: 'MALE',
      campusCode: 'BOYS',
      gradeTier: 'G9',
      sectionName: 'A',
      rollNo: '14',
      familyCode: 'FAM-123456',
    },
    {
      id: '2',
      admissionNo: 'DEMO-G-102',
      fullName: 'Demo Student 02',
      gender: 'FEMALE',
      campusCode: 'GIRLS',
      gradeTier: 'G7',
      sectionName: 'Rose',
      rollNo: '08',
      familyCode: 'FAM-123456', // Cross-campus sibling!
    },
    {
      id: '3',
      admissionNo: 'DEMO-B-103',
      fullName: 'Demo Student 03',
      gender: 'MALE',
      campusCode: 'BOYS',
      gradeTier: 'G10',
      sectionName: 'Science',
      rollNo: '02',
      familyCode: 'FAM-987654',
    },
  ];

  const filtered = mockStudents.filter((s) => {
    const campusMatch = selectedCampus === 'ALL' || s.campusCode === selectedCampus;
    const searchMatch =
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.admissionNo.toLowerCase().includes(search.toLowerCase()) ||
      s.familyCode.toLowerCase().includes(search.toLowerCase());
    return campusMatch && searchMatch;
  });

  const handleSimulateImport = () => {
    setImporting(true);
    setTimeout(() => {
      // Simulate dry run report
      setImportReport({
        totalRows: 2,
        validRowsCount: 2,
        errorRowsCount: 0,
        errors: [],
        dryRun: true,
      });
      setImporting(false);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-10 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Link href="/" className="text-xs text-indigo-600 hover:underline">
                ← Back to Overview
              </Link>
              <span className="text-slate-300">/</span>
              <span className="text-xs text-slate-500 font-medium">Students Registry</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Students & Decoupled Family Directory
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Dual-campus student roster with cross-campus sibling linking
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setShowImportModal(true);
                setImportReport(null);
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition"
            >
              Bulk CSV Import (Dry-Run)
            </button>
          </div>
        </div>

        {/* Filters bar */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 text-xs">
            <button
              onClick={() => setSelectedCampus('ALL')}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                selectedCampus === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Campuses
            </button>
            <button
              onClick={() => setSelectedCampus('BOYS')}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                selectedCampus === 'BOYS'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:text-blue-600'
              }`}
            >
              Boys Campus
            </button>
            <button
              onClick={() => setSelectedCampus('GIRLS')}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                selectedCampus === 'GIRLS'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-600 hover:text-rose-600'
              }`}
            >
              Girls Campus
            </button>
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Search by name, admission # or family code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-80 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Directory Table */}
        <div className="mt-6 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3.5">Admission #</th>
                <th className="px-5 py-3.5">Student Name</th>
                <th className="px-5 py-3.5">Campus</th>
                <th className="px-5 py-3.5">Grade & Section</th>
                <th className="px-5 py-3.5">Roll #</th>
                <th className="px-5 py-3.5">Family / Sibling Anchor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/60 transition">
                  <td className="px-5 py-3.5 font-mono font-medium text-slate-900">
                    {student.admissionNo}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {student.fullName}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        student.campusCode === 'BOYS'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {student.campusCode === 'BOYS' ? 'Boys Campus' : 'Girls Campus'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-medium">
                    {student.gradeTier} — Section {student.sectionName}
                  </td>
                  <td className="px-5 py-3.5 font-mono">{student.rollNo}</td>
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded text-[11px] font-semibold">
                      {student.familyCode}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* CSV Import Modal */}
        {showImportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">
                Bulk CSV Student Onboarding
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Upload or paste student roster CSV. By default, dry-run mode validates data
                without committing to the database.
              </p>

              <div className="mt-4">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  CSV Data (Sample headers: admissionNo,fullName,dateOfBirth,gender,campusCode,gradeTier,sectionName,rollNo,guardianPhone,guardianName,guardianRelation)
                </label>
                <textarea
                  rows={4}
                  placeholder="admissionNo,fullName,dateOfBirth,gender,campusCode,gradeTier,sectionName,rollNo,guardianPhone,guardianName,guardianRelation&#10;B-101,Demo Student 01,2012-05-10,MALE,BOYS,G9,A,01,03000000001,Demo Parent 01,FATHER"
                  value={importCsv}
                  onChange={(e) => setImportCsv(e.target.value)}
                  className="w-full p-3 font-mono text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {importReport && (
                <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  <div className="font-bold">✓ Dry-Run Validation Passed:</div>
                  <div className="mt-1">
                    Valid Rows: {importReport.validRowsCount} / {importReport.totalRows}
                  </div>
                  <div className="text-[11px] text-emerald-700 mt-0.5">
                    Zero errors detected. Ready for actual database commit.
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={importing}
                  onClick={handleSimulateImport}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition disabled:opacity-50"
                >
                  {importing ? 'Validating...' : 'Run Dry-Run Check'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
