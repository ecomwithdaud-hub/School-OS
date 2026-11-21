# School OS — Engineering Progress & Context

## Active Phase
**PHASE 3: Academics & Enterprise Scale — SPRINT 10 COMPLETE (Ready for Sprint 11: Multi-Channel Fee Payments & Digital Gateways)**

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
  - **Shared Types & RBAC:**
    - Modeled `SubjectCategory`, `ExamTermType`, `MatricBoard`, `StudentExamStatus`, `SubjectDto`, `ExamTermDto`, `BulkEnterMarksDto`, `ExamMarkRecord`, `StudentReportCardDto`, `BiseRollNumberSlipDto`, `GazetteEntryDto`, and `GazetteParseResultDto` in `@school-os/shared-types`.
    - Added permissions `CURRICULUM_MANAGE`, `EXAM_TERM_MANAGE`, `MARKS_ENTRY`, `REPORT_CARD_VIEW`, `REPORT_CARD_GENERATE`, `BISE_MATRIC_MANAGE`, `BISE_GAZETTE_INGEST` to `@school-os/shared-types/roles.ts` and configured granular role matrices in `@school-os/rbac`.
  - **Prisma Schema & PostgreSQL RLS:**
    - Added `Subject`, `ExamTerm`, `ExamMark`, `BiseRegistration`, and `BiseGazetteEntry` models to `schema.prisma`.
    - Added strict PostgreSQL RLS policies in `apps/api/prisma/rls.sql` guaranteeing tenant and campus isolation for all examination and academic records.
  - **Academics Backend Engine (`@school-os/api`):**
    - `CurriculumService`: Implemented standard PCTB/Punjab 7-Tier grading scale (A+, A, B, C, D, E, F) with bilingual remarks, GPA conversions, and default LCPHS subject seeding.
    - `BiseGazetteParserService`: Tokenized and regular-expression based parser for raw BISE Lahore Board gazette result strings (extracting roll numbers, candidate names, marks, grades, and compartment/supply subjects).
    - `AcademicsService`: Section bulk marks entry with validation, student terminal progress report card generator with section class ranking and attendance percentages, and official BISE candidate Roll Number Slip generator with theory/practical timetables.
    - `AcademicsController`: REST endpoints with RBAC guards.
    - 11 unit tests in `academics.service.spec.ts`.
  - **Web Portal Academics & BISE Dashboard (`apps/web/src/app/academics/page.tsx`):**
    - 4-tab operational interface: Subject Catalog, Section Marks Assessment Sheet with live auto-grading, BISE Lahore Board Candidate Rolls with modal Roll Number Slip preview and raw Gazette string parser, and printable Terminal Progress Report Card with bilingual header and Principal seal.
    - Navigation link added to homepage grid (`/`).
  - **Mobile Workspace (`apps/mobile/App.tsx`):**
    - Added 6th workspace tab: `📚 Academics` featuring terminal report card highlights, section rank, and BISE candidate roll slip verification.
- **Quality Gates:**
  - All workspace projects build cleanly (`pnpm run build`: 8/8 packages clean).
  - 73 automated unit tests passing across `@school-os/api` (63 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

---

## Next Steps (Sprint 11 Roadmap: Multi-Channel Fee Payments & Digital Gateways)
1. **1Link 1Bill & Kuickpay Integration Engine:**
   - 1Bill Consumer Number generation (e.g. `100123-CHALLAN-NO`), Kuickpay bill inquiry and payment reconciliation webhooks.
2. **Pakistani Digital Wallets (Easypaisa & JazzCash):**
   - Direct OTC payment vouchers, QR codes, and instant settlement callbacks.
3. **Meezan Bank & Traditional OTC Challans:**
   - Multi-part bank challan print engine (Bank Copy, School Copy, Parent Copy) with barcode.
4. **Automated Bank Reconciliation & General Ledger Settlement:**
   - Settlement posting into Cash (`1010-CASH`) and Bank (`1020-MEEZAN-MAIN`) clearing accounts against Fee Receivables (`1100-FEE-RECEIVABLE`).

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
