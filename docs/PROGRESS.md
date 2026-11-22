# School OS — Engineering Progress & Context

## Active Phase
**PRE-DEPLOYMENT HARDENING: ALL 3 PROMPTS COMPLETE (Parts 1 to 19 Fully Hardened & Verified — Ready for Staging Deployment)**

---

## Status Summary

### Done
- **Pre-Deployment Hardening — Prompt 3 of 3 (Parts 15 to 19 Complete):**
  - **Environments & Observability (Item 15):** Separated staging and production configuration with distinct secrets and templates (`.env.staging.example` and `.env.production.example`). Added Kubernetes/container health probes (`/health/live`, `/health/ready`, `/health/startup`, `/health/dr`). Implemented structured JSON logging with request IDs (`x-request-id`). Added Sentry error monitoring and observability dashboard (`/observability/metrics`, `/queues`, `/push`, `/alerts`). Tested in `health.controller.spec.ts` (6 tests) and `observability.spec.ts` (4 tests).
  - **Real Disaster Recovery Drill & Runbooks (Item 16):** Configured logical and physical PostgreSQL backup procedures, automated containerized restore drill script (`apps/api/scripts/verify-dr-drill.sh`), backup script (`backup-database.sh`), restore script (`restore-database.sh`), deploy runbook (`docs/runbooks/DEPLOY.md`), rollback runbook (`docs/runbooks/ROLLBACK.md`), and DR runbook (`docs/runbooks/BACKUP_AND_RESTORE.md`). In accordance with strict rules, DR status remains `NOT_VERIFIED` until physically executed on a Linux host with Docker.
  - **Deployment Preparation (Item 17):** Multi-stage production `Dockerfile.api` and `Dockerfile.worker`. Single-server `docker-compose.prod.yml` with Caddy automated TLS reverse proxy. Vercel configuration (`apps/web/vercel.json`) with security headers. EAS build configuration for Android staging APK (`buildType: "apk"`). QR-code install flow in `docs/TESTER_INSTALL_GUIDE.md`. Proven by real local dry-run builds (API, Web 24 routes prerendered, Mobile typecheck passed).
  - **Deployment Plan & Local Quickstart (Item 18):** Authored non-expert owner guide in `docs/DEPLOYMENT_PLAN.md` with required accounts, environment secrets dictionary, monthly infrastructure costs ($27–$40/mo), and 12-tester checklist. Rewrote root `README.md` with 3-minute local quickstart and demo logins.
  - **Final Honest Review & Master Hardening Report (Item 19):** Audited `docs/MASTER_SUMMARY.md` and `docs/PROGRESS.md` for unproven claims. Produced master hardening report in `docs/HARDENING_REPORT.md` with full component status matrix, remaining risks, and GREEN LIGHT GO recommendation for staging deployment.
  - **Monorepo Baseline:** **34 test files, 208 tests passed (0 failed)**; `pnpm guard:check` passed; Web build (24 routes) passed; Mobile typecheck passed; API build passed.
