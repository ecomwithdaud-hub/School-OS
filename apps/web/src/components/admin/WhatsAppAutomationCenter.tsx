'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MessageSquare,
  UserPlus,
  CreditCard,
  UserCheck,
  Award,
  Radio,
  Send,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Download,
  ExternalLink,
  RefreshCw,
  Search,
  Filter,
  DollarSign,
  Calendar,
  Clock,
  Sparkles,
  Phone,
  ShieldCheck,
  Check,
  X,
  Plus,
} from 'lucide-react';

export default function WhatsAppAutomationCenter() {
  const [activeTab, setActiveTab] = useState<'admissions' | 'fees' | 'attendance' | 'results' | 'broadcast' | 'logs'>('admissions');
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Module 1: Admissions state
  const [applications, setApplications] = useState<any[]>([]);
  const [admSearch, setAdmSearch] = useState('');
  const [admStatusFilter, setAdmStatusFilter] = useState('');

  // Module 2: Fees state
  const [feeInvoices, setFeeInvoices] = useState<any[]>([]);
  const [feeSummary, setFeeSummary] = useState({ totalCollected: 0, totalPending: 0, totalOverdue: 0, count: 0 });
  const [feeStudents, setFeeStudents] = useState<any[]>([]);
  const [showNewInvoiceModal, setShowNewInvoiceModal] = useState(false);
  const [newInvoiceData, setNewInvoiceData] = useState({
    studentId: '',
    month: 'December 2026',
    feeType: 'Monthly Tuition Fee',
    amount: 2500,
    dueDate: '2026-12-10',
    sendReminderNow: true,
  });

  // Module 3: Attendance state
  const [attClass, setAttClass] = useState('5-A');
  const [attDate, setAttDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [attRoster, setAttRoster] = useState<any[]>([]);
  const [attStats, setAttStats] = useState({ totalStudents: 0, presentCount: 0, absentCount: 0 });
  const [attHistory, setAttHistory] = useState<any[]>([]);
  const [viewHistoryMode, setViewHistoryMode] = useState(false);

  // Module 4: Results state
  const [resultsList, setResultsList] = useState<any[]>([]);
  const [selectedExam, setSelectedExam] = useState('Mid-Term Examination 2026');

  // Module 5: Broadcast state
  const [broadcastTitle, setBroadcastTitle] = useState('Winter Vacation Circular');
  const [broadcastMessage, setBroadcastMessage] = useState('Kal (29 Nov) school band rahega. Monday se classes normal hongi.');
  const [broadcastAudience, setBroadcastAudience] = useState<'ALL_PARENTS' | 'SPECIFIC_CLASS' | 'SPECIFIC_STUDENTS'>('ALL_PARENTS');
  const [broadcastClass, setBroadcastClass] = useState('5-A');
  const [noticesHistory, setNoticesHistory] = useState<any[]>([]);

  // WhatsApp Logs
  const [logs, setLogs] = useState<any[]>([]);
  const [whatsappStats, setWhatsappStats] = useState<any>({});
  const [testPhone, setTestPhone] = useState('+923001234567');
  const [testText, setTestText] = useState('Hello from Green Valley School WhatsApp Automation System!');

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Admissions
      const admRes = await fetch('/api/admission');
      const admData = await admRes.json();
      if (admData.success) setApplications(admData.applications || admData.data || []);

      // 2. Fees
      const feeRes = await fetch('/api/fees');
      const feeData = await feeRes.json();
      if (feeData.success) {
        setFeeInvoices(feeData.invoices || feeData.data || []);
        setFeeSummary(
          feeData.summary || {
            totalCollected: feeData.stats?.totalCollected || 0,
            totalPending: feeData.stats?.totalPending || 0,
            totalOverdue: feeData.stats?.totalOverdue || 0,
            count: feeData.stats?.totalInvoicesCount || 0,
          }
        );
        if (feeData.students?.length) {
          setFeeStudents(feeData.students);
          setNewInvoiceData((d) => (d.studentId ? d : { ...d, studentId: feeData.students[0].id }));
        }
      }

      // 3. Attendance
      const attRes = await fetch(`/api/attendance?class=${attClass}&date=${attDate}`);
      const attData = await attRes.json();
      if (attData.success) {
        setAttRoster(attData.roster || []);
        setAttStats({
          totalStudents: attData.totalStudents || 0,
          presentCount: attData.presentCount || 0,
          absentCount: attData.absentCount || 0,
        });
      }

      // Attendance history
      const histRes = await fetch(`/api/attendance?class=${attClass}&history=true`);
      const histData = await histRes.json();
      if (histData.success) setAttHistory(histData.studentStats || []);

      // 4. Results
      const resRes = await fetch('/api/results');
      const resData = await resRes.json();
      if (resData.success) setResultsList(resData.results || []);

      // 5. Notices
      const notRes = await fetch('/api/notices');
      const notData = await notRes.json();
      if (notData.success) setNoticesHistory(notData.notices || []);

      // 6. WhatsApp Logs
      const logRes = await fetch('/api/whatsapp');
      const logData = await logRes.json();
      if (logData.success) {
        setLogs(logData.logs || []);
        setWhatsappStats(logData.stats || {});
      }
    } catch (e: any) {
      console.error('Error fetching automation center data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [attClass, attDate]);

  const showBanner = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 6000);
  };

  // --- Actions ---

  // Module 1: Approve/Reject Application
  const handleUpdateApplication = async (applicationId: string, status: 'Approved' | 'Rejected') => {
    try {
      const res = await fetch('/api/admission', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId, status }),
      });
      const data = await res.json();
      if (data.success) {
        showBanner('success', data.message || `Application ${status}`);
        fetchData();
      } else {
        showBanner('error', data.error || 'Failed to update application');
      }
    } catch (e: any) {
      showBanner('error', e.message);
    }
  };

  // Module 2: Send Fee Reminder
  const handleSendReminder = async (invoiceId: string) => {
    try {
      const res = await fetch('/api/fees', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'SEND_REMINDER', invoiceId }),
      });
      const data = await res.json();
      if (data.success) {
        showBanner('success', data.message || 'WhatsApp fee reminder sent!');
        fetchData();
      } else {
        showBanner('error', data.error || 'Failed to send reminder');
      }
    } catch (e: any) {
      showBanner('error', e.message);
    }
  };

  // Module 2: Mark Paid & Send Receipt
  const handleMarkPaid = async (invoiceId: string) => {
    try {
      const res = await fetch('/api/fees', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'MARK_PAID', invoiceId, paymentMode: 'CASH' }),
      });
      const data = await res.json();
      if (data.success) {
        showBanner('success', data.message || 'Invoice marked Paid and WhatsApp receipt dispatched!');
        fetchData();
      } else {
        showBanner('error', data.error || 'Failed to mark paid');
      }
    } catch (e: any) {
      showBanner('error', e.message);
    }
  };

  // Module 2: Create New Invoice
  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInvoiceData),
      });
      const data = await res.json();
      if (data.success) {
        showBanner('success', data.message || 'Fee invoice generated successfully!');
        setShowNewInvoiceModal(false);
        fetchData();
      } else {
        showBanner('error', data.error || 'Failed to generate invoice');
      }
    } catch (e: any) {
      showBanner('error', e.message);
    }
  };

  // Module 3: Toggle Attendance & Save
  const handleToggleAttendance = (studentId: string, newStatus: 'Present' | 'Absent') => {
    setAttRoster((prev) =>
      prev.map((item) => (item.studentId === studentId ? { ...item, status: newStatus } : item))
    );
  };

  const handleSaveAttendance = async () => {
    try {
      const records = attRoster.map((r) => ({
        studentId: r.studentId,
        status: r.status,
      }));

      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: attDate,
          class: attClass,
          records,
          sendAlerts: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showBanner('success', data.message || 'Attendance saved and absent alerts sent!');
        fetchData();
      } else {
        showBanner('error', data.error || 'Failed to save attendance');
      }
    } catch (e: any) {
      showBanner('error', e.message);
    }
  };

  // Module 3: Trigger 10 AM Cron
  const handleTriggerAttendanceCron = async () => {
    try {
      const res = await fetch(`/api/cron/attendance?date=${attDate}`);
      const data = await res.json();
      if (data.success) {
        showBanner(
          'success',
          `Cron executed: ${data.result?.alertsSent || 0} absent alerts dispatched for ${attDate}`
        );
        fetchData();
      } else {
        showBanner('error', data.error || 'Cron execution failed');
      }
    } catch (e: any) {
      showBanner('error', e.message);
    }
  };

  // Module 4: Toggle Publish Results
  const handleTogglePublish = async (examName: string, isPublished: boolean) => {
    try {
      const res = await fetch('/api/results', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examName, isPublished }),
      });
      const data = await res.json();
      if (data.success) {
        showBanner('success', data.message || `Exam results ${isPublished ? 'published' : 'unpublished'}`);
        fetchData();
      } else {
        showBanner('error', data.error || 'Failed to toggle results publish state');
      }
    } catch (e: any) {
      showBanner('error', e.message);
    }
  };

  // Module 5: Send Broadcast
  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;

    try {
      const res = await fetch('/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: broadcastTitle,
          message: broadcastMessage,
          audience: broadcastAudience,
          targetClass: broadcastAudience === 'SPECIFIC_CLASS' ? broadcastClass : undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showBanner('success', data.message || 'Bulk WhatsApp broadcast sent!');
        fetchData();
      } else {
        showBanner('error', data.error || 'Failed to send broadcast');
      }
    } catch (e: any) {
      showBanner('error', e.message);
    }
  };

  // Send Direct Test WhatsApp
  const handleSendTestWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: testPhone, message: testText }),
      });
      const data = await res.json();
      if (data.success) {
        showBanner('success', `Test WhatsApp message ${data.result?.status} to ${testPhone}`);
        fetchData();
      } else {
        showBanner('error', data.error || 'Failed to send WhatsApp message');
      }
    } catch (e: any) {
      showBanner('error', e.message);
    }
  };

  // Filtered applications
  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      !admSearch ||
      app.studentName.toLowerCase().includes(admSearch.toLowerCase()) ||
      app.applicationNumber.toLowerCase().includes(admSearch.toLowerCase()) ||
      app.parentWhatsapp.includes(admSearch);
    const matchesStatus = !admStatusFilter || app.status === admStatusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-6">
      {/* Header Bar */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-500/20 text-emerald-300 rounded-lg border border-emerald-500/30">
              <MessageSquare className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-extrabold text-lg text-white flex items-center gap-2">
                Green Valley WhatsApp Automation Hub
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400 text-emerald-950 uppercase">
                  Active
                </span>
              </h3>
              <p className="text-xs text-emerald-200/80">
                Official automated office workflow engine • Admitting, Invoicing, Alerts & Broadcasts
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
        </div>
      </div>

      {/* Global Notification Banner */}
      {notification && (
        <div
          className={`p-3.5 text-xs font-semibold flex items-center justify-between transition-all ${
            notification.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-b border-emerald-200'
              : 'bg-red-50 text-red-900 border-b border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center border-b border-slate-200 bg-slate-50/70 overflow-x-auto text-xs font-bold text-slate-600">
        <button
          onClick={() => setActiveTab('admissions')}
          className={`px-4 py-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'admissions'
              ? 'border-emerald-600 text-emerald-800 bg-white font-extrabold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          <UserPlus className="w-4 h-4 text-emerald-600" />
          Module 1: Admissions ({applications.length})
        </button>

        <button
          onClick={() => setActiveTab('fees')}
          className={`px-4 py-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'fees'
              ? 'border-emerald-600 text-emerald-800 bg-white font-extrabold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          <CreditCard className="w-4 h-4 text-emerald-600" />
          Module 2: Fees & Payments ({feeInvoices.length})
        </button>

        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-4 py-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'attendance'
              ? 'border-emerald-600 text-emerald-800 bg-white font-extrabold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          <UserCheck className="w-4 h-4 text-emerald-600" />
          Module 3: Attendance Alerts
        </button>

        <button
          onClick={() => setActiveTab('results')}
          className={`px-4 py-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'results'
              ? 'border-emerald-600 text-emerald-800 bg-white font-extrabold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          <Award className="w-4 h-4 text-emerald-600" />
          Module 4: Results & Report Cards
        </button>

        <button
          onClick={() => setActiveTab('broadcast')}
          className={`px-4 py-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'broadcast'
              ? 'border-emerald-600 text-emerald-800 bg-white font-extrabold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          <Radio className="w-4 h-4 text-emerald-600" />
          Module 5: 1-Click Broadcast
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-3 border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            activeTab === 'logs'
              ? 'border-emerald-600 text-emerald-800 bg-white font-extrabold'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          <Send className="w-4 h-4 text-emerald-600" />
          Live WhatsApp Outbox ({logs.length})
        </button>
      </div>

      {/* Tab Contents */}
      <div className="p-5 sm:p-6">
        {/* ─────────────────────────────────────────────────────────────
            MODULE 1: ONLINE ADMISSIONS
        ─────────────────────────────────────────────────────────────── */}
        {activeTab === 'admissions' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h4 className="font-extrabold text-base text-slate-800">
                  Online Admission Applications
                </h4>
                <p className="text-xs text-slate-500">
                  Applicants automatically receive instant WhatsApp confirmation upon submit. Approving auto-converts to a student and sends welcome notification.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href="/admission"
                  target="_blank"
                  className="px-3 py-1.5 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Public Admission Form
                </Link>
              </div>
            </div>

            {/* Filter controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Search by student name, application no, or WhatsApp..."
                  value={admSearch}
                  onChange={(e) => setAdmSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>

              <select
                value={admStatusFilter}
                onChange={(e) => setAdmStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 bg-white"
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">App Number</th>
                    <th className="py-3 px-3">Student Name</th>
                    <th className="py-3 px-3">Class</th>
                    <th className="py-3 px-3">Parent Details</th>
                    <th className="py-3 px-3">Parent WhatsApp</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApps.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-slate-400">
                        No admission applications found.
                      </td>
                    </tr>
                  ) : (
                    filteredApps.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-3 font-mono font-bold text-slate-900">
                          {app.applicationNumber}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-900">
                          {app.studentName}
                          <span className="block text-[10px] text-slate-400 font-normal">
                            DOB: {app.dateOfBirth} • {app.gender}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-bold text-slate-700">{app.classApplying}</td>
                        <td className="py-3 px-3 text-slate-700">
                          {app.parentName}
                          <span className="block text-[10px] text-slate-400">{app.address}</span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="inline-flex items-center gap-1 font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold">
                            <Phone className="w-3 h-3 text-emerald-600" />
                            {app.parentWhatsapp}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              app.status === 'Approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : app.status === 'Rejected'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          {app.status === 'Pending' ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleUpdateApplication(app.id, 'Approved')}
                                className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-xs transition"
                              >
                                <Check className="w-3 h-3" /> Approve & Enroll
                              </button>
                              <button
                                onClick={() => handleUpdateApplication(app.id, 'Rejected')}
                                className="px-2 py-1 rounded bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 font-semibold text-[11px] transition"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">Processed</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            MODULE 2: FEES & PAYMENTS
        ─────────────────────────────────────────────────────────────── */}
        {activeTab === 'fees' && (
          <div className="space-y-5">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-purple-50 border border-purple-200">
                <span className="text-[11px] font-bold text-purple-700 uppercase">Total Collected</span>
                <p className="text-xl font-black text-purple-900 mt-0.5">Rs. {feeSummary.totalCollected.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <span className="text-[11px] font-bold text-amber-700 uppercase">Pending Invoices</span>
                <p className="text-xl font-black text-amber-900 mt-0.5">Rs. {feeSummary.totalPending.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-xl bg-red-50 border border-red-200">
                <span className="text-[11px] font-bold text-red-700 uppercase">Overdue Amount</span>
                <p className="text-xl font-black text-red-900 mt-0.5">Rs. {feeSummary.totalOverdue.toLocaleString()}</p>
              </div>
            </div>

            {/* Invoices Table Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div>
                <h4 className="font-extrabold text-base text-slate-800">Fee Invoices & Pay Links</h4>
                <p className="text-xs text-slate-500">
                  Auto sends WhatsApp reminders with a link to the fee pay page (JazzCash, Easypaisa, bank transfer).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowNewInvoiceModal(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
                >
                  <Plus className="w-4 h-4" /> Generate Invoice
                </button>
              </div>
            </div>

            {/* Invoices List */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">Invoice #</th>
                    <th className="py-3 px-3">Student & Class</th>
                    <th className="py-3 px-3">Month / Fee</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3">Due Date</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {feeInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">{inv.invoiceNumber}</td>
                      <td className="py-3 px-3 font-semibold text-slate-900">
                        {inv.studentName}
                        <span className="block text-[10px] text-slate-400 font-normal">
                          Class {inv.class} • Roll #{inv.rollNo} • Parent: {inv.parentName}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        {inv.month}
                        <span className="block text-[10px] text-slate-400">{inv.feeType}</span>
                      </td>
                      <td className="py-3 px-3 font-black text-slate-900">Rs. {inv.amount}</td>
                      <td className="py-3 px-3 text-slate-600">{inv.dueDate}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            inv.status === 'Paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : inv.status === 'Overdue'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {inv.status === 'Pending' || inv.status === 'Overdue' ? (
                            <>
                              <button
                                onClick={() => handleSendReminder(inv.id)}
                                className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] flex items-center gap-1 transition"
                                title="Send WhatsApp reminder with Pay Link"
                              >
                                <MessageSquare className="w-3 h-3 text-emerald-600" /> WhatsApp Reminder
                              </button>
                              <Link
                                href={`/pay/${inv.id}`}
                                target="_blank"
                                className="px-2 py-1 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] flex items-center gap-1"
                              >
                                <ExternalLink className="w-3 h-3" /> Pay Page
                              </Link>
                              <button
                                onClick={() => handleMarkPaid(inv.id)}
                                className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-xs transition"
                              >
                                <Check className="w-3 h-3" /> Mark Paid
                              </button>
                            </>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                                {inv.receiptNumber || 'PAID'}
                              </span>
                              <a
                                href={`/api/fees/receipt?invoiceId=${inv.id}&format=pdf`}
                                download
                                className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] flex items-center gap-1"
                              >
                                <Download className="w-3 h-3" /> Receipt PDF
                              </a>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* New Invoice Modal */}
            {showNewInvoiceModal && (
              <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h5 className="font-extrabold text-sm text-slate-900">Generate Student Fee Invoice</h5>
                    <button onClick={() => setShowNewInvoiceModal(false)} className="text-slate-400 hover:text-slate-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleCreateInvoice} className="space-y-3 mt-4 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Select Student</label>
                      <select
                        value={newInvoiceData.studentId}
                        onChange={(e) => setNewInvoiceData({ ...newInvoiceData, studentId: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      >
                        {feeStudents.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.studentName} ({s.className}, Roll {s.rollNo})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-600 mb-1">Fee Month</label>
                        <input
                          type="text"
                          value={newInvoiceData.month}
                          onChange={(e) => setNewInvoiceData({ ...newInvoiceData, month: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-600 mb-1">Fee Type</label>
                        <input
                          type="text"
                          value={newInvoiceData.feeType}
                          onChange={(e) => setNewInvoiceData({ ...newInvoiceData, feeType: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-600 mb-1">Amount (Rs.)</label>
                        <input
                          type="number"
                          value={newInvoiceData.amount}
                          onChange={(e) => setNewInvoiceData({ ...newInvoiceData, amount: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-600 mb-1">Due Date</label>
                        <input
                          type="date"
                          value={newInvoiceData.dueDate}
                          onChange={(e) => setNewInvoiceData({ ...newInvoiceData, dueDate: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="checkbox"
                        id="sendReminder"
                        checked={newInvoiceData.sendReminderNow}
                        onChange={(e) => setNewInvoiceData({ ...newInvoiceData, sendReminderNow: e.target.checked })}
                        className="rounded text-emerald-600"
                      />
                      <label htmlFor="sendReminder" className="text-slate-700 font-medium">
                        Immediately send WhatsApp reminder with Pay Link
                      </label>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3">
                      <button
                        type="button"
                        onClick={() => setShowNewInvoiceModal(false)}
                        className="px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700"
                      >
                        Create Invoice
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            MODULE 3: ATTENDANCE & AUTO ABSENT ALERTS
        ─────────────────────────────────────────────────────────────── */}
        {activeTab === 'attendance' && (
          <div className="space-y-4">
            {/* Class & Date Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Select Class</label>
                  <select
                    value={attClass}
                    onChange={(e) => setAttClass(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 bg-white"
                  >
                    <option value="5-A">Class 5-A (5 Students)</option>
                    <option value="5-B">Class 5-B</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Attendance Date</label>
                  <input
                    type="date"
                    value={attDate}
                    onChange={(e) => setAttDate(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800"
                  />
                </div>

                <div className="pt-4">
                  <button
                    onClick={() => setViewHistoryMode(!viewHistoryMode)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {viewHistoryMode ? 'Show Daily Roster' : 'Show Attendance % History'}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleTriggerAttendanceCron}
                  className="px-3 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs flex items-center gap-1.5 transition"
                  title="Simulate 10:00 AM Cron Alert Dispatcher"
                >
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  Run 10:00 AM Cron Scheduler
                </button>

                <button
                  onClick={handleSaveAttendance}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Save & Send WhatsApp Alerts
                </button>
              </div>
            </div>

            {/* Attendance View: Daily Roster vs History */}
            {!viewHistoryMode ? (
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                  <span>
                    Roster for <span className="font-bold text-slate-900">{attClass}</span> on{' '}
                    <span className="font-bold text-slate-900">{attDate}</span>
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-emerald-700 font-bold">
                      Present: {attRoster.filter((r) => r.status === 'Present').length}
                    </span>
                    <span className="text-red-700 font-bold">
                      Absent: {attRoster.filter((r) => r.status === 'Absent').length}
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-3">Roll No</th>
                        <th className="py-3 px-3">Student Name</th>
                        <th className="py-3 px-3">Parent Name</th>
                        <th className="py-3 px-3">Parent WhatsApp</th>
                        <th className="py-3 px-3 text-center">Status Toggle</th>
                        <th className="py-3 px-3 text-right">Alert Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {attRoster.map((st) => (
                        <tr key={st.studentId} className="hover:bg-slate-50/70 transition">
                          <td className="py-3 px-3 font-mono font-bold text-slate-900">#{st.rollNo}</td>
                          <td className="py-3 px-3 font-semibold text-slate-900">{st.studentName}</td>
                          <td className="py-3 px-3 text-slate-700">{st.parentName}</td>
                          <td className="py-3 px-3 font-mono text-emerald-700">{st.parentWhatsapp}</td>
                          <td className="py-3 px-3 text-center">
                            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-100">
                              <button
                                onClick={() => handleToggleAttendance(st.studentId, 'Present')}
                                className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                                  st.status === 'Present'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                Present
                              </button>
                              <button
                                onClick={() => handleToggleAttendance(st.studentId, 'Absent')}
                                className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                                  st.status === 'Absent'
                                    ? 'bg-red-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                Absent
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right">
                            {st.status === 'Absent' ? (
                              st.alertSent ? (
                                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> WhatsApp Sent
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-semibold">
                                  <Clock className="w-3.5 h-3.5" /> Pending Save
                                </span>
                              )
                            ) : (
                              <span className="text-[11px] text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* Attendance History Table */
              <div>
                <h5 className="font-extrabold text-sm text-slate-800 mb-2">Student Attendance History (%)</h5>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-3">Roll</th>
                        <th className="py-3 px-3">Student Name</th>
                        <th className="py-3 px-3">Total Days</th>
                        <th className="py-3 px-3">Present</th>
                        <th className="py-3 px-3">Absent</th>
                        <th className="py-3 px-3">Attendance %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {attHistory.map((h) => (
                        <tr key={h.studentId}>
                          <td className="py-3 px-3 font-mono font-bold">#{h.rollNo}</td>
                          <td className="py-3 px-3 font-semibold">{h.studentName}</td>
                          <td className="py-3 px-3">{h.totalDays}</td>
                          <td className="py-3 px-3 font-bold text-emerald-700">{h.presentDays}</td>
                          <td className="py-3 px-3 font-bold text-red-600">{h.absentDays}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`font-black text-xs px-2 py-0.5 rounded-full ${
                                h.percentage >= 75
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {h.percentage}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            MODULE 4: RESULTS & REPORT CARDS
        ─────────────────────────────────────────────────────────────── */}
        {activeTab === 'results' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h4 className="font-extrabold text-base text-slate-800">
                  Examination Results & Report Card Management
                </h4>
                <p className="text-xs text-slate-500">
                  Manage student marks and publish results to the public Student Result Portal. Parents can view and download official Report Card PDFs.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href="/results"
                  target="_blank"
                  className="px-3 py-1.5 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Public Result Portal
                </Link>

                <button
                  onClick={() => handleTogglePublish(selectedExam, true)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                >
                  Publish All
                </button>
                <button
                  onClick={() => handleTogglePublish(selectedExam, false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                >
                  Unpublish
                </button>
              </div>
            </div>

            {/* Results Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">Roll No</th>
                    <th className="py-3 px-3">Student Name</th>
                    <th className="py-3 px-3">Class</th>
                    <th className="py-3 px-3">Total Marks</th>
                    <th className="py-3 px-3">Percentage</th>
                    <th className="py-3 px-3">Grade</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Published</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {resultsList.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">#{res.rollNo}</td>
                      <td className="py-3 px-3 font-semibold text-slate-900">{res.studentName}</td>
                      <td className="py-3 px-3 font-bold text-slate-700">{res.class}</td>
                      <td className="py-3 px-3 font-bold text-slate-800">
                        {res.totalMarksObtained} / {res.totalMaxMarks}
                      </td>
                      <td className="py-3 px-3 font-black text-emerald-700">{res.percentage}%</td>
                      <td className="py-3 px-3 font-black text-teal-800">{res.grade}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            res.resultStatus === 'PASS'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {res.resultStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            res.isPublished
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {res.isPublished ? 'PUBLISHED' : 'DRAFT'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`/api/results/report-card?resultId=${res.id}&format=html`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2 py-1 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" /> View Slip
                          </a>
                          <a
                            href={`/api/results/report-card?resultId=${res.id}&format=pdf`}
                            download
                            className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 transition"
                          >
                            <Download className="w-3 h-3" /> PDF
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            MODULE 5: BULK BROADCAST
        ─────────────────────────────────────────────────────────────── */}
        {activeTab === 'broadcast' && (
          <div className="space-y-5">
            <div>
              <h4 className="font-extrabold text-base text-slate-800">
                1-Click Bulk WhatsApp Circular & Broadcast
              </h4>
              <p className="text-xs text-slate-500">
                Instantly notify parents about emergency closures, school events, or exam schedules via official WhatsApp.
              </p>
            </div>

            <form onSubmit={handleSendBroadcast} className="bg-slate-50/70 rounded-xl p-5 border border-slate-200 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Notice Title *</label>
                  <input
                    type="text"
                    required
                    value={broadcastTitle}
                    onChange={(e) => setBroadcastTitle(e.target.value)}
                    placeholder="e.g. Winter Vacation Notice"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Audience</label>
                  <div className="flex items-center gap-2">
                    <select
                      value={broadcastAudience}
                      onChange={(e) => setBroadcastAudience(e.target.value as any)}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                    >
                      <option value="ALL_PARENTS">All Registered Parents (Campus-Wide)</option>
                      <option value="SPECIFIC_CLASS">Specific Class Only</option>
                    </select>

                    {broadcastAudience === 'SPECIFIC_CLASS' && (
                      <select
                        value={broadcastClass}
                        onChange={(e) => setBroadcastClass(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                      >
                        <option value="5-A">Class 5-A</option>
                      </select>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Message Content *</label>
                <textarea
                  required
                  rows={3}
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  placeholder="Type official notice message here..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Prefix <span className="font-mono text-emerald-700">"NOTICE: "</span> and signature{' '}
                  <span className="font-mono text-emerald-700">" - Green Valley School"</span> will be attached automatically.
                </p>
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20 transition"
                >
                  <Send className="w-4 h-4" />
                  Dispatch 1-Click WhatsApp Broadcast
                </button>
              </div>
            </form>

            {/* Broadcast History */}
            <div>
              <h5 className="font-extrabold text-sm text-slate-800 mb-2">Broadcast History</h5>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-3">Title</th>
                      <th className="py-3 px-3">Message Preview</th>
                      <th className="py-3 px-3">Audience</th>
                      <th className="py-3 px-3 text-center">Recipients</th>
                      <th className="py-3 px-3 text-center">Status</th>
                      <th className="py-3 px-3 text-right">Date & Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {noticesHistory.map((not) => (
                      <tr key={not.id}>
                        <td className="py-3 px-3 font-bold text-slate-900">{not.title}</td>
                        <td className="py-3 px-3 text-slate-600 max-w-xs truncate">{not.message}</td>
                        <td className="py-3 px-3 font-semibold text-slate-700">{not.audience}</td>
                        <td className="py-3 px-3 text-center font-bold text-emerald-700">
                          {not.sentCount} / {not.totalRecipients}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {not.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right text-slate-400 font-mono text-[11px]">
                          {new Date(not.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            MODULE: LIVE WHATSAPP OUTBOX & DIRECT TEST
        ─────────────────────────────────────────────────────────────── */}
        {activeTab === 'logs' && (
          <div className="space-y-5">
            {/* Meta WhatsApp Credential Status */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-bold text-slate-700 block">WhatsApp Cloud API Gateway Status</span>
                <span className="text-slate-500">
                  {whatsappStats.isLiveConfigured
                    ? 'Meta Credentials Active. Real WhatsApp messages are delivered to recipient handsets.'
                    : 'Sandbox Simulator Mode Active. Messages are logged and verified with 100% template adherence.'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-full font-bold text-[11px] bg-emerald-100 text-emerald-800">
                  Total Dispatched: {whatsappStats.total || logs.length}
                </span>
              </div>
            </div>

            {/* Test WhatsApp Messenger */}
            <form onSubmit={handleSendTestWhatsApp} className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-3">
              <h5 className="font-extrabold text-xs text-emerald-950 flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5 text-emerald-600" />
                Test Live WhatsApp Dispatch
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Recipient Phone (+E.164)</label>
                  <input
                    type="text"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Message</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={testText}
                      onChange={(e) => setTestText(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-900"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition"
                    >
                      <Send className="w-3.5 h-3.5" /> Send
                    </button>
                  </div>
                </div>
              </div>
            </form>

            {/* Logs Table */}
            <div>
              <h5 className="font-extrabold text-sm text-slate-800 mb-2">Real-Time Outbox Activity Feed</h5>
              <div className="overflow-x-auto rounded-xl border border-slate-200 max-h-[450px]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200 sticky top-0">
                    <tr>
                      <th className="py-2.5 px-3">Time</th>
                      <th className="py-2.5 px-3">Recipient</th>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Message Content</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {logs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-400">
                          No messages in outbox yet.
                        </td>
                      </tr>
                    ) : (
                      logs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/70 transition">
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                            {log.recipientName || 'Parent'}
                            <span className="block font-mono text-[10px] text-emerald-700">
                              {log.recipientPhone}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[10px] uppercase text-slate-500">
                            {log.messageType}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 max-w-md font-sans">
                            {log.content}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                log.status === 'SENT'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : log.status === 'SIMULATED'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
