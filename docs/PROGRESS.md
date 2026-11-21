# School OS — Engineering Progress & Context

## Active Phase
**PHASE 3: Academics & Enterprise Scale — SPRINT 13 COMPLETE (Sprint 14 Ready)**

---

## Status Summary

### Done
- **Phase 0 & 1 Complete (Foundation & MVP):**
  - Monorepo, Postgres RLS, Argon2id auth, rotating JWTs, decoupled family SIS, dry-run CSV bulk import, 30-sec offline attendance with transactional outbox, integer Paisa double-entry finance, scope-guarded announcements, and DR backup/restore runbook.
- **Sprint 6: Native Moderated Messaging & Real-Time Communications (Zero-WhatsApp):**
  - Shared Types, database models, RLS policies, NestJS chat engine, web native chat UI, and mobile chat workspace with office-hour safeguards and teacher-only post mode enforcement.
- **Sprint 7: Campus Gate Security, Visitor Logging & Dismissal Passes:**
  - Short-lived cryptographic dismissal passes, single-use enforcement, authorized pickup photo & CNIC visual verification, gate guard terminal, and visitor logging.
- **Sprint 8: Staff HR, Biometric Sync & Payroll:**
  - Support staff & faculty registry (Ayahs, Guards, Sweepers, Canteen, Drivers, Labor, Teachers, Admins).
  - Biometric sync pipeline (ZKTeco/Hikvision payload ingest) with late penalty calculation (>15 min grace).
  - Salary advance (Peshgi) lifecycle with General Ledger disbursement entry (`1300-STAFF-ADVANCES` vs `1010-CASH`).
  - Deterministic monthly payroll run: Gross $-$ Absent Deductions $-$ Late Penalties $-$ Peshgi Installments $=$ Net Salary in integer Paisa.
  - Atomic Journal Entry on payroll approval: Debits `5010-SALARIES-EXP` == Credits (`2020-SALARIES-PAYABLE` + `1300-STAFF-ADVANCES`).
- **Sprint 9: Natural Language Rule Builder & AI Fee Exceptions (Prompt-to-Rules):**
  - Rule Parser & AST Compiler (`RulesParserService`), Dry-Run Simulation Engine (`RulesSimulationService`), and SHA-256 cryptographic batch locking (`RulesService`).
  - Interactive Web Rule Builder UI (`apps/web/src/app/rules/page.tsx`) and mobile verification tab.
- **Sprint 10: Academic Curriculum, Grading Schemes & Matric BISE Exam Engine:**
  - Standard Punjab/PCTB 7-Tier grading scale (A+, A, B, C, D, E, F) with bilingual Urdu/English remarks and GPA conversions.
  - Raw BISE Lahore gazette string tokenized parser for candidate result verification.
  - Terminal progress report card generator with section rank, and BISE candidate roll slip generator.
- **Sprint 11: Auto-Generated 3-Part Fee Challans, Campus Cash Desk & Parent Receipt Verification Queue:**
  - Standard 3-part bank deposit challan generator with Meezan Bank Cantonment branch parameters and barcode representation.
  - Over-The-Counter (OTC) cash desk with cash tendered/change calculator, printable cash receipt voucher (`CRV`), and balanced General Ledger journal entry (Debit `1010-CASH` vs Credit `1200-RECEIVABLES`).
  - Parent mobile receipt attachment simulator and Accounts Officer maker-checker verification queue.
- **Sprint 12: School Transport, Fleet, Route Management & Conductor Trip Manifest:**
  - Shared Types & RBAC (`TRANSPORT_MANAGER`, `DRIVER`, 6 permissions).
  - Fleet registration, MVE fitness tracking, sequential stop network with zone-tiered fares, and seating capacity quotas.
  - Digital student bus passes with QR code, and balanced GL journal posting for fuel/maintenance expenses (`5030-TRANSPORT-EXP` vs `1010-CASH`).
  - 4-tab web portal transport hub and mobile transport workspace.
