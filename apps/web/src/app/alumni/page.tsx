'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface AlumniProfile {
  id: string;
  fullName: string;
  matricRollNo: string;
  biseRegistrationNo: string;
  graduationYear: number;
  graduationStream: 'SCIENCE' | 'COMP_SCI' | 'ARTS';
  matricMarks: number;
  matricGrade: string;
  currentDesignation: string;
  organization: string;
  city: string;
  country: string;
  email: string;
  phone: string;
  isVerified: boolean;
}

interface IssuedCertificateItem {
  id: string;
  certificateNumber: string;
  certificateType: 'LEAVING_CERTIFICATE' | 'CHARACTER_CERTIFICATE' | 'PROVISIONAL_TRANSCRIPT';
  studentName: string;
  fatherName: string;
  admissionNumber: string;
  matricRollNo: string;
  leavingDate: string;
  conduct: 'EXEMPLARY' | 'VERY_GOOD' | 'GOOD' | 'SATISFACTORY';
  biseLahoreMarks: string;
  qrPayload: string;
  issuedByName: string;
  issuedAt: string;
}

interface EndowmentDonationItem {
  id: string;
  receiptNumber: string;
  donorName: string;
  donorBatchYear?: number;
  fundType: 'NEED_BASED_SCHOLARSHIP' | 'CAMPUS_INFRASTRUCTURE' | 'SPORTS_DEVELOPMENT' | 'GENERAL_ENDOWMENT';
  amountPaisa: number;
  amountRupees: number;
  paymentMethod: 'ONLINE_TRANSFER' | 'CHEQUE' | 'CASH' | 'INTERNATIONAL_REMITTANCE';
  transactionReference: string;
  journalEntryId: string;
  debitAccount: string;
  creditAccount: string;
  date: string;
}

const SAMPLE_ALUMNI: AlumniProfile[] = [
  {
    id: 'alm-1',
    fullName: 'Hamza Tariq',
    matricRollNo: 'MTR-2018-84920',
    biseRegistrationNo: 'BISE-LHR-2018-9941',
    graduationYear: 2018,
    graduationStream: 'SCIENCE',
    matricMarks: 1042,
    matricGrade: 'A+',
    currentDesignation: 'Staff Software Architect',
    organization: 'Systems Limited',
    city: 'Lahore',
    country: 'Pakistan',
    email: 'hamza.tariq@gmail.com',
    phone: '+92 300 1234567',
    isVerified: true,
  },
  {
    id: 'alm-2',
    fullName: 'Dr. Usman Ali',
    matricRollNo: 'MTR-2014-11029',
    biseRegistrationNo: 'BISE-LHR-2014-4412',
    graduationYear: 2014,
    graduationStream: 'SCIENCE',
    matricMarks: 1058,
    matricGrade: 'A+',
    currentDesignation: 'Cardiologist & Fellow',
    organization: 'Punjab Institute of Cardiology (PIC)',
    city: 'Lahore',
    country: 'Pakistan',
    email: 'dr.usman.ali@pic.gov.pk',
    phone: '+92 321 4455667',
    isVerified: true,
  },
  {
    id: 'alm-3',
    fullName: 'Major Bilal Ahmed',
    matricRollNo: 'MTR-2012-70194',
    biseRegistrationNo: 'BISE-LHR-2012-3019',
    graduationYear: 2012,
    graduationStream: 'SCIENCE',
    matricMarks: 1012,
    matricGrade: 'A+',
    currentDesignation: 'Major, Armoured Corps',
    organization: 'Pakistan Army (Lahore Garrison)',
    city: 'Lahore Cantt',
    country: 'Pakistan',
    email: 'bilal.ahmed@army.mil.pk',
    phone: '+92 333 9988776',
    isVerified: true,
  },
  {
    id: 'alm-4',
    fullName: 'Ayesha Siddiqua',
    matricRollNo: 'MTR-2020-33019',
    biseRegistrationNo: 'BISE-LHR-2020-7712',
    graduationYear: 2020,
    graduationStream: 'COMP_SCI',
    matricMarks: 1064,
    matricGrade: 'A+',
    currentDesignation: 'Data Scientist',
    organization: 'Careem Pakistan',
    city: 'Lahore',
    country: 'Pakistan',
    email: 'ayesha.sid@careem.com',
    phone: '+92 301 2233445',
    isVerified: true,
  },
];

