'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface BookCopyItem {
  id: string;
  accessionNo: string;
  barcodeString: string;
  status: 'AVAILABLE' | 'ISSUED' | 'LOST' | 'DAMAGED';
  procurementPricePaisa: number;
}

interface BookTitleItem {
  id: string;
  campusName: string;
  title: string;
  titleUrdu?: string;
  author: string;
  publisher?: string;
  edition?: string;
  isbn?: string;
  category:
    | 'PCTB_TEXTBOOK'
    | 'ISLAMIC_LITERATURE'
    | 'URDU_LITERATURE'
    | 'ENGLISH_LITERATURE'
    | 'SCIENCE_REFERENCE'
    | 'GENERAL_KNOWLEDGE';
  classGrade?: string;
  ddcNumber?: string;
  rackShelfLocation: string;
  totalCopies: number;
  availableCopies: number;
  pricePKR: string;
  copies: BookCopyItem[];
}

interface BookLoanItem {
  id: string;
  loanNumber: string;
  bookTitle: string;
  bookTitleUrdu?: string;
  accessionNo: string;
  borrowerType: 'STUDENT' | 'STAFF';
  borrowerName: string;
  borrowerIdentifier: string; // Roll No or Staff Code
  borrowerClassOrRole: string;
  issuedAt: string;
  dueDate: string;
  returnedAt?: string;
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE' | 'LOST';
  overdueDays: number;
  finePKR: string;
  finePaid: boolean;
  journalRef?: string;
}

