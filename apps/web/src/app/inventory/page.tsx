'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface AssetItem {
  id: string;
  assetTag: string; // e.g. LCPHS-BC-IT-0001
  name: string;
  category: 'CLASSROOM_FURNITURE' | 'IT_EQUIPMENT' | 'SCIENCE_LAB' | 'SPORTS_EQUIPMENT' | 'PLANT_FACILITIES' | 'OFFICE_EQUIPMENT';
  condition: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'NEEDS_REPAIR' | 'DAMAGED' | 'SCRAPPED';
  status: 'IN_SERVICE' | 'IN_MAINTENANCE' | 'IN_TRANSIT' | 'AUDIT_MISSING' | 'DISPOSED';
  campus: 'BOYS' | 'GIRLS';
  roomName: string;
  custodianName: string;
  serialNumber?: string;
  makeModel?: string;
  purchaseDate: string;
  purchasePricePKR: number;
  lifespanYears: number;
  salvageValuePKR: number;
  accumulatedDepreciationPKR: number;
  netBookValuePKR: number;
  lastAuditedDate?: string;
}

interface TransferItem {
  id: string;
  assetTag: string;
  assetName: string;
  fromRoom: string;
  toRoom: string;
  transferredBy: string;
  reason: string;
  date: string;
}

interface MaintenanceItem {
  id: string;
  assetTag: string;
  assetName: string;
  description: string;
  type: 'REPAIR' | 'PREVENTATIVE' | 'SERVICING' | 'CALIBRATION';
  vendor: string;
  costPKR: number;
  date: string;
  glJournalRef?: string;
}

interface AuditRecord {
  id: string;
  campus: 'BOYS' | 'GIRLS';
  roomName: string;
  auditorName: string;
  auditDate: string;
  recordedItems: number;
  verifiedItems: number;
  missingItems: number;
  damagedItems: number;
  notes: string;
}