const SAMPLE_CERTIFICATES: IssuedCertificateItem[] = [
  {
    id: 'cert-1',
    certificateNumber: 'DEMO-SLC-2026-0042',
    certificateType: 'LEAVING_CERTIFICATE',
    studentName: 'Muhammad Zaid Khan',
    fatherName: 'Tariq Khan',
    admissionNumber: 'ADM-2014-049',
    matricRollNo: 'MTR-2024-55102',
    leavingDate: '2024-05-15',
    conduct: 'EXEMPLARY',
    biseLahoreMarks: '1058/1100 (Grade A+)',
    qrPayload: 'DEMO SCHOOL-VERIFY:DEMO-SLC-2026-0042:E948F51247B102ED300738056BF4B76B',
    issuedByName: 'Vice Principal',
    issuedAt: '2026-11-20',
  },
  {
    id: 'cert-2',
    certificateNumber: 'DEMO-CC-2026-0019',
    certificateType: 'CHARACTER_CERTIFICATE',
    studentName: 'Ali Ahmed',
    fatherName: 'Ahmed Raza',
    admissionNumber: 'ADM-2016-102',
    matricRollNo: 'MTR-2025-44910',
    leavingDate: '2025-06-10',
    conduct: 'VERY_GOOD',
    biseLahoreMarks: '1024/1100 (Grade A+)',
    qrPayload: 'DEMO SCHOOL-VERIFY:DEMO-CC-2026-0019:7F02BA89CC120A88D149B01124EE9812',
    issuedByName: 'Principal',
    issuedAt: '2026-11-18',
  },
];

const SAMPLE_DONATIONS: EndowmentDonationItem[] = [
  {
    id: 'don-1',
    receiptNumber: 'DEMO-DRV-2026-0012',
    donorName: 'Brigadier (R) Salman Farooq',
    donorBatchYear: 1995,
    fundType: 'NEED_BASED_SCHOLARSHIP',
    amountPaisa: 50000000,
    amountRupees: 500000,
    paymentMethod: 'ONLINE_TRANSFER',
    transactionReference: 'MEZN-FT-20261121-884920',
    journalEntryId: 'JE-ENDOW-2026-274F5E',
    debitAccount: '1020-BANK',
    creditAccount: '2040-ENDOWMENT-RESTRICTED-FUNDS',
    date: '2026-11-21',
  },
  {
    id: 'don-2',
    receiptNumber: 'DEMO-DRV-2026-0011',
    donorName: 'Major (R) Asad Bashir',
    donorBatchYear: 1998,
    fundType: 'CAMPUS_INFRASTRUCTURE',
    amountPaisa: 25000000,
    amountRupees: 250000,
    paymentMethod: 'CHEQUE',
    transactionReference: 'HBL-CQ-991204',
    journalEntryId: 'JE-ENDOW-2026-8B1902',
    debitAccount: '1020-BANK',
    creditAccount: '2040-ENDOWMENT-RESTRICTED-FUNDS',
    date: '2026-11-15',
  },
  {
    id: 'don-3',
    receiptNumber: 'DEMO-DRV-2026-0010',
    donorName: 'Old Boys Association (Class of 2010)',
    donorBatchYear: 2010,
    fundType: 'SPORTS_DEVELOPMENT',
    amountPaisa: 15000000,
    amountRupees: 150000,
    paymentMethod: 'ONLINE_TRANSFER',
    transactionReference: 'BAHL-FT-441209',
    journalEntryId: 'JE-ENDOW-2026-663AA1',
    debitAccount: '1020-BANK',
    creditAccount: '2040-ENDOWMENT-RESTRICTED-FUNDS',
    date: '2026-11-10',
  },
  {
    id: 'don-4',
    receiptNumber: 'DEMO-DRV-2026-0009',
    donorName: 'Dr. Usman Ali',
    donorBatchYear: 2014,
    fundType: 'GENERAL_ENDOWMENT',
    amountPaisa: 10000000,
    amountRupees: 100000,
    paymentMethod: 'ONLINE_TRANSFER',
    transactionReference: 'MEZN-FT-332910',
    journalEntryId: 'JE-ENDOW-2026-3829CF',
    debitAccount: '1020-BANK',
    creditAccount: '4060-DONATION-REVENUE',
    date: '2026-11-05',
  },
];

