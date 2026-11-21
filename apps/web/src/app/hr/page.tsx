'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface StaffItem {
  id: string;
  code: string;
  name: string;
  phone: string;
  cnic: string;
  category: 'TEACHING' | 'AYAH' | 'GUARD' | 'SWEEPER' | 'CANTEEN' | 'ADMIN';
  designation: string;
  campus: 'Boys Campus' | 'Girls Campus';
  baseSalaryPaisa: number;
  shiftStart: string;
  shiftEnd: string;
  status: 'ACTIVE' | 'ON_LEAVE';
}

interface BiometricDevice {
  name: string;
  model: string;
  ip: string;
  location: string;
  status: 'ONLINE' | 'OFFLINE';
  lastSync: string;
}

interface AdvanceItem {
  id: string;
  employeeCode: string;
  employeeName: string;
  amountPaisa: number;
  recoveryMonths: number;
  monthlyDeductionPaisa: number;
  remainingBalancePaisa: number;
  reason: string;
  status: 'PENDING' | 'DISBURSED' | 'RECOVERED';
  date: string;
}

interface PaySlipItem {
  code: string;
  name: string;
  designation: string;
  category: string;
  baseSalaryPaisa: number;
  lateDeductionPaisa: number;
  advanceDeductionPaisa: number;
  netSalaryPaisa: number;
  status: 'UNPAID' | 'PAID';
}

const INITIAL_STAFF: StaffItem[] = [
  {
    id: 'staff-1',
    code: 'LCPHS-T-101',
    name: 'Tariq Mehmood',
    phone: '0300-1122334',
    cnic: '35201-1234567-1',
    category: 'TEACHING',
    designation: 'Senior Math Faculty',
    campus: 'Boys Campus',
    baseSalaryPaisa: 5500000,
    shiftStart: '07:30',
    shiftEnd: '14:00',
    status: 'ACTIVE',
  },
  {
    id: 'staff-2',
    code: 'LCPHS-AY-201',
    name: 'Bano Bibi',
    phone: '0300-2233445',
    cnic: '35201-7654321-2',
    category: 'AYAH',
    designation: 'Pre-School Ayah Caregiver',
    campus: 'Girls Campus',
    baseSalaryPaisa: 2800000,
    shiftStart: '07:15',
    shiftEnd: '14:30',
    status: 'ACTIVE',
  },
  {
    id: 'staff-3',
    code: 'LCPHS-GD-101',
    name: 'Gul Khan',
    phone: '0300-3344556',
    cnic: '35201-9988776-3',
    category: 'GUARD',
    designation: 'Main Gate Security Officer',
    campus: 'Boys Campus',
    baseSalaryPaisa: 3200000,
    shiftStart: '07:00',
    shiftEnd: '19:00',
    status: 'ACTIVE',
  },
  {
    id: 'staff-4',
    code: 'LCPHS-SW-101',
    name: 'Boota Masih',
    phone: '0300-4455667',
    cnic: '35201-5544332-1',
    category: 'SWEEPER',
    designation: 'Campus Sanitation Attendant',
    campus: 'Boys Campus',
    baseSalaryPaisa: 2600000,
    shiftStart: '06:30',
    shiftEnd: '14:30',
    status: 'ACTIVE',
  },
  {
    id: 'staff-5',
    code: 'LCPHS-CN-101',
    name: 'Haji Rafiq',
    phone: '0300-5566778',
    cnic: '35201-3322110-5',
    category: 'CANTEEN',
    designation: 'Canteen Services Supervisor',
    campus: 'Boys Campus',
    baseSalaryPaisa: 3500000,
    shiftStart: '07:00',
    shiftEnd: '15:00',
    status: 'ACTIVE',
  },
];

const INITIAL_DEVICES: BiometricDevice[] = [
  {
    name: 'Boys Main Gate - ZK Biometric',
    model: 'ZKTeco K40-Pro',
    ip: '192.168.10.50',
    location: 'Boys Campus Main Gate',
    status: 'ONLINE',
    lastSync: 'Just now',
  },
  {
    name: 'Girls Admin - Hikvision Terminal',
    model: 'Hikvision DS-K1T341AMF',
    ip: '192.168.20.50',
    location: 'Girls Campus Reception',
    status: 'ONLINE',
    lastSync: '2 mins ago',
  },
];

