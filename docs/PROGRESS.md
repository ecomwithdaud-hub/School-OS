# School OS — Engineering Progress & Context

## Active Phase
**PHASE 3: Academics & Enterprise Scale — SPRINT 17 COMPLETE (Sprint 18 Ready)**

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
- **Sprint 16: Timetable & Master Class Scheduling Engine:**
  - **Shared Types & RBAC (`@school-os/shared-types`, `@school-os/rbac`):**
    - Added `Role.ACADEMIC_COORDINATOR`.
    - Added permissions: `TIMETABLE_VIEW`, `TIMETABLE_MANAGE`, `TIMETABLE_GENERATE`, `SUBSTITUTION_ASSIGN`, `SUBSTITUTION_VIEW`.
    - Mapped permissions across `PRINCIPAL`, `VICE_PRINCIPAL`, `CAMPUS_ADMIN`, `ACADEMIC_COORDINATOR`, `TEACHER`, `STUDENT`, `PARENT`.
    - Domain types & DTOs: `DayOfWeek`, `PeriodType`, `SubstitutionStatus`, `TimetableConflictType`, `PeriodSlotDto`, `TimetableEntryDto`, `SubstitutionRecordDto`, `ConflictCheckResult`, `CreateTimetableEntryDto`, `BulkScheduleTimetableDto`, `AssignSubstitutionDto`, `TeacherWorkloadSummaryDto`, `SectionDailyScheduleDto`.
  - **Database & Prisma Schema (`apps/api/prisma`):**
    - Added models: `TimetableEntry` and `SubstitutionRecord`.
    - Enums: `DayOfWeekEnum`, `PeriodTypeEnum`, `SubstitutionStatusEnum`, and updated `RoleType` with `ACADEMIC_COORDINATOR`.
    - Unique composite constraint indexing: `unique_timetable_teacher_slot`, `unique_timetable_room_slot`, `unique_timetable_section_slot`.
    - PostgreSQL Row-Level Security (RLS) campus isolation policies on `timetable_entries` and `substitution_records`.
  - **Backend API & Service (`@school-os/api`):**
    - `TimetableService`:
      - Standard 8-period weekday schedule (08:20 – 14:00) with 11:00 – 11:30 Recess break.
      - **Friday Half-Day Invariant Engine:** Strict 5-period maximum (08:15 – 12:25) before Jummah prayer dismissal (`FRIDAY_LIMIT_EXCEEDED`).
      - Hard conflict prevention engine detecting teacher collisions (`TEACHER_COLLISION`), classroom / laboratory double-bookings (`ROOM_COLLISION`), and section time clashes (`SECTION_COLLISION`).
      - Automated science lab practical recognition (`PHY-901-P`, `CHM-901-P`, `BIO-901-P`).
      - Algorithmic Teacher Substitution Suggester: Queries unbooked faculty during absent period, ranked by lowest weekly teaching load.
      - 8 unit tests in `timetable.service.spec.ts` covering conflict detection, Friday restrictions, lab tagging, and substitution allocation (104 API unit tests, 114 monorepo tests total).
    - `TimetableController`: 10 REST endpoints guarded by JWT and RBAC.
  - **Web Portal Timetable Hub (`apps/web/src/app/timetable/page.tsx`):**
    - 4 operational tabs:
      1. **📅 Master Section Timetable**: Weekly period grid with Friday half-day highlight, lab badge tags, zero-collision verification badge, and period slot scheduler modal.
      2. **👨‍🏫 Faculty Workload & Free Periods**: Progress bars against 32-period weekly teaching load quotas, subject specializations, and free period counts.
      3. **🔬 Laboratories & Rooms**: Dedicated Physics Lab, Chemistry Lab, Biology Lab, and Computer Lab occupancy matrices ensuring 0 collisions.
      4. **🔄 Teacher Substitution Desk**: Morning absenteeism tracking and 1-click substitute allocation modal.
  - **Mobile Workspace (`apps/mobile/App.tsx`):**
    - Added 12th workspace tab: `📅 Timetable` featuring today's daily schedule (Periods 1-8), current period indicator with countdown, Friday Jummah half-day alert banner, and active teacher substitution duty notification.