- **Pre-Deployment Hardening — Prompt 2 of 3 (Parts 6 to 13 Complete):**
  - **Internal Reference Numbers & Manual Verification:** Eradicated "1Link" references everywhere; renamed to `INTERNAL-REF-...` with explicit manual payment verification via physical bank deposit slips.
  - **Disaster Recovery Status Invariant:** Updated `/compliance/disaster-recovery/status` and added `/health/dr` returning `NOT_VERIFIED` with `status: 'NOT_VERIFIED'` and explicit notice until a real physical restore test has run.
  - **Security Hardening (Item 7):** Fastify Helmet with strict CSP, strict CORS allowlist, rate limiting, global whitelist ValidationPipe, AES-256-GCM field encryption service with JSON log masking, file upload validator (MIME allowlist, executable block, signed URL HMAC), and PostgreSQL append-only audit log trigger. Next.js updated to `^14.2.35` (GHSA-f82v-jwr5-mffw).
  - **Mobile Token Storage & Device Registration (Item 8):** Native encrypted token management using `expo-secure-store`, Authorization Bearer authentication, and complete device registration and remote sign-out lifecycle (`POST/GET/DELETE /auth/devices`).
  - **Real Expo Push Delivery (Item 9):** `ExpoPushService` delivering through Expo Push REST API (`https://exp.host/--/api/v2/push/send` and `/getReceipts`), token chunking, receipt reconciliation, automatic pruning of `DeviceNotRegistered` tokens, exponential retry backoff, and EAS build configuration for Android FCM.
  - **Real Persistent Offline Attendance Queue (Item 10):** `OfflineAttendanceService` backed by native `expo-sqlite`, storing cached rosters and un-synced attendance marks with deterministic UUID `clientEventId`, network state detection, and idempotent retry. Automated integration test proves airplane-mode offline mark, app restart simulation, and server sync.
  - **Privacy and Children's Data (Item 11):** Mandatory guardian consent flag in admission DTOs, full structured family GDPR/dossier export (`GET /families/:id/export`), right-to-be-forgotten anonymization (`DELETE /families/:id`), zero external third-party analytics/AI leakage guard, and published `docs/PRIVACY_NOTES.md`.
  - **Feature Flags (Item 12):** Tenant-scoped module toggle system stored in `SchoolSettings.featureFlags`, supporting `FeatureModule` enum and `DEFAULT_STAGING_FEATURE_FLAGS` with NestJS `@RequireFeature()` decorator and `FeatureFlagGuard` enforcing HTTP 403 Forbidden.
  - **Multi-School Readiness (Item 13):** Dynamic per-school branding, bank details, academic rules, and module flags; CLI script `apps/api/scripts/provision-new-school.ts` and automated isolation test proving School B observes 0 rows of School A data.
  - **Verification Reports:** Published `docs/PART_1_TO_5_REPORT.md` and `docs/PART_6_TO_13_REPORT.md`.
  - **Test Suite Baseline:** **34 test files, 208 tests passed (0 failed)**; `pnpm guard:check` passed; Web build (24 routes) passed; Mobile typecheck passed.
