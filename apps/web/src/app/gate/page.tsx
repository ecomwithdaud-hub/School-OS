'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface GatePassItem {
  id: string;
  passCode: string;
  passType: 'DISMISSAL_PICKUP' | 'EARLY_LEAVE' | 'VISITOR';
  studentName: string;
  admissionNo: string;
  gradeSection: string;
  pickupName: string;
  relation: string;
  pickupCnic: string;
  status: 'ACTIVE' | 'USED' | 'EXPIRED' | 'REVOKED';
  validUntil: string;
  photoPlaceholder: string;
}

interface VisitorLogItem {
  id: string;
  visitorName: string;
  cnic: string;
  phone: string;
  purpose: string;
  timeIn: string;
  timeOut?: string | null;
  vehicleNo?: string;
  studentName?: string;
}

export default function GateSecurityPage() {
  const [selectedCampus, setSelectedCampus] = useState<'BOYS' | 'GIRLS'>('BOYS');
  const [scanCodeInput, setScanCodeInput] = useState('');
  const [verifiedPass, setVerifiedPass] = useState<GatePassItem | null>(null);
  const [verificationFeedback, setVerificationFeedback] = useState<{
    type: 'SUCCESS' | 'ERROR' | 'REVOKED';
    message: string;
  } | null>(null);

  const [showVisitorModal, setShowVisitorModal] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [visitorCnic, setVisitorCnic] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitorPurpose, setVisitorPurpose] = useState('');
  const [visitorVehicle, setVisitorVehicle] = useState('');

  // Sample Passes
  const [activePasses, setActivePasses] = useState<GatePassItem[]>([
    {
      id: 'gp-1',
      passCode: 'LCPHS-GP-98A1B2',
      passType: 'EARLY_LEAVE',
      studentName: 'Zain Ali Tariq',
      admissionNo: 'LCPHS-B-101',
      gradeSection: 'Grade 9 - A',
      pickupName: 'Tariq Ali',
      relation: 'Father',
      pickupCnic: '35201-1234567-1',
      status: 'ACTIVE',
      validUntil: '14:30 PKT (in 35 mins)',
      photoPlaceholder: '👨',
    },
    {
      id: 'gp-2',
      passCode: 'LCPHS-GP-77C3D4',
      passType: 'DISMISSAL_PICKUP',
      studentName: 'Ahmad Bilal',
      admissionNo: 'LCPHS-B-142',
      gradeSection: 'Grade 10 - Science',
      pickupName: 'Muhammad Bilal',
      relation: 'Uncle (Chacha)',
      pickupCnic: '35201-7654321-3',
      status: 'ACTIVE',
      validUntil: '15:00 PKT (in 65 mins)',
      photoPlaceholder: '🧔',
    },
    {
      id: 'gp-3',
      passCode: 'LCPHS-GP-55E5F6',
      passType: 'DISMISSAL_PICKUP',
      studentName: 'Hamza Farooq',
      admissionNo: 'LCPHS-B-205',
      gradeSection: 'Grade 7 - B',
      pickupName: 'Farooq Ahmad',
      relation: 'Father',
      pickupCnic: '35202-9988776-5',
      status: 'ACTIVE',
      validUntil: '15:15 PKT (in 80 mins)',
      photoPlaceholder: '👨‍💼',
    },
  ]);

  // Visitor Movement Logs
  const [visitorLogs, setVisitorLogs] = useState<VisitorLogItem[]>([
    {
      id: 'vl-1',
      visitorName: 'Mr. Asif Rauf (Contractor)',
      cnic: '35201-4455667-9',
      phone: '+923004455667',
      purpose: 'Science Lab equipment inspection',
      timeIn: '08:45 AM',
      timeOut: null,
      vehicleNo: 'LEA-4921',
    },
    {
      id: 'vl-2',
      visitorName: 'Mrs. Saima Rashid',
      cnic: '35202-1122334-4',
      phone: '+923211122334',
      purpose: 'Admissions office inquiry (Grade 1)',
      timeIn: '09:15 AM',
      timeOut: '10:05 AM',
      vehicleNo: 'ICT-8812',
    },
    {
      id: 'vl-3',
      visitorName: 'Sheikh Nadeem (Vendor)',
      cnic: '35201-9876543-1',
      phone: '+923339876543',
      purpose: 'Stationery delivery and invoice sign-off',
      timeIn: '10:30 AM',
      timeOut: '11:10 AM',
      vehicleNo: 'LXZ-2290',
    },
  ]);

  const handleScanPass = (e: React.FormEvent) => {
    e.preventDefault();
    const code = scanCodeInput.trim().toUpperCase();
    if (!code) return;

    const matched = activePasses.find((p) => p.passCode.toUpperCase() === code);
    if (!matched) {
      setVerificationFeedback({
        type: 'ERROR',
        message: `Pass code "${code}" not found. Entry denied. Security alert logged.`,
      });
      setVerifiedPass(null);
      return;
    }

    if (matched.status === 'USED') {
      setVerificationFeedback({
        type: 'ERROR',
        message: `Single-use violation! Pass "${code}" was already consumed. Duplicate entry strictly denied.`,
      });
      setVerifiedPass(null);
      return;
    }

    setVerifiedPass(matched);
    setVerificationFeedback(null);
  };

  const handleGrantEntry = () => {
    if (!verifiedPass) return;

    setActivePasses(
      activePasses.map((p) =>
        p.id === verifiedPass.id ? { ...p, status: 'USED' } : p
      )
    );

    const newLog: VisitorLogItem = {
      id: `vl-${Date.now()}`,
      visitorName: verifiedPass.pickupName,
      cnic: verifiedPass.pickupCnic,
      phone: '+92300-ON-FILE',
      purpose:
        verifiedPass.passType === 'EARLY_LEAVE'
          ? `Early Dismissal: ${verifiedPass.studentName} (${verifiedPass.gradeSection})`
          : `Dismissal Pickup: ${verifiedPass.studentName}`,
      timeIn: 'Just now',
      timeOut: null,
      studentName: verifiedPass.studentName,
    };

    setVisitorLogs([newLog, ...visitorLogs]);
    setVerificationFeedback({
      type: 'SUCCESS',
      message: `Verified! Pass ${verifiedPass.passCode} marked as USED. Entry granted for ${verifiedPass.pickupName} (${verifiedPass.relation}) to pick up ${verifiedPass.studentName}.`,
    });
    setVerifiedPass(null);
    setScanCodeInput('');
  };

  const handleRejectPass = () => {
    if (!verifiedPass) return;

    setActivePasses(
      activePasses.map((p) =>
        p.id === verifiedPass.id ? { ...p, status: 'REVOKED' } : p
      )
    );

    setVerificationFeedback({
      type: 'REVOKED',
      message: `Pass ${verifiedPass.passCode} has been REVOKED. Mismatch Security Alert dispatched to Campus Admin. Child not released.`,
    });
    setVerifiedPass(null);
    setScanCodeInput('');
  };

  const handleRecordExit = (logId: string) => {
    setVisitorLogs(
      visitorLogs.map((l) =>
        l.id === logId ? { ...l, timeOut: 'Just now' } : l
      )
    );
  };

  const handleAddVisitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !visitorPurpose.trim()) return;

    const newLog: VisitorLogItem = {
      id: `vl-${Date.now()}`,
      visitorName: visitorName.trim(),
      cnic: visitorCnic.trim() || 'N/A',
      phone: visitorPhone.trim() || 'N/A',
      purpose: visitorPurpose.trim(),
      timeIn: 'Just now',
      timeOut: null,
      vehicleNo: visitorVehicle.trim() || undefined,
    };

    setVisitorLogs([newLog, ...visitorLogs]);
    setShowVisitorModal(false);
    setVisitorName('');
    setVisitorCnic('');
    setVisitorPhone('');
    setVisitorPurpose('');
    setVisitorVehicle('');
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-10 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Navigation Breadcrumb */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Link href="/" className="text-xs text-indigo-600 hover:underline">
                ← Back to Overview
              </Link>
              <span className="text-slate-300">/</span>
              <span className="text-xs text-slate-500 font-medium">Gate Security</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Campus Gate Security & Visitor Operations
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Lahore Cantt Public High School (LCPHS) — Gate Guard & Pickup Verification Terminal
            </p>
          </div>

          {/* Campus Switcher */}
          <div className="flex items-center gap-2 bg-white border border-slate-200 p-1 rounded-xl shadow-xs">
            <button
              onClick={() => setSelectedCampus('BOYS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                selectedCampus === 'BOYS'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Boys Campus Gate
            </button>
            <button
              onClick={() => setSelectedCampus('GIRLS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                selectedCampus === 'GIRLS'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Girls Campus Gate
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-6">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-semibold text-slate-500">Active Pickup Passes</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {activePasses.filter((p) => p.status === 'ACTIVE').length}
            </div>
            <div className="text-[11px] text-emerald-600 font-medium mt-1">
              ● Valid & short-lived
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-semibold text-slate-500">Today's Visitors Logged</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{visitorLogs.length}</div>
            <div className="text-[11px] text-slate-400 mt-1">
              {visitorLogs.filter((v) => !v.timeOut).length} currently inside campus
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-semibold text-slate-500">Early Dismissals Today</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {activePasses.filter((p) => p.passType === 'EARLY_LEAVE').length}
            </div>
            <div className="text-[11px] text-indigo-600 mt-1">Parent verified</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-semibold text-slate-500">Security Alerts</div>
            <div className="text-2xl font-bold text-emerald-700 mt-1">0</div>
            <div className="text-[11px] text-emerald-600 mt-1">No pending breaches</div>
          </div>
        </div>

        {/* Gate Guard Verification Terminal */}
        <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-100 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                ⚡ Gate Mode Active
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-1">
                Scan / Enter Digital Gate Pass
              </h2>
              <p className="text-xs text-slate-500">
                Verify guardian identity against the official student pickup registry
              </p>
            </div>

            <button
              onClick={() => setShowVisitorModal(true)}
              className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition"
            >
              + Log General Visitor
            </button>
          </div>

          {/* Pass Scanner Input */}
          <form onSubmit={handleScanPass} className="mt-5 flex gap-3">
            <input
              type="text"
              placeholder="Enter or scan pass code (e.g. LCPHS-GP-98A1B2)"
              value={scanCodeInput}
              onChange={(e) => setScanCodeInput(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-mono text-slate-800 focus:outline-none focus:border-indigo-500 uppercase tracking-wider"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition"
            >
              Lookup Pass
            </button>
          </form>

          {/* Feedback Alert */}
          {verificationFeedback && (
            <div
              className={`mt-4 p-4 rounded-xl text-xs font-medium flex items-center justify-between ${
                verificationFeedback.type === 'SUCCESS'
                  ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                  : verificationFeedback.type === 'REVOKED'
                  ? 'bg-amber-50 text-amber-900 border border-amber-200'
                  : 'bg-rose-50 text-rose-900 border border-rose-200'
              }`}
            >
              <span>{verificationFeedback.message}</span>
              <button
                onClick={() => setVerificationFeedback(null)}
                className="font-bold hover:underline"
              >
                ✕
              </button>
            </div>
          )}

          {/* Verified Pass Card & Guardian Identity Confirmation */}
          {verifiedPass && (
            <div className="mt-6 p-6 rounded-2xl bg-indigo-50/50 border border-indigo-200">
              <div className="flex items-center justify-between pb-4 border-b border-indigo-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-indigo-900">
                    PASS VERIFICATION DETAILS
                  </span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-white border border-indigo-200 text-indigo-700">
                    {verifiedPass.passCode}
                  </span>
                </div>
                <span className="text-xs font-semibold text-indigo-700">
                  Expires: {verifiedPass.validUntil}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                {/* Student Info */}
                <div className="bg-white p-4 rounded-xl border border-indigo-100">
                  <span className="text-[11px] font-bold text-slate-400 uppercase">
                    Student Being Picked Up
                  </span>
                  <div className="text-base font-bold text-slate-900 mt-1">
                    {verifiedPass.studentName}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    Admission #: <strong>{verifiedPass.admissionNo}</strong> | Class:{' '}
                    <strong>{verifiedPass.gradeSection}</strong>
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[11px] font-bold">
                    ✓ Enrolled on {selectedCampus} Campus
                  </div>
                </div>

                {/* Authorized Pickup Person */}
                <div className="bg-white p-4 rounded-xl border border-indigo-100">
                  <span className="text-[11px] font-bold text-slate-400 uppercase">
                    Authorized Pickup Person
                  </span>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-3xl">{verifiedPass.photoPlaceholder}</span>
                    <div>
                      <div className="text-base font-bold text-slate-900">
                        {verifiedPass.pickupName}
                      </div>
                      <div className="text-xs text-slate-600">
                        Relation: <strong>{verifiedPass.relation}</strong>
                      </div>
                      <div className="text-xs text-slate-500 font-mono">
                        CNIC: {verifiedPass.pickupCnic}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Safeguarding Invariant Alert */}
              <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
                ⚠️ <strong>Safeguarding Invariant:</strong> Never release a child solely because a
                QR pass scans. The guard must visually confirm the presenting individual matches
                the authorized pickup record and CNIC before granting dismissal.
              </div>

              {/* Guard Action Buttons */}
              <div className="mt-5 flex items-center justify-end gap-3 pt-4 border-t border-indigo-100">
                <button
                  onClick={handleRejectPass}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition"
                >
                  ✕ Mismatch / Reject Pass
                </button>
                <button
                  onClick={handleGrantEntry}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition"
                >
                  ✓ Verify Identity & Grant Release
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Active Passes Table */}
        <div className="mt-8 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Active Digital Passes (Pending Verification)
            </h3>
            <span className="text-xs text-slate-500">
              {activePasses.filter((p) => p.status === 'ACTIVE').length} valid passes
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Pass Code</th>
                  <th className="p-3.5">Student</th>
                  <th className="p-3.5">Authorized Pickup</th>
                  <th className="p-3.5">Pass Type</th>
                  <th className="p-3.5">Expires</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activePasses.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition">
                    <td className="p-3.5 font-mono font-bold text-indigo-700">{p.passCode}</td>
                    <td className="p-3.5 font-semibold text-slate-800">
                      {p.studentName}{' '}
                      <span className="text-slate-400 font-normal">({p.gradeSection})</span>
                    </td>
                    <td className="p-3.5">
                      {p.pickupName}{' '}
                      <span className="text-xs text-slate-400">({p.relation})</span>
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded font-semibold text-[10px] bg-slate-100 text-slate-700">
                        {p.passType}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-500">{p.validUntil}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          p.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : p.status === 'USED'
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Daily Visitor Movement Log Table */}
        <div className="mt-8 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Today's Gate Movement & Visitor Log</h3>
            <span className="text-xs text-slate-500">Real-time gate logging</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Visitor Name</th>
                  <th className="p-3.5">CNIC & Contact</th>
                  <th className="p-3.5">Visit Purpose</th>
                  <th className="p-3.5">Vehicle #</th>
                  <th className="p-3.5">Time In</th>
                  <th className="p-3.5">Time Out</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visitorLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60 transition">
                    <td className="p-3.5 font-bold text-slate-800">{log.visitorName}</td>
                    <td className="p-3.5">
                      <div>{log.cnic}</div>
                      <div className="text-[10px] text-slate-400">{log.phone}</div>
                    </td>
                    <td className="p-3.5 text-slate-700">{log.purpose}</td>
                    <td className="p-3.5 font-mono text-slate-500">{log.vehicleNo || '—'}</td>
                    <td className="p-3.5 text-emerald-700 font-semibold">{log.timeIn}</td>
                    <td className="p-3.5">
                      {log.timeOut ? (
                        <span className="text-slate-500">{log.timeOut}</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          Inside Campus
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 text-right">
                      {!log.timeOut && (
                        <button
                          onClick={() => handleRecordExit(log.id)}
                          className="px-2.5 py-1 text-xs font-semibold rounded bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
                        >
                          Record Exit
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Visitor Entry Modal */}
        {showVisitorModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900">Record Campus Visitor Entry</h3>
                <button
                  onClick={() => setShowVisitorModal(false)}
                  className="text-slate-400 hover:text-slate-600 font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleAddVisitor} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Visitor Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tariq Mehmood"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    CNIC (Identity Number)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 35201-1234567-1"
                    value={visitorCnic}
                    onChange={(e) => setVisitorCnic(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Phone
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 0300-1234567"
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Purpose of Visit *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Meeting with Vice Principal"
                    value={visitorPurpose}
                    onChange={(e) => setVisitorPurpose(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Vehicle Number (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. LEA-4921"
                    value={visitorVehicle}
                    onChange={(e) => setVisitorVehicle(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowVisitorModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    Record Entry
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