- **Quality Gates:**
  - All workspace packages build cleanly (`pnpm run build`: 8/8 packages clean).
  - 114 automated unit tests passing across `@school-os/api` (104 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

- **Sprint 17: Hostel & Boarding House Management Engine:**
  - **Shared Types & RBAC (`@school-os/shared-types`, `@school-os/rbac`):**
    - Added `Role.HOSTEL_WARDEN`.
    - Added permissions: `HOSTEL_VIEW`, `HOSTEL_MANAGE`, `BED_ALLOCATE`, `HOSTEL_ATTENDANCE_MARK`, `HOSTEL_OUTPASS_MANAGE`, `MESS_MANAGE`, `HOSTEL_FEE_POST`.
    - Mapped permissions across `PRINCIPAL`, `VICE_PRINCIPAL`, `CAMPUS_ADMIN`, `ACCOUNTS_OFFICER`, `HOSTEL_WARDEN`, `GATE_GUARD`, `STUDENT`, `PARENT`.
    - Domain types & DTOs: `HostelType`, `HostelRoomType`, `BedStatus`, `BoardingAttendanceType`, `BoardingAttendanceStatus`, `OutpassType`, `OutpassStatus`, `MealType`, `HostelRoomDto`, `BedAllocationDto`, `BoardingAttendanceRecordDto`, `HostelOutpassDto`, `MessMenuItemDto`, `CreateHostelRoomDto`, `AllocateBedDto`, `MarkBoardingAttendanceDto`, `CreateHostelOutpassDto`, `VerifyOutpassDto`, `GenerateMessBillDto`, `MessBillResultDto`.
  - **Database & Prisma Schema (`apps/api/prisma`):**
    - Added models: `HostelRoom`, `BedAllocation`, `BoardingAttendance`, `HostelOutpass`, `MessMenuItem`.
    - Added enums: `HostelRoomTypeEnum`, `BedStatusEnum`, `BoardingAttendanceTypeEnum`, `BoardingAttendanceStatusEnum`, `OutpassTypeEnum`, `OutpassStatusEnum`, `MealTypeEnum`, and updated `RoleType` with `HOSTEL_WARDEN`.
    - Unique composite constraint indexing: `unique_hostel_room_slot`, `unique_hostel_bed_label`, `unique_campus_mess_meal`.
    - PostgreSQL Row-Level Security (RLS) campus isolation policies on all 5 hostel tables.
  - **Backend API & Service (`@school-os/api`):**
    - `HostelService`:
      - Room and dorm registry with capacity enforcement (`occupiedBeds < totalBeds`).
      - 3-Daily Checkpoint Boarding Roll Call: Morning PT (06:30 AM), Evening Supervised Prep Study (06:00 PM), and Night Curfew (10:00 PM) with Sick Bay tracking.
      - Hostel Gate Outpass & Weekend Leave Engine with cryptographic QR payload (`LCPHS-OP-2026-XXXX`).
      - Gate Guard departure and return verification with automated overdue return status tagging.
      - **Balanced Double-Entry Mess Billing Invariant:** Monthly runner generating:
        - **Debit:** `1200-RECEIVABLES` (Rs. 20,000 / boarder)
        - **Credit:** `4030-MESS-REVENUE` (Rs. 12,000 / boarder)
        - **Credit:** `4050-HOSTEL-REVENUE` (Rs. 8,000 / boarder)
        - Strictly preserves $\sum \text{Debits} \equiv \sum \text{Credits}$.
      - Mess ration procurement expense logger (Debit `5060-MESS-EXP` == Credit `1010-CASH`).
      - 9 unit tests in `hostel.service.spec.ts` (113 API unit tests, 123 monorepo tests total).
    - `HostelController`: 9 guarded REST endpoints.
  - **Web Portal Hostel Hub (`apps/web/src/app/hostel/page.tsx`):**
    - 4 operational tabs:
      1. **🏢 Dorms & Bed Matrix**: Room cards with live bed occupancy, occupant student profiles, checkout actions, and "Allocate Bed" modal.
      2. **📋 Daily Roll Call**: 3-checkpoint switcher (Morning PT, Evening Prep, Night Curfew), 1-tap status logger, and infirmary health notes.
      3. **🎫 Gate Outpass & Leaves**: Weekend home pass desk, status tracking, and printable official Outpass Slip modal with QR code and warden signature block.
      4. **🍽️ Mess Menu & Billing Ledger**: Official 7-day 3-meal menu, and 1-click monthly mess fee billing runner with live General Ledger balancing preview.
  - **Mobile Workspace (`apps/mobile/App.tsx`):**
    - Added 13th workspace tab: `🏢 Hostel` featuring active bed allocation card (`BED-JINNAH-R102-B1`), 3-checkpoint roll call verification, weekend home pass with instant QR code popup, and today's Cantonment mess menu preview.
- **Quality Gates:**
  - All workspace packages build cleanly (`pnpm run build`: 8/8 packages clean).
  - 123 automated unit tests passing across `@school-os/api` (113 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

---

## Next Steps (Sprint 18: Alumni Network, Old Boys/Girls Association & Endowment Fund Engine)
1. **Graduate Registry & Alumni Batch Directory:**
   - Matric graduation year (Class of 2010–2026), stream (Science/Arts), roll numbers, professional directory, and alumni verification portal.
2. **Document Issuance Engine:**
   - Official matriculation transcripts, provisional school leaving certificates (SLC), and verified character certificates with cryptographic QR seals.
3. **Endowment Fund & Alumni Donation Accounting Invariant:**
   - Scholarship endowment fund drives (Need-based / Orphan student sponsorship).
   - Balanced General Ledger journal entry for alumni contributions:
     - Debit `1010-CASH` (or `1020-BANK-MEEZAN`)
     - Credit `2040-ENDOWMENT-RESTRICTED-FUNDS` (or `4060-DONATION-REVENUE`)
     - Strictly preserves $\sum \text{Debits} \equiv \sum \text{Credits}$.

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