- **Pre-Deployment Hardening — Prompt 1 of 3 (Parts 1 to 5 Complete):**
  - **Hardcoded Data Removal (Item 1):** Removed all school-specific names (`LCPHS`, `Lahore Cantt Public High School`), bank accounts (`0101-0103948291`, `PK45MEZN`), inspector titles (`Col. Asif`), and real personal names from API modules, web pages, and mobile App into configurable per-school `SchoolSettings` with fake demo placeholders.
  - **Security Audit & Verification (Item 1):** Confirmed repo is private (GitHub API 404 unauthenticated), identified past prototype commits (`e5524c8`, `05e5d09`, `5df490a`, `2a4fbf8`), confirmed values were invented prototypes formatted like real Meezan/Cantt records.
  - **CI Security Guard Test (Item 2):** Implemented `hardcoded-data-guard.spec.ts` and `pnpm guard:check` script.
  - **Idempotent Demo Seed (Item 3):** Full seed script in `apps/api/prisma/seed.ts` with 1 school, 2 campuses, 13 grades, 10 teachers, ~50 fake students, 30 families (2 cross-campus sibling pairs), challans in all states, 5 days of attendance, and 21 standard roles with passwords documented in `docs/DEMO_LOGINS.md`. Refuses execution when `NODE_ENV === 'production'`.
  - **Integration Test Suites & RLS Invariants (Item 4):** 5 new suites in `apps/api/src/modules/integration/` (`isolation-and-rls.spec.ts`, `deny-by-default-and-rbac.spec.ts`, `fee-engine-golden.spec.ts`, `idempotency-and-auth.spec.ts`, `gate-pass-lifecycle.spec.ts`). Caught and fixed 5 unprotected controllers. 173 tests passing across 26 suites.
  - **Sibling Linking Safety (Item 5):** Sibling auto-detection by CNIC/B-Form creates suggestions only (`suggestedSiblingStudentId`). Added Campus Admin confirmation (`confirmSiblingLink`) and unlinking (`unlinkSibling`) with immutable `AuditLog` records.
  - **Comprehensive Verification Report (Item 6):** Published `docs/PART_1_TO_5_REPORT.md`.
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
- **Sprint 18: Alumni Network, Old Boys/Girls Association & Endowment Fund Engine:**
  - **Shared Types & RBAC (`@school-os/shared-types`, `@school-os/rbac`):**
    - Added `Role.ALUMNI_OFFICER`.
    - Added permissions: `ALUMNI_VIEW`, `ALUMNI_MANAGE`, `CERTIFICATE_ISSUE`, `CERTIFICATE_VERIFY`, `ENDOWMENT_DONATE`, `ENDOWMENT_VIEW`, `ENDOWMENT_POST`.
    - Mapped permissions across `PRINCIPAL`, `VICE_PRINCIPAL`, `CAMPUS_ADMIN`, `ACCOUNTS_OFFICER`, `ALUMNI_OFFICER`, `STUDENT`, `PARENT`.
  - **Database Schema & PostgreSQL RLS (`apps/api/prisma`):**
    - `AlumniProfile`: Model for graduate matriculation batches (Class of 2010–2026), BISE Lahore registration & roll numbers, academic streams (Science, Comp Sci, Arts), current profession/organization, location, and privacy scope.
    - `IssuedCertificate`: Model for official School Leaving Certificates (SLC), Character Certificates, and Transcripts with unique certificate sequence (`LCPHS-SLC-2026-XXXX`) and SHA-256 tamper-proof QR code payloads.
    - `EndowmentDonation`: Model for alumni scholarship and campus development donations in strict integer Paisa ($1 \text{ PKR} = 100 \text{ Paisa}$) with double-entry General Ledger voucher linkages.
    - Added RLS campus isolation policies in `apps/api/prisma/rls.sql` for all 3 models.
  - **Backend API & Service Engine (`apps/api/src/modules/alumni`):**
    - `AlumniService`:
      - Graduate registration with duplicate matric roll + batch year conflict guard.
      - Batch directory query engine with year, stream, and multi-field text search.
      - Certificate issuance with cryptographic SHA-256 QR payload generation (`LCPHS-VERIFY:<cert>:<hash>`).
      - Public certificate authenticity verification engine checking hash signature against database records.
      - **Balanced Double-Entry Endowment Donation Engine:**
        - **Debit:** `1010-CASH` (for OTC cash) or `1020-BANK` (for Online/Cheque/Wire)
        - **Credit:** `2040-ENDOWMENT-RESTRICTED-FUNDS` (for Scholarships/Infra/Sports) or `4060-DONATION-REVENUE` (for General)
        - Strictly preserves $\sum \text{Debits} \equiv \sum \text{Credits}$ in integer Paisa.
      - 7 unit tests in `alumni.service.spec.ts` (120 API unit tests, 130 monorepo tests total).
    - `AlumniController`: 9 guarded REST endpoints (with `@Public()` verification endpoint for employers and universities).
  - **Web Portal Alumni Hub (`apps/web/src/app/alumni/page.tsx`):**
    - 4 operational tabs:
      1. **👥 Graduate Directory & Batches**: Search by name/roll/designation/city, batch filter (Class of 2010–2026), stream filter, verified graduate cards, and "Register Alumni" modal.
      2. **📜 SLC & Certificate Desk**: Issued credentials registry, "Issue Certificate" modal, live public QR verification simulator, and printable official LCPHS School Leaving Certificate (SLC) template modal with school emblem, conduct remarks, and Principal seal.
      3. **💰 Endowment & Scholarship Fund**: Metric cards (Rs. 8.45 Lakh total raised, 35 scholars funded, 100% GL balanced), contribution modal with integer Paisa input and debit/credit preview, and donation voucher table.
      4. **🤝 Association & Mentorship**: 40th Annual Homecoming Reunion card, and career mentorship circles (Armed Forces ISSB, Medicine MDCAT, AI & Software, Data Analytics).
  - **Mobile Workspace (`apps/mobile/App.tsx`):**
    - Added 14th workspace tab: `🎓 Alumni` featuring official digital alumni membership card with BISE verified badge, 1-tap SLC QR verifier modal, fast endowment contribution desk (Rs. 5K, 10K, 25K, 50K) with balanced GL journal confirmation, and annual homecoming event notices.
