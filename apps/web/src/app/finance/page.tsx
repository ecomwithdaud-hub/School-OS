'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface ChallanLineItem {
  head: string;
  headUrdu: string;
  amountPaisa: number;
}

interface StudentChallan {
  id: string;
  challanNo: string;
  admissionNo: string;
  studentName: string;
  fatherName: string;
  grade: string;
  section: string;
  familyCode: string;
  campusName: string;
  billingMonth: string;
  dueDate: string;
  validTill: string;
  grossAmountPaisa: number;
  discountPaisa: number;
  netPayablePaisa: number;
  lateFinePaisa: number;
  status: 'ISSUED' | 'PAID' | 'PARTIAL';
  lines: ChallanLineItem[];
}

export default function FinanceDashboardPage() {
  const [activeTab, setActiveTab] = useState<'BATCH' | 'CASH_DESK' | 'VERIFY' | 'LEDGER'>('BATCH');

  // Interactive fee batch rules state
  const [tuitionPaisa, setTuitionPaisa] = useState(600000); // Rs. 6,000
  const [labPaisa, setLabPaisa] = useState(50000); // Rs. 500
  const [siblingDiscountPercent, setSiblingDiscountPercent] = useState(25);
  const [previewed, setPreviewed] = useState(true);
  const [minted, setMinted] = useState(false);

  // Formatter for integer paisa to PKR
  const formatPKR = (paisa: number) => {
    return 'Rs. ' + (paisa / 100).toLocaleString('en-PK', { minimumFractionDigits: 0 });
  };

  const numberToWordsPKR = (paisa: number): string => {
    const rupees = Math.floor(paisa / 100);
    if (rupees === 6500) return 'Rupees Six Thousand Five Hundred Only';
    if (rupees === 5000) return 'Rupees Five Thousand Only';
    if (rupees === 11500) return 'Rupees Eleven Thousand Five Hundred Only';
    if (rupees === 6000) return 'Rupees Six Thousand Only';
    return `Rupees ${rupees.toLocaleString('en-PK')} Only`;
  };

  // Sample student challans in system
  const [challans, setChallans] = useState<StudentChallan[]>([
    {
      id: 'ch-1',
      challanNo: 'CH-2026-11-B-101',
      admissionNo: 'B-101',
      studentName: 'Hamza Tariq',
      fatherName: 'Tariq Mehmood',
      grade: 'Grade 9',
      section: 'A (Science)',
      familyCode: 'FAM-001',
      campusName: 'Boys Campus (Cantt)',
      billingMonth: 'November 2026',
      dueDate: '2026-11-10',
      validTill: '2026-11-20',
      grossAmountPaisa: 650000,
      discountPaisa: 0,
      netPayablePaisa: 650000,
      lateFinePaisa: 30000,
      status: 'ISSUED',
      lines: [
        { head: 'Tuition Fee', headUrdu: 'ماہانہ ٹیوشن فیس', amountPaisa: 600000 },
        { head: 'Science Lab Charges', headUrdu: 'سائنس لیب فیس', amountPaisa: 50000 },
      ],
    },
    {
      id: 'ch-2',
      challanNo: 'CH-2026-11-G-102',
      admissionNo: 'G-102',
      studentName: 'Fatima Tariq',
      fatherName: 'Tariq Mehmood',
      grade: 'Grade 7',
      section: 'B',
      familyCode: 'FAM-001',
      campusName: 'Girls Campus (Cantt)',
      billingMonth: 'November 2026',
      dueDate: '2026-11-10',
      validTill: '2026-11-20',
      grossAmountPaisa: 650000,
      discountPaisa: 150000, // 25% sibling discount
      netPayablePaisa: 500000,
      lateFinePaisa: 30000,
      status: 'ISSUED',
      lines: [
        { head: 'Tuition Fee', headUrdu: 'ماہانہ ٹیوشن فیس', amountPaisa: 600000 },
        { head: 'Sibling Concession (25%)', headUrdu: 'رعایت برائے بہن بھائی', amountPaisa: -150000 },
        { head: 'Science Lab Charges', headUrdu: 'سائنس لیب فیس', amountPaisa: 50000 },
      ],
    },
    {
      id: 'ch-3',
      challanNo: 'CH-2026-11-B-103',
      admissionNo: 'B-103',
      studentName: 'Zain Ali',
      fatherName: 'Muhammad Ali',
      grade: 'Grade 10',
      section: 'A (Matric)',
      familyCode: 'FAM-008',
      campusName: 'Boys Campus (Cantt)',
      billingMonth: 'November 2026',
      dueDate: '2026-11-10',
      validTill: '2026-11-20',
      grossAmountPaisa: 650000,
      discountPaisa: 0,
      netPayablePaisa: 650000,
      lateFinePaisa: 30000,
      status: 'PAID',
      lines: [
        { head: 'Tuition Fee', headUrdu: 'ماہانہ ٹیوشن فیس', amountPaisa: 600000 },
        { head: 'Science Lab Charges', headUrdu: 'سائنس لیب فیس', amountPaisa: 50000 },
      ],
    },
  ]);

  // Modal state for viewing/printing 3-Part Bank Challan
  const [selectedChallan, setSelectedChallan] = useState<StudentChallan | null>(null);

  // OTC Cash Desk state
  const [cashSearch, setCashSearch] = useState('');
  const [cashTendered, setCashTendered] = useState<number>(7000);
  const [activeCashStudent, setActiveCashStudent] = useState<StudentChallan | null>(challans[0]);
  const [cashVoucherModal, setCashVoucherModal] = useState<{
    voucherNo: string;
    studentName: string;
    admissionNo: string;
    challanNo: string;
    amountPaisa: number;
    amountInWords: string;
    date: string;
    cashier: string;
  } | null>(null);

  // Verification Queue State
  const [verificationQueue, setVerificationQueue] = useState([
    {
      id: 'pay-1',
      challanId: 'ch-1',
      challanNo: 'CH-2026-11-B-101',
      studentName: 'Hamza Tariq',
      admissionNo: 'B-101',
      campusName: 'Boys Campus',
      grade: 'Grade 9-A',
      amountPaisa: 650000,
      channel: 'BANK_TRANSFER' as const,
      bankName: 'Demo Bank Mobile App',
      referenceNo: 'MBL-9928172648',
      submittedAt: 'Today, 09:15 AM',
      status: 'PENDING_VERIFY' as 'PENDING_VERIFY' | 'VERIFIED' | 'REJECTED',
      screenshotUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
      rejectionReason: '',
    },
    {
      id: 'pay-2',
      challanId: 'ch-2',
      challanNo: 'CH-2026-11-G-102',
      studentName: 'Fatima Tariq',
      admissionNo: 'G-102',
      campusName: 'Girls Campus',
      grade: 'Grade 7-B',
      amountPaisa: 500000,
      channel: 'MOBILE_WALLET' as const,
      bankName: 'Easypaisa / Telenor Bank',
      referenceNo: 'EP-44192837190',
      submittedAt: 'Today, 09:22 AM',
      status: 'PENDING_VERIFY' as 'PENDING_VERIFY' | 'VERIFIED' | 'REJECTED',
      screenshotUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=600',
      rejectionReason: '',
    },
  ]);

  // Modal for inspecting screenshot proof
  const [inspectProof, setInspectProof] = useState<typeof verificationQueue[0] | null>(null);

  // Parent upload simulator state
  const [parentUploadChannel, setParentUploadChannel] = useState<'BANK_TRANSFER' | 'MOBILE_WALLET'>('BANK_TRANSFER');
  const [parentUploadRef, setParentUploadRef] = useState('FT-20261121-889900');
  const [parentUploadSuccess, setParentUploadSuccess] = useState(false);

  // General Ledger journal entries
  const [journalEntries, setJournalEntries] = useState([
    {
      id: 'j-1',
      date: '2026-11-01',
      ref: 'BATCH:NOV-2026-MINT',
      desc: 'November 2026 Fee Accrual Billing (Accrual)',
      lines: [
        { account: '1200 - Accounts Receivable', debit: 1800000, credit: 0 },
        { account: '4010 - Tuition Revenue', debit: 0, credit: 1650000 },
        { account: '4020 - Science Lab Revenue', debit: 0, credit: 150000 },
      ],
      balanced: true,
    },
    {
      id: 'j-2',
      date: '2026-11-05',
      ref: 'PAYMENT:ZAIN-ALI',
      desc: 'Bank Transfer Settlement for Challan CH-2026-11-B-103',
      lines: [
        { account: '1020 - Demo Bank Collection A/C', debit: 650000, credit: 0 },
        { account: '1200 - Accounts Receivable', debit: 0, credit: 650000 },
      ],
      balanced: true,
    },
  ]);

  // Handle OTC Cash Payment
  const handleCollectCash = () => {
    if (!activeCashStudent) return;

    const voucherNo = `CRV-202611-${Math.floor(1000 + Math.random() * 9000)}`;
    const collectedAmount = activeCashStudent.netPayablePaisa;

    // 1. Mark Challan PAID
    setChallans((prev) =>
      prev.map((c) => (c.id === activeCashStudent.id ? { ...c, status: 'PAID' } : c))
    );

    // 2. Post balanced Double-Entry Journal Entry (Debit 1010-CASH, Credit 1200-RECEIVABLES)
    const newEntry = {
      id: `j-cash-${Date.now()}`,
      date: '2026-11-21',
      ref: `CASH-REC:${voucherNo}`,
      desc: `OTC Cash Fee Collection for Challan ${activeCashStudent.challanNo} (${activeCashStudent.studentName})`,
      lines: [
        { account: '1010 - Cash on Hand (Campus Desk)', debit: collectedAmount, credit: 0 },
        { account: '1200 - Accounts Receivable', debit: 0, credit: collectedAmount },
      ],
      balanced: true,
    };
    setJournalEntries((prev) => [newEntry, ...prev]);

    // 3. Show Stamped Cash Voucher
    setCashVoucherModal({
      voucherNo,
      studentName: activeCashStudent.studentName,
      admissionNo: activeCashStudent.admissionNo,
      challanNo: activeCashStudent.challanNo,
      amountPaisa: collectedAmount,
      amountInWords: numberToWordsPKR(collectedAmount),
      date: '21-Nov-2026 11:45 AM',
      cashier: 'Tariq Mehmood (Accounts Desk)',
    });
  };

  // Handle Parent Proof Verification
  const handleVerify = (id: string, approve: boolean, reason?: string) => {
    const item = verificationQueue.find((p) => p.id === id);
    if (!item) return;

    if (approve) {
      // 1. Mark challan PAID
      setChallans((prev) =>
        prev.map((c) => (c.id === item.challanId ? { ...c, status: 'PAID' } : c))
      );

      // 2. Post balanced journal entry (Debit 1020-BANK, Credit 1200-RECEIVABLES)
      const newEntry = {
        id: `j-bank-${Date.now()}`,
        date: '2026-11-21',
        ref: `PAYMENT:${item.referenceNo.slice(0, 12)}`,
        desc: `Verified ${item.channel} Receipt for Challan ${item.challanNo} (${item.studentName})`,
        lines: [
          { account: '1020 - Demo Bank Collection A/C', debit: item.amountPaisa, credit: 0 },
          { account: '1200 - Accounts Receivable', debit: 0, credit: item.amountPaisa },
        ],
        balanced: true,
      };
      setJournalEntries((prev) => [newEntry, ...prev]);
    }

    // 3. Update queue item status
    setVerificationQueue((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              status: approve ? 'VERIFIED' : 'REJECTED',
              rejectionReason: reason || '',
            }
          : p
      )
    );

    if (inspectProof?.id === id) {
      setInspectProof(null);
    }
  };

  // Handle parent upload simulator
  const handleParentUpload = () => {
    const newItem = {
      id: `pay-${Date.now()}`,
      challanId: 'ch-1',
      challanNo: 'CH-2026-11-B-101',
      studentName: 'Hamza Tariq',
      admissionNo: 'B-101',
      campusName: 'Boys Campus',
      grade: 'Grade 9-A',
      amountPaisa: 650000,
      channel: parentUploadChannel,
      bankName: parentUploadChannel === 'BANK_TRANSFER' ? 'DEMO BANK LTD' : 'JazzCash / Mobilink',
      referenceNo: parentUploadRef,
      submittedAt: 'Just now',
      status: 'PENDING_VERIFY' as const,
      screenshotUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=600',
      rejectionReason: '',
    };
    setVerificationQueue((prev) => [newItem, ...prev]);
    setParentUploadSuccess(true);
    setTimeout(() => setParentUploadSuccess(false), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-10 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Prominent Staging Demo Banner */}
        <div className="mb-6 bg-amber-500/10 border border-amber-500/30 text-amber-900 rounded-2xl p-3 flex items-center gap-3 text-xs font-semibold">
          <span className="text-lg">⚠️</span>
          <div>
            <span className="font-bold">DEMO DATA - NOT VERIFIED:</span> All fee collections, challan numbers, and bank account parameters shown here are staging mockups. Challans use internal reference numbers; payments require manual verification by accounts staff.
          </div>
        </div>

        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Link href="/" className="text-xs text-indigo-600 hover:underline">
                ← Back to Dashboard
              </Link>
              <span className="text-slate-300">/</span>
              <span className="text-xs text-slate-500 font-medium">Finance & Accounts</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Fee Challans, Cash Flow & Double-Entry Accounting
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Demo High School • 3-Part Bank Challans, Campus OTC Cash Counter & Parent Receipt Verification Queue
            </p>
          </div>

          <div className="flex rounded-lg border border-slate-200 bg-white p-1 text-xs shadow-sm">
            <button
              onClick={() => setActiveTab('BATCH')}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeTab === 'BATCH'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🖨️ 3-Part Challans
            </button>
            <button
              onClick={() => setActiveTab('CASH_DESK')}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeTab === 'CASH_DESK'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              💵 OTC Cash Desk
            </button>
            <button
              onClick={() => setActiveTab('VERIFY')}
              className={`px-3 py-1.5 rounded-md font-medium transition flex items-center gap-1.5 ${
                activeTab === 'VERIFY'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>📱 Verification Queue</span>
              {verificationQueue.filter((p) => p.status === 'PENDING_VERIFY').length > 0 && (
                <span className="px-1.5 py-0.2 bg-amber-500 text-white rounded-full text-[10px] font-bold">
                  {verificationQueue.filter((p) => p.status === 'PENDING_VERIFY').length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('LEDGER')}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeTab === 'LEDGER'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              📊 General Ledger
            </button>
          </div>
        </div>

        {/* ============================================================ */}
        {/* TAB 1: 3-PART AUTO-GENERATED CHALLANS & BATCH BUILDER        */}
        {/* ============================================================ */}
        {activeTab === 'BATCH' && (
          <div className="mt-8 space-y-8">
            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 font-medium">Billing Month</span>
                <p className="text-xl font-bold text-slate-900 mt-1">November 2026</p>
                <span className="text-[11px] text-emerald-600 font-medium">Due Date: 10-Nov-2026</span>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 font-medium">Designated Bank</span>
                <p className="text-xl font-bold text-emerald-700 mt-1">DEMO BANK LTD</p>
                <span className="text-[11px] text-slate-500">Demo Cantt Branch (A/C: DEMO-0000-0000000000)</span>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 font-medium">Gross Receivable</span>
                <p className="text-xl font-bold text-slate-900 mt-1">{formatPKR(1950000)}</p>
                <span className="text-[11px] text-indigo-600 font-medium">Integer Paisa Precision</span>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 font-medium">Cross-Campus Sibling Concessions</span>
                <p className="text-xl font-bold text-amber-600 mt-1">{formatPKR(150000)}</p>
                <span className="text-[11px] text-slate-500">25% 2nd child policy applied</span>
              </div>
            </div>

            {/* Issued Challans Table with 3-Part View Action */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Auto-Generated Student Fee Challans
                  </h2>
                  <p className="text-xs text-slate-500">
                    Standard 3-Part bank copy layout (Bank Copy • School Copy • Parent Copy) with Demo Bank deposit account
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-medium">
                    {challans.length} Active Challans
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="px-5 py-3">Challan #</th>
                      <th className="px-5 py-3">Student & Roll #</th>
                      <th className="px-5 py-3">Class & Campus</th>
                      <th className="px-5 py-3">Gross</th>
                      <th className="px-5 py-3">Concession</th>
                      <th className="px-5 py-3">Net Payable</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {challans.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/60 transition">
                        <td className="px-5 py-4 font-mono font-bold text-slate-900">
                          {c.challanNo}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">{c.studentName}</p>
                          <p className="text-[11px] text-slate-400 font-mono">Roll: {c.admissionNo} • Fam: {c.familyCode}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span className="font-medium text-slate-800">{c.grade} ({c.section})</span>
                          <span className="block text-[11px] text-slate-500">{c.campusName}</span>
                        </td>
                        <td className="px-5 py-4 font-mono">{formatPKR(c.grossAmountPaisa)}</td>
                        <td className="px-5 py-4 font-mono">
                          {c.discountPaisa > 0 ? (
                            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
                              -{formatPKR(c.discountPaisa)}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="px-5 py-4 font-mono font-bold text-slate-900 text-sm">
                          {formatPKR(c.netPayablePaisa)}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              c.status === 'PAID'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => setSelectedChallan(c)}
                            className="px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 font-semibold text-xs transition inline-flex items-center gap-1 shadow-sm"
                          >
                            <span>🖨️ View 3-Part Challan</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: OVER-THE-COUNTER (OTC) CASH COLLECTION DESK          */}
        {/* ============================================================ */}
        {activeTab === 'CASH_DESK' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Student Search & Selection */}
            <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">Campus Cash Collection Desk</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Over-the-counter physical cash acceptance at Campus Accounts counter.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Search Student Roll No or Challan #
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={cashSearch}
                    onChange={(e) => setCashSearch(e.target.value)}
                    placeholder="e.g. B-101 or CH-2026-11-B-101"
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    onClick={() => {
                      const found = challans.find(
                        (c) =>
                          c.admissionNo.toLowerCase().includes(cashSearch.toLowerCase()) ||
                          c.challanNo.toLowerCase().includes(cashSearch.toLowerCase())
                      );
                      if (found) setActiveCashStudent(found);
                    }}
                    className="px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-medium hover:bg-slate-800"
                  >
                    Find
                  </button>
                </div>
              </div>

              {/* Student Selection Pill List */}
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Quick Select Unpaid Challans:
                </span>
                {challans.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setActiveCashStudent(c)}
                    className={`p-3 rounded-xl border text-xs cursor-pointer transition ${
                      activeCashStudent?.id === c.id
                        ? 'border-indigo-600 bg-indigo-50/50'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{c.studentName}</span>
                      <span className="font-mono font-bold text-indigo-700">{formatPKR(c.netPayablePaisa)}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                      <span>Roll: {c.admissionNo} • {c.grade}</span>
                      <span className={c.status === 'PAID' ? 'text-emerald-600 font-bold' : 'text-amber-600'}>
                        {c.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cash Drawer & Instant Voucher Posting */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              {activeCashStudent ? (
                <>
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{activeCashStudent.studentName}</h3>
                      <p className="text-xs text-slate-500">
                        Roll No: {activeCashStudent.admissionNo} • Father: {activeCashStudent.fatherName} • {activeCashStudent.campusName}
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-700 font-mono text-xs font-bold rounded-lg border border-indigo-200">
                      {activeCashStudent.challanNo}
                    </span>
                  </div>

                  {/* Fee Breakdown Breakdown Card */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <span className="text-xs font-bold text-slate-700">Fee Head Breakdown (Paisa Invariant):</span>
                    <div className="mt-3 divide-y divide-slate-200/60 text-xs font-mono">
                      {activeCashStudent.lines.map((l, idx) => (
                        <div key={idx} className="py-2 flex items-center justify-between">
                          <span className="font-sans text-slate-700">{l.head} ({l.headUrdu})</span>
                          <span className={l.amountPaisa < 0 ? 'text-emerald-600 font-bold' : 'text-slate-900'}>
                            {formatPKR(l.amountPaisa)}
                          </span>
                        </div>
                      ))}
                      <div className="pt-3 flex items-center justify-between font-bold text-sm">
                        <span className="font-sans text-slate-900">Total Net Cash Due:</span>
                        <span className="text-indigo-700">{formatPKR(activeCashStudent.netPayablePaisa)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Cash Receipt Input Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Physical Cash Received (PKR)
                      </label>
                      <input
                        type="number"
                        value={cashTendered}
                        onChange={(e) => setCashTendered(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Change / Refund to Depositor (PKR)
                      </label>
                      <div className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-sm font-mono font-bold text-emerald-700">
                        Rs. {Math.max(0, cashTendered - activeCashStudent.netPayablePaisa / 100).toLocaleString('en-PK')}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 space-y-1">
                    <p className="font-bold">⚡ Atomic Accounting Guarantee:</p>
                    <p>
                      Clicking &quot;Collect Cash&quot; immediately posts a balanced General Ledger journal entry (Debit <code className="font-bold">1010-CASH</code>, Credit <code className="font-bold">1200-RECEIVABLES</code>) and generates an official printed voucher receipt.
                    </p>
                  </div>

                  <button
                    onClick={handleCollectCash}
                    disabled={activeCashStudent.status === 'PAID'}
                    className={`w-full py-3 rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center gap-2 ${
                      activeCashStudent.status === 'PAID'
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    <span>💵 {activeCashStudent.status === 'PAID' ? 'Already Fully Paid' : 'Collect Physical Cash & Issue Receipt Voucher'}</span>
                  </button>
                </>
              ) : (
                <div className="py-20 text-center text-slate-400 text-xs">
                  Select a student from the left panel to collect cash.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: PARENT PROOF UPLOAD & ACCOUNTS VERIFICATION QUEUE     */}
        {/* ============================================================ */}
        {activeTab === 'VERIFY' && (
          <div className="mt-8 space-y-8">
            {/* Parent Mobile App Proof Submission Simulator */}
            <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 text-white shadow-lg">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 text-[11px] font-semibold uppercase tracking-wider">
                    Parent Self-Service Portal
                  </span>
                  <h2 className="text-lg font-bold mt-1">Paid Fee Challan Screenshot Upload</h2>
                  <p className="text-xs text-indigo-200 mt-0.5">
                    Parents who pay via online bank transfer, mobile wallets, or OTC cash upload their confirmation screenshot here with their Internal Reference Number for manual verification.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={parentUploadChannel}
                    onChange={(e) => setParentUploadChannel(e.target.value as any)}
                    className="bg-indigo-950 border border-indigo-700 text-white rounded-lg px-3 py-1.5 text-xs font-medium focus:outline-none"
                  >
                    <option value="BANK_TRANSFER">Demo Bank App Transfer</option>
                    <option value="MOBILE_WALLET">Easypaisa / JazzCash</option>
                  </select>
                  <input
                    type="text"
                    value={parentUploadRef}
                    onChange={(e) => setParentUploadRef(e.target.value)}
                    placeholder="Transaction ID / Ref"
                    className="bg-indigo-950 border border-indigo-700 text-white rounded-lg px-3 py-1.5 text-xs font-mono focus:outline-none"
                  />
                  <button
                    onClick={handleParentUpload}
                    className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition shadow-sm"
                  >
                    + Attach & Submit Proof
                  </button>
                </div>
              </div>

              {parentUploadSuccess && (
                <div className="mt-4 p-3 bg-emerald-500/20 border border-emerald-400/40 rounded-xl text-xs text-emerald-200 flex items-center justify-between animate-fade-in">
                  <span>✓ Receipt screenshot and reference submitted! Added to Accounts Officer queue.</span>
                </div>
              )}
            </div>

            {/* Accounts Officer Verification Queue Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Accounts Office Payment Verification Queue (Maker-Checker)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Review attached payment proof screenshots. Approving posts Debit 1020-BANK, Credit 1200-RECEIVABLES.
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  {verificationQueue.filter((p) => p.status === 'PENDING_VERIFY').length} Pending Review
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="px-5 py-3">Challan #</th>
                      <th className="px-5 py-3">Student & Class</th>
                      <th className="px-5 py-3">Amount</th>
                      <th className="px-5 py-3">Payment Method & Ref</th>
                      <th className="px-5 py-3">Proof Screenshot</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {verificationQueue.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/60 transition">
                        <td className="px-5 py-4 font-mono font-bold text-slate-900">
                          {p.challanNo}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">{p.studentName}</p>
                          <p className="text-[11px] text-slate-400">Roll: {p.admissionNo} • {p.campusName} ({p.grade})</p>
                        </td>
                        <td className="px-5 py-4 font-mono font-bold text-slate-900 text-sm">
                          {formatPKR(p.amountPaisa)}
                        </td>
                        <td className="px-5 py-4">
                          <span className="block font-semibold text-slate-800">{p.bankName}</span>
                          <span className="font-mono text-indigo-600 text-[11px]">{p.referenceNo}</span>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            onClick={() => setInspectProof(p)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-slate-700 font-medium text-[11px] inline-flex items-center gap-1 transition"
                          >
                            <span>🔍 Inspect Screenshot</span>
                          </button>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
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
                        <td className="px-5 py-4 text-right">
                          {p.status === 'PENDING_VERIFY' ? (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleVerify(p.id, false, 'Invalid transaction reference')}
                                className="px-2.5 py-1 rounded-md border border-rose-200 text-rose-700 hover:bg-rose-50 font-medium text-xs transition"
                              >
                                Reject
                              </button>
                              <button
                                onClick={() => handleVerify(p.id, true)}
                                className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition shadow-sm"
                              >
                                ✓ Approve & Post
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
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: GENERAL LEDGER (DOUBLE-ENTRY)                         */}
        {/* ============================================================ */}
        {activeTab === 'LEDGER' && (
          <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Double-Entry General Ledger (Audit Trail)
                </h2>
                <p className="text-xs text-slate-500">
                  Every fee accrual, campus cash receipt, and bank settlement posts balanced Debit and Credit entries.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Invariant: Σ Debits == Σ Credits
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
                        <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded">
                          {j.ref}
                        </span>
                        <span className="text-xs text-slate-800 font-bold ml-2">{j.desc}</span>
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
                            <td className="px-4 py-2.5 font-sans font-medium text-slate-800">
                              {l.account}
                            </td>
                            <td className="px-4 py-2.5 text-right font-bold text-slate-900">
                              {l.debit > 0 ? formatPKR(l.debit) : '—'}
                            </td>
                            <td className="px-4 py-2.5 text-right font-bold text-slate-900">
                              {l.credit > 0 ? formatPKR(l.credit) : '—'}
                            </td>
                          </tr>
                        ))}
                        <tr className="bg-slate-50/80 font-bold border-t border-slate-200">
                          <td className="px-4 py-2 font-sans text-slate-700">Balanced Balance Posting</td>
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

        {/* ============================================================ */}
        {/* MODAL 1: AUTHENTIC 3-PART PRINTABLE BANK CHALLAN             */}
        {/* ============================================================ */}
        {selectedChallan && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-6xl w-full p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Printable 3-Part Fee Challan • {selectedChallan.challanNo}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Authentic Pakistani institutional 3-column format (Bank Copy • School Copy • Parent Copy)
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 shadow-sm"
                  >
                    🖨️ Print Form
                  </button>
                  <button
                    onClick={() => setSelectedChallan(null)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* 3 Columns Side-by-Side: Bank Copy, School Copy, Parent Copy */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 border border-dashed border-slate-300 p-4 rounded-xl bg-amber-50/20">
                {(['بینک کاپی (BANK COPY)', 'اسکول کاپی (SCHOOL COPY)', 'والدین کاپی (PARENT COPY)'] as const).map(
                  (copyTitle, cIdx) => (
                    <div
                      key={cIdx}
                      className={`p-4 bg-white rounded-xl border border-slate-300 shadow-sm flex flex-col justify-between ${
                        cIdx < 2 ? 'md:border-r-2 md:border-dashed md:border-slate-300' : ''
                      }`}
                    >
                      {/* Challan Column Header */}
                      <div className="text-center pb-3 border-b border-slate-200">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                          {copyTitle}
                        </span>
                        <h4 className="font-bold text-xs text-slate-900 mt-2">
                          DEMO CANTT HIGH SCHOOL (STAGING)
                        </h4>
                        <p className="text-[10px] text-slate-600 font-serif">
                          ڈیمو کینٹ ہائی اسکول (اسٹیجنگ کیمپس)
                        </p>
                        <p className="text-[9px] text-slate-400 mt-0.5">
                          DEMO BANK LTD • Demo Cantt Branch (0000)<br />
                          A/C: <span className="font-mono font-bold text-slate-700">DEMO-0000-0000000000</span>
                        </p>
                      </div>

                      {/* Challan Metadata */}
                      <div className="py-2.5 border-b border-slate-100 text-[10px] space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Challan #:</span>
                          <span className="font-mono font-bold text-slate-800">{selectedChallan.challanNo}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Billing Month:</span>
                          <span className="font-bold text-slate-800">{selectedChallan.billingMonth}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Student Name:</span>
                          <span className="font-bold text-slate-800">{selectedChallan.studentName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Father Name:</span>
                          <span className="text-slate-800">{selectedChallan.fatherName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Roll # & Class:</span>
                          <span className="font-medium text-slate-800">{selectedChallan.admissionNo} • {selectedChallan.grade}</span>
                        </div>
                        <div className="flex justify-between text-rose-600 font-bold">
                          <span>Due Date:</span>
                          <span>{selectedChallan.dueDate}</span>
                        </div>
                      </div>

                      {/* Line Items Table */}
                      <div className="py-2 text-[10px]">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                              <th className="py-1">Fee Particulars</th>
                              <th className="py-1 text-right">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-mono">
                            {selectedChallan.lines.map((l, i) => (
                              <tr key={i}>
                                <td className="py-1 font-sans">{l.head}</td>
                                <td className="py-1 text-right">
                                  {l.amountPaisa < 0 ? `-${formatPKR(Math.abs(l.amountPaisa))}` : formatPKR(l.amountPaisa)}
                                </td>
                              </tr>
                            ))}
                            <tr className="font-bold border-t border-slate-300">
                              <td className="py-1 font-sans text-slate-900">Total Net Payable:</td>
                              <td className="py-1 text-right text-indigo-700">{formatPKR(selectedChallan.netPayablePaisa)}</td>
                            </tr>
                            <tr className="text-[9px] text-slate-500">
                              <td className="py-0.5 font-sans">Late Fee after Due Date:</td>
                              <td className="py-0.5 text-right">{formatPKR(selectedChallan.lateFinePaisa)}</td>
                            </tr>
                            <tr className="font-bold text-[9px] text-rose-700">
                              <td className="py-0.5 font-sans">Payable after Due Date:</td>
                              <td className="py-0.5 text-right">
                                {formatPKR(selectedChallan.netPayablePaisa + selectedChallan.lateFinePaisa)}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Amount In Words & Barcode */}
                      <div className="pt-2 text-[9px] text-slate-600 border-t border-slate-200">
                        <p className="font-semibold italic">
                          In Words: {numberToWordsPKR(selectedChallan.netPayablePaisa)}
                        </p>
                        <div className="my-2 py-1 text-center font-mono tracking-widest text-slate-800 text-[11px] bg-slate-50 border border-slate-200 rounded">
                          |||| || | ||||| |||| || |
                          <span className="block text-[8px] tracking-normal text-slate-400">*{selectedChallan.challanNo}*</span>
                        </div>
                      </div>

                      {/* Cashier Stamp Box */}
                      <div className="mt-3 pt-2 border-t border-dashed border-slate-300 grid grid-cols-2 gap-2 text-[8px] text-slate-400 text-center">
                        <div className="h-10 border border-slate-200 rounded flex items-end justify-center pb-1">
                          Depositor Sign
                        </div>
                        <div className="h-10 border border-slate-200 rounded flex items-end justify-center pb-1">
                          Bank Cashier & Stamp
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* MODAL 2: STAMPED CASH RECEIPT VOUCHER                        */}
        {/* ============================================================ */}
        {cashVoucherModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
              <div className="text-center pb-4 border-b border-slate-200">
                <span className="px-3 py-1 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-full border border-emerald-200">
                  ✓ Official Cash Receipt Stamped
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-2">
                  Lahore Cantt Public High School
                </h3>
                <p className="text-xs text-slate-500">Over-The-Counter Cash Voucher (CRV)</p>
              </div>

              <div className="py-4 space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Receipt Voucher #:</span>
                  <span className="font-mono font-bold text-slate-900">{cashVoucherModal.voucherNo}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Challan #:</span>
                  <span className="font-mono text-slate-800">{cashVoucherModal.challanNo}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Student Name:</span>
                  <span className="font-bold text-slate-900">{cashVoucherModal.studentName} ({cashVoucherModal.admissionNo})</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Amount Received:</span>
                  <span className="font-mono font-bold text-emerald-700 text-sm">
                    {formatPKR(cashVoucherModal.amountPaisa)}
                  </span>
                </div>
                <div className="py-1">
                  <span className="text-slate-500">In Words:</span>
                  <p className="font-medium text-slate-800 italic mt-0.5">{cashVoucherModal.amountInWords}</p>
                </div>
                <div className="flex justify-between py-1 text-[11px] text-slate-400">
                  <span>Cashier: {cashVoucherModal.cashier}</span>
                  <span>{cashVoucherModal.date}</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center text-xs font-mono text-slate-600">
                Ledger Ref: <span className="font-bold text-indigo-600">GL-POSTED-1010-CASH</span>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
                >
                  🖨️ Print Slip
                </button>
                <button
                  onClick={() => setCashVoucherModal(null)}
                  className="flex-1 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* MODAL 3: SCREENSHOT PROOF INSPECTOR MODAL                   */}
        {/* ============================================================ */}
        {inspectProof && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Parent Deposit Screenshot Proof
                  </h3>
                  <p className="text-xs text-slate-500">
                    Challan: {inspectProof.challanNo} • {inspectProof.studentName}
                  </p>
                </div>
                <button
                  onClick={() => setInspectProof(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  ✕
                </button>
              </div>

              {/* Simulated High-Res Proof Slip */}
              <div className="my-4 p-4 bg-slate-900 text-white rounded-xl space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                  <span className="text-emerald-400 font-bold">{inspectProof.bankName}</span>
                  <span className="text-[10px] text-slate-400">TRANSFER RECEIPT</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Transaction ID:</span>
                  <span className="font-bold text-indigo-300">{inspectProof.referenceNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Depositor Name:</span>
                  <span>Tariq Mehmood</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Beneficiary:</span>
                  <span>Demo Cantt High School (Demo Bank Ltd)</span>
                </div>
                <div className="flex justify-between border-t border-slate-700 pt-2 text-sm font-bold">
                  <span className="text-slate-400">Amount Paid:</span>
                  <span className="text-emerald-400">{formatPKR(inspectProof.amountPaisa)}</span>
                </div>
                <div className="text-[10px] text-slate-400 text-right">
                  Status: PENDING MANUAL VERIFICATION • INTERNAL REF
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleVerify(inspectProof.id, false, 'Reference mismatch')}
                  className="flex-1 py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition"
                >
                  ✕ Reject Proof
                </button>
                <button
                  onClick={() => handleVerify(inspectProof.id, true)}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm"
                >
                  ✓ Approve & Post to Ledger
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
