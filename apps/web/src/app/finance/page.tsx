'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function FinanceDashboardPage() {
  const [activeTab, setActiveTab] = useState<'BATCH' | 'LEDGER' | 'VERIFY'>('BATCH');

  // Interactive state for fee batch builder
  const [tuitionPaisa, setTuitionPaisa] = useState(600000); // Rs. 6,000
  const [labPaisa, setLabPaisa] = useState(50000); // Rs. 500
  const [siblingDiscountPercent, setSiblingDiscountPercent] = useState(25);
  const [previewed, setPreviewed] = useState(false);
  const [minted, setMinted] = useState(false);

  // Formatter for integer paisa to PKR
  const formatPKR = (paisa: number) => {
    return 'Rs. ' + (paisa / 100).toLocaleString('en-PK', { minimumFractionDigits: 2 });
  };

  // Sample ledger journal entries
  const [journalEntries] = useState([
    {
      id: 'j-1',
      date: '2026-11-21',
      ref: 'BATCH:NOV-2026-MINT',
      desc: 'November 2026 Fee Accrual Billing (Accrual)',
      lines: [
        { account: '1200 - Accounts Receivable', debit: 1150000, credit: 0 },
        { account: '4010 - Tuition Revenue', debit: 0, credit: 1050000 },
        { account: '4020 - Science Lab Revenue', debit: 0, credit: 100000 },
      ],
      balanced: true,
    },
    {
      id: 'j-2',
      date: '2026-11-21',
      ref: 'PAYMENT:REC-9941',
      desc: 'Bank Transfer Settlement for Challan CH-2026-11-B-101',
      lines: [
        { account: '1020 - Main Bank Account', debit: 650000, credit: 0 },
        { account: '1200 - Accounts Receivable', debit: 0, credit: 650000 },
      ],
      balanced: true,
    },
  ]);

  // Sample payment verification queue
  const [pendingPayments, setPendingPayments] = useState([
    {
      id: 'pay-1',
      challanNo: 'CH-2026-11-B-101',
      studentName: 'Hamza Tariq (Grade 9 - Boys)',
      amountPaisa: 650000,
      channel: 'BANK_TRANSFER',
      referenceNo: 'HBL-992817264',
      submittedAt: 'Today, 09:15 AM',
      status: 'PENDING_VERIFY',
    },
    {
      id: 'pay-2',
      challanNo: 'CH-2026-11-G-102',
      studentName: 'Fatima Tariq (Grade 7 - Girls)',
      amountPaisa: 500000,
      channel: 'MOBILE_WALLET',
      referenceNo: 'EP-441928371',
      submittedAt: 'Today, 09:22 AM',
      status: 'PENDING_VERIFY',
    },
  ]);

  const handleVerify = (id: string, approve: boolean) => {
    setPendingPayments((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status: approve ? 'VERIFIED' : 'REJECTED' } : p
      )
    );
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
              <span className="text-xs text-slate-500 font-medium">Finance & Accounts</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Fee Challans & Double-Entry General Ledger
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Deterministic integer paisa engine, cross-campus sibling concessions & balanced accounting
            </p>
          </div>

          <div className="flex rounded-lg border border-slate-200 bg-white p-1 text-xs">
            <button
              onClick={() => setActiveTab('BATCH')}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeTab === 'BATCH'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Challan Batch Builder
            </button>
            <button
              onClick={() => setActiveTab('LEDGER')}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeTab === 'LEDGER'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              General Ledger (Double-Entry)
            </button>
            <button
              onClick={() => setActiveTab('VERIFY')}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeTab === 'VERIFY'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Receipt Verification Queue
            </button>
          </div>
        </div>

        {/* TAB 1: CHALLAN BATCH BUILDER */}
        {activeTab === 'BATCH' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Configure Billing Rules</h2>
              <p className="text-xs text-slate-500 mt-1">
                Deterministic rules applied uniformly across Boys and Girls campuses.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Base Tuition Fee (PKR)
                  </label>
                  <input
                    type="number"
                    value={tuitionPaisa / 100}
                    onChange={(e) => setTuitionPaisa(Number(e.target.value) * 100)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Science & Computer Lab Fee (PKR)
                  </label>
                  <input
                    type="number"
                    value={labPaisa / 100}
                    onChange={(e) => setLabPaisa(Number(e.target.value) * 100)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Cross-Campus Sibling Concession (%)
                  </label>
                  <input
                    type="number"
                    value={siblingDiscountPercent}
                    onChange={(e) => setSiblingDiscountPercent(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="text-[11px] text-slate-500 mt-0.5 inline-block">
                    Applies to younger siblings in family cohort.
                  </span>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      setPreviewed(true);
                      setMinted(false);
                    }}
                    className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition"
                  >
                    Run Deterministic Preview
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              {previewed ? (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        November 2026 Cohort Preview
                      </h2>
                      <span className="text-xs text-slate-500">
                        Simulated calculation for 2,000 enrolled students
                      </span>
                    </div>
                    <button
                      disabled={minted}
                      onClick={() => setMinted(true)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                        minted
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                      }`}
                    >
                      {minted ? '✓ Batch Minted & Journal Posted' : 'Approve & Mint Batch'}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mt-6">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <span className="text-[11px] font-semibold text-slate-500">Gross Receivable</span>
                      <div className="text-lg font-bold text-slate-900 font-mono mt-1">
                        {formatPKR(tuitionPaisa * 2 + labPaisa * 2)}
                      </div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <span className="text-[11px] font-semibold text-slate-500">Sibling Concessions</span>
                      <div className="text-lg font-bold text-emerald-600 font-mono mt-1">
                        - {formatPKR((tuitionPaisa * siblingDiscountPercent) / 100)}
                      </div>
                    </div>
                    <div className="bg-indigo-50/60 p-4 rounded-xl border border-indigo-100">
                      <span className="text-[11px] font-semibold text-indigo-700">Net Receivable</span>
                      <div className="text-lg font-bold text-indigo-950 font-mono mt-1">
                        {formatPKR(
                          tuitionPaisa * 2 +
                            labPaisa * 2 -
                            (tuitionPaisa * siblingDiscountPercent) / 100
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6">
                    <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Sample Student Challan Previews:
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 text-xs bg-slate-50">
                        <div>
                          <span className="font-bold text-slate-900">Hamza Tariq (Eldest)</span>
                          <span className="text-slate-500 ml-2">Boys Campus (Grade 9-A)</span>
                        </div>
                        <span className="font-mono font-bold text-slate-900">
                          {formatPKR(tuitionPaisa + labPaisa)} (100% Tuition + Lab)
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 text-xs bg-slate-50">
                        <div>
                          <span className="font-bold text-slate-900">Fatima Tariq (Sibling)</span>
                          <span className="text-slate-500 ml-2">Girls Campus (Grade 7-Rose)</span>
                        </div>
                        <span className="font-mono font-bold text-emerald-700">
                          {formatPKR(
                            tuitionPaisa -
                              (tuitionPaisa * siblingDiscountPercent) / 100 +
                              labPaisa
                          )}{' '}
                          (25% Sibling Discount Applied)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center shadow-sm">
                  <div className="text-slate-400 text-3xl">📊</div>
                  <h3 className="text-sm font-bold text-slate-800 mt-2">No Batch Preview Generated</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Set fee rules on the left and click &apos;Run Deterministic Preview&apos; to verify totals before minting.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: DOUBLE-ENTRY GENERAL LEDGER */}
        {activeTab === 'LEDGER' && (
          <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Double-Entry General Ledger</h2>
                <p className="text-xs text-slate-500">
                  Immutable posted journal entries with strict debit = credit balancing invariant
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Balanced: Σ Debits == Σ Credits
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {journalEntries.map((j) => {
                const totalDebits = j.lines.reduce((s, l) => s + l.debit, 0);
                const totalCredits = j.lines.reduce((s, l) => s + l.credit, 0);

                return (
                  <div key={j.id} className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3">
                      <div>
                        <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                          {j.ref}
                        </span>
                        <span className="text-xs text-slate-700 font-semibold ml-2">{j.desc}</span>
                      </div>
                      <span className="text-xs font-mono text-slate-400">{j.date}</span>
                    </div>

                    <table className="w-full text-left text-xs text-slate-600 mt-2">
                      <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase">
                        <tr>
                          <th className="px-4 py-2">Account Title</th>
                          <th className="px-4 py-2 text-right">Debit (PKR)</th>
                          <th className="px-4 py-2 text-right">Credit (PKR)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {j.lines.map((l, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-2 font-sans font-medium text-slate-800">
                              {l.account}
                            </td>
                            <td className="px-4 py-2 text-right font-bold text-slate-900">
                              {l.debit > 0 ? formatPKR(l.debit) : '—'}
                            </td>
                            <td className="px-4 py-2 text-right font-bold text-slate-900">
                              {l.credit > 0 ? formatPKR(l.credit) : '—'}
                            </td>
                          </tr>
                        ))}
                        <tr className="bg-slate-50/60 font-bold border-t border-slate-200">
                          <td className="px-4 py-2 font-sans text-slate-700">Total Balanced Posting</td>
                          <td className="px-4 py-2 text-right text-indigo-700">{formatPKR(totalDebits)}</td>
                          <td className="px-4 py-2 text-right text-indigo-700">{formatPKR(totalCredits)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: RECEIPT VERIFICATION QUEUE */}
        {activeTab === 'VERIFY' && (
          <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Payment Verification Queue (Maker-Checker)
                </h2>
                <p className="text-xs text-slate-500">
                  Review parent deposit proofs; 1-click approval automatically posts cash receipt journal
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {pendingPayments.filter((p) => p.status === 'PENDING_VERIFY').length} Pending
              </span>
            </div>

            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3">Challan #</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Method & Ref</th>
                  <th className="px-5 py-3">Submitted</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-5 py-3.5 font-mono font-medium text-slate-900">
                      {p.challanNo}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-900">{p.studentName}</td>
                    <td className="px-5 py-3.5 font-mono font-bold text-slate-900">
                      {formatPKR(p.amountPaisa)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="block font-medium text-slate-800">{p.channel}</span>
                      <span className="font-mono text-slate-400 text-[10px]">{p.referenceNo}</span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">{p.submittedAt}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.status === 'VERIFIED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : p.status === 'REJECTED'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {p.status === 'PENDING_VERIFY' ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleVerify(p.id, false)}
                            className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-700 hover:bg-rose-50 font-medium text-xs transition"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleVerify(p.id, true)}
                            className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition shadow-sm"
                          >
                            Approve
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Action Complete</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