- **Sprint 13: Library Management, Book Catalog & Circulation Desk:**
  - **Shared Types & RBAC (`@school-os/shared-types`, `@school-os/rbac`):**
    - Added `Role.LIBRARIAN`.
    - Added permissions: `LIBRARY_VIEW`, `LIBRARY_MANAGE`, `BOOK_LEND`, `BOOK_RETURN`, `LIBRARY_FINE_MANAGE`.
    - Mapped permissions to `PRINCIPAL`, `CAMPUS_ADMIN`, `LIBRARIAN`, `TEACHER`, `STUDENT`, `PARENT`.
    - Domain types & DTOs: `BookTitleDto`, `BookCopyDto`, `BookLoanDto`, `BookFineReceiptDto`, `CreateBookTitleDto`, `AddBookCopyDto`, `IssueBookLoanDto`, `ReturnBookLoanDto`.
  - **Database & Prisma Schema (`apps/api/prisma`):**
    - Added models: `BookTitle`, `BookCopy`, `BookLoan`.
    - Enums: `BookCategoryEnum` (PCTB_TEXTBOOK, URDU_LITERATURE, ENGLISH_LITERATURE, ISLAMIC_STUDIES, SCIENCE_REFERENCE, GENERAL_KNOWLEDGE), `BookCopyStatusEnum`, `BookLoanStatusEnum`, `BorrowerTypeEnum`.
    - PostgreSQL Row-Level Security (RLS) policies on `book_titles` and `book_loans`.
  - **Backend API & Service (`@school-os/api`):**
    - `LibraryService`:
      - Catalog management with PCTB syllabus classification, DDC numbers, and shelf locations.
      - Accession Barcode Registry (`ACC-BC-2026-XXXX` for Boys Campus, `ACC-GC-2026-XXXX` for Girls Campus) with Code-39 barcode strings.
      - Circulation desk with borrower loan quota limits: Maximum 2 books for students (14 days), maximum 5 books for faculty (30 days).
      - Overdue fine calculation at Rs. 10.00/day (1,000 integer Paisa/day).
      - Balanced Double-Entry General Ledger journal posting for collected fines and replacement costs: Debit `1010-CASH` == Credit `4040-LIBRARY-FINES`.
    - `LibraryController`: 6 REST endpoints guarded by JWT and RBAC.
    - 8 unit tests in `library.service.spec.ts` (92 total unit tests passing monorepo-wide).
  - **Web Portal Library Hub (`apps/web/src/app/library/page.tsx`):**
    - 4 operational tabs:
      1. **📚 Catalog & Inventory**: Filter by Category / Grade / Search, stock availability badge, and "Add Book Title" modal.
      2. **🔄 Circulation Desk**: Quick Checkout (Issue Loan) with borrower quota check and Quick Checkin (Return Loan) with overdue fine assessment.
      3. **⏰ Active & Overdue Loans**: Loans registry with overdue countdown pills and fine amounts.
      4. **🏷️ Accession Barcodes & Labels**: Printable Code-39 barcode labels for book covers.
  - **Mobile Workspace (`apps/mobile/App.tsx`):**
    - Added 9th workspace tab: `📚 Library` featuring borrower loan quota status (1/2), overdue warning card (`PCTB Biology Grade 9`, Due 15-Nov, Fine: Rs. 60), catalog search, and 1-tap book reservation.
- **Quality Gates:**
  - All workspace packages build cleanly (`pnpm run build`: 8/8 packages clean).
  - 92 automated unit tests passing across `@school-os/api` (84 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

---

## Next Steps (Sprint 14: Campus Inventory, Assets & Procurement Management)
1. **Asset Master & Campus Categorization:**
   - Classrooms (desks, whiteboards, ceiling fans, PA speakers), IT Labs (Core i5/i7 PCs, UPS, projectors), Science Labs (microscopes, glassware, Bunsen burners), Sports Equipment.
2. **Asset Tagging & QR Verification:**
   - Unique asset codes (`LCPHS-BC-IT-0042`), room allocation, and condition audits.
3. **Depreciation & Procurement General Ledger:**
   - Fixed asset purchase entries (`1500-FURNITURE-EQUIPMENT` vs `1010-CASH`), annual straight-line depreciation expense posting (`5040-DEPRECIATION-EXP` vs `1590-ACCUM-DEPRECIATION`).

---

## How to Run & Verify Tests
```bash
# Install all dependencies across monorepo
pnpm install

# Build all packages and applications
pnpm run build

# Run unit and integration test suite
pnpm run test

# Run linter across monorepo
pnpm run lint
```
