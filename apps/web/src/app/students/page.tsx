'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface StudentItem {
  id: string;
  admissionNo: string;
  rollNo: string;
  studentName: string;
  className: string;
  section: string;
  gender: string;
  dateOfBirth: string;
  parentName: string;
  parentWhatsapp: string;
  address: string;
  status: string;
}

export default function StudentsDirectoryPage() {
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState('ALL');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    studentName: '',
    className: '5-A',
    section: 'A',
    gender: 'Male',
    dateOfBirth: '2015-05-10',
    parentName: '',
    parentWhatsapp: '+92',
    address: '',
  });

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedClass !== 'ALL') params.set('class', selectedClass);
      if (search.trim()) params.set('search', search.trim());
      const res = await fetch(`/api/students?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setStudents(data.data || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [selectedClass, search]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.success) {
        setErrorMsg(data.error || 'Failed to add student');
        return;
      }
      setShowAddModal(false);
      setForm({
        studentName: '',
        className: '5-A',
        section: 'A',
        gender: 'Male',
        dateOfBirth: '2015-05-10',
        parentName: '',
        parentWhatsapp: '+92',
        address: '',
      });
      await loadStudents();
    } catch (e: any) {
      setErrorMsg(e.message || 'Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Remove ${name} from student directory?`)) return;
    await fetch(`/api/students?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadStudents();
  };

  const uniqueClasses = Array.from(new Set(students.map((s) => s.className)));

  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-10 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Link href="/" className="text-xs text-indigo-600 hover:underline font-medium">
                ← Back to Dashboard
              </Link>
              <span className="text-slate-300">/</span>
              <span className="text-xs text-slate-500 font-medium">Student Directory</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Student Registry ({students.length})
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Live SQLite student database synced with Attendance, Fees, Results &amp; Mobile App
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-lg bg-[#b71c1c] text-white text-xs font-bold hover:bg-red-800 transition shadow-sm"
          >
            + Add New Student
          </button>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setSelectedClass('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                selectedClass === 'ALL'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              All Classes
            </button>
            {['5-A', 'PREP - YELLOW', ...uniqueClasses.filter((c) => c !== '5-A' && c !== 'PREP - YELLOW')].map((cls) => (
              <button
                key={cls}
                onClick={() => setSelectedClass(cls)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  selectedClass === cls
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, roll no, admission no..."
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="mt-6 bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4 font-bold">Adm No</th>
                <th className="py-3 px-4 font-bold">Roll No</th>
                <th className="py-3 px-4 font-bold">Student Name</th>
                <th className="py-3 px-4 font-bold">Class</th>
                <th className="py-3 px-4 font-bold">Parent / Guardian</th>
                <th className="py-3 px-4 font-bold">WhatsApp</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Loading live student records...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No students found. Click &quot;+ Add New Student&quot; to enroll one.
                  </td>
                </tr>
              ) : (
                students.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-indigo-700 whitespace-nowrap">{st.admissionNo}</td>
                    <td className="py-3 px-4 font-bold text-slate-700">#{st.rollNo}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{st.studentName}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                        {st.className}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{st.parentName}</td>
                    <td className="py-3 px-4 font-mono text-emerald-700">{st.parentWhatsapp}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        {st.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleDelete(st.id, st.studentName)}
                        className="text-rose-600 hover:underline font-semibold"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Enroll New Student
            </h2>
            {errorMsg && (
              <div className="mt-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {errorMsg}
              </div>
            )}
            <form onSubmit={handleAddStudent} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Student Full Name *</label>
                  <input
                    required
                    value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    placeholder="e.g. Sara Ali"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Class *</label>
                  <input
                    required
                    value={form.className}
                    onChange={(e) => setForm({ ...form, className: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    placeholder="e.g. 5-A"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Parent / Guardian Name *</label>
                  <input
                    required
                    value={form.parentName}
                    onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    placeholder="e.g. Tariq Ali"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Parent WhatsApp *</label>
                  <input
                    required
                    value={form.parentWhatsapp}
                    onChange={(e) => setForm({ ...form, parentWhatsapp: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    placeholder="+92 300 1234567"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  placeholder="Home address"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-[#b71c1c] text-white font-bold hover:bg-red-800 disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