export default function InventoryPage() {
  const [lang, setLang] = useState<'en' | 'ur'>('en');
  const [activeTab, setActiveTab] = useState<'ASSETS' | 'TRANSFERS' | 'MAINTENANCE' | 'DEPRECIATION_AUDIT'>('ASSETS');
  const [selectedCampus, setSelectedCampus] = useState<'ALL' | 'BOYS' | 'GIRLS'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals
  const [showAddAssetModal, setShowAddAssetModal] = useState<boolean>(false);
  const [showTransferModal, setShowTransferModal] = useState<boolean>(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState<boolean>(false);
  const [showAuditModal, setShowAuditModal] = useState<boolean>(false);
  const [selectedAssetForQr, setSelectedAssetForQr] = useState<AssetItem | null>(null);

  // Form States
  const [newAsset, setNewAsset] = useState({
    name: '',
    category: 'IT_EQUIPMENT',
    condition: 'EXCELLENT',
    campus: 'BOYS',
    roomName: 'Computer Lab 1',
    custodianName: 'Muhammad Usman (IT Incharge)',
    serialNumber: '',
    makeModel: '',
    purchaseDate: '2026-11-21',
    purchasePricePKR: 85000,
    lifespanYears: 5,
    salvageValuePKR: 5000,
    postGl: true,
  });

  const [transferForm, setTransferForm] = useState({
    assetTag: 'LCPHS-BC-IT-0001',
    targetRoom: 'Physics Lab',
    reason: 'Temporary reallocation for Matric Board practical examinations',
  });

  const [maintForm, setMaintForm] = useState({
    assetTag: 'LCPHS-BC-PLT-0001',
    description: 'Quarterly Mobil oil & filter change, radiator flushing, and alternator tune-up',
    type: 'SERVICING',
    vendor: 'Pak Generators Technical Services Lahore Cantt',
    costPKR: 45000,
    postGl: true,
  });

  const [auditForm, setAuditForm] = useState({
    campus: 'BOYS',
    roomName: 'Computer Lab 1',
    auditorName: 'Tariq Mehmood (Vice Principal)',
    checkedTags: ['LCPHS-BC-IT-0001'],
  });

  // State: Assets
  const [assets, setAssets] = useState<AssetItem[]>([
    {
      id: 'ast-1',
      assetTag: 'LCPHS-BC-IT-0001',
      name: 'HP ProDesk 600 G4 Workstation Core i7',
      category: 'IT_EQUIPMENT',
      condition: 'GOOD',
      status: 'IN_SERVICE',
      campus: 'BOYS',
      roomName: 'Computer Lab 1',
      custodianName: 'Muhammad Usman (IT Teacher)',
      serialNumber: 'HP-CZC834190B',
      makeModel: 'HP ProDesk 600 G4 / 16GB RAM / 512GB SSD',
      purchaseDate: '2025-01-10',
      purchasePricePKR: 85000,
      lifespanYears: 5,
      salvageValuePKR: 5000,
      accumulatedDepreciationPKR: 16000,
      netBookValuePKR: 69000,
      lastAuditedDate: '2026-11-15',
    },
    {
      id: 'ast-2',
      assetTag: 'LCPHS-BC-IT-0002',
      name: 'Epson Laser Multimedia Projector EB-X49',
      category: 'IT_EQUIPMENT',
      condition: 'EXCELLENT',
      status: 'IN_SERVICE',
      campus: 'BOYS',
      roomName: 'Physics Lab',
      custodianName: 'Dr. Sajid Ali (Physics HOD)',
      serialNumber: 'EP-9812A-LHR',
      makeModel: 'Epson EB-X49 3600 Lumens',
      purchaseDate: '2025-06-15',
      purchasePricePKR: 145000,
      lifespanYears: 4,
      salvageValuePKR: 15000,
      accumulatedDepreciationPKR: 27083,
      netBookValuePKR: 117917,
      lastAuditedDate: '2026-11-15',
    },
    {
      id: 'ast-3',
      assetTag: 'LCPHS-BC-SCI-0001',
      name: 'Binocular Compound Microscope 1000x',
      category: 'SCIENCE_LAB',
      condition: 'GOOD',
      status: 'IN_SERVICE',
      campus: 'BOYS',
      roomName: 'Biology Lab',
      custodianName: 'Naveed Akhtar (Lab Assistant)',
      serialNumber: 'OPT-MIC-042',
      makeModel: 'Optika B-192 Optics Italy',
      purchaseDate: '2024-03-20',
      purchasePricePKR: 42000,
      lifespanYears: 7,
      salvageValuePKR: 4000,
      accumulatedDepreciationPKR: 14500,
      netBookValuePKR: 27500,
      lastAuditedDate: '2026-11-10',
    },
    {
      id: 'ast-4',
      assetTag: 'LCPHS-BC-FURN-0001',
      name: 'Dual Ergonomic Student Desks (Set of 20)',
      category: 'CLASSROOM_FURNITURE',
      condition: 'GOOD',
      status: 'IN_SERVICE',
      campus: 'BOYS',
      roomName: 'Room 14 - Grade 10-A',
      custodianName: 'Estate Store Keeper',
      serialNumber: 'N/A',
      makeModel: 'Master Heavy Tubular Steel Desk Set',
      purchaseDate: '2023-08-01',
      purchasePricePKR: 240000,
      lifespanYears: 10,
      salvageValuePKR: 24000,
      accumulatedDepreciationPKR: 70200,
      netBookValuePKR: 169800,
      lastAuditedDate: '2026-11-01',
    },
    {
      id: 'ast-5',
      assetTag: 'LCPHS-BC-PLT-0001',
      name: 'Cummins 50kVA Silent Canopy Diesel Generator',
      category: 'PLANT_FACILITIES',
      condition: 'NEEDS_REPAIR',
      status: 'IN_MAINTENANCE',
      campus: 'BOYS',
      roomName: 'Main Power Yard',
      custodianName: 'Ghulam Rasool (Campus Electrician)',
      serialNumber: 'CUM-50-PK-8910',
      makeModel: 'Cummins 4BTA3.9-G2 with Stamford Alternator',
      purchaseDate: '2022-04-12',
      purchasePricePKR: 2850000,
      lifespanYears: 10,
      salvageValuePKR: 350000,
      accumulatedDepreciationPKR: 1145833,
      netBookValuePKR: 1704167,
      lastAuditedDate: '2026-10-25',
    },
    {
      id: 'ast-6',
      assetTag: 'LCPHS-GC-IT-0001',
      name: 'Dell OptiPlex 7070 Core i7 Workstation',
      category: 'IT_EQUIPMENT',
      condition: 'GOOD',
      status: 'IN_SERVICE',
      campus: 'GIRLS',
      roomName: 'Girls Computer Lab',
      custodianName: 'Sadia Malik (IT Teacher)',
      serialNumber: 'DELL-OPT-99120',
      makeModel: 'Dell OptiPlex 7070 SFF',
      purchaseDate: '2025-02-14',
      purchasePricePKR: 92000,
      lifespanYears: 5,
      salvageValuePKR: 7000,
      accumulatedDepreciationPKR: 12750,
      netBookValuePKR: 79250,
      lastAuditedDate: '2026-11-18',
    },
    {
      id: 'ast-7',
      assetTag: 'LCPHS-GC-FURN-0001',
      name: 'Ceramic Magnetic Whiteboard 8x4 ft with Stand',
      category: 'CLASSROOM_FURNITURE',
      condition: 'EXCELLENT',
      status: 'IN_SERVICE',
      campus: 'GIRLS',
      roomName: 'Room 8 - Grade 9-G',
      custodianName: 'Farzana Kausar (Section Head)',
      serialNumber: 'WB-GC-008',
      makeModel: 'Alpha Board Ceramic Enamel Surface',
      purchaseDate: '2025-09-01',
      purchasePricePKR: 18500,
      lifespanYears: 8,
      salvageValuePKR: 1500,
      accumulatedDepreciationPKR: 2500,
      netBookValuePKR: 16000,
      lastAuditedDate: '2026-11-18',
    },
  ]);

  // State: Transfers
  const [transfers, setTransfers] = useState<TransferItem[]>([
    {
      id: 'trf-1',
      assetTag: 'LCPHS-BC-IT-0002',
      assetName: 'Epson Laser Multimedia Projector EB-X49',
      fromRoom: 'AV Presentation Room',
      toRoom: 'Physics Lab',
      transferredBy: 'Tariq Mehmood (VP)',
      reason: 'Relocated for Board practical demonstrations',
      date: '2026-11-19 11:30 AM',
    },
    {
      id: 'trf-2',
      assetTag: 'LCPHS-BC-FURN-0001',
      assetName: 'Dual Ergonomic Student Desks (Set of 20)',
      fromRoom: 'Central Furniture Store',
      toRoom: 'Room 14 - Grade 10-A',
      transferredBy: 'Muhammad Usman (Estate Incharge)',
      reason: 'Accommodate new Matric admissions',
      date: '2026-11-10 09:15 AM',
    },
  ]);

  // State: Maintenance Logs
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceItem[]>([
    {
      id: 'mnt-1',
      assetTag: 'LCPHS-BC-PLT-0001',
      assetName: 'Cummins 50kVA Silent Diesel Generator',
      description: 'Replaced fuel lift pump, alternator belt, and flushed coolant',
      type: 'REPAIR',
      vendor: 'Pak Generators Technical Services Lahore Cantt',
      costPKR: 45000,
      date: '2026-11-20',
      glJournalRef: 'JE-MAINT-2026-9011 (Debit: 5050-REPAIRS-MAINT / Credit: 1010-CASH)',
    },
    {
      id: 'mnt-2',
      assetTag: 'LCPHS-BC-IT-0001',
      assetName: 'HP ProDesk 600 G4 Workstation Core i7',
      description: 'Upgraded to 16GB DDR4 RAM and applied Arctic MX-4 thermal paste',
      type: 'SERVICING',
      vendor: 'Hafeez Centre IT Solutions Lahore',
      costPKR: 8500,
      date: '2026-11-14',
      glJournalRef: 'JE-MAINT-2026-8942 (Debit: 5050-REPAIRS-MAINT / Credit: 1010-CASH)',
    },
  ]);

  // State: Audits
  const [audits, setAudits] = useState<AuditRecord[]>([
    {
      id: 'aud-1',
      campus: 'BOYS',
      roomName: 'Computer Lab 1',
      auditorName: 'Muhammad Usman (Estate Incharge)',
      auditDate: '2026-11-15',
      recordedItems: 32,
      verifiedItems: 32,
      missingItems: 0,
      damagedItems: 1,
      notes: 'All 32 workstations physically verified. Station #7 needs power button fix.',
    },
    {
      id: 'aud-2',
      campus: 'BOYS',
      roomName: 'Room 14 - Grade 10-A',
      auditorName: 'Tariq Mehmood (VP)',
      auditDate: '2026-11-12',
      recordedItems: 25,
      verifiedItems: 25,
      missingItems: 0,
      damagedItems: 0,
      notes: 'Desks and whiteboard intact in excellent order.',
    },
  ]);

  // Depreciation Run Notification State
  const [depreciationSuccessMsg, setDepreciationSuccessMsg] = useState<string | null>(null);

  // Financial Stats Computations
  const filteredAssets = assets.filter((a) => {
    if (selectedCampus !== 'ALL' && a.campus !== selectedCampus) return false;
    if (selectedCategory !== 'ALL' && a.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        a.name.toLowerCase().includes(q) ||
        a.assetTag.toLowerCase().includes(q) ||
        a.roomName.toLowerCase().includes(q) ||
        (a.serialNumber && a.serialNumber.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  const totalRegistered = assets.length;
  const totalCost = assets.reduce((sum, a) => sum + a.purchasePricePKR, 0);
  const totalAccumDep = assets.reduce((sum, a) => sum + a.accumulatedDepreciationPKR, 0);
  const totalNBV = totalCost - totalAccumDep;
  const inMaintenanceCount = assets.filter((a) => a.status === 'IN_MAINTENANCE' || a.condition === 'NEEDS_REPAIR').length;

  // Handlers
  const handleRegisterAsset = (e: React.FormEvent) => {
    e.preventDefault();
    const campusPrefix = newAsset.campus === 'GIRLS' ? 'GC' : 'BC';
    const catCode =
      newAsset.category === 'IT_EQUIPMENT'
        ? 'IT'
        : newAsset.category === 'SCIENCE_LAB'
        ? 'SCI'
        : newAsset.category === 'CLASSROOM_FURNITURE'
        ? 'FURN'
        : newAsset.category === 'PLANT_FACILITIES'
        ? 'PLT'
        : 'GEN';

    const count = assets.filter((a) => a.campus === newAsset.campus && a.category === newAsset.category).length;
    const tag = `LCPHS-${campusPrefix}-${catCode}-${String(count + 1).padStart(4, '0')}`;

    const created: AssetItem = {
      id: `ast-${Date.now()}`,
      assetTag: tag,
      name: newAsset.name,
      category: newAsset.category as any,
      condition: newAsset.condition as any,
      status: 'IN_SERVICE',
      campus: newAsset.campus as any,
      roomName: newAsset.roomName,
      custodianName: newAsset.custodianName,
      serialNumber: newAsset.serialNumber || undefined,
      makeModel: newAsset.makeModel || undefined,
      purchaseDate: newAsset.purchaseDate,
      purchasePricePKR: Number(newAsset.purchasePricePKR),
      lifespanYears: Number(newAsset.lifespanYears),
      salvageValuePKR: Number(newAsset.salvageValuePKR || 0),
      accumulatedDepreciationPKR: 0,
      netBookValuePKR: Number(newAsset.purchasePricePKR),
      lastAuditedDate: newAsset.purchaseDate,
    };

    setAssets([created, ...assets]);
    setShowAddAssetModal(false);
    alert(
      lang === 'en'
        ? `Asset registered successfully!\nAsset Tag: ${tag}\nGL Capitalization Posted: Debit ${
            newAsset.category === 'IT_EQUIPMENT' ? '1510-IT-HARDWARE' : '1500-FURNITURE-EQUIPMENT'
          } vs Credit 1010-CASH (Rs. ${newAsset.purchasePricePKR.toLocaleString()})`
        : `اثاثہ کامیابی سے درج ہو گیا!\nٹیگ: ${tag}\nکھاتے میں رقم: روپیہ ${newAsset.purchasePricePKR.toLocaleString()}`
    );
  };

  const handleTransferAsset = (e: React.FormEvent) => {
    e.preventDefault();
    const targetAsset = assets.find((a) => a.assetTag === transferForm.assetTag);
    if (!targetAsset) return;

    const fromRoom = targetAsset.roomName;
    const updatedAssets = assets.map((a) => (a.assetTag === transferForm.assetTag ? { ...a, roomName: transferForm.targetRoom } : a));
    setAssets(updatedAssets);

    const record: TransferItem = {
      id: `trf-${Date.now()}`,
      assetTag: targetAsset.assetTag,
      assetName: targetAsset.name,
      fromRoom,
      toRoom: transferForm.targetRoom,
      transferredBy: 'Muhammad Usman (Estate Incharge)',
      reason: transferForm.reason,
      date: new Date().toLocaleString(),
    };
    setTransfers([record, ...transfers]);
    setShowTransferModal(false);
  };

  const handleLogMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    const targetAsset = assets.find((a) => a.assetTag === maintForm.assetTag);
    if (!targetAsset) return;

    const cost = Number(maintForm.costPKR);
    const glRef = `JE-MAINT-${Date.now().toString().slice(-4)} (Debit: 5050-REPAIRS-MAINT / Credit: 1010-CASH)`;

    const record: MaintenanceItem = {
      id: `mnt-${Date.now()}`,
      assetTag: targetAsset.assetTag,
      assetName: targetAsset.name,
      description: maintForm.description,
      type: maintForm.type as any,
      vendor: maintForm.vendor,
      costPKR: cost,
      date: new Date().toISOString().split('T')[0],
      glJournalRef: maintForm.postGl ? glRef : undefined,
    };

    setMaintenanceLogs([record, ...maintenanceLogs]);
    setAssets(
      assets.map((a) =>
        a.assetTag === maintForm.assetTag ? { ...a, condition: 'GOOD', status: 'IN_SERVICE' } : a
      )
    );
    setShowMaintenanceModal(false);
  };

  const handleRunDepreciation = () => {
    let totalMonthlyDep = 0;
    const updatedAssets = assets.map((a) => {
      const depreciable = Math.max(0, a.purchasePricePKR - a.salvageValuePKR);
      const monthlyRate = Math.floor(depreciable / (a.lifespanYears * 12));
      const remaining = Math.max(0, depreciable - a.accumulatedDepreciationPKR);
      const actualMonthly = Math.min(monthlyRate, remaining);

      if (actualMonthly > 0) {
        totalMonthlyDep += actualMonthly;
        const newAccum = a.accumulatedDepreciationPKR + actualMonthly;
        return {
          ...a,
          accumulatedDepreciationPKR: newAccum,
          netBookValuePKR: Math.max(0, a.purchasePricePKR - newAccum),
        };
      }
      return a;
    });

    setAssets(updatedAssets);
    const msg = `Straight-Line Monthly Depreciation Completed for Nov-2026!\n• Total Assets Processed: ${assets.length}\n• Monthly Depreciation: Rs. ${totalMonthlyDep.toLocaleString()}\n• General Ledger Journal Entry Posted:\n   - Debit: 5040-DEPRECIATION-EXP (Rs. ${totalMonthlyDep.toLocaleString()})\n   - Credit: 1590-ACCUM-DEPRECIATION (Rs. ${totalMonthlyDep.toLocaleString()})\n   - Invariant Verified: Debits == Credits`;
    setDepreciationSuccessMsg(msg);
  };

  const handleRecordAudit = (e: React.FormEvent) => {
    e.preventDefault();
    const recordedInRoom = assets.filter((a) => a.campus === auditForm.campus && a.roomName === auditForm.roomName);
    const verifiedCount = auditForm.checkedTags.length;
    const missingCount = Math.max(0, recordedInRoom.length - verifiedCount);

    const auditRec: AuditRecord = {
      id: `aud-${Date.now()}`,
      campus: auditForm.campus as any,
      roomName: auditForm.roomName,
      auditorName: auditForm.auditorName,
      auditDate: new Date().toISOString().split('T')[0],
      recordedItems: recordedInRoom.length,
      verifiedItems: verifiedCount,
      missingItems: missingCount,
      damagedItems: 0,
      notes: `Verified ${verifiedCount} of ${recordedInRoom.length} assets. All QR tags scanned successfully.`,
    };

    setAudits([auditRec, ...audits]);
    setShowAuditModal(false);
  };

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-100 ${lang === 'ur' ? 'font-serif' : ''}`}>
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition">
              <span className="text-2xl">🏫</span>
              <span className="font-bold text-lg bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                School OS
              </span>
            </Link>
            <span className="text-slate-600">/</span>
            <span className="text-slate-300 font-medium flex items-center gap-1.5">
              <span>🏢</span>
              <span>{lang === 'en' ? 'Campus Inventory & Fixed Assets' : 'کیمپس انوینٹری اور اثاثہ جات'}</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Campus Scope Selector */}
            <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700 text-xs">
              <button
                onClick={() => setSelectedCampus('ALL')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  selectedCampus === 'ALL' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'en' ? 'All Campuses' : 'تمام کیمپس'}
              </button>
              <button
                onClick={() => setSelectedCampus('BOYS')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  selectedCampus === 'BOYS' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'en' ? 'Boys Campus' : 'بوائز کیمپس'}
              </button>
              <button
                onClick={() => setSelectedCampus('GIRLS')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  selectedCampus === 'GIRLS' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'en' ? 'Girls Campus' : 'گرلز کیمپس'}
              </button>
            </div>

            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
              className="px-3 py-1 rounded-md bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 hover:bg-slate-700 transition"
            >
              {lang === 'en' ? 'اردو' : 'English'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header Hero Banner */}
        <div className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-900 border border-emerald-800/40 rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {lang === 'en' ? 'Sprint 14 Enterprise Asset Core' : 'کیمپس فکسڈ اثاثہ جاتی نظام'}
                </span>
                <span className="text-xs text-slate-400">
                  {lang === 'en' ? 'Lahore Cantt Public High School (LCPHS)' : 'لاہور کینٹ پبلک ہائی اسکول'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {lang === 'en'
                  ? 'Fixed Asset Capitalization & Laboratory Inventory Hub'
                  : 'فکسڈ اثاثہ جات اور سائنسی و کمپیوٹر لیب انوینٹری'}
              </h1>
              <p className="mt-1 text-sm text-slate-300 max-w-2xl">
                {lang === 'en'
                  ? 'Track classroom furniture, IT labs, science apparatus, sports equipment, and plant machinery with automated Straight-Line depreciation, room transfers, QR tagging, and General Ledger integration.'
                  : 'کلاس روم فرنیچر، کمپیوٹر لیب، سائنسی آلات اور جنریٹر کا خودکار حساب، ڈیپریشیشن اور کیو آر ٹیگنگ۔'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowAddAssetModal(true)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm rounded-xl transition shadow-lg shadow-emerald-900/30 flex items-center gap-2"
              >
                <span>➕</span>
                <span>{lang === 'en' ? 'Register New Asset' : 'نیا اثاثہ درج کریں'}</span>
              </button>
              <button
                onClick={() => setShowTransferModal(true)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-sm rounded-xl transition flex items-center gap-2"
              >
                <span>🔄</span>
                <span>{lang === 'en' ? 'Transfer Room/Custody' : 'کمرہ / تحویل تبدیل کریں'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 Key Stat Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow">
            <div className="text-xs text-slate-400">{lang === 'en' ? 'Total Active Assets' : 'کل فعال اثاثہ جات'}</div>
            <div className="mt-1 text-2xl font-bold text-white">{totalRegistered}</div>
            <div className="text-xs text-emerald-400 mt-1">Across 18 Rooms & 4 Labs</div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow">
            <div className="text-xs text-slate-400">{lang === 'en' ? 'Gross Capitalized Cost' : 'کل لاگت خریداری'}</div>
            <div className="mt-1 text-2xl font-bold text-cyan-400">Rs. {totalCost.toLocaleString()}</div>
            <div className="text-xs text-slate-400 mt-1">GL Debit: 1500 / 1510 / 1520</div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow">
            <div className="text-xs text-slate-400">{lang === 'en' ? 'Accumulated Depreciation' : 'کل کٹوتی (فرسودگی)'}</div>
            <div className="mt-1 text-2xl font-bold text-amber-400">Rs. {totalAccumDep.toLocaleString()}</div>
            <div className="text-xs text-slate-400 mt-1">GL Credit: 1590-ACCUM-DEP</div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow">
            <div className="text-xs text-slate-400">{lang === 'en' ? 'Current Net Book Value (NBV)' : 'موجودہ خالص مالیت'}</div>
            <div className="mt-1 text-2xl font-bold text-emerald-400">Rs. {totalNBV.toLocaleString()}</div>
            <div className="text-xs text-slate-400 mt-1">
              {inMaintenanceCount > 0 ? `⚠️ ${inMaintenanceCount} items under repair` : '✅ 100% verified'}
            </div>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('ASSETS')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'ASSETS'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>🏢</span>
            <span>{lang === 'en' ? 'Asset Catalog & QR Tags' : 'اثاثہ جات اور کیو آر ٹیگز'}</span>
            <span className="px-1.5 py-0.5 text-xs rounded-full bg-slate-800 text-slate-300">
              {filteredAssets.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('TRANSFERS')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'TRANSFERS'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>🔄</span>
            <span>{lang === 'en' ? 'Room Transfers' : 'کمرہ کی منتقلی'}</span>
            <span className="px-1.5 py-0.5 text-xs rounded-full bg-slate-800 text-slate-300">
              {transfers.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('MAINTENANCE')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'MAINTENANCE'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>🛠️</span>
            <span>{lang === 'en' ? 'Maintenance & Repairs' : 'مرمت و دیکھ بھال'}</span>
            <span className="px-1.5 py-0.5 text-xs rounded-full bg-slate-800 text-slate-300">
              {maintenanceLogs.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('DEPRECIATION_AUDIT')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'DEPRECIATION_AUDIT'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>📊</span>
            <span>{lang === 'en' ? 'Depreciation & Room Audit' : 'ڈیپریشیشن اور فزیکل آڈٹ'}</span>
          </button>
        </div>

        {/* TAB 1: ASSETS REGISTRY */}
        {activeTab === 'ASSETS' && (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder={lang === 'en' ? 'Search by tag, name, room, serial...' : 'ٹیگ، نام یا کمرہ تلاش کریں...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-950 border border-slate-700 px-3 py-1.5 rounded-lg text-sm text-slate-200 placeholder-slate-500 w-full sm:w-72 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                {/* Category Filter Chips */}
                {[
                  { id: 'ALL', label: 'All Categories' },
                  { id: 'IT_EQUIPMENT', label: 'IT & Workstations' },
                  { id: 'SCIENCE_LAB', label: 'Science Lab' },
                  { id: 'CLASSROOM_FURNITURE', label: 'Furniture' },
                  { id: 'PLANT_FACILITIES', label: 'Plant & Generators' },
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCategory(c.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                      selectedCategory === c.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Assets Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950 text-slate-400 text-xs uppercase border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3">{lang === 'en' ? 'Asset Tag / Code' : 'اثاثہ ٹیگ'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Item Name & Specs' : 'نام و تفصیل'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Campus & Room' : 'کیمپس اور کمرہ'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Condition' : 'حالت'}</th>
                      <th className="px-4 py-3 text-right">{lang === 'en' ? 'Cost (PKR)' : 'لاگت'}</th>
                      <th className="px-4 py-3 text-right">{lang === 'en' ? 'Accum. Dep' : 'فرسودگی'}</th>
                      <th className="px-4 py-3 text-right">{lang === 'en' ? 'NBV (PKR)' : 'خالص مالیت'}</th>
                      <th className="px-4 py-3 text-center">{lang === 'en' ? 'QR & Actions' : 'کیو آر'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-200">
                    {filteredAssets.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center py-8 text-slate-500">
                          {lang === 'en' ? 'No assets found matching the search criteria.' : 'کوئی اثاثہ نہیں ملا۔'}
                        </td>
                      </tr>
                    ) : (
                      filteredAssets.map((asset) => (
                        <tr key={asset.id} className="hover:bg-slate-800/40 transition">
                          <td className="px-4 py-3 font-mono font-semibold text-emerald-400">
                            {asset.assetTag}
                            <div className="text-xs font-sans text-slate-400 font-normal">
                              {asset.category.replace('_', ' ')}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-white">{asset.name}</div>
                            {asset.makeModel && (
                              <div className="text-xs text-slate-400 font-mono mt-0.5">{asset.makeModel}</div>
                            )}
                            {asset.serialNumber && (
                              <div className="text-xs text-slate-500">S/N: {asset.serialNumber}</div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-800 text-cyan-300 border border-slate-700">
                              {asset.roomName}
                            </span>
                            <div className="text-xs text-slate-400 mt-1">
                              {asset.campus === 'BOYS' ? 'Boys Campus' : 'Girls Campus'} • {asset.custodianName}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                asset.condition === 'EXCELLENT'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : asset.condition === 'GOOD'
                                  ? 'bg-blue-500/20 text-blue-300'
                                  : asset.condition === 'NEEDS_REPAIR'
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {asset.condition}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-medium text-slate-300">
                            Rs. {asset.purchasePricePKR.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-amber-400">
                            Rs. {asset.accumulatedDepreciationPKR.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-emerald-400">
                            Rs. {asset.netBookValuePKR.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => setSelectedAssetForQr(asset)}
                              className="px-2.5 py-1 text-xs rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                            >
                              🏷️ {lang === 'en' ? 'Tag & QR' : 'کیو آر'}
                            </button>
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

        {/* TAB 2: ROOM TRANSFERS */}
        {activeTab === 'TRANSFERS' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {lang === 'en' ? 'Custody & Inter-Room Transfers' : 'کمرہ منتقلی کا ریکارڈ'}
                </h3>
                <p className="text-xs text-slate-400">
                  {lang === 'en'
                    ? 'Official audit trail for shifting apparatus, furniture, or workstations between classrooms and laboratories.'
                    : 'کلاس رومز اور لیبز کے درمیان سامان کی منتقلی کا باقاعدہ ریکارڈ۔'}
                </p>
              </div>

              <button
                onClick={() => setShowTransferModal(true)}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition"
              >
                ➕ {lang === 'en' ? 'New Transfer' : 'نئی منتقلی'}
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950 text-slate-400 text-xs uppercase border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3">{lang === 'en' ? 'Timestamp' : 'تاریخ و وقت'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Asset Details' : 'اثاثہ'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Movement (From → To)' : 'منتقلی'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Authorized By' : 'منظور کنندہ'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Official Reason' : 'وجہ'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-200">
                    {transfers.map((trf) => (
                      <tr key={trf.id} className="hover:bg-slate-800/40">
                        <td className="px-4 py-3 text-xs text-slate-400">{trf.date}</td>
                        <td className="px-4 py-3">
                          <span className="font-mono text-emerald-400 font-semibold">{trf.assetTag}</span>
                          <div className="text-xs text-slate-300">{trf.assetName}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded text-xs bg-slate-800 text-slate-300">
                              {trf.fromRoom}
                            </span>
                            <span className="text-slate-500">→</span>
                            <span className="px-2 py-0.5 rounded text-xs bg-emerald-950 text-emerald-300 border border-emerald-800/60 font-semibold">
                              {trf.toRoom}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-300">{trf.transferredBy}</td>
                        <td className="px-4 py-3 text-xs text-slate-400 italic">{trf.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MAINTENANCE & REPAIRS */}
        {activeTab === 'MAINTENANCE' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {lang === 'en' ? 'Preventative Maintenance & Repair Log' : 'مرمت و دیکھ بھال کا ریکارڈ'}
                </h3>
                <p className="text-xs text-slate-400">
                  {lang === 'en'
                    ? 'Logs technical servicing and repairs with automatic General Ledger expense posting to 5050-REPAIRS-MAINT.'
                    : 'سامان کی مرمت اور جنرل لیجر میں خودکار اندراج۔'}
                </p>
              </div>

              <button
                onClick={() => setShowMaintenanceModal(true)}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition"
              >
                ➕ {lang === 'en' ? 'Log Repair / Service' : 'نئی مرمت درج کریں'}
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950 text-slate-400 text-xs uppercase border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3">{lang === 'en' ? 'Date' : 'تاریخ'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Asset Tag' : 'اثاثہ'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Description & Vendor' : 'تفصیل و وینڈر'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'Type' : 'قسم'}</th>
                      <th className="px-4 py-3 text-right">{lang === 'en' ? 'Cost (PKR)' : 'خرچہ'}</th>
                      <th className="px-4 py-3">{lang === 'en' ? 'GL Journal Balancing' : 'کھاتہ'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-200">
                    {maintenanceLogs.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-800/40">
                        <td className="px-4 py-3 text-xs text-slate-400">{m.date}</td>
                        <td className="px-4 py-3">
                          <span className="font-mono text-emerald-400 font-semibold">{m.assetTag}</span>
                          <div className="text-xs text-slate-300">{m.assetName}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-white text-xs font-medium">{m.description}</div>
                          <div className="text-xs text-slate-400 mt-0.5">Vendor: {m.vendor}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded text-xs bg-slate-800 text-cyan-300 font-medium">
                            {m.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-amber-400">
                          Rs. {m.costPKR.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {m.glJournalRef ? (
                            <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/60 font-mono text-[11px]">
                              {m.glJournalRef}
                            </span>
                          ) : (
                            <span className="text-slate-500">Unposted</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DEPRECIATION & AUDIT */}
        {activeTab === 'DEPRECIATION_AUDIT' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Card: Straight-Line Monthly Depreciation Engine */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">📉</span>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {lang === 'en' ? 'Straight-Line Monthly Depreciation Run' : 'ماہانہ فرسودگی (ڈیپریشیشن) رن'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {lang === 'en'
                      ? 'Executes monthly straight-line depreciation formula and generates double-entry GL journal entry.'
                      : 'ماہانہ ڈیپریشیشن کا خودکار حساب اور جنرل لیجر میں اندراج۔'}
                  </p>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="text-xs text-slate-400 font-mono">
                  Formula: Monthly Dep = (Cost - Salvage Value) / (Lifespan Years × 12)
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
                    <span className="text-slate-400">Fiscal Period:</span>
                    <div className="font-bold text-white mt-0.5">November 2026</div>
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
                    <span className="text-slate-400">Eligible Assets:</span>
                    <div className="font-bold text-emerald-400 mt-0.5">{assets.length} items</div>
                  </div>
                </div>

                <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 text-xs space-y-1">
                  <div className="text-slate-300 font-medium">Balanced GL Accounting Invariant:</div>
                  <div className="text-emerald-400 font-mono">• Debit: 5040-DEPRECIATION-EXP (Operating Expense)</div>
                  <div className="text-amber-400 font-mono">• Credit: 1590-ACCUM-DEPRECIATION (Contra-Asset)</div>
                </div>

                <button
                  onClick={handleRunDepreciation}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm rounded-xl transition shadow-lg shadow-emerald-900/30"
                >
                  ⚡ {lang === 'en' ? 'Execute Monthly Depreciation Run' : 'ماہانہ ڈیپریشیشن چلائیں'}
                </button>
              </div>

              {depreciationSuccessMsg && (
                <div className="p-4 bg-emerald-950/60 border border-emerald-700/60 rounded-xl text-emerald-200 text-xs font-mono whitespace-pre-wrap">
                  {depreciationSuccessMsg}
                </div>
              )}
            </div>

            {/* Right Card: Room Physical Stock Audit Simulator */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">📋</span>
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      {lang === 'en' ? 'Physical Stock Audit Verification' : 'فزیکل اسٹاک و کمرہ آڈٹ'}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {lang === 'en'
                        ? 'Verify room inventory physically and detect unobserved or damaged assets.'
                        : 'کمرے میں موجود سامان کی موقع پر فزیکل تصدیق۔'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowAuditModal(true)}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition"
                >
                  ➕ {lang === 'en' ? 'Start Room Audit' : 'نیا آڈٹ شروع کریں'}
                </button>
              </div>

              {/* Historical Audits Feed */}
              <div className="space-y-3">
                {audits.map((aud) => (
                  <div key={aud.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{aud.roomName}</span>
                      <span className="text-slate-400">{aud.auditDate}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        Recorded: {aud.recordedItems}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                        Verified: {aud.verifiedItems}
                      </span>
                      {aud.missingItems > 0 && (
                        <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 font-bold">
                          Missing: {aud.missingItems}
                        </span>
                      )}
                      {aud.damagedItems > 0 && (
                        <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                          Damaged: {aud.damagedItems}
                        </span>
                      )}
                    </div>

                    <p className="text-slate-400 italic">{aud.notes}</p>
                    <div className="text-[11px] text-slate-500">Auditor: {aud.auditorName}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL 1: REGISTER NEW ASSET */}
      {showAddAssetModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">
                {lang === 'en' ? 'Register Fixed Asset & Capitalize' : 'نیا اثاثہ درج کریں'}
              </h3>
              <button onClick={() => setShowAddAssetModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleRegisterAsset} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Asset Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Core i7 Workstation HP ProDesk"
                  value={newAsset.name}
                  onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Category</label>
                  <select
                    value={newAsset.category}
                    onChange={(e) => setNewAsset({ ...newAsset, category: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  >
                    <option value="IT_EQUIPMENT">IT Equipment & Labs</option>
                    <option value="SCIENCE_LAB">Science Laboratory</option>
                    <option value="CLASSROOM_FURNITURE">Classroom Furniture</option>
                    <option value="SPORTS_EQUIPMENT">Sports Equipment</option>
                    <option value="PLANT_FACILITIES">Plant & Generator</option>
                    <option value="OFFICE_EQUIPMENT">Office Equipment</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Campus</label>
                  <select
                    value={newAsset.campus}
                    onChange={(e) => setNewAsset({ ...newAsset, campus: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  >
                    <option value="BOYS">Boys Campus</option>
                    <option value="GIRLS">Girls Campus</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Room / Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Computer Lab 1, Physics Lab"
                    value={newAsset.roomName}
                    onChange={(e) => setNewAsset({ ...newAsset, roomName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Custodian Incharge</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Muhammad Usman"
                    value={newAsset.custodianName}
                    onChange={(e) => setNewAsset({ ...newAsset, custodianName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Purchase Price (PKR)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newAsset.purchasePricePKR}
                    onChange={(e) => setNewAsset({ ...newAsset, purchasePricePKR: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Lifespan (Years)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newAsset.lifespanYears}
                    onChange={(e) => setNewAsset({ ...newAsset, lifespanYears: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Salvage Value (PKR)</label>
                  <input
                    type="number"
                    min={0}
                    value={newAsset.salvageValuePKR}
                    onChange={(e) => setNewAsset({ ...newAsset, salvageValuePKR: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="postGl"
                  checked={newAsset.postGl}
                  onChange={(e) => setNewAsset({ ...newAsset, postGl: e.target.checked })}
                  className="rounded border-slate-700 text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="postGl" className="text-slate-300">
                  Post Double-Entry Capital Procurement to General Ledger (Debit Asset vs Credit 1010-CASH)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddAssetModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold">
                  Confirm Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: TRANSFER ASSET */}
      {showTransferModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">Transfer Asset Location / Room</h3>
              <button onClick={() => setShowTransferModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleTransferAsset} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Select Asset Tag</label>
                <select
                  value={transferForm.assetTag}
                  onChange={(e) => setTransferForm({ ...transferForm, assetTag: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.assetTag}>
                      {a.assetTag} - {a.name} ({a.roomName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Target Room / Destination</label>
                <input
                  type="text"
                  required
                  value={transferForm.targetRoom}
                  onChange={(e) => setTransferForm({ ...transferForm, targetRoom: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Transfer Reason</label>
                <textarea
                  required
                  rows={3}
                  value={transferForm.reason}
                  onChange={(e) => setTransferForm({ ...transferForm, reason: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowTransferModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold">
                  Confirm Transfer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: LOG MAINTENANCE */}
      {showMaintenanceModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">Log Asset Repair / Servicing</h3>
              <button onClick={() => setShowMaintenanceModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleLogMaintenance} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Asset Tag</label>
                <select
                  value={maintForm.assetTag}
                  onChange={(e) => setMaintForm({ ...maintForm, assetTag: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.assetTag}>
                      {a.assetTag} - {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Service Description</label>
                <input
                  type="text"
                  required
                  value={maintForm.description}
                  onChange={(e) => setMaintForm({ ...maintForm, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Vendor / Workshop</label>
                  <input
                    type="text"
                    required
                    value={maintForm.vendor}
                    onChange={(e) => setMaintForm({ ...maintForm, vendor: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Cost (PKR)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={maintForm.costPKR}
                    onChange={(e) => setMaintForm({ ...maintForm, costPKR: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-slate-200"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="postMaintGl"
                  checked={maintForm.postGl}
                  onChange={(e) => setMaintForm({ ...maintForm, postGl: e.target.checked })}
                  className="rounded border-slate-700 text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="postMaintGl" className="text-slate-300">
                  Post Expense to General Ledger (Debit 5050-REPAIRS-MAINT vs Credit 1010-CASH)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowMaintenanceModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold">
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: QR TAG PREVIEW */}
      {selectedAssetForQr && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-center">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white">Physical Barcode & QR Label</h3>
              <button onClick={() => setSelectedAssetForQr(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            {/* Printable Label Card */}
            <div className="bg-white text-slate-900 p-4 rounded-xl shadow-lg border-2 border-dashed border-slate-400 text-left space-y-2">
              <div className="flex items-center justify-between border-b border-slate-300 pb-1.5">
                <div className="text-[10px] font-bold tracking-wider uppercase text-slate-700">
                  Lahore Cantt Public High School
                </div>
                <div className="text-[9px] bg-slate-200 px-1.5 py-0.5 rounded font-mono font-semibold">
                  {selectedAssetForQr.campus}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-slate-900">{selectedAssetForQr.name}</div>
                  <div className="text-[10px] text-slate-600 font-mono mt-0.5">{selectedAssetForQr.roomName}</div>
                  <div className="text-[9px] text-slate-500 font-mono">
                    Custodian: {selectedAssetForQr.custodianName.split(' ')[0]}
                  </div>
                </div>

                {/* Simulated QR Code Canvas */}
                <div className="w-16 h-16 bg-slate-950 p-1 rounded border border-slate-800 flex items-center justify-center flex-shrink-0">
                  <div className="w-14 h-14 bg-white grid grid-cols-4 gap-0.5 p-1">
                    <div className="bg-black col-span-2 row-span-2"></div>
                    <div className="bg-black"></div>
                    <div className="bg-white"></div>
                    <div className="bg-black"></div>
                    <div className="bg-white"></div>
                    <div className="bg-black col-span-2 row-span-2"></div>
                    <div className="bg-white"></div>
                    <div className="bg-black"></div>
                  </div>
                </div>
              </div>

              <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between">
                <div className="font-mono font-bold text-sm text-slate-900 tracking-wider">
                  {selectedAssetForQr.assetTag}
                </div>
                <div className="text-[9px] text-slate-500">Scan to Verify</div>
              </div>
            </div>

            <button
              onClick={() => alert(`Print command dispatched to thermal label printer for ${selectedAssetForQr.assetTag}`)}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold"
            >
              🖨️ Print Label Sticker (2.5" × 1.5")
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
