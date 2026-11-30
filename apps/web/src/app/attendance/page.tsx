'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface RosterItem {
  studentId: string;
  studentName: string;
  rollNo: string;
  class: string;
  parentName: string;
  parentWhatsapp: string;
  status: 'Present' | 'Absent' | 'Late' | 'HalfDay';
  alertSent: boolean;
}

export default function AttendanceDashboardPage() {
  const [selectedClass, setSelectedClass] = useState('5-A');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [roster, setRoster] = useState<RosterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadRoster = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/attendance?class=${encodeURIComponent(selectedClass)}&date=${encodeURIComponent(selectedDate)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (data.success) {
        setRoster(data.roster || []);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedClass, selectedDate]);

  useEffect(() => {
    loadRoster();
  }, [loadRoster]);

  const setStudentStatus = (studentId: string, status: RosterItem['status']) => {
    setRoster((prev) => prev.map((r) => (r.studentId === studentId ? { ...r, status } : r)));
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback('');
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate,
          class: selectedClass,
          records: roster.map((r) => ({ studentId: r.studentId, status: r.status })),
          sendImmediateAlerts: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback(data.message);
        await loadRoster();
      } else {
        setFeedback(data.error || 'Failed to save attendance');
      }
    } finally {
      setSaving(false);
    }
  };

  const presentCount = roster.filter((r) => r.status === 'Present').length;
  const absentCount = roster.filter((r) => r.status === 'Absent').length;
  const lateCount = roster.filter((r) => r.status === 'Late').length;

  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-10 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Link href="/" className="text-xs text-indigo-600 hover:underline font-medium">
                ← Back to Dashboard
              </Link>
              <span className="text-slate-300">/</span>
              <span className="text-xs text-slate-500 font-medium">Daily Attendance</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Live Attendance &amp; Auto WhatsApp Absent Alerts
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Mark attendance in SQLite &amp; automatically notify absent parents via WhatsApp
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700"
            >
              <option value="5-A">Class 5-A</option>
              <option value="PREP - YELLOW">PREP - YELLOW</option>
              <option value="ALL">All Classes</option>
            </select>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs font-bold text-slate-500">PRESENT</div>
            <div className="text-2xl font-black text-emerald-600 mt-1">{presentCount}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs font-bold text-slate-500">ABSENT</div>
            <div className="text-2xl font-black text-rose-600 mt-1">{absentCount}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs font-bold text-slate-500">LATE</div>
            <div className="text-2xl font-black text-amber-600 mt-1">{lateCount}</div>
          </div>
        </div>

        {feedback && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            {feedback}
          </div>
        )}

        <div className="mt-6 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
                <th className="py-3 px-4 font-bold">Roll</th>
                <th className="py-3 px-4 font-bold">Student Name</th>
                <th className="py-3 px-4 font-bold">Parent WhatsApp</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Alert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Loading class roster...
                  </td>
                </tr>
              ) : roster.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No students in this class.
                  </td>
                </tr>
              ) : (
                roster.map((r) => (
                  <tr key={r.studentId} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-700">#{r.rollNo}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{r.studentName}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{r.parentWhatsapp}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1.5">
                        {(['Present', 'Absent', 'Late', 'HalfDay'] as const).map((st) => (
                          <button
                            key={st}
                            onClick={() => setStudentStatus(r.studentId, st)}
                            className={`px-2.5 py-1 rounded font-bold text-[11px] transition ${
                              r.status === st
                                ? st === 'Present'
                                  ? 'bg-emerald-600 text-white'
                                  : st === 'Absent'
                                  ? 'bg-rose-600 text-white'
                                  : st === 'Late'
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-sky-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {r.alertSent ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                          WhatsApp Sent
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving || roster.length === 0}
              className="px-5 py-2.5 rounded-lg bg-[#b71c1c] text-white text-xs font-bold hover:bg-red-800 disabled:opacity-50"
            >
              {saving ? 'Saving & Dispatching Alerts...' : 'Save Attendance & Alert Absent Parents'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