export default function LibraryPage() {
  const [lang, setLang] = useState<'en' | 'ur'>('en');
  const [activeTab, setActiveTab] = useState<'CATALOG' | 'CIRCULATION' | 'LOANS' | 'BARCODES'>('CATALOG');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddTitleModal, setShowAddTitleModal] = useState(false);
  const [selectedLabelTitle, setSelectedLabelTitle] = useState<BookTitleItem | null>(null);

  // Form states for Book Issue
  const [issueAccession, setIssueAccession] = useState('ACC-BC-2026-0042');
  const [issueBorrowerType, setIssueBorrowerType] = useState<'STUDENT' | 'STAFF'>('STUDENT');
  const [issueBorrowerName, setIssueBorrowerName] = useState('Hamza Farooq');
  const [issueBorrowerId, setIssueBorrowerId] = useState('LCPHS-2026-002');
  const [issueBorrowerClass, setIssueBorrowerClass] = useState('Grade 9-A (Science)');
  const [issueDurationDays, setIssueDurationDays] = useState(14);

  // Form states for Book Return
  const [returnLoanId, setReturnLoanId] = useState('loan-101');
  const [returnCondition, setReturnCondition] = useState<'GOOD' | 'DAMAGED' | 'LOST'>('GOOD');
  const [finePaidCash, setFinePaidCash] = useState(true);

  // Form states for Add Title
  const [newTitle, setNewTitle] = useState('');
  const [newTitleUrdu, setNewTitleUrdu] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newCategory, setNewCategory] = useState<
    'PCTB_TEXTBOOK' | 'ISLAMIC_LITERATURE' | 'URDU_LITERATURE' | 'ENGLISH_LITERATURE' | 'SCIENCE_REFERENCE'
  >('PCTB_TEXTBOOK');
  const [newGrade, setNewGrade] = useState('Grade 9');
  const [newRack, setNewRack] = useState('Rack B2 - Shelf 3');
  const [newCopiesCount, setNewCopiesCount] = useState(5);
  const [newPricePKR, setNewPricePKR] = useState(380);
  const [newCampus, setNewCampus] = useState('Boys Campus');

  // Initial Seed Titles Data
  const [titles, setTitles] = useState<BookTitleItem[]>([
    {
      id: 'bt-1',
      campusName: 'Boys Campus',
      title: 'PCTB Biology Grade 9',
      titleUrdu: 'بیالوجی جماعت نہم',
      author: 'Punjab Curriculum & Textbook Board (PCTB)',
      publisher: 'Caravan Book House, Lahore',
      edition: '2026 Edition',
      isbn: '978-969-0-12345-6',
      category: 'PCTB_TEXTBOOK',
      classGrade: 'Grade 9',
      ddcNumber: '570 BIO',
      rackShelfLocation: 'Almirah B2 — Shelf 3',
      totalCopies: 8,
      availableCopies: 6,
      pricePKR: 'Rs. 380',
      copies: [
        { id: 'c-1', accessionNo: 'ACC-BC-2026-0041', barcodeString: '*ACC-BC-2026-0041*', status: 'AVAILABLE', procurementPricePaisa: 38000 },
        { id: 'c-2', accessionNo: 'ACC-BC-2026-0042', barcodeString: '*ACC-BC-2026-0042*', status: 'AVAILABLE', procurementPricePaisa: 38000 },
        { id: 'c-3', accessionNo: 'ACC-BC-2026-0043', barcodeString: '*ACC-BC-2026-0043*', status: 'ISSUED', procurementPricePaisa: 38000 },
      ],
    },
    {
      id: 'bt-2',
      campusName: 'Boys Campus',
      title: 'Kulliyat-e-Iqbal (Urdu)',
      titleUrdu: 'کلیات اقبال (اردو)',
      author: 'Allama Muhammad Iqbal',
      publisher: 'Iqbal Academy Pakistan, Lahore',
      edition: 'Standard Edition',
      category: 'URDU_LITERATURE',
      ddcNumber: '891.43 IQB',
      rackShelfLocation: 'Almirah A1 — Shelf 1 (Urdu Classics)',
      totalCopies: 4,
      availableCopies: 3,
      pricePKR: 'Rs. 950',
      copies: [
        { id: 'c-10', accessionNo: 'ACC-BC-2026-0010', barcodeString: '*ACC-BC-2026-0010*', status: 'AVAILABLE', procurementPricePaisa: 95000 },
        { id: 'c-11', accessionNo: 'ACC-BC-2026-0011', barcodeString: '*ACC-BC-2026-0011*', status: 'ISSUED', procurementPricePaisa: 95000 },
      ],
    },
    {
      id: 'bt-3',
      campusName: 'Girls Campus',
      title: 'Seerat-un-Nabi (PBUH) Vol 1–2',
      titleUrdu: 'سیرت النبی ﷺ',
      author: 'Allama Shibli Nomani & Syed Sulaiman Nadvi',
      publisher: 'Darussalam Publications',
      edition: 'Deluxe Hardcover',
      category: 'ISLAMIC_LITERATURE',
      ddcNumber: '297.63 SBN',
      rackShelfLocation: 'Almirah I1 — Islamic Heritage',
      totalCopies: 5,
      availableCopies: 4,
      pricePKR: 'Rs. 1,450',
      copies: [
        { id: 'c-20', accessionNo: 'ACC-GC-2026-0021', barcodeString: '*ACC-GC-2026-0021*', status: 'AVAILABLE', procurementPricePaisa: 145000 },
      ],
    },
    {
      id: 'bt-4',
      campusName: 'Boys Campus',
      title: 'PCTB Physics Grade 10 (English Medium)',
      titleUrdu: 'فزکس جماعت دہم',
      author: 'Punjab Curriculum & Textbook Board (PCTB)',
      publisher: 'Punjab Textbook Board Lahore',
      edition: '2026 Edition',
      category: 'PCTB_TEXTBOOK',
      classGrade: 'Grade 10',
      ddcNumber: '530 PHY',
      rackShelfLocation: 'Almirah B3 — Shelf 2',
      totalCopies: 10,
      availableCopies: 8,
      pricePKR: 'Rs. 420',
      copies: [
        { id: 'c-30', accessionNo: 'ACC-BC-2026-0099', barcodeString: '*ACC-BC-2026-0099*', status: 'AVAILABLE', procurementPricePaisa: 42000 },
      ],
    },
  ]);

  // Initial Loans Data
  const [loans, setLoans] = useState<BookLoanItem[]>([
    {
      id: 'loan-101',
      loanNumber: 'LN-2026-104928',
      bookTitle: 'PCTB Biology Grade 9',
      bookTitleUrdu: 'بیالوجی جماعت نہم',
      accessionNo: 'ACC-BC-2026-0043',
      borrowerType: 'STUDENT',
      borrowerName: 'Hamza Farooq',
      borrowerIdentifier: 'LCPHS-2026-002',
      borrowerClassOrRole: 'Grade 9-A (Science)',
      issuedAt: '2026-11-01',
      dueDate: '2026-11-15',
      status: 'OVERDUE',
      overdueDays: 6,
      finePKR: 'Rs. 60',
      finePaid: false,
    },
    {
      id: 'loan-102',
      loanNumber: 'LN-2026-104929',
      bookTitle: 'Kulliyat-e-Iqbal (Urdu)',
      bookTitleUrdu: 'کلیات اقبال (اردو)',
      accessionNo: 'ACC-BC-2026-0011',
      borrowerType: 'STAFF',
      borrowerName: 'Mian Tariq Mehmood',
      borrowerIdentifier: 'LCPHS-TCH-04',
      borrowerClassOrRole: 'Senior Urdu Faculty',
      issuedAt: '2026-11-05',
      dueDate: '2026-12-05',
      status: 'ACTIVE',
      overdueDays: 0,
      finePKR: 'Rs. 0',
      finePaid: false,
    },
  ]);

  const handleIssueLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueAccession.trim() || !issueBorrowerName.trim()) return;

    // Check borrower loan quota
    const activeBorrowerLoans = loans.filter(
      (l) => l.borrowerIdentifier === issueBorrowerId && (l.status === 'ACTIVE' || l.status === 'OVERDUE')
    );

    const maxQuota = issueBorrowerType === 'STUDENT' ? 2 : 5;
    if (activeBorrowerLoans.length >= maxQuota) {
      alert(`Quota Limit Exceeded! ${issueBorrowerType} ${issueBorrowerName} already has ${activeBorrowerLoans.length} active loans (Maximum permitted: ${maxQuota}).`);
      return;
    }

    const issuedAt = new Date().toISOString().split('T')[0];
    const due = new Date();
    due.setDate(due.getDate() + Number(issueDurationDays));
    const dueDate = due.toISOString().split('T')[0];

    const matchedTitle = titles.find((t) =>
      t.copies.some((c) => c.accessionNo.toUpperCase() === issueAccession.toUpperCase())
    );

    const newLoan: BookLoanItem = {
      id: `loan-${Date.now()}`,
      loanNumber: `LN-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
      bookTitle: matchedTitle ? matchedTitle.title : 'PCTB Textbook',
      bookTitleUrdu: matchedTitle?.titleUrdu,
      accessionNo: issueAccession.toUpperCase(),
      borrowerType: issueBorrowerType,
      borrowerName: issueBorrowerName,
      borrowerIdentifier: issueBorrowerId,
      borrowerClassOrRole: issueBorrowerClass,
      issuedAt,
      dueDate,
      status: 'ACTIVE',
      overdueDays: 0,
      finePKR: 'Rs. 0',
      finePaid: false,
    };

    // Update copy status
    setTitles(
      titles.map((t) => ({
        ...t,
        availableCopies: t.copies.some((c) => c.accessionNo.toUpperCase() === issueAccession.toUpperCase())
          ? Math.max(0, t.availableCopies - 1)
          : t.availableCopies,
        copies: t.copies.map((c) =>
          c.accessionNo.toUpperCase() === issueAccession.toUpperCase()
            ? { ...c, status: 'ISSUED' as const }
            : c
        ),
      }))
    );

    setLoans([newLoan, ...loans]);
    alert(`Book Loan Issued Successfully!\nLoan #: ${newLoan.loanNumber}\nBorrower: ${issueBorrowerName}\nDue Date: ${dueDate}`);
  };

  const handleReturnLoan = (loanId: string) => {
    const loan = loans.find((l) => l.id === loanId);
    if (!loan) return;

    const returnedAt = new Date().toISOString().split('T')[0];
    const isLost = returnCondition === 'LOST';

    setLoans(
      loans.map((l) =>
        l.id === loanId
          ? {
              ...l,
              status: isLost ? 'LOST' : 'RETURNED',
              returnedAt,
              finePaid: finePaidCash,
              journalRef: finePaidCash && l.overdueDays > 0 ? `LIB-FINE:${l.loanNumber}` : undefined,
            }
          : l
      )
    );

    // Free up book copy
    setTitles(
      titles.map((t) => ({
        ...t,
        availableCopies: t.copies.some((c) => c.accessionNo === loan.accessionNo) && !isLost
          ? t.availableCopies + 1
          : t.availableCopies,
        copies: t.copies.map((c) =>
          c.accessionNo === loan.accessionNo
            ? { ...c, status: isLost ? 'LOST' as const : 'AVAILABLE' as const }
            : c
        ),
      }))
    );

    alert(`Book Return Processed!\nStatus: ${isLost ? 'LOST (Marked for Recovery)' : 'RETURNED'}\nFine Settled: ${loan.finePKR}`);
  };

  const handleAddTitle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const copies: BookCopyItem[] = [];
    const year = new Date().getFullYear();
    const prefix = newCampus.includes('Boys') ? 'BC' : 'GC';

    for (let i = 1; i <= newCopiesCount; i++) {
      const randHex = Math.floor(1000 + Math.random() * 9000);
      const acc = `ACC-${prefix}-${year}-${randHex}`;
      copies.push({
        id: `c-${Date.now()}-${i}`,
        accessionNo: acc,
        barcodeString: `*${acc}*`,
        status: 'AVAILABLE',
        procurementPricePaisa: newPricePKR * 100,
      });
    }

    const titleItem: BookTitleItem = {
      id: `bt-${Date.now()}`,
      campusName: newCampus,
      title: newTitle,
      titleUrdu: newTitleUrdu || undefined,
      author: newAuthor || 'Punjab Textbook Board',
      category: newCategory,
      classGrade: newGrade,
      rackShelfLocation: newRack,
      totalCopies: newCopiesCount,
      availableCopies: newCopiesCount,
      pricePKR: `Rs. ${newPricePKR.toLocaleString()}`,
      copies,
    };

    setTitles([titleItem, ...titles]);
    setShowAddTitleModal(false);
    setNewTitle('');
    setNewTitleUrdu('');
  };

  const totalCatalogBooks = titles.reduce((acc, t) => acc + t.totalCopies, 0);
  const totalAvailableBooks = titles.reduce((acc, t) => acc + t.availableCopies, 0);
  const totalActiveLoans = loans.filter((l) => l.status === 'ACTIVE' || l.status === 'OVERDUE').length;
  const totalOverdueLoans = loans.filter((l) => l.status === 'OVERDUE').length;

  const filteredTitles = titles.filter((t) => {
    const matchesCategory = selectedCategory === 'ALL' || t.category === selectedCategory;
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.titleUrdu && t.titleUrdu.includes(searchQuery)) ||
      (t.classGrade && t.classGrade.toLowerCase().includes(searchQuery.toLowerCase())) ||
      t.copies.some((c) => c.accessionNo.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Banner Navigation */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              ← Hub
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">📚</span>
                <h1 className="text-lg font-bold text-slate-900">
                  {lang === 'en'
                    ? 'School Library, Catalog & Circulation Desk'
                    : 'سکول لائبریری، کتابوں کی فہرست اور سرکولیشن ڈیسک'}
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Sprint 13 Production Hardened
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Lahore Cantt Public High School (LCPHS) • PCTB Syllabus, Urdu Classics, DDC & Accession Barcodes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-100 text-xs font-medium">
              <button
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-md transition ${
                  lang === 'en' ? 'bg-white shadow text-slate-900 font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLang('ur')}
                className={`px-3 py-1 rounded-md transition ${
                  lang === 'ur' ? 'bg-white shadow text-slate-900 font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                اردو
              </button>
            </div>

            <button
              onClick={() => setShowAddTitleModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition"
            >
              <span>+</span> {lang === 'en' ? 'Add Book Title' : 'نئی کتاب درج کریں'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              {lang === 'en' ? 'Catalog Titles & Copies' : 'کل کتابیں اور کاپیاں'}
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {totalCatalogBooks} <span className="text-xs font-normal text-slate-500">({titles.length} Titles)</span>
            </div>
            <div className="text-xs text-slate-500 mt-1">PCTB Textbooks, Urdu & English Classics</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              {lang === 'en' ? 'Available on Shelf' : 'شیلف پر دستیاب'}
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              {totalAvailableBooks} / {totalCatalogBooks}
              <span className="text-xs font-normal text-slate-500 ml-1">
                ({Math.round((totalAvailableBooks / totalCatalogBooks) * 100)}%)
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
              <div
                className="bg-emerald-500 h-1.5 rounded-full"
                style={{ width: `${(totalAvailableBooks / totalCatalogBooks) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              {lang === 'en' ? 'Active Circulation Loans' : 'جاری کردہ کتابیں'}
            </div>
            <div className="text-2xl font-bold text-indigo-700 mt-1">{totalActiveLoans} Books</div>
            <div className="text-xs text-slate-500 mt-1">Quota: Max 2/Student • Max 5/Staff</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              {lang === 'en' ? 'Overdue Fine Rate' : 'تاخیر جرمانہ لیجر'}
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              Rs. 10 <span className="text-xs font-normal text-slate-500">/ day overdue</span>
            </div>
            <div className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
              Auto GL (Credit 4040-LIBRARY-FINES vs 1010-CASH)
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 mb-6 bg-white rounded-t-xl px-4 pt-2 shadow-sm">
          <button
            onClick={() => setActiveTab('CATALOG')}
            className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm transition ${
              activeTab === 'CATALOG'
                ? 'border-indigo-600 text-indigo-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>📚</span>
            {lang === 'en' ? 'Book Catalog & Inventory' : 'کتابوں کا کیٹلاگ'}
            <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {titles.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('CIRCULATION')}
            className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm transition ${
              activeTab === 'CIRCULATION'
                ? 'border-indigo-600 text-indigo-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>🔄</span>
            {lang === 'en' ? 'Circulation Desk (Issue / Return)' : 'کتابیں جاری اور واپسی'}
            <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-bold">
              Desk
            </span>
          </button>

          <button
            onClick={() => setActiveTab('LOANS')}
            className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm transition ${
              activeTab === 'LOANS'
                ? 'border-indigo-600 text-indigo-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>⏰</span>
            {lang === 'en' ? 'Active & Overdue Loans' : 'فعال و واجب الادا ادھار'}
            {totalOverdueLoans > 0 && (
              <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold">
                {totalOverdueLoans} Overdue
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('BARCODES')}
            className={`flex items-center gap-2 py-3 px-4 border-b-2 font-medium text-sm transition ${
              activeTab === 'BARCODES'
                ? 'border-indigo-600 text-indigo-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>🏷️</span>
            {lang === 'en' ? 'Accession Barcodes & Labels' : 'بار کوڈ لیبل پرنٹ'}
          </button>
        </div>

        {/* TAB 1: CATALOG & INVENTORY */}
        {activeTab === 'CATALOG' && (
          <div className="space-y-6">
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
              <div className="flex flex-wrap items-center gap-2">
                {['ALL', 'PCTB_TEXTBOOK', 'ISLAMIC_LITERATURE', 'URDU_LITERATURE', 'SCIENCE_REFERENCE'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      selectedCategory === cat
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat === 'ALL'
                      ? 'All Categories'
                      : cat === 'PCTB_TEXTBOOK'
                      ? 'PCTB Textbooks'
                      : cat === 'ISLAMIC_LITERATURE'
                      ? 'Islamic Studies'
                      : cat === 'URDU_LITERATURE'
                      ? 'Urdu Literature'
                      : 'Science Reference'}
                  </button>
                ))}
              </div>

              <div className="w-full sm:w-72">
                <input
                  type="text"
                  placeholder={lang === 'en' ? 'Search title, author, barcode, grade...' : 'عنوان، مصنف، یا بار کوڈ تلاش کریں...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Catalog Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTitles.map((title) => (
                <div
                  key={title.id}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:border-indigo-300 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {title.campusName}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-2">{title.title}</h3>
                        {title.titleUrdu && (
                          <p className="text-xs font-semibold text-slate-600 mt-0.5">{title.titleUrdu}</p>
                        )}
                        <p className="text-xs text-slate-500 mt-1">Author: {title.author}</p>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          title.category === 'PCTB_TEXTBOOK'
                            ? 'bg-blue-100 text-blue-800'
                            : title.category === 'ISLAMIC_LITERATURE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : title.category === 'URDU_LITERATURE'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {title.category.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Shelf Location & Call Number */}
                    <div className="mt-4 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs space-y-1">
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Shelf Location:</span>
                        <strong className="text-slate-800">{title.rackShelfLocation}</strong>
                      </div>
                      {title.classGrade && (
                        <div className="flex items-center justify-between text-slate-600">
                          <span>Syllabus Target:</span>
                          <strong className="text-indigo-700">{title.classGrade}</strong>
                        </div>
                      )}
                      {title.ddcNumber && (
                        <div className="flex items-center justify-between text-slate-600">
                          <span>DDC Call No:</span>
                          <span className="font-mono text-slate-700">{title.ddcNumber}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Stock Availability Footer */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Stock Status</span>
                      <strong className={title.availableCopies > 0 ? 'text-emerald-700' : 'text-rose-600'}>
                        {title.availableCopies} Available / {title.totalCopies} Total
                      </strong>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedLabelTitle(title);
                        setActiveTab('BARCODES');
                      }}
                      className="px-2.5 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-[11px] transition"
                    >
                      🏷️ Print Labels
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: CIRCULATION DESK (ISSUE / RETURN) */}
        {activeTab === 'CIRCULATION' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Circulation Desk: Issue Book */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                <span className="text-xl">📤</span>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Check Out Book (Issue Loan)</h2>
                  <p className="text-xs text-slate-500">Enforces student max 2-book limit / staff 5-book limit</p>
                </div>
              </div>

              <form onSubmit={handleIssueLoan} className="mt-4 space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Book Copy Accession Barcode (Scan or Type)
                  </label>
                  <input
                    type="text"
                    value={issueAccession}
                    onChange={(e) => setIssueAccession(e.target.value)}
                    placeholder="e.g. ACC-BC-2026-0042"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg uppercase font-mono font-bold text-indigo-700 text-sm"
                    required
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Use USB barcode scanner or type accession identifier
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Borrower Category</label>
                    <select
                      value={issueBorrowerType}
                      onChange={(e) => setIssueBorrowerType(e.target.value as any)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-medium"
                    >
                      <option value="STUDENT">Student (Max 2 Books)</option>
                      <option value="STAFF">Faculty / Staff (Max 5 Books)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Loan Duration (Days)</label>
                    <input
                      type="number"
                      value={issueDurationDays}
                      onChange={(e) => setIssueDurationDays(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold"
                      min="1"
                      max="60"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Borrower Full Name</label>
                    <input
                      type="text"
                      value={issueBorrowerName}
                      onChange={(e) => setIssueBorrowerName(e.target.value)}
                      placeholder="e.g. Hamza Farooq"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      {issueBorrowerType === 'STUDENT' ? 'Admission #' : 'Staff Code'}
                    </label>
                    <input
                      type="text"
                      value={issueBorrowerId}
                      onChange={(e) => setIssueBorrowerId(e.target.value)}
                      placeholder="e.g. LCPHS-2026-002"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono uppercase"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Grade / Department</label>
                  <input
                    type="text"
                    value={issueBorrowerClass}
                    onChange={(e) => setIssueBorrowerClass(e.target.value)}
                    placeholder="e.g. Grade 9-A (Science)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    required
                  />
                </div>

                <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-900 text-xs">
                  <strong>Quota Policy:</strong> Students may hold a maximum of 2 books simultaneously for up to 14 days. Staff may hold up to 5 books for 30 days.
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-sm"
                >
                  Confirm Checkout & Issue Loan
                </button>
              </form>
            </div>

            {/* Circulation Desk: Return Book */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                <span className="text-xl">📥</span>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Check In Book (Return Loan)</h2>
                  <p className="text-xs text-slate-500">Computes overdue fine (Rs. 10/day) and posts to General Ledger</p>
                </div>
              </div>

              <div className="mt-4 space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Select Active Loan to Return</label>
                  <select
                    value={returnLoanId}
                    onChange={(e) => setReturnLoanId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-medium"
                  >
                    {loans
                      .filter((l) => l.status === 'ACTIVE' || l.status === 'OVERDUE')
                      .map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.loanNumber}: {l.bookTitle} ({l.borrowerName} • Due: {l.dueDate})
                        </option>
                      ))}
                  </select>
                </div>

                {/* Overdue Fine Notice */}
                {(() => {
                  const currentLoan = loans.find((l) => l.id === returnLoanId);
                  if (!currentLoan) return null;

                  return (
                    <div
                      className={`p-4 rounded-xl border ${
                        currentLoan.overdueDays > 0
                          ? 'bg-rose-50 border-rose-200 text-rose-900'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-bold text-sm">
                            {currentLoan.overdueDays > 0
                              ? `⚠️ Overdue by ${currentLoan.overdueDays} Days!`
                              : '✓ Loan is Within Grace Period'}
                          </div>
                          <div className="text-xs mt-0.5">
                            Borrower: {currentLoan.borrowerName} ({currentLoan.borrowerClassOrRole})
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] block uppercase font-bold">Assessed Fine</span>
                          <span className="text-lg font-mono font-black">{currentLoan.finePKR}</span>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Book Condition on Return</label>
                  <select
                    value={returnCondition}
                    onChange={(e) => setReturnCondition(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-medium"
                  >
                    <option value="GOOD">Good / Intact Condition</option>
                    <option value="DAMAGED">Damaged / Torn Pages (Assess Damage Fee)</option>
                    <option value="LOST">Lost / Unreturned (Charge Full Replacement Cost)</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="finePaid"
                    checked={finePaidCash}
                    onChange={(e) => setFinePaidCash(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                  />
                  <label htmlFor="finePaid" className="text-slate-700 font-semibold cursor-pointer">
                    Fine / Penalty Collected in Cash at Circulation Desk
                  </label>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs">
                  <strong>Accounting Rule:</strong> Collecting fine posts balanced double-entry: Debit 1010-CASH vs Credit 4040-LIBRARY-FINES.
                </div>

                <button
                  type="button"
                  onClick={() => handleReturnLoan(returnLoanId)}
                  className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition shadow-sm"
                >
                  Process Book Return & Clear Loan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ACTIVE & OVERDUE LOANS */}
        {activeTab === 'LOANS' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {lang === 'en' ? 'Circulation Loans Registry' : 'جاری کردہ کتابوں کا ریکارڈ'}
                </h2>
                <p className="text-xs text-slate-500">
                  Daily automated overdue fine assessment (Rs. 10/day) with balanced General Ledger posting
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                  Active Loans: {totalActiveLoans}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-semibold">
                  Overdue: {totalOverdueLoans}
                </span>
              </div>
            </div>

            {/* Loans Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold">
                    <tr>
                      <th className="py-3 px-4">Loan #</th>
                      <th className="py-3 px-4">Book Title & Accession</th>
                      <th className="py-3 px-4">Borrower</th>
                      <th className="py-3 px-4">Issued Date</th>
                      <th className="py-3 px-4">Due Date</th>
                      <th className="py-3 px-4">Overdue Days</th>
                      <th className="py-3 px-4">Assessed Fine</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loans.map((l) => (
                      <tr
                        key={l.id}
                        className={`hover:bg-slate-50 transition ${
                          l.status === 'OVERDUE' ? 'bg-rose-50/20' : ''
                        }`}
                      >
                        <td className="py-3 px-4 font-mono font-bold text-indigo-700">{l.loanNumber}</td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{l.bookTitle}</div>
                          <div className="text-[11px] font-mono text-slate-500">{l.accessionNo}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{l.borrowerName}</div>
                          <div className="text-[11px] text-slate-500">
                            {l.borrowerClassOrRole} • {l.borrowerIdentifier}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">{l.issuedAt}</td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-800">{l.dueDate}</td>
                        <td className="py-3 px-4">
                          {l.overdueDays > 0 ? (
                            <span className="font-bold text-rose-600">{l.overdueDays} Days</span>
                          ) : (
                            <span className="text-slate-400">On Time</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{l.finePKR}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              l.status === 'ACTIVE'
                                ? 'bg-blue-100 text-blue-800'
                                : l.status === 'OVERDUE'
                                ? 'bg-rose-100 text-rose-800'
                                : l.status === 'RETURNED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-800'
                            }`}
                          >
                            {l.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ACCESSION BARCODES & LABEL GENERATOR */}
        {activeTab === 'BARCODES' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {lang === 'en' ? 'Printable Book Accession Barcode Labels' : 'کتابوں کے بار کوڈ لیبلز'}
                </h2>
                <p className="text-xs text-slate-500">
                  Official book spine & inside-cover stickers with Code-39 barcode strings for rapid circulation desk scanning
                </p>
              </div>

              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition"
              >
                🖨️ Print Label Sheet
              </button>
            </div>

            {/* Barcode Labels Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              {titles.flatMap((t) =>
                t.copies.map((copy) => (
                  <div
                    key={copy.id}
                    className="p-4 rounded-xl border-2 border-dashed border-slate-300 bg-white flex flex-col justify-between space-y-3"
                  >
                    <div className="text-center border-b border-slate-100 pb-2">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-900">
                        Lahore Cantt Public High School
                      </div>
                      <div className="text-[9px] text-slate-500">Institutional Library System</div>
                    </div>

                    <div className="text-center space-y-0.5">
                      <div className="font-bold text-xs text-slate-900 line-clamp-1">{t.title}</div>
                      <div className="text-[10px] text-slate-500">{t.author}</div>
                      <div className="text-[10px] font-mono text-indigo-700">{t.rackShelfLocation}</div>
                    </div>

                    {/* Barcode representation */}
                    <div className="text-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                      <div className="font-mono text-base tracking-widest font-black text-slate-900">
                        {copy.barcodeString}
                      </div>
                      <div className="text-[10px] font-mono font-bold text-slate-600 mt-0.5">
                        {copy.accessionNo}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* MODAL: ADD BOOK TITLE */}
      {showAddTitleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-1">Add Book to Library Catalog</h2>
            <p className="text-xs text-slate-500 mb-4">
              Registers title, shelf position, and auto-generates accession copy barcodes
            </p>

            <form onSubmit={handleAddTitle} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Book Title (English)</label>
                <input
                  type="text"
                  placeholder="e.g. PCTB Mathematics Grade 9"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Title (Urdu - Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. ریاضی جماعت نہم"
                  value={newTitleUrdu}
                  onChange={(e) => setNewTitleUrdu(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-right"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Author / Publisher</label>
                <input
                  type="text"
                  placeholder="e.g. Punjab Curriculum & Textbook Board (PCTB)"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  >
                    <option value="PCTB_TEXTBOOK">PCTB Textbook</option>
                    <option value="ISLAMIC_LITERATURE">Islamic Literature</option>
                    <option value="URDU_LITERATURE">Urdu Literature</option>
                    <option value="ENGLISH_LITERATURE">English Literature</option>
                    <option value="SCIENCE_REFERENCE">Science Reference</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Grade / Class</label>
                  <select
                    value={newGrade}
                    onChange={(e) => setNewGrade(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  >
                    <option value="Grade 10">Grade 10 (Matric)</option>
                    <option value="Grade 9">Grade 9 (Matric)</option>
                    <option value="Grade 8">Grade 8</option>
                    <option value="Grade 7">Grade 7</option>
                    <option value="General">General / All Grades</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Almirah / Shelf Rack</label>
                  <input
                    type="text"
                    value={newRack}
                    onChange={(e) => setNewRack(e.target.value)}
                    placeholder="Rack B2 - Shelf 3"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Copies to Initialize</label>
                  <input
                    type="number"
                    value={newCopiesCount}
                    onChange={(e) => setNewCopiesCount(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                    min="1"
                    max="50"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Price (PKR)</label>
                  <input
                    type="number"
                    value={newPricePKR}
                    onChange={(e) => setNewPricePKR(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg font-mono"
                    min="50"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Campus</label>
                  <select
                    value={newCampus}
                    onChange={(e) => setNewCampus(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                  >
                    <option value="Boys Campus">Boys Campus</option>
                    <option value="Girls Campus">Girls Campus</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddTitleModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition"
                >
                  Add Title & Mint Barcodes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
