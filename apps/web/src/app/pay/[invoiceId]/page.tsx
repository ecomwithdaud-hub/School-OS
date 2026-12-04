'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  AlertCircle,
  Download,
  ShieldCheck,
  Smartphone,
  Landmark,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import { formatPkr, type PaymentMethod, type PaymentOption } from '@/lib/payments';

const METHOD_META: Record<PaymentMethod, { icon: typeof Smartphone; color: string; ring: string }> = {
  JAZZCASH: { icon: Smartphone, color: 'text-rose-700 bg-rose-50 border-rose-200', ring: 'ring-rose-600 border-rose-600' },
  EASYPAISA: { icon: Smartphone, color: 'text-emerald-700 bg-emerald-50 border-emerald-200', ring: 'ring-emerald-600 border-emerald-600' },
  BANK_TRANSFER: { icon: Landmark, color: 'text-indigo-700 bg-indigo-50 border-indigo-200', ring: 'ring-indigo-600 border-indigo-600' },
  CASH: { icon: CreditCard, color: 'text-slate-700 bg-slate-50 border-slate-200', ring: 'ring-slate-600 border-slate-600' },
};

export default function PublicFeePaymentPage({ params }: { params: { invoiceId: string } }) {
  const [invoice, setInvoice] = useState<any | null>(null);
  const [methods, setMethods] = useState<PaymentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('JAZZCASH');
  const [transactionRef, setTransactionRef] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [invRes, cfgRes] = await Promise.all([
          fetch(`/api/fees/pay?invoiceId=${encodeURIComponent(params.invoiceId)}`),
          fetch('/api/payments/config'),
        ]);
        const json = await invRes.json();
        if (!invRes.ok || !json.success) {
          throw new Error(json.error || 'Invoice not found.');
        }
        setInvoice(json.data);
        if (json.data.status === 'Paid') {
          setPaymentSuccess(true);
          setReceiptUrl(`/api/fees/receipt?invoiceId=${json.data.id}`);
        }
        const cfg = await cfgRes.json();
        if (cfg?.success && Array.isArray(cfg.data?.methods)) {
          setMethods(cfg.data.methods);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.invoiceId]);

  const selected = methods.find((m) => m.id === selectedMethod);
  const canVerify = !!selected?.configured;

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // Clipboard unavailable; the details stay visible to copy by hand.
    }
  };

  const handleVerifyPayment = async () => {
    if (!invoice || !canVerify) return;
    setPaying(true);
    try {
      const res = await fetch('/api/fees/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceId: invoice.id,
          paymentMode: selectedMethod,
          transactionRef: transactionRef.trim() || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Payment verification failed.');
      }

      setInvoice(json.data);
      setPaymentSuccess(true);
      setReceiptUrl(json.receiptDownloadUrl || `/api/fees/receipt?invoiceId=${json.data.id}`);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-bold text-slate-600">Loading Fee Invoice...</p>
        </div>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-red-200 p-8 text-center">
          <div className="text-4xl mb-3">⚠️</div>
          <h2 className="text-lg font-bold text-slate-800">Fee Invoice Not Found</h2>
          <p className="text-xs text-slate-500 mt-2">{error || 'Please verify the link sent on WhatsApp.'}</p>
          <Link
            href="/"
            className="mt-6 inline-block text-xs font-bold bg-emerald-700 text-white px-5 py-2.5 rounded-lg shadow-sm"
          >
            Go to School Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between font-sans">
      {/* Top Header */}
      <header className="bg-emerald-900 text-white py-4 px-4 shadow-sm">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏫</span>
            <div>
              <h1 className="text-sm font-bold tracking-tight">Green Valley School</h1>
              <p className="text-[10px] text-emerald-300">Official Fee Payment</p>
            </div>
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-800/80 border border-emerald-700 text-[10px] text-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Secure 256-bit</span>
          </div>
        </div>
      </header>

      {/* Main Payment Card */}
      <main className="max-w-md w-full mx-auto p-4 flex-1 flex flex-col justify-center">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/90 overflow-hidden">
          {/* Card Top Banner */}
          <div className="bg-gradient-to-r from-emerald-800 to-teal-900 p-6 text-white text-center">
            <span className="text-xs uppercase tracking-wider text-emerald-300 font-bold block mb-1">
              Fee Invoice • {invoice.month}
            </span>
            <div className="text-3xl font-black mt-1">{formatPkr(invoice.amount)}</div>
            <div className="text-xs text-emerald-200 mt-1">{invoice.feeType}</div>
          </div>

          {/* Student Particulars */}
          <div className="p-6 space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Student Name:</span>
                <span className="font-bold text-slate-800">{invoice.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Class & Section:</span>
                <span className="font-bold text-slate-800">{invoice.class}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Roll Number:</span>
                <span className="font-bold text-slate-800">{invoice.rollNo || '101'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Invoice Number:</span>
                <span className="font-mono font-bold text-slate-700">{invoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Due Date:</span>
                <span className="font-bold text-slate-800">{invoice.dueDate}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                <span className="text-slate-500 font-bold">Payment Status:</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-bold text-xs ${
                    paymentSuccess || invoice.status === 'Paid'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {paymentSuccess || invoice.status === 'Paid' ? '● PAID' : '● PENDING'}
                </span>
              </div>
            </div>

            {!paymentSuccess ? (
              <div className="space-y-4">
                {/* 1. Choose a payment method */}
                <div>
                  <p className="text-xs font-bold text-slate-700 mb-2">Pay with JazzCash, Easypaisa or bank transfer</p>
                  <div className="grid grid-cols-3 gap-2">
                    {methods.map((m) => {
                      const meta = METHOD_META[m.id];
                      const Icon = meta.icon;
                      const active = selectedMethod === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSelectedMethod(m.id)}
                          className={`py-3 px-1 rounded-xl border text-center transition ${
                            active ? `${meta.ring} ring-2 bg-white` : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <Icon className={`w-5 h-5 mx-auto ${active ? '' : 'text-slate-500'}`} />
                          <span className="block text-[11px] font-bold text-slate-800 mt-1">{m.label}</span>
                          <span className="block text-[9px] text-slate-400 mt-0.5">
                            {m.configured ? 'Ready' : 'Not set up'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Account details for the chosen method */}
                {selected && (
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
                    <p className="font-bold text-slate-800">{selected.label}</p>
                    <p className="text-slate-500">{selected.hint}</p>
                    {selected.configured ? (
                      <div className="space-y-2 pt-1">
                        {selected.bankName && (
                          <div className="flex justify-between">
                            <span className="text-slate-500">Bank:</span>
                            <span className="font-bold text-slate-800">{selected.bankName}</span>
                          </div>
                        )}
                        {selected.accountTitle && (
                          <div className="flex justify-between">
                            <span className="text-slate-500">Account Title:</span>
                            <span className="font-bold text-slate-800">{selected.accountTitle}</span>
                          </div>
                        )}
                        {selected.accountNumber && (
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-slate-500">Account Number:</span>
                            <span className="font-mono font-bold text-slate-800 break-all">{selected.accountNumber}</span>
                            <button
                              type="button"
                              onClick={() => copyText(`${selected.id}-number`, selected.accountNumber)}
                              className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 font-bold text-[10px] hover:bg-slate-100"
                            >
                              {copied === `${selected.id}-number` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              {copied === `${selected.id}-number` ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                        )}
                        {selected.iban && (
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-slate-500">IBAN:</span>
                            <span className="font-mono font-bold text-slate-800 break-all">{selected.iban}</span>
                            <button
                              type="button"
                              onClick={() => copyText(`${selected.id}-iban`, selected.iban)}
                              className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 font-bold text-[10px] hover:bg-slate-100"
                            >
                              {copied === `${selected.id}-iban` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              {copied === `${selected.id}-iban` ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                        )}
                        <div className="flex justify-between pt-1 border-t border-slate-200">
                          <span className="text-slate-500">Amount to send:</span>
                          <span className="font-black text-slate-900">{formatPkr(invoice.amount)}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <p>
                          {selected.label} payments are not configured yet. Please pay at the school office or contact
                          the school for the account details.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. Transaction reference */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Transaction ID / Reference <span className="font-normal text-slate-400">(from your wallet or bank app, optional)</span>
                  </label>
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder="e.g. 1234567890"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-mono"
                  />
                </div>

                {/* 4. Confirm */}
                <button
                  onClick={handleVerifyPayment}
                  disabled={paying || !canVerify}
                  className="w-full py-2.5 px-4 rounded-xl border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {paying ? 'Verifying...' : '✓ I Have Completed Payment (Verify & Generate Receipt)'}
                </button>
                <p className="text-center text-[11px] text-slate-500">
                  The school office verifies every payment against its JazzCash, Easypaisa and bank records.
                </p>
              </div>
            ) : (
              /* Success / Receipt Available View */
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3 animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center text-2xl font-bold shadow-sm">
                  ✓
                </div>
                <h3 className="text-base font-bold text-emerald-950">Payment Confirmed!</h3>
                <p className="text-xs text-emerald-800">
                  Thank you! Receipt <strong>{invoice.receiptNumber || 'REC-2026-0042'}</strong> has been generated and
                  dispatched to your WhatsApp number ({invoice.parentWhatsapp}).
                </p>

                <div className="pt-2 flex flex-col gap-2">
                  <a
                    href={`/api/fees/receipt?invoiceId=${invoice.id}&format=pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-700 text-white font-bold text-xs shadow-xs hover:bg-emerald-800 transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Receipt PDF</span>
                  </a>

                  <a
                    href={`/api/fees/receipt?invoiceId=${invoice.id}&format=html`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-slate-300 bg-white text-slate-700 font-medium text-xs hover:bg-slate-50 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                    <span>View / Print Receipt in Browser</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-[11px] text-slate-500 border-t border-slate-200 bg-white">
        Green Valley School • Automated Fee Collection & WhatsApp Notification System
      </footer>
    </div>
  );
}
