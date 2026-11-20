import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-slate-50">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 sm:p-12">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-8 border-b border-slate-100 gap-4">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Phase 0 Foundation Active
            </span>
            <h1 className="text-3xl font-bold text-slate-900 mt-2">School OS</h1>
            <p className="text-slate-600 mt-1">
              Lahore Cantt Public High School (LCPHS) — Operations Platform
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-medium text-sm hover:bg-indigo-700 transition"
          >
            Sign In to Portal
          </Link>
        </div>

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

        <div className="mt-8 rounded-xl bg-slate-100/80 p-5 text-xs text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <strong>Architecture Invariants:</strong> Strict PostgreSQL RLS, Integer Paisa Ledgers, Decoupled Family Sibling Links.
          </div>
          <span className="font-mono text-slate-500">API: /api/v1</span>
        </div>
      </div>
    </main>
  );
}
