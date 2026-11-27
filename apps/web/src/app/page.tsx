import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 sm:p-12 bg-slate-50">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 sm:p-12">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-8 border-b border-slate-100 gap-4">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              The Rise Public School • Enterprise ERP
            </span>
            <h1 className="text-3xl font-bold text-slate-900 mt-2">The Rise Public School</h1>
            <p className="text-slate-600 mt-1">
              DEMO SCHOOL — Boys & Girls Dual-Campus Cloud System
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-medium text-sm hover:bg-indigo-700 transition"
          >
            Sign In to Portal
          </Link>
        </div>

        {/* Pakistani Rupee (PKR) Financial Dashboard Cards (From Reference) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <div className="rounded-xl p-5 bg-gradient-to-br from-violet-600 to-purple-800 text-white shadow-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-purple-200">Total Receivable</div>
            <div className="text-2xl font-bold mt-2">Rs. 383,000</div>
            <div className="text-xs text-purple-200 mt-1">Current Month Receivable: Rs. 276,000.00</div>
            <div className="mt-3 pt-3 border-t border-purple-500/40 text-xs font-medium text-purple-100 flex items-center justify-between">
              <span>Kuickpay & 1Link Synced</span>
              <span>Manage Fees →</span>
            </div>
          </div>

          <div className="rounded-xl p-5 bg-gradient-to-br from-emerald-600 to-teal-800 text-white shadow-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-200">Monthly Fees Collected</div>
            <div className="text-2xl font-bold mt-2">Rs. 267,000</div>
            <div className="text-xs text-emerald-200 mt-1">Collection Efficiency: 96.7% Realized</div>
            <div className="mt-3 pt-3 border-t border-emerald-500/40 text-xs font-medium text-emerald-100 flex items-center justify-between">
              <span>142 Verified Challans</span>
              <span>View Ledger →</span>
            </div>
          </div>

          <div className="rounded-xl p-5 bg-gradient-to-br from-rose-600 to-orange-700 text-white shadow-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-rose-200">Total Remaining Outstanding</div>
            <div className="text-2xl font-bold mt-2">Rs. 116,000</div>
            <div className="text-xs text-rose-200 mt-1">28 Defaulter Reminders Queued</div>
            <div className="mt-3 pt-3 border-t border-rose-500/40 text-xs font-medium text-rose-100 flex items-center justify-between">
              <span>Automatic WhatsApp SMS</span>
              <span>Dispatch →</span>
            </div>
          </div>
        </div>

        {/* SMART SCHOOL MANAGEMENT SYSTEM - 2026 Core Digital Pillars */}
        <div className="mt-8 bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 rounded-2xl p-6 sm:p-8 text-white border border-indigo-500/30 shadow-xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-indigo-800/60 gap-3">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                Upgrade your school with a complete digital solution!
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2 text-white">
                SMART SCHOOL MANAGEMENT SYSTEM
              </h2>
            </div>
            <div className="text-sm font-semibold text-cyan-300 italic">
              Make Your School Smarter & Connected! 🚀
            </div>
          </div>

          {/* 5 Core Feature Pillars (From Official Poster) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {/* 1. WhatsApp Integration */}
            <div className="bg-slate-800/80 backdrop-blur border border-emerald-500/40 rounded-xl p-4 hover:border-emerald-400 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-600/30 border border-emerald-500 flex items-center justify-center text-xl">
                  💬
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">WhatsApp Integration</h3>
                  <p className="text-xs text-slate-300 mt-0.5">Send Updates to Parents & Students</p>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-700">
                Automated absence alerts, fee reminders, homework, and urgent circulars directly via WhatsApp outbox.
              </p>
            </div>

            {/* 2. Attendance Machine Integration */}
            <div className="bg-slate-800/80 backdrop-blur border border-blue-500/40 rounded-xl p-4 hover:border-blue-400 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-600/30 border border-blue-500 flex items-center justify-center text-xl">
                  🕒
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Attendance Machine Integration</h3>
                  <p className="text-xs text-slate-300 mt-0.5">Automatic Sync from Biometric Devices</p>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-700">
                Real-time ZKTeco biometric clock-in synchronization with automatic payroll Peshgi integration.
              </p>
            </div>

            {/* 3. Smart Notifications */}
            <div className="bg-slate-800/80 backdrop-blur border border-amber-500/40 rounded-xl p-4 hover:border-amber-400 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-600/30 border border-amber-500 flex items-center justify-center text-xl">
                  🔔
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Smart Push Notifications</h3>
                  <p className="text-xs text-slate-300 mt-0.5">Instant Alerts for Fees, Exams & Events</p>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-700">
                High-priority native Android system tray notifications with instant &quot;Manage&quot; action routing.
              </p>
            </div>

            {/* 4. QR Scanner Attendance */}
            <div className="bg-slate-800/80 backdrop-blur border border-cyan-500/40 rounded-xl p-4 hover:border-cyan-400 transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-cyan-600/30 border border-cyan-500 flex items-center justify-center text-xl">
                  📲
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">QR Scanner Attendance</h3>
                  <p className="text-xs text-slate-300 mt-0.5">Quick & Contactless Check-In</p>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-700">
                Gate security CNIC and digital QR pass validation preventing unauthorized student pickups.
              </p>
            </div>

            {/* 5. Complete School Control */}
            <div className="bg-slate-800/80 backdrop-blur border border-indigo-500/40 rounded-xl p-4 hover:border-indigo-400 transition sm:col-span-2 lg:col-span-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-600/30 border border-indigo-500 flex items-center justify-center text-xl">
                  💻
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Complete School Control</h3>
                  <p className="text-xs text-slate-300 mt-0.5">Manage Students, Staff, Fees & Reports</p>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-700">
                End-to-end administration: admissions, 24-module accordion, BISE Matric grading, 1Link banking, and double-entry General Ledger.
              </p>
            </div>
          </div>
        </div>

        {/* Campuses Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div className="border border-blue-100 bg-blue-50/40 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-blue-900">Boys Campus</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-medium">
                Nishat Colony
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-2">
              Playgroup through Grade 10 Matriculation (Science, CS, Arts).
            </p>
            <div className="mt-4 pt-4 border-t border-blue-100/60 flex items-center justify-between text-xs text-slate-500">
              <span>RLS Scope: BOYS</span>
              <span className="font-semibold text-emerald-600">Isolated</span>
            </div>
          </div>

          <div className="border border-rose-100 bg-rose-50/40 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-rose-900">Girls Campus</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-medium">
                Nishat Colony
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-2">
              Playgroup through Grade 10 Matriculation (Science, CS, Arts).
            </p>
            <div className="mt-4 pt-4 border-t border-rose-100/60 flex items-center justify-between text-xs text-slate-500">
              <span>RLS Scope: GIRLS</span>
              <span className="font-semibold text-emerald-600">Isolated</span>
            </div>
          </div>
        </div>

        {/* Operational Modules Navigation */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
            Phase 1 Core Operational Modules
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/students"
              className="group p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-300 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-indigo-600 group-hover:text-indigo-700">
                Sprint 2
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Students & Family</div>
              <p className="text-xs text-slate-500 mt-1">
                Decoupled siblings, admissions & dry-run CSV bulk import.
              </p>
            </Link>

            <Link
              href="/attendance"
              className="group p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-300 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-indigo-600 group-hover:text-indigo-700">
                Sprint 3
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Daily Attendance</div>
              <p className="text-xs text-slate-500 mt-1">
                30-sec roll call, 09:30 lock cutoff, push alert outbox.
              </p>
            </Link>

            <Link
              href="/finance"
              className="group p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-300 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-indigo-600 group-hover:text-indigo-700">
                Sprint 4
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Finance & Ledger</div>
              <p className="text-xs text-slate-500 mt-1">
                Integer Paisa, sibling discounts, double-entry verification.
              </p>
            </Link>

            <Link
              href="/announcements"
              className="group p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-300 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-indigo-600 group-hover:text-indigo-700">
                Sprint 5
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Announcements</div>
              <p className="text-xs text-slate-500 mt-1">
                School-wide and campus broadcasts with urgent outbox alerts.
              </p>
            </Link>
          </div>
        </div>

        {/* Phase 2 Operations & Engagement */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Phase 2: Operations & Engagement Modules (Complete)
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Sprints 6–9 Hardened
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/chat"
              className="group p-4 rounded-xl border border-indigo-100 bg-indigo-50/40 hover:bg-white hover:border-indigo-300 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-indigo-600 group-hover:text-indigo-700">
                Sprint 6
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Zero-WhatsApp Chat</div>
              <p className="text-xs text-slate-500 mt-1">
                Moderated class channels, teachers-only mode & office hours.
              </p>
            </Link>

            <Link
              href="/gate"
              className="group p-4 rounded-xl border border-indigo-100 bg-indigo-50/40 hover:bg-white hover:border-indigo-300 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-indigo-600 group-hover:text-indigo-700">
                Sprint 7
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Gate & Pickup Security</div>
              <p className="text-xs text-slate-500 mt-1">
                Digital pickup QR passes, visitor logging & identity verification.
              </p>
            </Link>

            <Link
              href="/hr"
              className="group p-4 rounded-xl border border-indigo-100 bg-indigo-50/40 hover:bg-white hover:border-indigo-300 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-indigo-600 group-hover:text-indigo-700">
                Sprint 8
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Staff HR & Payroll</div>
              <p className="text-xs text-slate-500 mt-1">
                Ayahs, Guards, Sweepers registry, biometric sync & integer Paisa payroll ledger.
              </p>
            </Link>

            <Link
              href="/rules"
              className="group p-4 rounded-xl border border-indigo-100 bg-indigo-50/40 hover:bg-white hover:border-indigo-300 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-indigo-600 group-hover:text-indigo-700">
                Sprint 9
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">AI Fee Rules & Exceptions</div>
              <p className="text-xs text-slate-500 mt-1">
                Natural language AST compiler, dry-run simulation & SHA-256 cryptographic lock.
              </p>
            </Link>
          </div>
        </div>

        {/* Phase 3 Academics, Finance Hardening, School Transport & Library */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Phase 3: Academics, Verification, Fleet & Library Scale (Active)
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Sprints 10–13 Production Hardened
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/academics"
              className="group p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:bg-white hover:border-emerald-400 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-emerald-600 group-hover:text-emerald-700">
                Sprint 10
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Academics & Matric BISE</div>
              <p className="text-xs text-slate-500 mt-1">
                Playgroup to G10 auto-grading, BISE Lahore roll slips, gazette parser & report cards.
              </p>
            </Link>

            <Link
              href="/finance"
              className="group p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:bg-white hover:border-emerald-400 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-emerald-600 group-hover:text-emerald-700">
                Sprint 11
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">3-Part Challans & Cash Desk</div>
              <p className="text-xs text-slate-500 mt-1">
                Authentic Bank/School/Parent challan prints, parent screenshot upload & OTC cash desk.
              </p>
            </Link>

            <Link
              href="/transport"
              className="group p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 hover:bg-white hover:border-indigo-400 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-indigo-600 group-hover:text-indigo-700">
                Sprint 12
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">School Transport & Fleet</div>
              <p className="text-xs text-slate-500 mt-1">
                Fleet seating capacity enforcement, QR bus passes, stop networks & balanced fuel ledger.
              </p>
            </Link>

            <Link
              href="/library"
              className="group p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 hover:bg-white hover:border-indigo-400 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-indigo-600 group-hover:text-indigo-700">
                Sprint 13
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Library & Book Lending</div>
              <p className="text-xs text-slate-500 mt-1">
                PCTB textbook catalog, accession barcodes, loan quotas & balanced late fine ledger.
              </p>
            </Link>

            <Link
              href="/inventory"
              className="group p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:bg-white hover:border-emerald-400 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-emerald-600 group-hover:text-emerald-700">
                Sprint 14
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Campus Inventory & Fixed Assets</div>
              <p className="text-xs text-slate-500 mt-1">
                Fixed asset capitalization, straight-line depreciation, QR labels, room audits & GL balancing.
              </p>
            </Link>

            <Link
              href="/admissions"
              className="group p-4 rounded-xl border border-blue-200 bg-blue-50/40 hover:bg-white hover:border-blue-400 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-blue-600 group-hover:text-blue-700">
                Sprint 15
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Student Admissions & Merit Lists</div>
              <p className="text-xs text-slate-500 mt-1">
                NADRA B-form intake, entrance test roll slips, merit ranking & 1-click admission challan generation.
              </p>
            </Link>

            <Link
              href="/timetable"
              className="group p-4 rounded-xl border border-violet-200 bg-violet-50/40 hover:bg-white hover:border-violet-400 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-violet-600 group-hover:text-violet-700">
                Sprint 16
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Timetable & Master Class Scheduling</div>
              <p className="text-xs text-slate-500 mt-1">
                8-period weekdays, Friday Jummah 5-period half-day schedule, zero teacher/room collisions & automated substitution desk.
              </p>
            </Link>

            <Link
              href="/hostel"
              className="group p-4 rounded-xl border border-teal-200 bg-teal-50/40 hover:bg-white hover:border-teal-400 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-teal-600 group-hover:text-teal-700">
                Sprint 17
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Hostel & Boarding House Management</div>
              <p className="text-xs text-slate-500 mt-1">
                Dorm bed matrix, 3-checkpoint daily roll call, QR gate outpasses & balanced General Ledger mess billing engine.
              </p>
            </Link>

            <Link
              href="/alumni"
              className="group p-4 rounded-xl border border-amber-200 bg-amber-50/40 hover:bg-white hover:border-amber-400 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-amber-600 group-hover:text-amber-700">
                Sprint 18
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Alumni Network & Endowment Fund</div>
              <p className="text-xs text-slate-500 mt-1">
                Matric graduate registry, verified digital SLC & character certificates with QR hashes, and balanced endowment donation ledger.
              </p>
            </Link>

            <Link
              href="/ptm"
              className="group p-4 rounded-xl border border-cyan-200 bg-cyan-50/40 hover:bg-white hover:border-cyan-400 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-cyan-600 group-hover:text-cyan-700">
                Sprint 19
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Parent-Teacher Meeting (PTM) Scheduler</div>
              <p className="text-xs text-slate-500 mt-1">
                Term PTM session planner, multi-child sibling slot coordinator, zero-collision booking & teacher academic feedback desk.
              </p>
            </Link>

            <Link
              href="/public"
              className="group p-4 rounded-xl border border-blue-200 bg-blue-50/40 hover:bg-white hover:border-blue-400 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-blue-600 group-hover:text-blue-700">
                Sprint 20 • Public Portal
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Multilingual CMS & School Portal</div>
              <p className="text-xs text-slate-500 mt-1">
                Bilingual Urdu Nastaliq RTL & English public portal, facilities showcase, official circulars, and transparent notices.
              </p>
            </Link>

            <Link
              href="/compliance"
              className="group p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:bg-white hover:border-emerald-400 hover:shadow-sm transition"
            >
              <div className="text-xs font-semibold text-emerald-600 group-hover:text-emerald-700">
                Sprint 20 • Cantt Compliance
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Cantonment Board Annual Compliance & DR</div>
              <p className="text-xs text-slate-500 mt-1">
                Mandatory 10% fee concession quota, student-teacher ratio ≤ 30:1, SHA-256 cryptographic inspection seal & DR runbook drill.
              </p>
            </Link>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-8 rounded-xl bg-slate-100/80 p-5 text-xs text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <strong>Architecture Invariants:</strong> Strict PostgreSQL RLS, Balanced Double-Entry Ledgers, Decoupled Family Sibling Links.
          </div>
          <span className="font-mono text-slate-500">API: /api/v1</span>
        </div>
      </div>
    </main>
  );
}
