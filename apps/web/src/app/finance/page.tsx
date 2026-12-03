'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

export default function FinanceDashboardPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [ledger, setLedger] = useState<any[]>([]);
  const [summary, setSummary] = useState({ totalCollected: 0, totalPending: 0, totalOverdue: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'INVOICES' | 'GENERATE' | 'LEDGER'>('INVOICES');
  const [feedback, setFeedback] = useState('');

  const [invForm, setInvForm] = useState({
    studentId: '',
    month: 'December 2026',
    feeType: 'Monthly Tuition',
    amount: '2500',
    dueDate: '2026-12-10',
    sendImmediateReminder: true,
  });

  const loadFinance = useCallback(async () => {
    setLoading(true);
    try {
      const [feeRes, ledgerRes] = await Promise.all([
        fetch('/api/fees', { cache: 'no-store' }),
        fetch('/api/finance/ledger', { cache: 'no-store' }),
      ]);
      const feeData = await feeRes.json();
      const ledgerData = await ledgerRes.json();
      if (feeData.success) {
        setInvoices(feeData.invoices || []);
        setStudents(feeData.students || []);
        if (feeData.summary) setSummary(feeData.summary);
        if (!invForm.studentId && feeData.students?.length > 0) {
          setInvForm((f) => ({ ...f, studentId: feeData.students[0].id }));
        }
      }
      if (ledgerData.success) {
        setLedger(ledgerData.data || []);
      }
    } finally {
      setLoading(false);
    }
  }, [invForm.studentId]);

  useEffect(() => {
    loadFinance();
  }, [loadFinance]);

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    const res = await fetch('/api/fees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invForm),
    });
    const data = await res.json();
    if (data.success) {
      setFeedback(`Invoice ${data.data.invoiceNumber} created!`);
      setActiveTab('INVOICES');
      await loadFinance();
    } else {
      setFeedback(data.error || 'Error creating invoice');
    }
  };

  const handleMarkPaid = async (invoiceId: string) => {
    const res = await fetch('/api/fees', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoiceId, action: 'MARK_PAID', paymentMode: 'UPI' }),
    });
    const data = await res.json();
    if (data.success) {
      setFeedback('Invoice marked Paid & Receipt sent on WhatsApp!');
      await loadFinance();
    }
  };

  const handleSendReminder = async (invoiceId: string) => {
    const res = await fetch('/api/fees', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoiceId, action: 'SEND_REMINDER' }),
    });
    const data = await res.json();
    if (data.success) {
      setFeedback(`WhatsApp fee reminder dispatched (${data.whatsappStatus})`);
    }
  };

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
              <span className="text-xs text-slate-500 font-medium">Fees &amp; Finance</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Fees Management, UPI Collection &amp; Ledger
            </h1>
          </div>

          <div className="flex gap-2">
            {(['INVOICES', 'GENERATE', 'LEDGER'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  activeTab === t
                    ? 'bg-[#5b45b2] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {t === 'INVOICES' ? 'All Invoices' : t === 'GENERATE' ? '+ Generate Invoice' : 'Income & Expenses'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs font-bold text-slate-500">TOTAL COLLECTED</div>
            <div className="text-2xl font-black text-emerald-600 mt-1">Rs.{summary.totalCollected.toLocaleString()}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs font-bold text-slate-500">PENDING FEES</div>
            <div className="text-2xl font-black text-amber-600 mt-1">Rs.{summary.totalPending.toLocaleString()}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs font-bold text-slate-500">OVERDUE FEES</div>
            <div className="text-2xl font-black text-rose-600 mt-1">Rs.{summary.totalOverdue.toLocaleString()}</div>
          </div>
        </div>

        {feedback && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            {feedback}
          </div>
        )}

        {activeTab === 'INVOICES' && (
          <div className="mt-6 bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
                  <th className="py-3 px-4 font-bold">Invoice #</th>
                  <th className="py-3 px-4 font-bold">Student</th>
                  <th className="py-3 px-4 font-bold">Month / Type</th>
                  <th className="py-3 px-4 font-bold">Amount</th>
                  <th className="py-3 px-4 font-bold">Due Date</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Loading invoices...
                    </td>
                  </tr>
                ) : (
                  invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono font-bold text-indigo-700 whitespace-nowrap">{inv.invoiceNumber}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {inv.studentName} <span className="text-slate-400 font-normal">({inv.className})</span>
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {inv.month} • {inv.feeType}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">Rs.{inv.amount}</td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{inv.dueDate}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            inv.status === 'Paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : inv.status === 'Overdue'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        {inv.status !== 'Paid' ? (
                          <>
                            <button
                              onClick={() => handleSendReminder(inv.id)}
                              className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700"
                            >
                              WhatsApp Remind
                            </button>
                            <button
                              onClick={() => handleMarkPaid(inv.id)}
                              className="px-2.5 py-1 rounded bg-indigo-600 text-white font-bold text-[11px] hover:bg-indigo-700"
                            >
                              Mark Paid
                            </button>
                            <Link
                              href={`/pay/${inv.id}`}
                              target="_blank"
                              className="px-2.5 py-1 rounded border border-slate-300 text-slate-700 font-bold text-[11px]"
                            >
                              UPI Link
                            </Link>
                          </>
                        ) : (
                          <a
                            href={`/api/fees/receipt?invoiceId=${encodeURIComponent(inv.id)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 rounded bg-slate-800 text-white font-bold text-[11px]"
                          >
                            Receipt PDF
                          </a>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'GENERATE' && (
          <form onSubmit={handleCreateInvoice} className="mt-6 bg-white p-6 rounded-xl border border-slate-200 max-w-lg space-y-4 text-xs">
            <h2 className="text-base font-bold text-slate-900">Generate Student Fee Invoice</h2>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Student</label>
              <select
                value={invForm.studentId}
                onChange={(e) => setInvForm({ ...invForm, studentId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.studentName} ({s.className} • Roll #{s.rollNo})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Month</label>
                <input
                  required
                  value={invForm.month}
                  onChange={(e) => setInvForm({ ...invForm, month: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Fee Type</label>
                <input
                  required
                  value={invForm.feeType}
                  onChange={(e) => setInvForm({ ...invForm, feeType: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Amount (Rs.)</label>
                <input
                  type="number"
                  required
                  value={invForm.amount}
                  onChange={(e) => setInvForm({ ...invForm, amount: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Due Date</label>
                <input
                  type="date"
                  required
                  value={invForm.dueDate}
                  onChange={(e) => setInvForm({ ...invForm, dueDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#5b45b2] text-white font-bold hover:bg-[#4527a0]"
            >
              Generate Invoice &amp; Send WhatsApp
            </button>
          </form>
        )}

        {activeTab === 'LEDGER' && (
          <div className="mt-6 bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
                  <th className="py-3 px-4 font-bold">Date</th>
                  <th className="py-3 px-4 font-bold">Type</th>
                  <th className="py-3 px-4 font-bold">Title</th>
                  <th className="py-3 px-4 font-bold">Category</th>
                  <th className="py-3 px-4 font-bold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledger.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3 px-4 text-slate-600">{tx.date}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          tx.type === 'INCOME' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">{tx.title}</td>
                    <td className="py-3 px-4 text-slate-600">{tx.category}</td>
                    <td className="py-3 px-4 text-right font-bold">Rs.{tx.amount}</td>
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
