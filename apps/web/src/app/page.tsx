'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import WhatsAppAutomationCenter from '@/components/admin/WhatsAppAutomationCenter';
import {
  Search,
  Bell,
  Calendar,
  CheckCircle2,
  MessageCircle,
  Menu,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  CreditCard,
  Users,
  Grid,
  DollarSign,
  UserCheck,
  CalendarDays,
  FileText,
  BookOpen,
  GraduationCap,
  Briefcase,
  Video,
  Download,
  BookMarked,
  Package,
  Award,
  BarChart3,
  Settings,
  ArrowRight,
  Clock,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedMenu, setExpandedMenu] = useState<string | null>('Attendance');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeView, setActiveView] = useState<'automation' | 'kpis'>('automation');

  const sidebarItems = [
    { name: 'WhatsApp Automation', icon: MessageCircle, href: '/' },
    { name: 'Online Admissions', icon: Briefcase, href: '/admission' },
    { name: 'Student Results Portal', icon: Award, href: '/results' },
    { name: 'UPI Fee Portal', icon: CreditCard, href: '/pay/inv-gvs-001' },
    { name: 'Front Office', icon: Briefcase, href: '/admissions' },
    { name: 'Student', icon: Users, href: '/students' },
    { name: 'Fees Collection', icon: CreditCard, href: '/finance' },
    { name: 'Income', icon: DollarSign, href: '/finance' },
    { name: 'Expenses', icon: DollarSign, href: '/finance' },
    {
      name: 'Attendance',
      icon: UserCheck,
      href: '/attendance',
      subItems: [
        { name: 'Student Attendance', href: '/attendance' },
        { name: 'Attendance By Date', href: '/attendance' },
        { name: 'Approve Leave', href: '/attendance' },
      ],
    },
    { name: 'Examinations', icon: FileText, href: '/academics' },
    { name: 'Online Examinations', icon: FileText, href: '/academics' },
    { name: 'Lesson Plan', icon: BookOpen, href: '/academics' },
    { name: 'Academics', icon: GraduationCap, href: '/academics' },
    { name: 'Human Resource', icon: Briefcase, href: '/hr' },
    { name: 'Communicate', icon: MessageCircle, href: '/chat' },
    { name: 'Zoom Live Classes', icon: Video, href: '/academics' },
    { name: 'Gmeet', icon: Video, href: '/academics' },
    { name: 'Download Center', icon: Download, href: '/public' },
    { name: 'Homework', icon: BookOpen, href: '/academics' },
    { name: 'Library', icon: BookMarked, href: '/library' },
    { name: 'Inventory', icon: Package, href: '/inventory' },
    { name: 'Certificate', icon: Award, href: '/compliance' },
    { name: 'Alumni', icon: Award, href: '/alumni' },
    { name: 'Reports', icon: BarChart3, href: '/compliance' },
    { name: 'System Settings', icon: Settings, href: '/rules' },
  ];

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex flex-col font-sans text-slate-800">
      {/* ─────────────────────────────────────────────────────────────
          1. TOP NAVIGATION BAR (Crimson Red #b71c1c / #c62828)
      ─────────────────────────────────────────────────────────────── */}
      <header className="bg-[#b71c1c] text-white h-14 flex items-center justify-between px-3 sm:px-4 shadow-md sticky top-0 z-50">
        {/* Left: Brand Badge & Hamburger & Title */}
        <div className="flex items-center gap-3">
          {/* Brand Badge */}
          <Link
            href="/"
            className="flex items-center gap-1.5 bg-white text-[#b71c1c] px-2.5 py-1 rounded-md font-black text-xs tracking-wider shadow-sm hover:bg-slate-100 transition"
          >
            <span className="text-base">🎓</span>
            <span className="uppercase">SMART SCHOOLS</span>
          </Link>

          {/* Hamburger Menu Toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded hover:bg-red-900/50 transition text-white"
            title="Toggle Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* School Name Label */}
          <span className="font-semibold text-sm sm:text-base hidden sm:inline-block">
            Smart...
          </span>
        </div>

        {/* Center: Search By Student Name */}
        <div className="flex-1 max-w-xs sm:max-w-md mx-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search By Student Name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8 pl-3 pr-8 rounded-full bg-white text-slate-800 placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-red-300 shadow-inner"
            />
            <button className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600">
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Quick Action Icons */}
        <div className="flex items-center gap-2 sm:gap-3 text-white">
          {/* Language Flag (US) */}
          <button
            title="Language: English"
            className="flex items-center text-xs font-bold px-1.5 py-1 rounded hover:bg-red-900/40 transition"
          >
            <span className="text-sm">🇺🇸</span>
          </button>

          {/* Academic Calendar */}
          <Link
            href="/timetable"
            title="Academic Calendar"
            className="p-1.5 rounded hover:bg-red-900/40 transition"
          >
            <Calendar className="w-4 h-4" />
          </Link>

          {/* Attendance Checkmark */}
          <Link
            href="/attendance"
            title="Roll Call Attendance"
            className="p-1.5 rounded hover:bg-red-900/40 transition"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          </Link>

          {/* WhatsApp Direct */}
          <a
            href="https://wa.me/"
            target="_blank"
            rel="noopener noreferrer"
            title="WhatsApp Communication Desk"
            className="p-1.5 rounded hover:bg-red-900/40 transition text-emerald-300"
          >
            <MessageCircle className="w-4 h-4" />
          </a>

          {/* Notification Bell */}
          <Link
            href="/announcements"
            title="Notifications (4 Unread)"
            className="relative p-1.5 rounded hover:bg-red-900/40 transition"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-amber-400 rounded-full border border-red-700 animate-pulse" />
          </Link>

          {/* User Profile Avatar */}
          <Link
            href="/login"
            title="Signed in as Campus Administrator"
            className="flex items-center gap-1.5 pl-2 border-l border-red-700/60"
          >
            <div className="w-7 h-7 rounded-full bg-red-950 border border-white/40 flex items-center justify-center text-xs font-bold text-white shadow-inner">
              A
            </div>
          </Link>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          2. MAIN BODY (SIDEBAR + DASHBOARD CONTENT)
      ─────────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ────────── LEFT SIDEBAR ────────── */}
        <aside
          className={`${
            sidebarOpen ? 'w-64' : 'w-0 -translate-x-full'
          } lg:translate-x-0 transition-all duration-200 bg-white border-r border-slate-200 flex flex-col flex-shrink-0 z-40 overflow-y-auto shadow-sm`}
        >
          {/* Current Session Header */}
          <div className="p-3 border-b border-slate-100 flex items-center justify-between text-xs text-slate-600 bg-slate-50/70">
            <div>
              <span className="font-medium text-slate-500 block text-[11px]">Current Session:</span>
              <span className="font-bold text-slate-800">2025-26</span>
            </div>
            <button title="Quick Links Grid" className="p-1 hover:bg-slate-200/60 rounded text-slate-600">
              <Grid className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Links text banner */}
          <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Quick Links</span>
            <span className="text-slate-400 text-xs">#</span>
          </div>

          {/* Navigation Accordion List */}
          <nav className="flex-1 py-1 space-y-0.5 text-xs">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isExpanded = expandedMenu === item.name;
              const hasSubItems = Boolean(item.subItems?.length);

              if (hasSubItems) {
                return (
                  <div key={item.name} className="flex flex-col">
                    <button
                      onClick={() => setExpandedMenu(isExpanded ? null : item.name)}
                      className={`flex items-center justify-between px-3 py-2 text-left font-medium transition ${
                        isExpanded
                          ? 'bg-[#b71c1c] text-white shadow-sm'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 opacity-80" />
                        <span>{item.name}</span>
                      </div>
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-white/80" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>

                    {/* Sub-items */}
                    {isExpanded && item.subItems && (
                      <div className="bg-slate-50 border-l-2 border-[#b71c1c] ml-3 py-1 space-y-0.5">
                        {item.subItems.map((sub) => (
                          <Link
                            key={sub.name}
                            href={sub.href}
                            className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600 hover:text-[#b71c1c] hover:bg-slate-100 transition font-medium"
                          >
                            <span className="text-[#b71c1c] font-bold">»</span>
                            <span>{sub.name}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center justify-between px-3 py-2 text-slate-700 hover:bg-slate-100 transition font-medium"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 opacity-70 text-slate-500" />
                    <span>{item.name}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* ────────── MAIN DASHBOARD VIEWPORT ────────── */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Top Control Bar: Automation Center Switcher & Public Portal Links */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-2 w-full md:w-auto">
              <button
                onClick={() => setActiveView('automation')}
                className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition ${
                  activeView === 'automation'
                    ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <MessageCircle className="w-4 h-4 text-emerald-300" />
                WhatsApp Office Automation Hub
              </button>
              <button
                onClick={() => setActiveView('kpis')}
                className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
                  activeView === 'kpis'
                    ? 'bg-[#b71c1c] text-white shadow-md shadow-red-700/20'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <BarChart3 className="w-4 h-4 text-white/80" />
                Executive School KPIs
              </button>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto justify-end overflow-x-auto text-xs">
              <Link
                href="/admission"
                target="_blank"
                className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5 text-emerald-600" /> Public Admission Form
              </Link>
              <Link
                href="/results"
                target="_blank"
                className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5 text-teal-600" /> Student Result Portal
              </Link>
              <Link
                href="/pay/inv-gvs-001"
                target="_blank"
                className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5 text-indigo-600" /> UPI Pay Demo
              </Link>
            </div>
          </div>

          {/* Render Automation Center */}
          {activeView === 'automation' && <WhatsAppAutomationCenter />}

          {/* ─────────────────────────────────────────────────────────────
              3. TOP KPI METRIC CARDS (Exact 7 Cards from Reference Image 1)
          ─────────────────────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total Receivable Fee (Purple) */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#5b45b2] to-[#4527a0] text-white p-4 shadow-sm flex flex-col justify-between min-h-[110px]">
              <div className="absolute right-2 bottom-6 opacity-15 text-white pointer-events-none">
                <CreditCard className="w-16 h-16" />
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight">Rs.88,500.00</h3>
                <p className="text-[11px] font-bold uppercase tracking-wider text-purple-200 mt-0.5">
                  TOTAL RECEIVEABLE FEE
                </p>
              </div>
              <div className="pt-3 mt-2 border-t border-white/20 flex items-center justify-between text-xs text-purple-100 font-medium">
                <span>Manage</span>
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">›</span>
              </div>
            </div>

            {/* Card 2: Monthly Fees Collection (Teal / Cyan) */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#00bcd4] to-[#0097a7] text-white p-4 shadow-sm flex flex-col justify-between min-h-[110px]">
              <div className="absolute right-2 bottom-6 opacity-15 text-white pointer-events-none">
                <DollarSign className="w-16 h-16" />
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight">Rs.17000</h3>
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-100 mt-0.5">
                  MONTHLY FEES COLLECTION
                </p>
              </div>
              <div className="pt-3 mt-2 border-t border-white/20 flex items-center justify-between text-xs text-cyan-100 font-medium">
                <span>Manage</span>
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">›</span>
              </div>
            </div>

            {/* Card 3: Total Remaining Balance (Amber / Orange) */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#ff9800] to-[#f57c00] text-white p-4 shadow-sm flex flex-col justify-between min-h-[110px]">
              <div className="absolute right-2 bottom-6 opacity-15 text-white pointer-events-none">
                <CreditCard className="w-16 h-16" />
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight">Rs.71,500.00</h3>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-100 mt-0.5">
                  TOTAL REMAINING BALANCE
                </p>
              </div>
              <div className="pt-3 mt-2 border-t border-white/20 flex items-center justify-between text-xs text-amber-100 font-medium">
                <span>Manage</span>
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">›</span>
              </div>
            </div>

            {/* Card 4: Monthly Expenses (Green) */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#00b074] to-[#008f5d] text-white p-4 shadow-sm flex flex-col justify-between min-h-[110px]">
              <div className="absolute right-2 bottom-6 opacity-15 text-white pointer-events-none">
                <DollarSign className="w-16 h-16" />
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight">Rs.1000</h3>
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-100 mt-0.5">
                  MONTHLY EXPENSES
                </p>
              </div>
              <div className="pt-3 mt-2 border-t border-white/20 flex items-center justify-between text-xs text-emerald-100 font-medium">
                <span>Manage</span>
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">›</span>
              </div>
            </div>

            {/* Card 5: Monthly Income (Sky Blue) */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#03a9f4] to-[#0288d1] text-white p-4 shadow-sm flex flex-col justify-between min-h-[110px]">
              <div className="absolute right-2 bottom-6 opacity-15 text-white pointer-events-none">
                <DollarSign className="w-16 h-16" />
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight">Rs.0</h3>
                <p className="text-[11px] font-bold uppercase tracking-wider text-sky-100 mt-0.5">
                  MONTHLY INCOME
                </p>
              </div>
              <div className="pt-3 mt-2 border-t border-white/20 flex items-center justify-between text-xs text-sky-100 font-medium">
                <span>Manage</span>
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">›</span>
              </div>
            </div>

            {/* Card 6: Students Count (Pink / Rose) */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#e91e63] to-[#c2185b] text-white p-4 shadow-sm flex flex-col justify-between min-h-[110px]">
              <div className="absolute right-2 bottom-6 opacity-15 text-white pointer-events-none">
                <Users className="w-16 h-16" />
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight">8</h3>
                <p className="text-[11px] font-bold uppercase tracking-wider text-pink-100 mt-0.5">
                  STUDENT(S)
                </p>
              </div>
              <div className="pt-3 mt-2 border-t border-white/20 flex items-center justify-between text-xs text-pink-100 font-medium">
                <span>Manage</span>
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">›</span>
              </div>
            </div>

            {/* Card 7: Pending Annual Charges (Coral / Red) */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#f44336] to-[#d32f2f] text-white p-4 shadow-sm flex flex-col justify-between min-h-[110px] sm:col-span-2 lg:col-span-2">
              <div className="absolute right-2 bottom-6 opacity-15 text-white pointer-events-none">
                <CalendarDays className="w-16 h-16" />
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight">Rs.0</h3>
                <p className="text-[11px] font-bold uppercase tracking-wider text-red-100 mt-0.5">
                  PENDING ANNUAL CHARGES
                </p>
              </div>
              <div className="pt-3 mt-2 border-t border-white/20 flex items-center justify-between text-xs text-red-100 font-medium">
                <span>View Report</span>
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">›</span>
              </div>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              4. MIDDLE ROW: FEES OVERVIEW & STUDENT TODAY'S ATTENDANCE
          ─────────────────────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 4A. Fees Overview Card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-slate-700" />
                  <h4 className="font-bold text-slate-800 text-sm">Fees Overview</h4>
                </div>
                <Link
                  href="/finance"
                  className="px-3 py-1 rounded bg-[#5b45b2] text-white text-xs font-semibold hover:bg-[#4527a0] transition shadow-xs"
                >
                  Report
                </Link>
              </div>

              <div className="p-5 space-y-5">
                <div>
                  <div className="text-xs font-bold text-slate-700 mb-2">Fees Overview</div>
                  <div className="h-0.5 bg-slate-200 w-full mb-4" />
                </div>

                {/* 7 UNPAID - 87.5% */}
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                    <span>7 UNPAID</span>
                    <span>87.5%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-[#4834d4] h-full rounded-full" style={{ width: '87.5%' }} />
                  </div>
                </div>

                {/* 1 PAID - 12.5% */}
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                    <span>1 PAID</span>
                    <span>12.5%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-[#00bcd4] h-full rounded-full" style={{ width: '12.5%' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* 4B. Student Today's Attendance Card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-700" />
                  <h4 className="font-bold text-slate-800 text-sm">Student Today's Attendance</h4>
                </div>
                <Link
                  href="/attendance"
                  className="px-3 py-1 rounded bg-[#5b45b2] text-white text-xs font-semibold hover:bg-[#4527a0] transition shadow-xs"
                >
                  Report
                </Link>
              </div>

              <div className="p-5 space-y-4">
                {/* 5 PRESENT - 62.50% */}
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>5 PRESENT</span>
                    <span>62.50%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-[#5b45b2] h-full rounded-full" style={{ width: '62.5%' }} />
                  </div>
                </div>

                {/* 0 LATE - 0.00% */}
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-1">
                    <span>0 LATE</span>
                    <span>0.00%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full" />
                </div>

                {/* 3 ABSENT - 37.50% */}
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>3 ABSENT</span>
                    <span>37.50%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-[#5b45b2] h-full rounded-full" style={{ width: '37.5%' }} />
                  </div>
                </div>

                {/* 0 HALF DAY - 0.00% */}
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-1">
                    <span>0 HALF DAY</span>
                    <span>0.00%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full" />
                </div>
              </div>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              5. BOTTOM SECTION: QUICK LINKS (Purple Header Banner + 4 Action Cards)
          ─────────────────────────────────────────────────────────────── */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Purple Header Banner */}
            <div className="bg-[#5b45b2] text-white px-5 py-3 flex items-center gap-2 font-bold text-sm">
              <span className="text-base">🔗</span>
              <span>Quick Links</span>
            </div>

            {/* 4 Action Cards Grid */}
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Action 1: Student Login Credential */}
              <Link
                href="/students"
                className="flex items-center justify-between p-4 rounded-xl border border-slate-200/80 hover:border-purple-300 hover:shadow-md transition bg-slate-50/50 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-xs">
                    <Search className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs text-slate-800 group-hover:text-indigo-600 transition">
                    Student Login Credential
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition" />
              </Link>

              {/* Action 2: Collect Fees */}
              <Link
                href="/finance"
                className="flex items-center justify-between p-4 rounded-xl border border-slate-200/80 hover:border-pink-300 hover:shadow-md transition bg-slate-50/50 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-pink-500 text-white flex items-center justify-center font-bold text-lg shadow-xs">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs text-slate-800 group-hover:text-pink-500 transition">
                    Collect Fees
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-pink-500 transition" />
              </Link>

              {/* Action 3: Add Income */}
              <Link
                href="/finance"
                className="flex items-center justify-between p-4 rounded-xl border border-slate-200/80 hover:border-cyan-300 hover:shadow-md transition bg-slate-50/50 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-cyan-500 text-white flex items-center justify-center font-bold text-lg shadow-xs">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs text-slate-800 group-hover:text-cyan-500 transition">
                    Add Income
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-500 transition" />
              </Link>

              {/* Action 4: Add Expense */}
              <Link
                href="/finance"
                className="flex items-center justify-between p-4 rounded-xl border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition bg-slate-50/50 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-bold text-lg shadow-xs">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs text-slate-800 group-hover:text-emerald-500 transition">
                    Add Expense
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition" />
              </Link>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              6. SMART SCHOOL MANAGEMENT SYSTEM - 2026 CORE PILLARS (Poster)
          ─────────────────────────────────────────────────────────────── */}
          <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white border border-indigo-500/30 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-indigo-800/60 gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                  Upgrade your school with a complete digital solution!
                </span>
                <h3 className="text-xl sm:text-2xl font-black mt-2 text-white flex items-center gap-2">
                  <span>SMART SCHOOL MANAGEMENT SYSTEM</span>
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </h3>
              </div>
              <div className="text-xs font-semibold text-cyan-300 italic">
                Make Your School Smarter & Connected! 🚀
              </div>
            </div>

            {/* 5 Core Feature Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 mt-5">
              {/* 1. WhatsApp Integration */}
              <div className="bg-slate-800/80 border border-emerald-500/40 rounded-xl p-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600/30 border border-emerald-500 flex items-center justify-center text-lg">
                    💬
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">WhatsApp</h4>
                    <p className="text-[10px] text-slate-300">Parent Updates</p>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-700">
                  Instant absence notices & fee challan alerts.
                </p>
              </div>

              {/* 2. Attendance Machine */}
              <div className="bg-slate-800/80 border border-blue-500/40 rounded-xl p-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-600/30 border border-blue-500 flex items-center justify-center text-lg">
                    🕒
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Biometrics</h4>
                    <p className="text-[10px] text-slate-300">ZKTeco Sync</p>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-700">
                  Real-time clock-in with auto payroll deduction.
                </p>
              </div>

              {/* 3. Smart Notifications */}
              <div className="bg-slate-800/80 border border-amber-500/40 rounded-xl p-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-600/30 border border-amber-500 flex items-center justify-center text-lg">
                    🔔
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Push Alerts</h4>
                    <p className="text-[10px] text-slate-300">System Tray</p>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-700">
                  Real Android notification shade card alerts.
                </p>
              </div>

              {/* 4. QR Scanner Attendance */}
              <div className="bg-slate-800/80 border border-cyan-500/40 rounded-xl p-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-600/30 border border-cyan-500 flex items-center justify-center text-lg">
                    📱
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">QR Scanner</h4>
                    <p className="text-[10px] text-slate-300">Contactless</p>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-700">
                  Instant gate pass verification & child pickup.
                </p>
              </div>

              {/* 5. Complete Control */}
              <div className="bg-slate-800/80 border border-purple-500/40 rounded-xl p-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-purple-600/30 border border-purple-500 flex items-center justify-center text-lg">
                    💻
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Complete Control</h4>
                    <p className="text-[10px] text-slate-300">Multi-Campus</p>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-700">
                  Unified SIS, Finance, BISE exams & HR.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