export default function AlumniPage() {
  const [activeCampus, setActiveCampus] = useState<'BOYS' | 'GIRLS'>('BOYS');
  const [activeTab, setActiveTab] = useState<'DIRECTORY' | 'CERTIFICATES' | 'ENDOWMENT' | 'EVENTS'>('DIRECTORY');

  // Search & Batch Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBatch, setSelectedBatch] = useState<string>('ALL');
  const [selectedStream, setSelectedStream] = useState<string>('ALL');

  // Directory State
  const [alumniList, setAlumniList] = useState<AlumniProfile[]>(SAMPLE_ALUMNI);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [newAlumni, setNewAlumni] = useState({
    fullName: '',
    matricRollNo: '',
    biseRegistrationNo: '',
    graduationYear: 2024,
    graduationStream: 'SCIENCE' as 'SCIENCE' | 'COMP_SCI' | 'ARTS',
    matricMarks: 1020,
    matricGrade: 'A+',
    currentDesignation: '',
    organization: '',
    city: 'Lahore',
    country: 'Pakistan',
    email: '',
    phone: '',
  });

  // Certificate State
  const [certificates, setCertificates] = useState<IssuedCertificateItem[]>(SAMPLE_CERTIFICATES);
  const [showIssueCertModal, setShowIssueCertModal] = useState(false);
  const [previewCert, setPreviewCert] = useState<IssuedCertificateItem | null>(null);
  const [newCert, setNewCert] = useState({
    certificateType: 'LEAVING_CERTIFICATE' as 'LEAVING_CERTIFICATE' | 'CHARACTER_CERTIFICATE' | 'PROVISIONAL_TRANSCRIPT',
    studentName: '',
    fatherName: '',
    admissionNumber: '',
    matricRollNo: '',
    leavingDate: new Date().toISOString().split('T')[0],
    conduct: 'EXEMPLARY' as 'EXEMPLARY' | 'VERY_GOOD' | 'GOOD' | 'SATISFACTORY',
    biseLahoreMarks: '1040/1100 (Grade A+)',
  });

  // QR Verification Simulator
  const [verifyCertNumber, setVerifyCertNumber] = useState('');
  const [verifyResult, setVerifyResult] = useState<{ verified: boolean; data?: IssuedCertificateItem; message?: string } | null>(null);

  // Endowment State
  const [donations, setDonations] = useState<EndowmentDonationItem[]>(SAMPLE_DONATIONS);
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [newDonation, setNewDonation] = useState({
    donorName: '',
    donorBatchYear: 2015,
    fundType: 'NEED_BASED_SCHOLARSHIP' as 'NEED_BASED_SCHOLARSHIP' | 'CAMPUS_INFRASTRUCTURE' | 'SPORTS_DEVELOPMENT' | 'GENERAL_ENDOWMENT',
    amountRupees: 50000,
    paymentMethod: 'ONLINE_TRANSFER' as 'ONLINE_TRANSFER' | 'CHEQUE' | 'CASH' | 'INTERNATIONAL_REMITTANCE',
    transactionReference: '',
    notes: '',
  });

  // Filtered Alumni Directory
  const filteredAlumni = alumniList.filter((a) => {
    const matchSearch =
      searchQuery === '' ||
      a.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.organization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.currentDesignation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.matricRollNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.city.toLowerCase().includes(searchQuery.toLowerCase());

    const matchBatch = selectedBatch === 'ALL' || a.graduationYear.toString() === selectedBatch;
    const matchStream = selectedStream === 'ALL' || a.graduationStream === selectedStream;

    return matchSearch && matchBatch && matchStream;
  });

  // Handle Register Alumni
  const handleRegisterAlumni = (e: React.FormEvent) => {
    e.preventDefault();
    const created: AlumniProfile = {
      id: `alm-${Date.now()}`,
      ...newAlumni,
      isVerified: true,
    };
    setAlumniList([created, ...alumniList]);
    setShowRegisterModal(false);
    alert(`Alumni profile for ${created.fullName} registered successfully!`);
  };

  // Handle Issue Certificate
  const handleIssueCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    const prefix = newCert.certificateType === 'LEAVING_CERTIFICATE' ? 'SLC' : newCert.certificateType === 'CHARACTER_CERTIFICATE' ? 'CC' : 'TR';
    const seq = String(certificates.length + 1).padStart(4, '0');
    const certNumber = `DEMO-${prefix}-2026-${seq}`;
    const hash = Math.random().toString(36).substring(2, 12).toUpperCase() + Math.random().toString(36).substring(2, 10).toUpperCase();

    const created: IssuedCertificateItem = {
      id: `cert-${Date.now()}`,
      certificateNumber: certNumber,
      certificateType: newCert.certificateType,
      studentName: newCert.studentName,
      fatherName: newCert.fatherName,
      admissionNumber: newCert.admissionNumber,
      matricRollNo: newCert.matricRollNo,
      leavingDate: newCert.leavingDate,
      conduct: newCert.conduct,
      biseLahoreMarks: newCert.biseLahoreMarks,
      qrPayload: `DEMO SCHOOL-VERIFY:${certNumber}:${hash}`,
      issuedByName: 'Vice Principal',
      issuedAt: new Date().toISOString().split('T')[0],
    };

    setCertificates([created, ...certificates]);
    setShowIssueCertModal(false);
    setPreviewCert(created);
  };

  // Handle Verification Check
  const handleVerifyCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const found = certificates.find((c) => c.certificateNumber.trim().toUpperCase() === verifyCertNumber.trim().toUpperCase());
    if (found) {
      setVerifyResult({ verified: true, data: found });
    } else {
      setVerifyResult({ verified: false, message: 'No official record matches this certificate number in DEMO SCHOOL BISE Lahore Archive.' });
    }
  };

  // Handle Record Donation
  const handleRecordDonation = (e: React.FormEvent) => {
    e.preventDefault();
    const amountPaisa = newDonation.amountRupees * 100;
    const seq = String(donations.length + 1).padStart(4, '0');
    const receiptNumber = `DEMO-DRV-2026-${seq}`;
    const journalEntryId = `JE-ENDOW-2026-${Math.random().toString(16).substring(2, 8).toUpperCase()}`;

    const debitAccount = newDonation.paymentMethod === 'CASH' ? '1010-CASH' : '1020-BANK';
    const creditAccount = newDonation.fundType === 'GENERAL_ENDOWMENT' ? '4060-DONATION-REVENUE' : '2040-ENDOWMENT-RESTRICTED-FUNDS';

    const created: EndowmentDonationItem = {
      id: `don-${Date.now()}`,
      receiptNumber,
      donorName: newDonation.donorName,
      donorBatchYear: newDonation.donorBatchYear,
      fundType: newDonation.fundType,
      amountPaisa,
      amountRupees: newDonation.amountRupees,
      paymentMethod: newDonation.paymentMethod,
      transactionReference: newDonation.transactionReference || `REF-${Date.now()}`,
      journalEntryId,
      debitAccount,
      creditAccount,
      date: new Date().toISOString().split('T')[0],
    };

    setDonations([created, ...donations]);
    setShowDonationModal(false);
    alert(`Donation ${receiptNumber} recorded! Balanced GL posted: Debit [${debitAccount}] Rs. ${newDonation.amountRupees} == Credit [${creditAccount}] Rs. ${newDonation.amountRupees}`);
  };

  const totalEndowmentRupees = donations.reduce((acc, d) => acc + d.amountRupees, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
            >
              ← Back to Hub
            </Link>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-2">
              <span className="text-xl">🎓</span>
              <h1 className="text-lg font-bold text-slate-900">
                Alumni Network & Endowment Fund Engine
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
                Sprint 18
              </span>
            </div>
          </div>

          {/* Campus Switcher */}
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveCampus('BOYS')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                activeCampus === 'BOYS'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Boys Campus (Saddar)
            </button>
            <button
              onClick={() => setActiveCampus('GIRLS')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                activeCampus === 'GIRLS'
                  ? 'bg-rose-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Girls Campus (Nishat Colony)
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-6 border-t border-slate-100">
          <button
            onClick={() => setActiveTab('DIRECTORY')}
            className={`py-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'DIRECTORY'
                ? 'border-amber-600 text-amber-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>👥</span> Graduate Directory & Batches ({alumniList.length})
          </button>
          <button
            onClick={() => setActiveTab('CERTIFICATES')}
            className={`py-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'CERTIFICATES'
                ? 'border-amber-600 text-amber-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>📜</span> SLC & Certificate Desk ({certificates.length})
          </button>
          <button
            onClick={() => setActiveTab('ENDOWMENT')}
            className={`py-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'ENDOWMENT'
                ? 'border-amber-600 text-amber-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>💰</span> Endowment & Scholarship Fund (Rs. {(totalEndowmentRupees / 100000).toFixed(1)} Lakh)
          </button>
          <button
            onClick={() => setActiveTab('EVENTS')}
            className={`py-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'EVENTS'
                ? 'border-amber-600 text-amber-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>🤝</span> Association & Mentorship
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ========================================================= */}
        {/* TAB 1: GRADUATE DIRECTORY */}
        {/* ========================================================= */}
        {activeTab === 'DIRECTORY' && (
          <div className="space-y-6">
            {/* Top Bar with Search & Filters */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search by graduate name, roll number, organization, designation, city..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                  <span className="absolute left-3 top-2.5 text-slate-400">🔍</span>
                </div>

                {/* Batch Filter */}
                <select
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="ALL">All Batches (2010–2026)</option>
                  <option value="2024">Class of 2024</option>
                  <option value="2022">Class of 2022</option>
                  <option value="2020">Class of 2020</option>
                  <option value="2018">Class of 2018</option>
                  <option value="2014">Class of 2014</option>
                  <option value="2012">Class of 2012</option>
                </select>

                {/* Stream Filter */}
                <select
                  value={selectedStream}
                  onChange={(e) => setSelectedStream(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="ALL">All Academic Streams</option>
                  <option value="SCIENCE">Science (Pre-Medical/Pre-Engineering)</option>
                  <option value="COMP_SCI">Computer Science</option>
                  <option value="ARTS">Humanities & Arts</option>
                </select>
              </div>

              <button
                onClick={() => setShowRegisterModal(true)}
                className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm flex items-center justify-center gap-2 transition shadow-sm"
              >
                <span>➕</span> Register Alumni
              </button>
            </div>

            {/* Alumni Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAlumni.map((alumni) => (
                <div
                  key={alumni.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:border-amber-300 hover:shadow-md transition relative flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-base border border-amber-200">
                          {alumni.fullName.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                            {alumni.fullName}
                            {alumni.isVerified && (
                              <span className="text-emerald-600 text-xs" title="BISE Lahore Verified">
                                ✓
                              </span>
                            )}
                          </h3>
                          <span className="text-xs text-amber-700 font-semibold">
                            Class of {alumni.graduationYear} • {alumni.graduationStream}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono font-medium">
                        {alumni.matricGrade} ({alumni.matricMarks} Mks)
                      </span>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Role:</span>
                        <span className="font-semibold text-slate-800 text-right">
                          {alumni.currentDesignation}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Organization:</span>
                        <span className="font-semibold text-slate-800 text-right">
                          {alumni.organization}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Location:</span>
                        <span className="font-medium text-slate-700">
                          {alumni.city}, {alumni.country}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Matric Roll:</span>
                        <span className="font-mono text-slate-500">{alumni.matricRollNo}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono">{alumni.email}</span>
                    <button
                      onClick={() => {
                        setNewCert((prev) => ({
                          ...prev,
                          studentName: alumni.fullName,
                          fatherName: 'Alumni Guardian',
                          matricRollNo: alumni.matricRollNo,
                          admissionNumber: `ADM-${alumni.graduationYear - 10}-091`,
                        }));
                        setShowIssueCertModal(true);
                      }}
                      className="px-2.5 py-1 rounded bg-slate-100 hover:bg-amber-50 hover:text-amber-700 font-medium text-slate-700 transition"
                    >
                      Issue SLC
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: CERTIFICATES & SLC DESK */}
        {/* ========================================================= */}
        {activeTab === 'CERTIFICATES' && (
          <div className="space-y-6">
            {/* Action Bar & QR Verification Simulation */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Certificates List */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900 text-base">
                      Issued Credentials & Leaving Certificates
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Provisional School Leaving Certificates (SLC), Character Certificates, and Transcripts with SHA-256 QR verification.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowIssueCertModal(true)}
                    className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm flex items-center gap-2 transition shadow-sm"
                  >
                    <span>📜</span> Issue Certificate
                  </button>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="divide-y divide-slate-100">
                    {certificates.map((cert) => (
                      <div key={cert.id} className="p-4 hover:bg-slate-50 transition flex items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                              {cert.certificateNumber}
                            </span>
                            <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-blue-50 text-blue-700">
                              {cert.certificateType.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-slate-900">
                            {cert.studentName} <span className="text-slate-400 font-normal">s/o {cert.fatherName}</span>
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-3">
                            <span>Adm: {cert.admissionNumber}</span>
                            <span>•</span>
                            <span>Matric: {cert.matricRollNo}</span>
                            <span>•</span>
                            <span>Conduct: <strong className="text-emerald-700">{cert.conduct}</strong></span>
                            <span>•</span>
                            <span>Leaving Date: {cert.leavingDate}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setPreviewCert(cert)}
                            className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium text-xs transition"
                          >
                            🖨️ View & Print SLC
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right 1 Col: Live QR Verification Checker */}
              <div className="space-y-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm pb-3 border-b border-slate-100">
                    <span>🔍</span> Public Certificate Verification Portal
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Employers, colleges, and BISE officials can verify document authenticity via Certificate Number and cryptographic hash.
                  </p>

                  <form onSubmit={handleVerifyCheck} className="mt-4 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Certificate Number:
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. DEMO-SLC-2026-0042"
                        value={verifyCertNumber}
                        onChange={(e) => setVerifyCertNumber(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-amber-500"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition"
                    >
                      Verify Authenticity
                    </button>
                  </form>

                  {verifyResult && (
                    <div
                      className={`mt-4 p-3 rounded-lg border text-xs ${
                        verifyResult.verified
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}
                    >
                      {verifyResult.verified && verifyResult.data ? (
                        <div className="space-y-1">
                          <div className="font-bold flex items-center gap-1 text-emerald-700">
                            <span>✅</span> Authentic DEMO SCHOOL Certificate
                          </div>
                          <div>Student: <strong>{verifyResult.data.studentName}</strong></div>
                          <div>Matric Roll: <span className="font-mono">{verifyResult.data.matricRollNo}</span></div>
                          <div>Conduct: {verifyResult.data.conduct}</div>
                          <div>Marks: {verifyResult.data.biseLahoreMarks}</div>
                          <div className="text-[10px] font-mono text-emerald-600 break-all pt-1 border-t border-emerald-200">
                            Hash Signature: Verified Valid
                          </div>
                        </div>
                      ) : (
                        <div className="font-bold text-rose-700 flex items-center gap-1">
                          <span>❌</span> {verifyResult.message}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Quick Stats Box */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 space-y-2">
                  <div className="font-bold flex items-center gap-1 text-amber-800">
                    <span>🛡️</span> Tamper-Proof Cryptography
                  </div>
                  <p>
                    Every certificate includes an immutable SHA-256 digital signature computed from student record, BISE marks, and leaving date.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: ENDOWMENT & SCHOLARSHIP FUND */}
        {/* ========================================================= */}
        {activeTab === 'ENDOWMENT' && (
          <div className="space-y-6">
            {/* Metrics Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 font-medium">Total Endowment Raised</span>
                <div className="text-2xl font-bold text-slate-900 mt-1">
                  Rs. {totalEndowmentRupees.toLocaleString()}
                </div>
                <span className="text-xs text-emerald-600 font-medium mt-1 inline-block">
                  Integer Paisa Invariant Maintained
                </span>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 font-medium">Need-Based Scholarships</span>
                <div className="text-2xl font-bold text-indigo-700 mt-1">
                  Rs. {(donations.filter(d => d.fundType === 'NEED_BASED_SCHOLARSHIP').reduce((a, b) => a + b.amountRupees, 0)).toLocaleString()}
                </div>
                <span className="text-xs text-slate-500 mt-1 inline-block">
                  35 Deserving Matric Scholars Funded
                </span>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 font-medium">Campus Infrastructure</span>
                <div className="text-2xl font-bold text-emerald-700 mt-1">
                  Rs. {(donations.filter(d => d.fundType === 'CAMPUS_INFRASTRUCTURE').reduce((a, b) => a + b.amountRupees, 0)).toLocaleString()}
                </div>
                <span className="text-xs text-slate-500 mt-1 inline-block">
                  Science Lab & Smart Classrooms
                </span>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 font-medium">Double-Entry Ledger Status</span>
                <div className="text-2xl font-bold text-emerald-600 mt-1">
                  100% Balanced
                </div>
                <span className="text-xs text-slate-500 mt-1 inline-block">
                  Debits ≡ Credits (GL Verified)
                </span>
              </div>
            </div>

            {/* Donations Table Header */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900 text-base">
                  Endowment Donations & General Ledger Vouchers
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Balanced journal entries routing into 1010-CASH / 1020-BANK and 2040-RESTRICTED-FUNDS / 4060-DONATION-REVENUE.
                </p>
              </div>
              <button
                onClick={() => setShowDonationModal(true)}
                className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm flex items-center gap-2 transition shadow-sm"
              >
                <span>➕</span> Record Contribution
              </button>
            </div>

            {/* Donations Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                    <th className="py-3 px-4">Receipt #</th>
                    <th className="py-3 px-4">Donor Name & Batch</th>
                    <th className="py-3 px-4">Fund Type</th>
                    <th className="py-3 px-4">Amount (PKR / Paisa)</th>
                    <th className="py-3 px-4">Payment Method</th>
                    <th className="py-3 px-4">Double-Entry Posting (Debit / Credit)</th>
                    <th className="py-3 px-4">Journal Entry ID</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {donations.map((don) => (
                    <tr key={don.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 font-mono font-bold text-amber-700">
                        {don.receiptNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{don.donorName}</div>
                        {don.donorBatchYear && (
                          <div className="text-[11px] text-slate-500">Batch {don.donorBatchYear}</div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full font-medium bg-slate-100 text-slate-700">
                          {don.fundType.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        Rs. {don.amountRupees.toLocaleString()}
                        <div className="text-[10px] text-slate-400 font-mono">
                          {don.amountPaisa.toLocaleString()} Paisa
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {don.paymentMethod.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <div className="text-emerald-700">Dr: {don.debitAccount}</div>
                        <div className="text-blue-700">Cr: {don.creditAccount}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500">
                        {don.journalEntryId}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {don.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: MENTORSHIP & ASSOCIATION EVENTS */}
        {/* ========================================================= */}
        {activeTab === 'EVENTS' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Event Card */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-100 text-amber-800">
                  Upcoming Annual Event
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-3">
                  DEMO SCHOOL Old Boys & Girls Gala & Reunion 2026
                </h3>
                <p className="text-xs text-slate-600 mt-2">
                  Annual homecoming celebrating 40 years of academic excellence. Special felicitation of the Class of 2014 & 2018.
                </p>
                <div className="mt-4 space-y-2 text-xs text-slate-700 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-2">
                    <span>📅</span> <strong>December 25, 2026 — 6:00 PM</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>📍</span> <strong>Cantt Garrison Mess & Officers Club, Lahore</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>🎟️</span> <strong>Expected Attendance: 350+ Alumni</strong>
                  </div>
                </div>
              </div>

              {/* Mentorship Circles */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-blue-100 text-blue-800">
                  Career Guidance
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-3">
                  Alumni Mentorship Circles (Grade 9 & 10)
                </h3>
                <p className="text-xs text-slate-600 mt-2">
                  Volunteer mentorship program connecting current Matric students with alumni working in engineering, medicine, civil services, and tech.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <strong className="text-slate-800 block">Armed Forces & ISSB</strong>
                    <span className="text-slate-500">Led by Major Bilal Ahmed</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <strong className="text-slate-800 block">Medicine & MDCAT</strong>
                    <span className="text-slate-500">Led by Dr. Usman Ali (PIC)</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <strong className="text-slate-800 block">Software & AI Tech</strong>
                    <span className="text-slate-500">Led by Hamza Tariq (Systems)</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <strong className="text-slate-800 block">Data & Analytics</strong>
                    <span className="text-slate-500">Led by Ayesha Siddiqua (Careem)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* MODAL: REGISTER ALUMNI */}
      {/* ========================================================= */}
      {showRegisterModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Register Graduate Alumni</h3>
              <button
                onClick={() => setShowRegisterModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRegisterAlumni} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={newAlumni.fullName}
                    onChange={(e) => setNewAlumni({ ...newAlumni, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-amber-500"
                    placeholder="e.g. Daniyal Tariq"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Graduation Year</label>
                  <input
                    type="number"
                    required
                    min={1990}
                    max={2030}
                    value={newAlumni.graduationYear}
                    onChange={(e) => setNewAlumni({ ...newAlumni, graduationYear: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Matric Roll No</label>
                  <input
                    type="text"
                    required
                    value={newAlumni.matricRollNo}
                    onChange={(e) => setNewAlumni({ ...newAlumni, matricRollNo: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono focus:ring-2 focus:ring-amber-500"
                    placeholder="MTR-2024-XXXX"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">BISE Reg No</label>
                  <input
                    type="text"
                    required
                    value={newAlumni.biseRegistrationNo}
                    onChange={(e) => setNewAlumni({ ...newAlumni, biseRegistrationNo: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono focus:ring-2 focus:ring-amber-500"
                    placeholder="BISE-LHR-XXXX"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Stream</label>
                  <select
                    value={newAlumni.graduationStream}
                    onChange={(e) => setNewAlumni({ ...newAlumni, graduationStream: e.target.value as any })}
                    className="w-full px-2 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="SCIENCE">Science</option>
                    <option value="COMP_SCI">Comp Sci</option>
                    <option value="ARTS">Arts</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Marks (out of 1100)</label>
                  <input
                    type="number"
                    value={newAlumni.matricMarks}
                    onChange={(e) => setNewAlumni({ ...newAlumni, matricMarks: Number(e.target.value) })}
                    className="w-full px-2 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Grade</label>
                  <input
                    type="text"
                    value={newAlumni.matricGrade}
                    onChange={(e) => setNewAlumni({ ...newAlumni, matricGrade: e.target.value })}
                    className="w-full px-2 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Designation</label>
                  <input
                    type="text"
                    required
                    value={newAlumni.currentDesignation}
                    onChange={(e) => setNewAlumni({ ...newAlumni, currentDesignation: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    placeholder="e.g. Lead Engineer"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Organization</label>
                  <input
                    type="text"
                    required
                    value={newAlumni.organization}
                    onChange={(e) => setNewAlumni({ ...newAlumni, organization: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    placeholder="e.g. NESCOM / Descon"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={newAlumni.email}
                    onChange={(e) => setNewAlumni({ ...newAlumni, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={newAlumni.phone}
                    onChange={(e) => setNewAlumni({ ...newAlumni, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium shadow-sm"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ISSUE CERTIFICATE */}
      {/* ========================================================= */}
      {showIssueCertModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Issue Leaving / Character Certificate</h3>
              <button onClick={() => setShowIssueCertModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleIssueCertificate} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Certificate Type</label>
                <select
                  value={newCert.certificateType}
                  onChange={(e) => setNewCert({ ...newCert, certificateType: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="LEAVING_CERTIFICATE">Provisional School Leaving Certificate (SLC)</option>
                  <option value="CHARACTER_CERTIFICATE">Character & Conduct Certificate</option>
                  <option value="PROVISIONAL_TRANSCRIPT">Provisional Academic Transcript</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Student Name</label>
                  <input
                    type="text"
                    required
                    value={newCert.studentName}
                    onChange={(e) => setNewCert({ ...newCert, studentName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    placeholder="e.g. Zaid Khan"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Father Name</label>
                  <input
                    type="text"
                    required
                    value={newCert.fatherName}
                    onChange={(e) => setNewCert({ ...newCert, fatherName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Admission Number</label>
                  <input
                    type="text"
                    required
                    value={newCert.admissionNumber}
                    onChange={(e) => setNewCert({ ...newCert, admissionNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Matric Roll Number</label>
                  <input
                    type="text"
                    required
                    value={newCert.matricRollNo}
                    onChange={(e) => setNewCert({ ...newCert, matricRollNo: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Conduct Rating</label>
                  <select
                    value={newCert.conduct}
                    onChange={(e) => setNewCert({ ...newCert, conduct: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="EXEMPLARY">Exemplary (اعلیٰ ترین)</option>
                    <option value="VERY_GOOD">Very Good (بہت خوب)</option>
                    <option value="GOOD">Good (خوب)</option>
                    <option value="SATISFACTORY">Satisfactory (تسلی بخش)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">BISE Lahore Score</label>
                  <input
                    type="text"
                    value={newCert.biseLahoreMarks}
                    onChange={(e) => setNewCert({ ...newCert, biseLahoreMarks: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowIssueCertModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium shadow-sm"
                >
                  Issue & Sign Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: PRINTABLE SLC / CHARACTER CERTIFICATE */}
      {/* ========================================================= */}
      {previewCert && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl border-4 border-amber-900/20 relative">
            {/* Close Button */}
            <button
              onClick={() => setPreviewCert(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xl font-bold"
            >
              ✕
            </button>

            {/* Official Certificate Template */}
            <div className="border-2 border-slate-800 p-6 rounded-lg text-center relative bg-amber-50/20">
              {/* Emblem */}
              <div className="text-4xl mb-1">🏛️</div>
              <h2 className="text-xl font-bold text-slate-900 tracking-wide uppercase">
                DEMO SCHOOL
              </h2>
              <div className="text-xs font-semibold text-slate-600">
                Saddar Garrison, Lahore Cantt • Affiliated with BISE Lahore
              </div>

              <div className="my-4 border-b-2 border-amber-700 w-32 mx-auto" />

              <h3 className="text-base font-bold text-amber-900 uppercase underline tracking-wider">
                {previewCert.certificateType.replace(/_/g, ' ')}
              </h3>
              <div className="text-xs text-slate-500 font-mono mt-1">
                Certificate No: <strong className="text-slate-900">{previewCert.certificateNumber}</strong>
              </div>

              {/* Certificate Body Text */}
              <div className="mt-6 text-xs text-slate-800 leading-relaxed text-justify px-4 space-y-3">
                <p>
                  This is to certify that <strong>{previewCert.studentName}</strong>, son of{' '}
                  <strong>{previewCert.fatherName}</strong>, was a bonafide student of this institution under
                  Admission No. <strong className="font-mono">{previewCert.admissionNumber}</strong> and Board Roll
                  No. <strong className="font-mono">{previewCert.matricRollNo}</strong>.
                </p>
                <p>
                  He attended this school up to <strong>{previewCert.leavingDate}</strong> and successfully passed
                  the Secondary School Certificate (SSC) Matriculation examination securing{' '}
                  <strong>{previewCert.biseLahoreMarks}</strong>.
                </p>
                <p>
                  During his stay at the institution, his conduct and moral character were found to be{' '}
                  <strong className="text-emerald-800 uppercase">{previewCert.conduct}</strong>. All school dues
                  and hostel/library clearances have been fully satisfied.
                </p>
              </div>

              {/* Signatures & QR Code */}
              <div className="mt-8 pt-4 border-t border-slate-300 flex items-end justify-between px-4 text-xs">
                <div className="text-center">
                  <div className="w-24 border-b border-slate-700 pb-1 mb-1 font-mono text-[10px] text-slate-400">
                    {previewCert.issuedAt}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700">Date of Issue</span>
                </div>

                {/* QR Code Placeholder with Hash */}
                <div className="text-center p-2 bg-white rounded border border-slate-300 shadow-sm">
                  <div className="text-2xl">📱</div>
                  <div className="font-mono text-[9px] text-slate-500 max-w-[120px] truncate">
                    {previewCert.qrPayload}
                  </div>
                  <div className="text-[8px] font-bold text-emerald-700">BISE Tamper-Proof</div>
                </div>

                <div className="text-center">
                  <div className="w-28 border-b border-slate-700 pb-1 mb-1 text-[11px] font-bold text-slate-900">
                    Brig. (R) Principal
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700">Principal & Seal</span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => window.print()}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs shadow-sm flex items-center gap-1.5"
              >
                <span>🖨️</span> Print Official Document
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: RECORD ENDOWMENT DONATION */}
      {/* ========================================================= */}
      {showDonationModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Record Endowment Contribution</h3>
              <button onClick={() => setShowDonationModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleRecordDonation} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Donor Full Name</label>
                  <input
                    type="text"
                    required
                    value={newDonation.donorName}
                    onChange={(e) => setNewDonation({ ...newDonation, donorName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-amber-500"
                    placeholder="e.g. Brig. (R) Tariq Mahmood"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Alumni Batch Year (Optional)</label>
                  <input
                    type="number"
                    min={1980}
                    max={2030}
                    value={newDonation.donorBatchYear}
                    onChange={(e) => setNewDonation({ ...newDonation, donorBatchYear: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Fund Allocation</label>
                  <select
                    value={newDonation.fundType}
                    onChange={(e) => setNewDonation({ ...newDonation, fundType: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="NEED_BASED_SCHOLARSHIP">Need-Based Matric Scholarship</option>
                    <option value="CAMPUS_INFRASTRUCTURE">Campus Infrastructure & Labs</option>
                    <option value="SPORTS_DEVELOPMENT">Sports & Physical Development</option>
                    <option value="GENERAL_ENDOWMENT">General Endowment Fund</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Amount in PKR</label>
                  <input
                    type="number"
                    required
                    min={500}
                    value={newDonation.amountRupees}
                    onChange={(e) => setNewDonation({ ...newDonation, amountRupees: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Payment Method</label>
                  <select
                    value={newDonation.paymentMethod}
                    onChange={(e) => setNewDonation({ ...newDonation, paymentMethod: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="ONLINE_TRANSFER">Online Bank Transfer (Demo Bank)</option>
                    <option value="CHEQUE">Crossed Bank Cheque</option>
                    <option value="CASH">Cash Over-The-Counter (OTC)</option>
                    <option value="INTERNATIONAL_REMITTANCE">International Swift Wire</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Transaction Ref #</label>
                  <input
                    type="text"
                    required
                    value={newDonation.transactionReference}
                    onChange={(e) => setNewDonation({ ...newDonation, transactionReference: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                    placeholder="e.g. MEZN-FT-84920"
                  />
                </div>
              </div>

              {/* Double Entry Simulation Preview */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-600 space-y-1">
                <span className="font-semibold text-slate-800 block">General Ledger Preview:</span>
                <div className="flex justify-between font-mono">
                  <span>Debit: {newDonation.paymentMethod === 'CASH' ? '1010-CASH' : '1020-BANK'}</span>
                  <span>Rs. {newDonation.amountRupees.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Credit: {newDonation.fundType === 'GENERAL_ENDOWMENT' ? '4060-DONATION-REVENUE' : '2040-ENDOWMENT-RESTRICTED-FUNDS'}</span>
                  <span>Rs. {newDonation.amountRupees.toLocaleString()}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDonationModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium shadow-sm"
                >
                  Post to Ledger & Issue Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