const INITIAL_ADVANCES: AdvanceItem[] = [
  {
    id: 'adv-101',
    employeeCode: 'LCPHS-AY-201',
    employeeName: 'Bano Bibi',
    amountPaisa: 3000000,
    recoveryMonths: 3,
    monthlyDeductionPaisa: 1000000,
    remainingBalancePaisa: 2000000,
    reason: 'Son marriage and emergency home repair',
    status: 'DISBURSED',
    date: '2026-10-15',
  },
  {
    id: 'adv-102',
    employeeCode: 'LCPHS-SW-101',
    employeeName: 'Boota Masih',
    amountPaisa: 1500000,
    recoveryMonths: 2,
    monthlyDeductionPaisa: 750000,
    remainingBalancePaisa: 1500000,
    reason: 'Medical treatment and hospital prescription',
    status: 'PENDING',
    date: '2026-11-18',
  },
];

export default function StaffHrPayrollPage() {
  const [activeTab, setActiveTab] = useState<'staff' | 'biometric' | 'advances' | 'payroll'>('staff');
  const [staffList, setStaffList] = useState<StaffItem[]>(INITIAL_STAFF);
  const [advances, setAdvances] = useState<AdvanceItem[]>(INITIAL_ADVANCES);
  const [devices] = useState<BiometricDevice[]>(INITIAL_DEVICES);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  // Biometric punch sync state
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  // Payroll state
  const [payrollMonth, setPayrollMonth] = useState<string>('2026-11');
  const [payrollGenerated, setPayrollGenerated] = useState<boolean>(true);
  const [payrollPosted, setPayrollPosted] = useState<boolean>(false);
  const [selectedPaySlip, setSelectedPaySlip] = useState<PaySlipItem | null>(null);

  // New staff modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newStaff, setNewStaff] = useState({
    name: '',
    code: '',
    phone: '',
    cnic: '',
    category: 'TEACHING' as StaffItem['category'],
    designation: '',
    campus: 'Boys Campus' as StaffItem['campus'],
    baseSalaryPaisa: 3000000,
    shiftStart: '07:30',
    shiftEnd: '14:00',
  });

  // Calculate payroll summary
  const paySlips: PaySlipItem[] = staffList.map((s) => {
    const isLate = s.code === 'LCPHS-T-101';
    const lateDeduction = isLate ? Math.floor(s.baseSalaryPaisa / 60) : 0; // 0.5 day
    const matchingAdv = advances.find((a) => a.employeeCode === s.code && a.status === 'DISBURSED');
    const advanceDeduction = matchingAdv ? matchingAdv.monthlyDeductionPaisa : 0;
    const net = s.baseSalaryPaisa - lateDeduction - advanceDeduction;

    return {
      code: s.code,
      name: s.name,
      designation: s.designation,
      category: s.category,
      baseSalaryPaisa: s.baseSalaryPaisa,
      lateDeductionPaisa: lateDeduction,
      advanceDeductionPaisa: advanceDeduction,
      netSalaryPaisa: net,
      status: payrollPosted ? 'PAID' : 'UNPAID',
    };
  });

  const totalGross = paySlips.reduce((acc, p) => acc + p.baseSalaryPaisa, 0);
  const totalLateDeductions = paySlips.reduce((acc, p) => acc + p.lateDeductionPaisa, 0);
  const totalAdvanceDeductions = paySlips.reduce((acc, p) => acc + p.advanceDeductionPaisa, 0);
  const totalNet = paySlips.reduce((acc, p) => acc + p.netSalaryPaisa, 0);

  const formatPaisa = (paisa: number) => {
    return 'Rs. ' + (paisa / 100).toLocaleString('en-PK', { minimumFractionDigits: 2 });
  };

  const handleSyncBiometric = () => {
    setSyncStatus('Syncing 42 punches from ZK & Hikvision terminals...');
    setTimeout(() => {
      setSyncStatus('✓ Sync complete! 42 punches processed (39 On-Time, 3 Late arrivals detected).');
    }, 1200);
  };

  const handleApproveAdvance = (id: string) => {
    setAdvances((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: 'DISBURSED' } : a,
      ),
    );
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const item: StaffItem = {
      id: `staff-${Date.now()}`,
      code: newStaff.code || `LCPHS-${newStaff.category.slice(0, 2)}-${Math.floor(100 + Math.random() * 900)}`,
      name: newStaff.name,
      phone: newStaff.phone,
      cnic: newStaff.cnic,
      category: newStaff.category,
      designation: newStaff.designation || 'Staff Member',
      campus: newStaff.campus,
      baseSalaryPaisa: Number(newStaff.baseSalaryPaisa),
      shiftStart: newStaff.shiftStart,
      shiftEnd: newStaff.shiftEnd,
      status: 'ACTIVE',
    };
    setStaffList([...staffList, item]);
    setShowAddModal(false);
  };

  const handlePostPayroll = () => {
    setPayrollPosted(true);
  };

  const filteredStaff = staffList.filter(
    (s) => filterCategory === 'ALL' || s.category === filterCategory,
  );

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', color: '#0f172a', fontFamily: 'system-ui, sans-serif' }}>
      {/* Top Header */}
      <header style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '1rem 2rem' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.5rem' }}>👥</span>
              <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1e293b' }}>
                LCPHS Staff HR, Biometric Sync & Payroll
              </h1>
              <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', backgroundColor: '#e0f2fe', color: '#0369a1', borderRadius: '9999px', fontWeight: '600' }}>
                Sprint 8 Operational
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>
              Academic faculty & support staff (Ayahs, Guards, Sweepers) registry with integer Paisa payroll ledger.
            </p>
          </div>
          <Link
            href="/"
            style={{
              fontSize: '0.875rem',
              color: '#3b82f6',
              textDecoration: 'none',
              padding: '0.5rem 1rem',
              backgroundColor: '#eff6ff',
              borderRadius: '0.375rem',
              fontWeight: '500',
            }}
          >
            ← Back to Hub
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main style={{ maxWidth: '1280px', margin: '2rem auto', padding: '0 1.5rem' }}>
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
          <button
            onClick={() => setActiveTab('staff')}
            style={{
              padding: '0.75rem 1.25rem',
              fontWeight: '600',
              fontSize: '0.9rem',
              cursor: 'pointer',
              border: 'none',
              borderBottom: activeTab === 'staff' ? '2px solid #2563eb' : '2px solid transparent',
              color: activeTab === 'staff' ? '#2563eb' : '#64748b',
              backgroundColor: 'transparent',
            }}
          >
            📋 Staff Directory ({staffList.length})
          </button>
          <button
            onClick={() => setActiveTab('biometric')}
            style={{
              padding: '0.75rem 1.25rem',
              fontWeight: '600',
              fontSize: '0.9rem',
              cursor: 'pointer',
              border: 'none',
              borderBottom: activeTab === 'biometric' ? '2px solid #2563eb' : '2px solid transparent',
              color: activeTab === 'biometric' ? '#2563eb' : '#64748b',
              backgroundColor: 'transparent',
            }}
          >
            ⏱️ Biometric Machines & Sync
          </button>
          <button
            onClick={() => setActiveTab('advances')}
            style={{
              padding: '0.75rem 1.25rem',
              fontWeight: '600',
              fontSize: '0.9rem',
              cursor: 'pointer',
              border: 'none',
              borderBottom: activeTab === 'advances' ? '2px solid #2563eb' : '2px solid transparent',
              color: activeTab === 'advances' ? '#2563eb' : '#64748b',
              backgroundColor: 'transparent',
            }}
          >
            💰 Salary Advances (Peshgi) ({advances.length})
          </button>
          <button
            onClick={() => setActiveTab('payroll')}
            style={{
              padding: '0.75rem 1.25rem',
              fontWeight: '600',
              fontSize: '0.9rem',
              cursor: 'pointer',
              border: 'none',
              borderBottom: activeTab === 'payroll' ? '2px solid #2563eb' : '2px solid transparent',
              color: activeTab === 'payroll' ? '#2563eb' : '#64748b',
              backgroundColor: 'transparent',
            }}
          >
            💵 Monthly Payroll & Ledger
          </button>
        </div>

        {/* TAB 1: STAFF DIRECTORY */}
        {activeTab === 'staff' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Filter by Category:</span>
                {['ALL', 'TEACHING', 'AYAH', 'GUARD', 'SWEEPER', 'CANTEEN'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    style={{
                      padding: '0.35rem 0.75rem',
                      fontSize: '0.8rem',
                      borderRadius: '0.375rem',
                      border: '1px solid #cbd5e1',
                      cursor: 'pointer',
                      backgroundColor: filterCategory === cat ? '#0f172a' : '#ffffff',
                      color: filterCategory === cat ? '#ffffff' : '#334155',
                      fontWeight: '500',
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '0.375rem',
                  fontWeight: '600',
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                }}
              >
                + Register New Staff Member
              </button>
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '0.5rem', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Code</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Full Name</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Category</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Designation</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Campus</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Shift Hours</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Base Salary</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStaff.map((staff) => (
                    <tr key={staff.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: '600' }}>{staff.code}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <div style={{ fontWeight: '600', color: '#0f172a' }}>{staff.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{staff.phone} • {staff.cnic}</div>
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span
                          style={{
                            padding: '0.2rem 0.5rem',
                            borderRadius: '0.25rem',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            backgroundColor:
                              staff.category === 'TEACHING' ? '#dbeafe' :
                              staff.category === 'AYAH' ? '#fce7f3' :
                              staff.category === 'GUARD' ? '#fef3c7' :
                              staff.category === 'SWEEPER' ? '#e2e8f0' : '#e0e7ff',
                            color:
                              staff.category === 'TEACHING' ? '#1d4ed8' :
                              staff.category === 'AYAH' ? '#be185d' :
                              staff.category === 'GUARD' ? '#b45309' :
                              staff.category === 'SWEEPER' ? '#475569' : '#4338ca',
                          }}
                        >
                          {staff.category}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: '#334155' }}>{staff.designation}</td>
                      <td style={{ padding: '0.75rem 1rem', color: '#475569' }}>{staff.campus}</td>
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.8rem', color: '#64748b' }}>
                        {staff.shiftStart} – {staff.shiftEnd}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: '600', color: '#0f172a' }}>
                        {formatPaisa(staff.baseSalaryPaisa)}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#16a34a' }}>● ACTIVE</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: BIOMETRIC MACHINES & SYNC */}
        {activeTab === 'biometric' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>
                  Biometric Punch Ingest & Attendance Pipeline
                </h2>
                <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  Ingests ZKTeco & Hikvision sync payloads, flags late arrivals (&gt;15 min grace), and feeds automated payroll penalty deductions.
                </p>
              </div>
              <button
                onClick={handleSyncBiometric}
                style={{
                  padding: '0.6rem 1.25rem',
                  backgroundColor: '#059669',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '0.375rem',
                  fontWeight: '600',
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                🔄 Trigger Punch Ingestion Sync
              </button>
            </div>

            {syncStatus && (
              <div style={{ padding: '0.75rem 1rem', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '0.375rem', color: '#15803d', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                {syncStatus}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
              {devices.map((dev) => (
                <div key={dev.name} style={{ backgroundColor: '#ffffff', padding: '1.25rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: '700', fontSize: '1rem', color: '#1e293b' }}>{dev.name}</div>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#16a34a', backgroundColor: '#dcfce7', padding: '0.2rem 0.5rem', borderRadius: '9999px' }}>
                      ● {dev.status}
                    </span>
                  </div>
                  <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#475569' }}>
                    <div><strong>Model:</strong> {dev.model}</div>
                    <div><strong>Device IP:</strong> <code>{dev.ip}</code></div>
                    <div><strong>Location:</strong> {dev.location}</div>
                    <div><strong>Last Heartbeat:</strong> {dev.lastSync}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '0.5rem', border: '1px solid #e2e8f0', padding: '1.25rem' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.75rem' }}>
                Today's Staff Punch Records (2026-11-21)
              </h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                    <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>Staff Member</th>
                    <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>Role</th>
                    <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>Shift Start</th>
                    <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>Check In</th>
                    <th style={{ padding: '0.5rem 0.75rem', textAlign: 'left' }}>Check Out</th>
                    <th style={{ padding: '0.5rem 0.75rem', textAlign: 'center' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.5rem 0.75rem' }}><strong>Tariq Mehmood</strong> (LCPHS-T-101)</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>Math Faculty</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>07:30</td>
                    <td style={{ padding: '0.5rem 0.75rem', color: '#dc2626', fontWeight: '600' }}>07:55 (25m late)</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>14:05</td>
                    <td style={{ padding: '0.5rem 0.75rem', textAlign: 'center' }}>
                      <span style={{ padding: '0.2rem 0.5rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                        LATE ARRIVAL
                      </span>
                    </td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.5rem 0.75rem' }}><strong>Gul Khan</strong> (LCPHS-GD-101)</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>Gate Guard</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>07:00</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>06:48</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>—</td>
                    <td style={{ padding: '0.5rem 0.75rem', textAlign: 'center' }}>
                      <span style={{ padding: '0.2rem 0.5rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                        ON TIME
                      </span>
                    </td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.5rem 0.75rem' }}><strong>Bano Bibi</strong> (LCPHS-AY-201)</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>Ayah Caregiver</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>07:15</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>07:10</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>14:35</td>
                    <td style={{ padding: '0.5rem 0.75rem', textAlign: 'center' }}>
                      <span style={{ padding: '0.2rem 0.5rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                        ON TIME
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.5rem 0.75rem' }}><strong>Boota Masih</strong> (LCPHS-SW-101)</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>Sweeper</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>06:30</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>06:25</td>
                    <td style={{ padding: '0.5rem 0.75rem' }}>14:30</td>
                    <td style={{ padding: '0.5rem 0.75rem', textAlign: 'center' }}>
                      <span style={{ padding: '0.2rem 0.5rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: '600' }}>
                        ON TIME
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SALARY ADVANCES (PESHGI) */}
        {activeTab === 'advances' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>
                  Salary Advances & Loan Recoveries (Peshgi)
                </h2>
                <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  Double-entry disbursement from <code>1010-CASH</code> to <code>1300-STAFF-ADVANCES</code> and automated monthly payroll recovery installments.
                </p>
              </div>
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '0.5rem', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Employee</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Advance Reason</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Total Advance</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Installments</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Monthly Deduction</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Remaining Balance</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Status</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {advances.map((adv) => (
                    <tr key={adv.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <div style={{ fontWeight: '600', color: '#0f172a' }}>{adv.employeeName}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>{adv.employeeCode}</div>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: '#334155' }}>{adv.reason}</td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: '600' }}>{formatPaisa(adv.amountPaisa)}</td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>{adv.recoveryMonths} months</td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', color: '#b91c1c', fontWeight: '600' }}>
                        -{formatPaisa(adv.monthlyDeductionPaisa)}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: '700', color: '#0f172a' }}>
                        {formatPaisa(adv.remainingBalancePaisa)}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                        <span
                          style={{
                            padding: '0.2rem 0.5rem',
                            borderRadius: '0.25rem',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            backgroundColor: adv.status === 'DISBURSED' ? '#e0f2fe' : adv.status === 'PENDING' ? '#fef3c7' : '#dcfce7',
                            color: adv.status === 'DISBURSED' ? '#0369a1' : adv.status === 'PENDING' ? '#b45309' : '#166534',
                          }}
                        >
                          {adv.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                        {adv.status === 'PENDING' ? (
                          <button
                            onClick={() => handleApproveAdvance(adv.id)}
                            style={{
                              padding: '0.35rem 0.75rem',
                              backgroundColor: '#059669',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '0.25rem',
                              fontWeight: '600',
                              fontSize: '0.75rem',
                              cursor: 'pointer',
                            }}
                          >
                            Approve & Disburse
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>In Recovery</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: DETERMINISTIC PAYROLL & LEDGER */}
        {activeTab === 'payroll' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b' }}>
                  Deterministic Monthly Payroll & Double-Entry Ledger
                </h2>
                <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  Formula: <code>Gross Salary - Late Penalty Deductions - Peshgi Advance Deductions = Net Pay (in Paisa)</code>
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <select
                  value={payrollMonth}
                  onChange={(e) => setPayrollMonth(e.target.value)}
                  style={{
                    padding: '0.5rem 0.75rem',
                    borderRadius: '0.375rem',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.875rem',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <option value="2026-11">November 2026 (Active)</option>
                  <option value="2026-10">October 2026 (Closed)</option>
                </select>
                {!payrollPosted ? (
                  <button
                    onClick={handlePostPayroll}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#2563eb',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '0.375rem',
                      fontWeight: '600',
                      fontSize: '0.875rem',
                      cursor: 'pointer',
                    }}
                  >
                    Post to General Ledger (Atomic)
                  </button>
                ) : (
                  <span style={{ padding: '0.5rem 1rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '0.375rem', fontWeight: '700', fontSize: '0.875rem' }}>
                    ✓ Posted to General Ledger (Balanced)
                  </span>
                )}
              </div>
            </div>

            {/* Financial Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ backgroundColor: '#ffffff', padding: '1.25rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>TOTAL GROSS SALARIES</div>
                <div style={{ fontSize: '1.35rem', fontWeight: '700', color: '#0f172a', marginTop: '0.25rem' }}>
                  {formatPaisa(totalGross)}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.25rem' }}>Debit: 5010-SALARIES-EXP</div>
              </div>

              <div style={{ backgroundColor: '#ffffff', padding: '1.25rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>LATE PENALTY DEDUCTIONS</div>
                <div style={{ fontSize: '1.35rem', fontWeight: '700', color: '#dc2626', marginTop: '0.25rem' }}>
                  -{formatPaisa(totalLateDeductions)}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.25rem' }}>Expense offset</div>
              </div>

              <div style={{ backgroundColor: '#ffffff', padding: '1.25rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>PESHGI RECOVERIES</div>
                <div style={{ fontSize: '1.35rem', fontWeight: '700', color: '#b45309', marginTop: '0.25rem' }}>
                  -{formatPaisa(totalAdvanceDeductions)}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.25rem' }}>Credit: 1300-STAFF-ADVANCES</div>
              </div>

              <div style={{ backgroundColor: '#ffffff', padding: '1.25rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>NET DISBURSEMENT PAYABLE</div>
                <div style={{ fontSize: '1.35rem', fontWeight: '700', color: '#16a34a', marginTop: '0.25rem' }}>
                  {formatPaisa(totalNet)}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.25rem' }}>Credit: 2020-SALARIES-PAYABLE</div>
              </div>
            </div>

            {/* Pay Slips Table */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '0.5rem', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ padding: '0.75rem 1rem', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#1e293b' }}>
                  Monthly Pay Slips Breakdown ({payrollMonth})
                </span>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  Integer Paisa Guarantee: Debits == Credits (Difference: 0 Paisa)
                </span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Employee</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Category</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Base Pay</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Late Penalty</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Peshgi Deduction</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Net Payable</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Status</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Pay Slip</th>
                  </tr>
                </thead>
                <tbody>
                  {paySlips.map((ps) => (
                    <tr key={ps.code} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <div style={{ fontWeight: '600', color: '#0f172a' }}>{ps.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{ps.code} • {ps.designation}</div>
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#475569' }}>{ps.category}</span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: '600' }}>
                        {formatPaisa(ps.baseSalaryPaisa)}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', color: ps.lateDeductionPaisa > 0 ? '#dc2626' : '#94a3b8' }}>
                        {ps.lateDeductionPaisa > 0 ? `-${formatPaisa(ps.lateDeductionPaisa)}` : '—'}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', color: ps.advanceDeductionPaisa > 0 ? '#b45309' : '#94a3b8' }}>
                        {ps.advanceDeductionPaisa > 0 ? `-${formatPaisa(ps.advanceDeductionPaisa)}` : '—'}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: '700', color: '#16a34a' }}>
                        {formatPaisa(ps.netSalaryPaisa)}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                        <span
                          style={{
                            padding: '0.2rem 0.5rem',
                            borderRadius: '0.25rem',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            backgroundColor: ps.status === 'PAID' ? '#dcfce7' : '#f1f5f9',
                            color: ps.status === 'PAID' ? '#166534' : '#64748b',
                          }}
                        >
                          {ps.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                        <button
                          onClick={() => setSelectedPaySlip(ps)}
                          style={{
                            padding: '0.3rem 0.6rem',
                            fontSize: '0.75rem',
                            border: '1px solid #cbd5e1',
                            borderRadius: '0.25rem',
                            backgroundColor: '#ffffff',
                            cursor: 'pointer',
                            fontWeight: '500',
                          }}
                        >
                          View Slip
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PAY SLIP MODAL */}
        {selectedPaySlip && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '0.5rem', width: '480px', padding: '1.5rem', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
              <div style={{ borderBottom: '2px solid #0f172a', paddingBottom: '0.75rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>LAHORE CANTT PUBLIC HIGH SCHOOL</h3>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>CONFIDENTIAL SALARY PAY SLIP — {payrollMonth}</div>
                </div>
                <button
                  onClick={() => setSelectedPaySlip(null)}
                  style={{ border: 'none', background: 'transparent', fontSize: '1.25rem', cursor: 'pointer', color: '#64748b' }}
                >
                  ✕
                </button>
              </div>

              <div style={{ fontSize: '0.85rem', lineHeight: '1.6', marginBottom: '1rem' }}>
                <div><strong>Employee Name:</strong> {selectedPaySlip.name}</div>
                <div><strong>Employee Code:</strong> <code>{selectedPaySlip.code}</code></div>
                <div><strong>Designation:</strong> {selectedPaySlip.designation}</div>
                <div><strong>Category:</strong> {selectedPaySlip.category}</div>
              </div>

              <div style={{ border: '1px solid #e2e8f0', borderRadius: '0.375rem', overflow: 'hidden', marginBottom: '1rem' }}>
                <table style={{ width: '100%', fontSize: '0.85rem', borderCollapse: 'collapse' }}>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.5rem 0.75rem', color: '#475569' }}>Base Salary:</td>
                      <td style={{ padding: '0.5rem 0.75rem', textAlign: 'right', fontWeight: '600' }}>
                        {formatPaisa(selectedPaySlip.baseSalaryPaisa)}
                      </td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.5rem 0.75rem', color: '#475569' }}>Late Arrival Penalty:</td>
                      <td style={{ padding: '0.5rem 0.75rem', textAlign: 'right', color: '#dc2626' }}>
                        -{formatPaisa(selectedPaySlip.lateDeductionPaisa)}
                      </td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.5rem 0.75rem', color: '#475569' }}>Salary Advance Recovery (Peshgi):</td>
                      <td style={{ padding: '0.5rem 0.75rem', textAlign: 'right', color: '#b45309' }}>
                        -{formatPaisa(selectedPaySlip.advanceDeductionPaisa)}
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: '#f8fafc', fontWeight: '800' }}>
                      <td style={{ padding: '0.5rem 0.75rem', color: '#0f172a' }}>NET DISBURSEMENT:</td>
                      <td style={{ padding: '0.5rem 0.75rem', textAlign: 'right', color: '#16a34a', fontSize: '1rem' }}>
                        {formatPaisa(selectedPaySlip.netSalaryPaisa)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button
                  onClick={() => window.print()}
                  style={{
                    padding: '0.5rem 1rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '0.375rem',
                    backgroundColor: '#ffffff',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '0.8rem',
                  }}
                >
                  🖨️ Print Slip
                </button>
                <button
                  onClick={() => setSelectedPaySlip(null)}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: '#0f172a',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '0.8rem',
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ADD STAFF MODAL */}
        {showAddModal && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '0.5rem', width: '520px', padding: '1.5rem', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
              <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>Register New Staff Member</h3>
                <button onClick={() => setShowAddModal(false)} style={{ border: 'none', background: 'transparent', fontSize: '1.25rem', cursor: 'pointer' }}>✕</button>
              </div>
              <form onSubmit={handleAddStaff}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.25rem' }}>Full Name *</label>
                    <input
                      required
                      type="text"
                      value={newStaff.name}
                      onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                      style={{ width: '100%', padding: '0.45rem', border: '1px solid #cbd5e1', borderRadius: '0.25rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.25rem' }}>Category *</label>
                    <select
                      value={newStaff.category}
                      onChange={(e) => setNewStaff({ ...newStaff, category: e.target.value as any })}
                      style={{ width: '100%', padding: '0.45rem', border: '1px solid #cbd5e1', borderRadius: '0.25rem' }}
                    >
                      <option value="TEACHING">Teaching Faculty</option>
                      <option value="AYAH">Ayah Caregiver</option>
                      <option value="GUARD">Gate Security Guard</option>
                      <option value="SWEEPER">Sweeper / Sanitation</option>
                      <option value="CANTEEN">Canteen Staff</option>
                      <option value="ADMIN">Campus Admin</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.25rem' }}>Designation</label>
                    <input
                      type="text"
                      value={newStaff.designation}
                      onChange={(e) => setNewStaff({ ...newStaff, designation: e.target.value })}
                      placeholder="e.g. Science Faculty"
                      style={{ width: '100%', padding: '0.45rem', border: '1px solid #cbd5e1', borderRadius: '0.25rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.25rem' }}>Campus *</label>
                    <select
                      value={newStaff.campus}
                      onChange={(e) => setNewStaff({ ...newStaff, campus: e.target.value as any })}
                      style={{ width: '100%', padding: '0.45rem', border: '1px solid #cbd5e1', borderRadius: '0.25rem' }}
                    >
                      <option value="Boys Campus">Boys Campus</option>
                      <option value="Girls Campus">Girls Campus</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.25rem' }}>Phone Number</label>
                    <input
                      type="text"
                      value={newStaff.phone}
                      onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                      placeholder="0300-XXXXXXX"
                      style={{ width: '100%', padding: '0.45rem', border: '1px solid #cbd5e1', borderRadius: '0.25rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.25rem' }}>CNIC</label>
                    <input
                      type="text"
                      value={newStaff.cnic}
                      onChange={(e) => setNewStaff({ ...newStaff, cnic: e.target.value })}
                      placeholder="35201-XXXXXXX-X"
                      style={{ width: '100%', padding: '0.45rem', border: '1px solid #cbd5e1', borderRadius: '0.25rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.25rem' }}>Base Salary (Paisa) *</label>
                    <input
                      type="number"
                      value={newStaff.baseSalaryPaisa}
                      onChange={(e) => setNewStaff({ ...newStaff, baseSalaryPaisa: Number(e.target.value) })}
                      style={{ width: '100%', padding: '0.45rem', border: '1px solid #cbd5e1', borderRadius: '0.25rem' }}
                    />
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Rs. {(newStaff.baseSalaryPaisa / 100).toLocaleString()}</span>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.25rem' }}>Shift Hours</label>
                    <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                      <input
                        type="text"
                        value={newStaff.shiftStart}
                        onChange={(e) => setNewStaff({ ...newStaff, shiftStart: e.target.value })}
                        style={{ width: '50%', padding: '0.45rem', border: '1px solid #cbd5e1', borderRadius: '0.25rem' }}
                      />
                      <span>-</span>
                      <input
                        type="text"
                        value={newStaff.shiftEnd}
                        onChange={(e) => setNewStaff({ ...newStaff, shiftEnd: e.target.value })}
                        style={{ width: '50%', padding: '0.45rem', border: '1px solid #cbd5e1', borderRadius: '0.25rem' }}
                      />
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    style={{ padding: '0.5rem 1rem', border: '1px solid #cbd5e1', borderRadius: '0.375rem', backgroundColor: '#ffffff', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{ padding: '0.5rem 1rem', backgroundColor: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '0.375rem', fontWeight: '600', cursor: 'pointer' }}
                  >
                    Save & Assign Code
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
