# School OS — Engineering Progress & Context

## Active Phase
**PHASE 3: Academics & Enterprise Scale — SPRINT 15 COMPLETE (Sprint 16 Ready)**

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
  - Shared Types & RBAC (`Role.LIBRARIAN`, 5 permissions).
  - Database schema: `BookTitle`, `BookCopy`, `BookLoan` with PostgreSQL RLS campus isolation.
  - Accession Barcode Registry (`ACC-BC-2026-XXXX` for Boys Campus, `ACC-GC-2026-XXXX` for Girls Campus) with Code-39 barcode strings.
  - Circulation desk with loan quotas (2 books/14 days for students; 5 books/30 days for staff).
  - Overdue fine calculation at Rs. 10.00/day (1,000 integer Paisa/day) with balanced General Ledger posting: Debit `1010-CASH` == Credit `4040-LIBRARY-FINES`.
  - 4-tab web portal library hub and mobile library workspace.
- **Sprint 14: Campus Inventory, Fixed Assets & Procurement Management:**
  - **Shared Types & RBAC (`@school-os/shared-types`, `@school-os/rbac`):**
    - Added `Role.ESTATE_MANAGER`.
    - Added permissions: `INVENTORY_VIEW`, `INVENTORY_MANAGE`, `ASSET_ACQUIRE`, `ASSET_TRANSFER`, `ASSET_MAINTAIN`, `ASSET_DISPOSE`, `ASSET_AUDIT`, `DEPRECIATION_POST`.
    - Mapped permissions to `PRINCIPAL`, `CAMPUS_ADMIN`, `ACCOUNTS_OFFICER`, `ESTATE_MANAGER`, `TEACHER`.
    - Domain types & DTOs: `AssetDto`, `CreateAssetDto`, `TransferAssetDto`, `LogMaintenanceDto`, `RunDepreciationDto`, `RecordAuditDto`.
  - **Database & Prisma Schema (`apps/api/prisma`):**
    - Added models: `Asset`, `AssetTransfer`, `AssetMaintenance`, `AssetAudit`.
    - Enums: `AssetCategoryEnum`, `AssetConditionEnum`, `AssetStatusEnum`.
    - PostgreSQL Row-Level Security (RLS) policies on `assets` and `asset_audits`.
  - **Backend API & Service (`@school-os/api`):**
    - `InventoryService`:
      - Sequence asset tag generator: `LCPHS-<CAMPUS_CODE>-<CAT_CODE>-<XXXX>` (e.g. `LCPHS-BC-IT-0042`, `LCPHS-BC-SCI-0010`).
      - QR Code payload generator for physical label stickers.
      - Optional procurement capitalization with balanced General Ledger journal entry (Debit `1510-IT-HARDWARE` / `1520-LAB-EQUIPMENT` / `1500-FURNITURE-EQUIPMENT` vs Credit `1010-CASH`).
      - Custody and room transfer trail with `AssetTransfer` logging.
      - Maintenance repair logging with optional GL expense posting (Debit `5050-REPAIRS-MAINT` vs Credit `1010-CASH`).
      - Deterministic Straight-Line monthly depreciation engine with balanced double-entry GL posting: Debit `5040-DEPRECIATION-EXP` == Credit `1590-ACCUM-DEPRECIATION`.
      - Physical room stock audit with missing asset detection and condition tracking.
    - `InventoryController`: 10 REST endpoints guarded by JWT and RBAC.
    - 6 unit tests in `inventory.service.spec.ts` (98 total unit tests passing monorepo-wide).
  - **Web Portal Inventory Hub (`apps/web/src/app/inventory/page.tsx`):**
    - 4 operational tabs:
      1. **🏢 Asset Catalog & QR Tags**: Filter by Category / Campus / Condition / Search, live Net Book Value calculations, and printable thermal QR sticker modal.
      2. **🔄 Room Transfers**: Inter-room movement audit trail showing from room → to room, authorized by, and reason.
      3. **🛠️ Maintenance & Repairs**: Servicing logs with vendor, cost in PKR, and GL journal balancing reference.
      4. **📊 Depreciation & Room Audit**: Straight-Line monthly depreciation runner and physical room stock audit checklist.
  - **Mobile Workspace (`apps/mobile/App.tsx`):**
    - Added 10th workspace tab: `🏢 Assets` featuring quick QR barcode scanner simulator, assigned laboratory equipment cards with Net Book Value, and 1-tap maintenance repair reporting.
