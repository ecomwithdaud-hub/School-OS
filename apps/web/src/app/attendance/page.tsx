'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function AttendanceDashboardPage() {
  const [selectedCampus, setSelectedCampus] = useState<'BOYS' | 'GIRLS'>('BOYS');
  const [selectedDate, setSelectedDate] = useState('2026-11-21');

  // Realistic sample metrics for DEMO SCHOOL morning roll call
  const stats = {
    totalEnrolled: selectedCampus === 'BOYS' ? 1040 : 960,
    totalMarked: selectedCampus === 'BOYS' ? 985 : 940,
    present: selectedCampus === 'BOYS' ? 930 : 895,
    absent: selectedCampus === 'BOYS' ? 42 : 35,
    late: selectedCampus === 'BOYS' ? 13 : 10,
    attendanceRate: selectedCampus === 'BOYS' ? 94.4 : 95.2,
  };

  const recentAbsentees = [
    {
      admissionNo: 'DEMO-B-101',
      studentName: 'Zain Tariq',
      gradeSection: 'Grade 9 - A',
      markedAt: '08:12 AM',
      outboxStatus: 'DISPATCHED',
      guardianAlerted: 'Tariq Ali (Father)',
    },
    {
      admissionNo: 'DEMO-B-142',
      studentName: 'Bilal Ahmad',
      gradeSection: 'Grade 10 - Science',
      markedAt: '08:14 AM',
      outboxStatus: 'DISPATCHED',
      guardianAlerted: 'Ahmad Raza (Father)',
    },
    {
      admissionNo: 'DEMO-B-205',
      studentName: 'Usman Ghani',
      gradeSection: 'Grade 7 - B',
      markedAt: '08:21 AM',
      outboxStatus: 'PROCESSING',
      guardianAlerted: 'Rashid Ghani (Guardian)',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-10 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Link href="/" className="text-xs text-indigo-600 hover:underline">
                ← Back to Overview
              </Link>
              <span className="text-slate-300">/</span>
              <span className="text-xs text-slate-500 font-medium">Daily Attendance</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Attendance & Absence Alerts Oversight
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              30-second mobile attendance roll call with transactional outbox push dispatching
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Campus Switcher */}
        <div className="mt-6 flex items-center gap-2">
          <button
            onClick={() => setSelectedCampus('BOYS')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              selectedCampus === 'BOYS'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Boys Campus (Nishat Colony)
          </button>
          <button
            onClick={() => setSelectedCampus('GIRLS')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              selectedCampus === 'GIRLS'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Girls Campus (Nishat Colony)
          </button>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Attendance Rate
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {stats.attendanceRate}%
            </div>
            <span className="text-[10px] text-emerald-600 font-medium mt-1 inline-block">
              {stats.present} / {stats.totalMarked} Present
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Absences Today
            </span>
            <div className="text-2xl font-bold text-rose-600 mt-1">
              {stats.absent}
            </div>
            <span className="text-[10px] text-slate-500 font-medium mt-1 inline-block">
              Outbox notifications queued
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Late Arrivals
            </span>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              {stats.late}
            </div>
            <span className="text-[10px] text-slate-500 font-medium mt-1 inline-block">
              Recorded before lock time
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Lock Status
            </span>
            <div className="text-sm font-bold text-slate-800 mt-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              Cutoff 09:30 AM
            </div>
            <span className="text-[10px] text-slate-400 font-medium mt-1 inline-block">
              Edits require admin override
            </span>
          </div>
        </div>

        {/* Real-time Absentee & Outbox Alert Feed */}
        <div className="mt-8 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Live Absence Push Outbox Feed
              </h2>
              <p className="text-xs text-slate-500">
                Transactional outbox guarantees parents receive push alerts even during network recovery
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Outbox Worker Active
            </span>
          </div>

          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3">Student Name</th>
                <th className="px-5 py-3">Admission #</th>
                <th className="px-5 py-3">Grade & Section</th>
                <th className="px-5 py-3">Marked At</th>
                <th className="px-5 py-3">Guardian Contact</th>
                <th className="px-5 py-3">Push Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentAbsentees.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/60 transition">
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {item.studentName}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-slate-600">
                    {item.admissionNo}
                  </td>
                  <td className="px-5 py-3.5">{item.gradeSection}</td>
                  <td className="px-5 py-3.5 text-slate-500">{item.markedAt}</td>
                  <td className="px-5 py-3.5 text-slate-700 font-medium">
                    {item.guardianAlerted}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.outboxStatus === 'DISPATCHED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {item.outboxStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