- **Quality Gates:**
  - All workspace packages build cleanly (`pnpm run build`: 8/8 packages clean).
  - 130 automated unit tests passing across `@school-os/api` (120 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

- **Sprint 19: Parent-Teacher Meeting (PTM) Scheduler, Time-Slot Booking & Teacher Feedback Desk:**
  - **Shared Types & RBAC (`@school-os/shared-types`, `@school-os/rbac`):**
    - Added permissions: `PTM_VIEW`, `PTM_SCHEDULE`, `PTM_BOOK`, `PTM_FEEDBACK`.
    - Mapped across `PRINCIPAL`, `VICE_PRINCIPAL`, `CAMPUS_ADMIN`, `ACADEMIC_COORDINATOR`, `TEACHER`, `PARENT`, `STUDENT`.
  - **Database Schema & PostgreSQL RLS (`apps/api/prisma`):**
    - `PtmSession`: Term PTM sessions (Term 1, Midterm, Term 2, Final, Matric Mock), date, startTime, endTime, and slot durations.
    - `PtmSlot`: 15-minute teacher appointment slots with composite unique constraint `unique_ptm_teacher_slot` preventing teacher scheduling collisions.
    - `PtmFeedback`: Confidential student evaluation ratings (Academic, Conduct, Homework Consistency), qualitative strengths, areas for improvement, and 30-day action plans.
    - Added RLS campus isolation policies in `apps/api/prisma/rls.sql` for all 3 models.
  - **Backend API & Service Engine (`apps/api/src/modules/ptm`):**
    - `PtmService`:
      - Automated 15-minute slot generator across time windows.
      - **Zero Parent Collision Invariant:** Enforces that a parent cannot be double-booked for two children at the exact same start time across different faculty.
      - **Multi-Child Sibling Coordinator Engine:** Automatically coordinates non-overlapping, contiguous sequential appointment times for parents with multiple enrolled children.
      - Confidential teacher evaluation and academic action plan recording.
      - 8 unit tests in `ptm.service.spec.ts` (128 API unit tests, 138 monorepo tests total).
    - `PtmController`: 11 guarded REST endpoints.
  - **Web Portal PTM Hub (`apps/web/src/app/ptm/page.tsx`):**
    - 4 operational tabs:
      1. **🗓️ PTM Sessions & Slot Generator**: Master term schedule, slot generation trigger, and session booking progress bar.
      2. **👥 Parent Booking & Sibling Coordinator**: Sibling Auto-Coordinator wizard, faculty filter, live slot status matrix, booking modal, and official entry pass modal.
      3. **👨‍🏫 Teacher Meeting Desk**: Live daily appointment roster with parent topics, student profiles, and meeting launcher.
      4. **📝 Academic Progress & Action Plans**: Qualitative evaluation cards, subject strengths, areas for improvement, and follow-up tagging.
  - **Mobile Workspace (`apps/mobile/App.tsx`):**
    - Added 15th workspace tab: `📅 PTM Desk` featuring confirmed appointment pass with QR entry modal, 1-tap sibling slot sequencer, live available slots chips, and previous evaluation summary.
- **Quality Gates:**
  - All workspace packages build cleanly (`pnpm run build`: 8/8 packages clean).
  - 138 automated unit tests passing across `@school-os/api` (128 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

- **Sprint 20: Multilingual CMS, Public School Portal, Cantonment Board Compliance & Disaster Recovery Runbook:**
  - **Shared Types & RBAC (`@school-os/shared-types`, `@school-os/rbac`):**
    - Added permissions: `CMS_MANAGE`, `COMPLIANCE_VIEW`, `COMPLIANCE_GENERATE`, `SYSTEM_BACKUP_EXECUTE`.
    - Types: `CmsArticleDto`, `CreateCmsArticleDto`, `FacilityShowcaseDto`, `CantonmentComplianceReportDto`, `GenerateComplianceReportDto`, `DisasterRecoveryStatusDto`.
    - Mapped across `Role.SUPER_ADMIN`, `Role.BOARD_MEMBER`, `Role.PRINCIPAL`, `Role.VICE_PRINCIPAL`, `Role.CAMPUS_ADMIN`, `Role.ACCOUNTS_OFFICER`.
  - **Database Schema & PostgreSQL RLS (`apps/api/prisma`):**
    - `CmsArticle`: Bilingual content (English + Urdu Nastaliq), slug uniqueness, categories (News, Circulars, Events, Admissions, Achievements), and pinned status.
    - `CampusFacility`: Infrastructure showcases (Science labs, Robotics lab, Library, Sports Pavilion, Hostels) with safety certifications and capacity.
    - `CantonmentComplianceLog`: Annual regulatory audit dossier records with student enrollment counts, student-teacher ratio, 10% fee concession quota, fire safety, building fitness, and cryptographic SHA-256 seal.
    - Added RLS campus isolation policies in `apps/api/prisma/rls.sql` for all 3 models.
  - **Backend API & Service Engine (`apps/api/src/modules/compliance`):**
    - `ComplianceService`:
      - Multilingual CMS publishing, slug management, category filtering, and public notice dissemination.
      - Campus facility management with safety certification audits.
      - **Cantonment Board Annual Compliance Invariants:**
        - **Student-to-Teacher Ratio (STR):** Mandatory $\le 30:1$ across academic departments.
        - **Mandatory 10% Concession Quota:** Strict enforcement of $\ge 10.0\%$ fee concession quota for military wards, martyrs' children, orphans, and deserving scholars under Cantonment Board Education Rules.
        - **Cryptographic SHA-256 Digital Seal:** Deterministic hashing over all inspection metrics, ensuring any subsequent database tampering is detected immediately.
      - **Disaster Recovery Validation:** Automated verification of database backup runbook, Recovery Point Objective (RPO $\le 15$ min), Recovery Time Objective (RTO $\le 60$ min), and offsite cold storage checksum verification.
      - 9 unit tests in `compliance.service.spec.ts` (137 API unit tests, 147 monorepo tests total).
    - `ComplianceController`: 12 guarded and public REST endpoints.
  - **Web Portal Hubs:**
    - `apps/web/src/app/public/page.tsx`: Bilingual landing page with 1-click toggle between English and Nastaliq Urdu (RTL `dir="rtl"`), school history, live notices & circulars ticker, facilities showcase, and Cantonment Board transparency seal.
    - `apps/web/src/app/compliance/page.tsx`: Official Cantonment Board Annual Compliance Dashboard, live statutory invariant cards (STR $\le 30:1$, Concession Quota $\ge 10\%$, 100% Safety), SHA-256 seal verification tool, and printable Station Headquarters Annual Inspection Dossier modal.
    - Updated `apps/web/src/app/page.tsx` with Sprint 20 public portal and compliance cards.
  - **Mobile Workspace (`apps/mobile/App.tsx`):**
    - Added 16th workspace tab: `🏛️ Portal & Cantt` featuring Station Headquarters Annual Regulatory Pass, SHA-256 digital audit seal verification alert, bilingual circulars feed, and DR health runbook monitor.
- **Quality Gates:**
  - All workspace packages build cleanly (`pnpm run build`: 8/8 packages clean).
  - 147 automated unit tests passing across all suites (`@school-os/api`: 137 tests, `@school-os/validation`: 6 tests, `@school-os/rbac`: 4 tests).
  - Web application statically prerendered with 24 production pages (`@school-os/web build`).
  - Mobile application strictly type-checked (`@school-os/mobile exec tsc --noEmit`).

---

## 20-Sprint Milestone Complete: School OS Enterprise Delivery Matrix
All 20 sprints from initial monorepo architecture to Cantonment Board compliance and disaster recovery are fully implemented, tested, and validated!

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
