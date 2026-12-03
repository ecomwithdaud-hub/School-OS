'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Download,
  ArrowRight,
  ShieldCheck,
  Building,
  Smartphone,
  ExternalLink,
} from 'lucide-react';

export default function PublicUpiPaymentPage({ params }: { params: { invoiceId: string } }) {
  const [invoice, setInvoice] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);

  useEffect(() => {
    async function loadInvoice() {
      try {
        setLoading(true);
        const res = await fetch(`/api/fees/pay?invoiceId=${encodeURIComponent(params.invoiceId)}`);
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || 'Invoice not found.');
        }
        setInvoice(json.data);
        if (json.data.status === 'Paid') {
          setPaymentSuccess(true);
          setReceiptUrl(`/api/fees/receipt?invoiceId=${json.data.id}`);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadInvoice();
  }, [params.invoiceId]);

  const handlePayViaUpi = () => {
    if (!invoice) return;
    const upiDeepLink = `upi://pay?pa=greenvalleyschool@upi&pn=Green%20Valley%20School&am=${invoice.amount}&cu=INR&tn=Fee_${invoice.invoiceNumber}`;
    // Trigger deep link on mobile devices
    window.location.href = upiDeepLink;
  };

  const handleVerifyPayment = async () => {
    if (!invoice) return;
    setPaying(true);
    try {
      const res = await fetch('/api/fees/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceId: invoice.id,
          transactionRef: `UPI/UTR/${Date.now().toString().slice(-8)}`,
          paymentMethod: 'UPI',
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

  const upiDeepLink = `upi://pay?pa=greenvalleyschool@upi&pn=Green%20Valley%20School&am=${invoice.amount}&cu=INR&tn=Fee_${invoice.invoiceNumber}`;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between font-sans">
      {/* Top Header */}
      <header className="bg-emerald-900 text-white py-4 px-4 shadow-sm">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏫</span>
            <div>
              <h1 className="text-sm font-bold tracking-tight">Green Valley School</h1>
              <p className="text-[10px] text-emerald-300">Official UPI Payment Gateway</p>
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
            <div className="text-3xl font-black mt-1">₹{Number(invoice.amount).toLocaleString('en-IN')}.00</div>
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
                {/* 1. Mobile Pay Button */}
                <button
                  onClick={handlePayViaUpi}
                  className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm shadow-md transition active:scale-[0.99]"
                >
                  <Smartphone className="w-5 h-5" />
                  <span>Pay ₹{Number(invoice.amount).toLocaleString('en-IN')} via UPI App</span>
                </button>

                {/* UPI App Icons Info */}
                <div className="text-center text-[11px] text-slate-500">
                  Supports Google Pay, PhonePe, Paytm, BHIM, and all UPI apps.
                </div>

                {/* UPI QR Display Placeholder */}
                <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 text-center">
                  <div className="w-32 h-32 mx-auto bg-white p-2 rounded-lg border border-slate-200 shadow-xs flex items-center justify-center">
                    <QrCode className="w-24 h-24 text-slate-800" />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2 font-mono break-all">
                    VPA: <strong>greenvalleyschool@upi</strong>
                  </p>
                </div>

                {/* Manual Verify / Simulate Button */}
                <button
                  onClick={handleVerifyPayment}
                  disabled={paying}
                  className="w-full py-2.5 px-4 rounded-xl border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs transition"
                >
                  {paying ? 'Verifying with Bank...' : '✓ I Have Completed Payment (Verify & Generate Receipt)'}
                </button>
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
