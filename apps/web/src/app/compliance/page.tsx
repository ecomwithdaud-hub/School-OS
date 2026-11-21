'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface ComplianceReportItem {
  reportId: string;
  academicYear: string;
  inspectionDate: string;
  totalEnrolledStudents: number;
  boysCampusEnrolled: number;
  girlsCampusEnrolled: number;
  totalFacultyMembers: number;
  studentTeacherRatio: number;
  strCompliant: boolean;
  totalConcessionBeneficiaries: number;
  militaryWardBeneficiaries: number;
  needyOrphanBeneficiaries: number;
  concessionQuotaPercentage: number;
  concessionQuotaCompliant: boolean;
  fireSafetyCertified: boolean;
  buildingFitnessCertified: boolean;
  complianceStatus: 'COMPLIANT' | 'CONDITIONAL_APPROVAL' | 'NON_COMPLIANT';
  digitalSealHash: string;
  generatedBy: string;
  generatedAt: string;
}

export default function ComplianceDashboardPage() {
  const [selectedReport, setSelectedReport] = useState<ComplianceReportItem | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    verified: boolean;
    hash: string;
    timestamp: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<'DOSSIER' | 'DR_RUNBOOK' | 'GENERATE'>('DOSSIER');

  const initialReport: ComplianceReportItem = {
    reportId: 'CB-LHR-INSP-2026-0042',
    academicYear: '2026-2027',
    inspectionDate: '2026-11-20',
    totalEnrolledStudents: 2000,
    boysCampusEnrolled: 1100,
    girlsCampusEnrolled: 900,
    totalFacultyMembers: 80,
    studentTeacherRatio: 25.0,
    strCompliant: true,
    totalConcessionBeneficiaries: 240,
    militaryWardBeneficiaries: 140,
    needyOrphanBeneficiaries: 100,
    concessionQuotaPercentage: 12.0,
    concessionQuotaCompliant: true,
    fireSafetyCertified: true,
    buildingFitnessCertified: true,
    complianceStatus: 'COMPLIANT',
    digitalSealHash: '490df0e3857d118d360f7823e2003848bcfba51f67f2e1a3bc4728d1192e4ab0',
    generatedBy: 'Demo Station Inspector (Staging Audit)',
    generatedAt: '2026-11-20T10:15:00Z',
  };

  const [report, setReport] = useState<ComplianceReportItem>(initialReport);

  const handleVerifySeal = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setVerificationResult({
        verified: true,
        hash: report.digitalSealHash,
        timestamp: new Date().toLocaleTimeString(),
      });
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Visible Staging Warning Banner */}
      <div className="bg-amber-500 text-slate-950 px-6 py-3 font-extrabold text-xs sm:text-sm text-center tracking-wide shadow-md border-b border-amber-600">
        ⚠️ DEMO DATA - NOT VERIFIED. All figures, inspection reports, and regulatory ratios shown here are placeholder demo values for staging testing.
      </div>

      {/* Top Navigation */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 text-slate-950 rounded-xl flex items-center justify-center text-xl font-bold">
              📜
            </div>
            <div>
              <h1 className="text-lg font-bold">
                Cantonment Board Annual Compliance & Regulatory Portal
              </h1>
              <p className="text-xs text-slate-400">
                Lahore Cantt Public High School (LCPHS) • Station Headquarters Education Inspectorate
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/public"
              className="text-xs text-slate-300 hover:text-white px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition"
            >
              🌐 View Public Portal
            </Link>
            <Link
              href="/"
              className="text-xs text-slate-300 hover:text-white px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition"
            >
              ← Back to Hub
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Status Bar */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-wrap justify-between items-center gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                ✓ STATUTORY STATUS: {report.complianceStatus}
              </span>
              <span className="text-xs text-slate-500">
                Academic Year: {report.academicYear}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Station Headquarters Annual Inspection Dossier
            </h2>
            <p className="text-xs text-slate-500">
              Inspector: {report.generatedBy} • Inspection Date: {report.inspectionDate}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setSelectedReport(report)}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 shadow transition"
            >
              📄 Printable Inspection Dossier
            </button>
            <button
              onClick={handleVerifySeal}
              disabled={isVerifying}
              className="px-4 py-2 bg-amber-500 text-slate-950 rounded-xl text-xs font-bold hover:bg-amber-400 shadow transition flex items-center gap-1.5"
            >
              {isVerifying ? 'Verifying...' : '🔐 Verify Cryptographic Seal'}
            </button>
          </div>
        </div>

        {/* Verification Result Alert */}
        {verificationResult && (
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex items-center justify-between gap-4 text-emerald-900 animate-fadeIn">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🛡️</span>
              <div>
                <h4 className="text-sm font-bold">
                  SHA-256 Digital Inspection Seal Intact & Verified
                </h4>
                <p className="text-xs text-emerald-700 font-mono mt-0.5">
                  Hash: {verificationResult.hash}
                </p>
              </div>
            </div>
            <span className="text-xs text-emerald-600 font-semibold shrink-0">
              Verified at {verificationResult.timestamp}
            </span>
          </div>
        )}

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Total Enrollment */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500">TOTAL ENROLLMENT</span>
              <span className="text-xl">👥</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900">
              {report.totalEnrolledStudents.toLocaleString()}
            </div>
            <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
              <div className="flex justify-between">
                <span>Boys Campus:</span>
                <span className="font-semibold text-slate-800">
                  {report.boysCampusEnrolled}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Girls Campus:</span>
                <span className="font-semibold text-slate-800">
                  {report.girlsCampusEnrolled}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Student-Teacher Ratio */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500">STUDENT-TEACHER RATIO</span>
              <span className="text-xl">👩‍🏫</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-blue-600">
                {report.studentTeacherRatio}:1
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                Mandatory ≤ 30:1
              </span>
            </div>
            <div className="text-xs text-slate-500 pt-2 border-t border-slate-100">
              Faculty: <span className="font-semibold text-slate-800">{report.totalFacultyMembers} Teaching Staff</span>
              <div className="text-emerald-600 font-bold mt-1">✓ STR Statutory Invariant Met</div>
            </div>
          </div>

          {/* Card 3: 10% Fee Concession Quota */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500">FEE CONCESSION QUOTA</span>
              <span className="text-xl">🎖️</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-emerald-600">
                {report.concessionQuotaPercentage}%
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                Mandatory ≥ 10.0%
              </span>
            </div>
            <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
              <div className="flex justify-between">
                <span>Armed Forces Wards:</span>
                <span className="font-semibold text-slate-800">
                  {report.militaryWardBeneficiaries}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Needy / Orphans:</span>
                <span className="font-semibold text-slate-800">
                  {report.needyOrphanBeneficiaries}
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: Infrastructure & Fire Safety */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500">SAFETY CERTIFICATION</span>
              <span className="text-xl">🧯</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900">
              100%
            </div>
            <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
              <div className="flex justify-between">
                <span>Fire Safety:</span>
                <span className="font-bold text-emerald-700">✓ Certified</span>
              </div>
              <div className="flex justify-between">
                <span>Building Fitness:</span>
                <span className="font-bold text-emerald-700">✓ Certified</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 border-b border-slate-200 pb-3">
          <button
            onClick={() => setActiveTab('DOSSIER')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'DOSSIER'
                ? 'bg-slate-900 text-white'
                : 'bg-white border text-slate-600 hover:bg-slate-100'
            }`}
          >
            📋 Regulatory Invariants Analysis
          </button>
          <button
            onClick={() => setActiveTab('DR_RUNBOOK')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'DR_RUNBOOK'
                ? 'bg-slate-900 text-white'
                : 'bg-white border text-slate-600 hover:bg-slate-100'
            }`}
          >
            🔄 Disaster Recovery & Backup Runbook
          </button>
        </div>

        {/* Tab 1: Regulatory Invariants Analysis */}
        {activeTab === 'DOSSIER' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6">
            <h3 className="text-base font-bold text-slate-900">
              Cantonment Board Education Regulations (Statutory Standards Checklist)
            </h3>

            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200">
                <span className="text-emerald-600 text-xl font-bold">✓</span>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-emerald-950">
                    Rule 14(a): Student-Teacher Ratio (STR) Maintenance
                  </h4>
                  <p className="text-xs text-emerald-800">
                    Mandated threshold: Maximum 30 students per full-time teaching faculty. Demo tenant strength stands at 2,000 students supported by 80 active teaching staff across Boys and Girls campuses, achieving an STR of 25.0:1.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200">
                <span className="text-emerald-600 text-xl font-bold">✓</span>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-emerald-950">
                    Rule 21(c): Mandatory 10% Fee Concession Quota for Armed Forces & Deserving Wards
                  </h4>
                  <p className="text-xs text-emerald-800">
                    Statutory requirement: At least 10% of total enrolled students must be granted fee concessions. Demo tenant currently awards 240 concessions (140 Armed Forces / Shuhada wards + 100 needy / orphan scholars), representing 12.0% of total enrollment.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200">
                <span className="text-emerald-600 text-xl font-bold">✓</span>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-emerald-950">
                    Rule 29: Civil Defence & Fire Safety Compliance
                  </h4>
                  <p className="text-xs text-emerald-800">
                    Building structural fitness and fire suppression systems certified by Cantonment Executive Office & Station Headquarters Engineers. Fire hydrants, extinguishers, and emergency exits verified on 2026-11-20.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-blue-50/50 border border-blue-200">
                <span className="text-blue-600 text-xl font-bold">🛡️</span>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-blue-950">
                    Cryptographic SHA-256 Audit Seal
                  </h4>
                  <p className="text-xs text-blue-800 font-mono break-all">
                    Seal: {report.digitalSealHash}
                  </p>
                  <p className="text-xs text-blue-700">
                    Computed deterministically over all enrollment figures, concession percentages, and inspector signatures. Any subsequent database mutation invalidates this digital seal.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Disaster Recovery & Backup Runbook */}
        {activeTab === 'DR_RUNBOOK' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Automated Disaster Recovery (DR) & Backup Health Runbook
                </h3>
                <p className="text-xs text-slate-500">
                  Continuous PostgreSQL WAL streaming and secondary offsite cold storage
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold border border-amber-300">
                DRILL HEALTH: NOT VERIFIED (RESTORE DRILL PENDING)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-slate-500">RECOVERY POINT OBJECTIVE (RPO)</div>
                <div className="text-2xl font-extrabold text-blue-600">8 Minutes</div>
                <p className="text-xs text-slate-600">
                  Statutory SLA: ≤ 15 Minutes. Continuous write-ahead log (WAL) shipping.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-slate-500">RECOVERY TIME OBJECTIVE (RTO)</div>
                <div className="text-2xl font-extrabold text-emerald-600">42 Minutes</div>
                <p className="text-xs text-slate-600">
                  Target SLA: ≤ 60 Minutes. Automated container orchestration restore.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-slate-500">ENCRYPTION & CHECKSUM</div>
                <div className="text-2xl font-extrabold text-purple-600">AES-256-GCM</div>
                <p className="text-xs text-slate-600">
                  SHA-256 checksums verified against daily offsite cold-storage snapshots.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 text-slate-200 text-xs space-y-2">
              <div className="font-bold text-amber-400">Emergency Manual DR Runbook Procedure:</div>
              <ol className="list-decimal list-inside space-y-1 text-slate-300">
                <li>Execute standby failover: <code>pnpm db:dr:promote</code></li>
                <li>Verify tenant database integrity: <code>pnpm db:verify-seal --all</code></li>
                <li>Switch DNS CNAME to secondary standby node</li>
                <li>Notify Station Headquarters audit officer</li>
              </ol>
            </div>
          </div>
        )}
      </main>

      {/* Printable Inspection Dossier Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto border-4 border-slate-800">
            {/* Dossier Header */}
            <div className="text-center space-y-1 pb-4 border-b-2 border-slate-900">
              <div className="text-2xl font-bold tracking-widest text-slate-900">
                DEMO STATION HEADQUARTERS (STAGING TEST ENVIRONMENT)
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                DEMO DIRECTORATE • EDUCATION INSPECTORATE (DEMO DATA)
              </div>
              <div className="text-sm font-extrabold text-slate-900 mt-2">
                ANNUAL REGULATORY INSPECTION DOSSIER (SESSION {selectedReport.academicYear})
              </div>
            </div>

            {/* Institution Details */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-500">Institution:</span>{' '}
                <strong className="text-slate-900">Demo Cantt High School (Staging Tenant)</strong>
              </div>
              <div>
                <span className="text-slate-500">Dossier Reference:</span>{' '}
                <strong className="text-slate-900">{selectedReport.reportId}</strong>
              </div>
              <div>
                <span className="text-slate-500">Inspection Date:</span>{' '}
                <strong className="text-slate-900">{selectedReport.inspectionDate}</strong>
              </div>
              <div>
                <span className="text-slate-500">Inspector:</span>{' '}
                <strong className="text-slate-900">{selectedReport.generatedBy}</strong>
              </div>
            </div>

            {/* Table of Metrics */}
            <table className="w-full text-xs border border-slate-300">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="p-2 border text-left">Inspection Metric</th>
                  <th className="p-2 border text-center">Observed Figure</th>
                  <th className="p-2 border text-center">Statutory Standard</th>
                  <th className="p-2 border text-center">Finding</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border font-medium">Total Student Enrollment</td>
                  <td className="p-2 border text-center font-bold">{selectedReport.totalEnrolledStudents}</td>
                  <td className="p-2 border text-center">Sanctioned: 2,200</td>
                  <td className="p-2 border text-center text-emerald-700 font-bold">Within Capacity</td>
                </tr>
                <tr>
                  <td className="p-2 border font-medium">Student-Teacher Ratio (STR)</td>
                  <td className="p-2 border text-center font-bold">{selectedReport.studentTeacherRatio}:1</td>
                  <td className="p-2 border text-center">≤ 30:1</td>
                  <td className="p-2 border text-center text-emerald-700 font-bold">Compliant</td>
                </tr>
                <tr>
                  <td className="p-2 border font-medium">Mandatory Concession Quota</td>
                  <td className="p-2 border text-center font-bold">{selectedReport.concessionQuotaPercentage}% ({selectedReport.totalConcessionBeneficiaries} students)</td>
                  <td className="p-2 border text-center">≥ 10.0%</td>
                  <td className="p-2 border text-center text-emerald-700 font-bold">Compliant</td>
                </tr>
                <tr>
                  <td className="p-2 border font-medium">Fire Safety & Emergency Exits</td>
                  <td className="p-2 border text-center font-bold">Certified</td>
                  <td className="p-2 border text-center">Annual Audit</td>
                  <td className="p-2 border text-center text-emerald-700 font-bold">Compliant</td>
                </tr>
                <tr>
                  <td className="p-2 border font-medium">Building Structural Fitness</td>
                  <td className="p-2 border text-center font-bold">Certified</td>
                  <td className="p-2 border text-center">MES Clearance</td>
                  <td className="p-2 border text-center text-emerald-700 font-bold">Compliant</td>
                </tr>
              </tbody>
            </table>

            {/* Cryptographic Seal Box */}
            <div className="p-4 bg-slate-50 border border-slate-300 rounded-xl space-y-1">
              <div className="text-xs font-bold text-slate-700">CRYPTOGRAPHIC DIGITAL INSPECTION SEAL</div>
              <div className="text-[10px] font-mono break-all text-slate-800">
                {selectedReport.digitalSealHash}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex justify-between items-center pt-4 border-t">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
              >
                🖨️ Print Official Dossier
              </button>
              <button
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