- **Sprint 15: Student Admissions Lifecycle, Merit Lists & Entrance Assessment Engine:**
  - **Shared Types & RBAC (`@school-os/shared-types`, `@school-os/rbac`):**
    - Added `Role.ADMISSIONS_OFFICER`.
    - Added permissions: `ADMISSION_APPLY`, `ADMISSION_VIEW`, `ADMISSION_MANAGE`, `ADMISSION_ASSESS`, `MERIT_LIST_GENERATE`, `ENROLLMENT_CONVERT`.
    - Mapped permissions to `PRINCIPAL`, `CAMPUS_ADMIN`, `ACCOUNTS_OFFICER`, `ADMISSIONS_OFFICER`, `PARENT`.
    - Domain types & DTOs: `AdmissionApplicationDto`, `CreateAdmissionApplicationDto`, `ScheduleTestDto`, `RecordTestScoreDto`, `GenerateMeritListDto`, `MeritListResultDto`, `ConvertEnrollmentDto`, `EnrollmentConversionResultDto`.
  - **Database & Prisma Schema (`apps/api/prisma`):**
    - Added model: `AdmissionApplication`.
    - Added enums: `AdmissionStatusEnum`, `QuotaCategoryEnum`, and updated `RoleType` with `ADMISSIONS_OFFICER`.
    - PostgreSQL Row-Level Security (RLS) policies on `admission_applications`.
  - **Backend API & Service (`@school-os/api`):**
    - `AdmissionsService`:
      - Application intake with 13-digit NADRA B-Form and Father CNIC validation.
      - Automated sibling detection linking new applicant to enrolled siblings via CNIC/phone, applying `SIBLING_CONCESSION`.
      - Entrance test scheduling with automated candidate roll number slip minting (`ROLL-G9-XXXX`).
      - Written exam scoring across Urdu, English, Mathematics, Science (100 marks total).
      - Quota-aware merit ranking engine with cutoff thresholds and 1-click admission offer letters.
      - 1-Click Enrollment Conversion minting official Student ID (`LCPHS-BC-2026-XXXX` / `LCPHS-GC-2026-XXXX`), generating 3-part bank fee challan, and posting balanced General Ledger journal entry (Debit `1010-CASH` Rs. 31,500 == Credits `4020-ADMISSION-REVENUE` Rs. 15,000 + `2030-SECURITY-DEPOSITS-PAYABLE` Rs. 10,000 + `4010-TUITION-REVENUE` Rs. 6,500).
    - `AdmissionsController`: 7 REST endpoints guarded by JWT and RBAC.
    - 6 unit tests in `admissions.service.spec.ts` (106 total unit tests passing monorepo-wide).
  - **Web Portal Admissions Hub (`apps/web/src/app/admissions/page.tsx`):**
    - 4 operational tabs:
      1. **📝 Applications Funnel**: Search/filter by status and quota, B-form details, and "New Admission Application" modal.
      2. **🎯 Entrance Tests & Roll Slips**: Test scheduling, marks entry, and printable Roll Number Slip card modal with photo placeholder and Cantonment board instructions.
      3. **🏆 Merit Ranking & Offers**: Dynamic merit list generator with cutoff threshold, rankings (#1, #2...), and 1-click offer letters.
      4. **🎓 1-Click Enrollment & Challans**: Candidate enrollment with Student ID minting, 3-part Challan generation, and GL balancing preview.
  - **Mobile Workspace (`apps/mobile/App.tsx`):**
    - Added 11th workspace tab: `🎓 Admissions` featuring active application status card, entrance roll slip quick preview (`ROLL-G9-0042`), merit rank badge (#1), admission offer acceptance, and linked sibling applications card.
- **Quality Gates:**
  - All workspace packages build cleanly (`pnpm run build`: 8/8 packages clean).
  - 106 automated unit tests passing across `@school-os/api` (96 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

---

## Next Steps (Sprint 16: Timetable & Master Class Scheduling Engine)
1. **Curriculum Load & Period Structure:**
   - 8 periods/day (Monday–Thursday & Saturday: 08:00–14:00; Friday half-day: 08:00–12:30 with Jummah prayer safeguards).
   - Recess / Break timing and dedicated Friday prayer clearance.
2. **Constraint Satisfaction & Conflict Prevention Engine:**
   - Hard constraints: No teacher double-booking, no classroom/lab double-booking, subject weekly quota compliance (e.g., 6 periods Math/week, 4 periods Science practicals).
   - Soft constraints: Fair distribution of difficult subjects (Math/Physics) in morning periods (Periods 1-3).
3. **Master Timetable Grid & Teacher Substitution Queue:**
   - Visual drag-and-drop or grid viewer by Section (e.g. 9-A Science), Room (Room 12, Chemistry Lab), or Teacher.
   - 1-Click daily substitution generator for absent teachers with immediate notification dispatch.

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
