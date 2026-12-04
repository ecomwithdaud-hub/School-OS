'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  GraduationCap,
  Calendar,
  User,
  Phone,
  MapPin,
  School,
  CheckCircle2,
  ArrowRight,
  Printer,
  Sparkles,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';

export default function PublicAdmissionPage() {
  const [form, setForm] = useState({
    studentName: '',
    dateOfBirth: '',
    gender: 'Male',
    classApplying: '5-A',
    parentName: '',
    parentWhatsapp: '+92 ',
    address: '',
    previousSchool: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<any | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/admission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to submit admission application.');
      }

      setSubmittedData(json.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-emerald-50/20 to-slate-100 text-slate-800 font-sans pb-16">
      {/* Top Banner */}
      <header className="bg-emerald-800 text-white shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-emerald-800 flex items-center justify-center font-black text-xl shadow-sm">
              🏫
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Green Valley School</h1>
              <p className="text-xs text-emerald-200">Online Admissions Portal • Academic Session 2025-26</p>
            </div>
          </div>
          <Link
            href="/"
            className="text-xs font-semibold bg-emerald-900/60 hover:bg-emerald-900 text-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-700/60 transition"
          >
            ← Back to Portal Home
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto px-4 mt-8">
        {!submittedData ? (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden">
            {/* Header intro */}
            <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-6 sm:p-8 text-white">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/20 text-emerald-100 border border-white/20">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Instant Auto-Confirmation via WhatsApp</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-3">Student Admission Form</h2>
              <p className="text-emerald-100 text-xs sm:text-sm mt-1.5 max-w-xl">
                Please provide accurate student and parent details. Upon submission, an official Application Number
                will be generated, and you will receive instant confirmation on WhatsApp.
              </p>
            </div>

            {error && (
              <div className="mx-6 sm:mx-8 mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
              {/* Section 1: Student Particulars */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                  <User className="w-4 h-4" />
                  <span>1. Student Particulars</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Student Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ahmed Raza"
                      value={form.studentName}
                      onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Date of Birth <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={form.dateOfBirth}
                      onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value as any })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Class Applying For <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={form.classApplying}
                      onChange={(e) => setForm({ ...form, classApplying: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                    >
                      <option value="Nursery">Nursery</option>
                      <option value="LKG">LKG</option>
                      <option value="UKG">UKG</option>
                      <option value="Class 1">Class 1</option>
                      <option value="Class 2">Class 2</option>
                      <option value="Class 3">Class 3</option>
                      <option value="Class 4">Class 4</option>
                      <option value="5-A">Class 5-A</option>
                      <option value="Class 6">Class 6</option>
                      <option value="Class 7">Class 7</option>
                      <option value="Class 8">Class 8</option>
                      <option value="Class 9">Class 9</option>
                      <option value="Class 10">Class 10</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Parent & Communication Details */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Phone className="w-4 h-4" />
                  <span>2. Parent / Guardian Particulars</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Parent / Guardian Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Muhammad Raza"
                      value={form.parentName}
                      onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Parent WhatsApp Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="+92 300 1234567"
                        value={form.parentWhatsapp}
                        onChange={(e) => setForm({ ...form, parentWhatsapp: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 pl-8 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                      />
                      <span className="absolute left-2.5 top-2.5 text-sm">💬</span>
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 block">
                      Include country code (e.g. +92 for Pakistan). Confirmation will be sent here.
                    </span>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Residential Address <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Complete residential address with landmark and city..."
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Previous School Attended <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. St. Xavier Junior School"
                      value={form.previousSchool}
                      onChange={(e) => setForm({ ...form, previousSchool: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                    />
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Secure SSL encrypted admission verification</span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="animate-spin text-base">⏳</span>
                      <span>Submitting Application...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Admission Form</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Submission Success View */
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-200 overflow-hidden p-6 sm:p-10 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center text-3xl shadow-sm mb-4">
              ✓
            </div>

            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
              Application Successfully Registered
            </span>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              Welcome to Green Valley School!
            </h2>

            <div className="my-6 p-6 rounded-2xl bg-slate-50 border border-slate-200 max-w-lg mx-auto text-left space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-xs font-semibold text-slate-500 uppercase">Application Number:</span>
                <span className="text-xl font-black text-emerald-700 font-mono">
                  {submittedData.applicationNumber}
                </span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Student Name:</span>
                <span className="font-bold text-slate-800">{submittedData.studentName}</span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Class Applying:</span>
                <span className="font-bold text-slate-800">{submittedData.classApplying}</span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Parent Name:</span>
                <span className="font-bold text-slate-800">{submittedData.parentName}</span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-slate-500">WhatsApp Alert Sent To:</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1">
                  <span>💬</span>
                  <span>{submittedData.parentWhatsapp}</span>
                </span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Status:</span>
                <span className="px-2 py-0.5 rounded font-bold text-xs bg-amber-100 text-amber-800">
                  {submittedData.status}
                </span>
              </div>
            </div>

            {/* WhatsApp Alert Notice */}
            <div className="max-w-lg mx-auto p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 text-left flex items-start gap-3 mb-6">
              <span className="text-2xl">📱</span>
              <div>
                <strong className="block text-emerald-950 font-bold mb-0.5">Automated WhatsApp Confirmation:</strong>
                "Hello {submittedData.parentName}, Admission form received for {submittedData.studentName} | Class:{' '}
                {submittedData.classApplying} | Application No: {submittedData.applicationNumber}. We will contact you soon.
                - Green Valley School"
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={handlePrint}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs shadow-xs transition"
              >
                <Printer className="w-4 h-4" />
                <span>Print Acknowledgment Slip</span>
              </button>

              <button
                onClick={() => {
                  setSubmittedData(null);
                  setForm({
                    studentName: '',
                    dateOfBirth: '',
                    gender: 'Male',
                    classApplying: '5-A',
                    parentName: '',
                    parentWhatsapp: '+92 ',
                    address: '',
                    previousSchool: '',
                  });
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm transition"
              >
                <span>Submit Another Application</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
