# School OS — Engineering Progress & Context

## Active Phase
**PHASE 2: Engagement & Gate Operations — SPRINT 8 COMPLETE (Ready for Sprint 9: Natural Language Rule Builder & AI Fee Rules)**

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
  - **Shared Types & RBAC:**
    - Defined `StaffCategory` (`TEACHING`, `ADMIN`, `ACCOUNTS`, `AYAH`, `GUARD`, `SWEEPER`, `CANTEEN`, `DRIVER`, `LABOR`), `StaffContractType`, `StaffStatus`, `StaffAttendanceStatus`, `BiometricPunchType`, `SalaryAdvanceStatus`, `PayrollRunStatus`, `PaySlipStatus`, and `SalaryDisbursementMethod` in `@school-os/shared-types`.
    - Added permissions `STAFF_VIEW`, `STAFF_MANAGE`, `BIOMETRIC_SYNC`, `STAFF_ATTENDANCE_VIEW`, `STAFF_ATTENDANCE_MANAGE`, `SALARY_ADVANCE_REQUEST`, `SALARY_ADVANCE_APPROVE`, `PAYROLL_GENERATE`, `PAYROLL_APPROVE`, `PAYSLIP_VIEW` in `@school-os/shared-types/roles.ts` and configured granular role matrices in `@school-os/rbac`.
  - **Database Models & RLS:**
    - Extended `StaffProfile` with employee code, designation, department, shift hours, contract type, CNIC, and biometric enrollment ID.
    - Added `BiometricDevice`, `BiometricPunch`, `StaffAttendanceRecord`, `SalaryAdvance`, `PayrollRun`, and `PaySlip` models to Prisma schema.
    - Updated PostgreSQL RLS policies in `apps/api/prisma/rls.sql` guaranteeing zero leakage between Boys and Girls campus staff rosters and payroll runs.
  - **HR & Payroll Backend Engine (`@school-os/api`):**
    - `HrService` supporting full staff lifecycle across academic and support staff (Ayahs, Guards, Sweepers, Canteen attendants).
    - Biometric punch ingest pipeline with idempotent deduplication and automated late minutes calculation based on scheduled shift start + 15-minute grace period.
    - Salary Advance (Peshgi) lifecycle: policy limit validation (max 3x base salary), installment recovery scheduling, and double-entry General Ledger disbursement (`1300-STAFF-ADVANCES` Debit, `1010-CASH` Credit).
    - Deterministic monthly payroll engine: calculates gross, absent day deductions (daily rate = Base / 30), late penalty deductions (>=3 lates = 0.5 day deduction), and peshgi deductions in exact integer Paisa.
    - Atomic Journal Entry posting on payroll approval: Debits `5010-SALARIES-EXP` == Credits (`2020-SALARIES-PAYABLE` + `1300-STAFF-ADVANCES` + expense deduction adjustments) with zero floating-point rounding drift.
    - 9 automated test suites in `hr.service.spec.ts`.
  - **Web Portal Staff HR & Payroll Dashboard (`apps/web/src/app/hr/page.tsx`):**
    - 4-tab operational interface: Staff Directory with category filtering, Biometric Machine sync monitor, Salary Advance approval queue, and Deterministic Payroll run wizard.
    - Printable confidential Pay Slip modal itemizing base salary and deductions in integer Paisa (`Rs.`).
    - Portal navigation hub (`/`) updated to integrate `/hr`.
  - **Mobile Employee Self-Service Workspace (`apps/mobile/App.tsx`):**
    - 4-way tab navigation: `📋 Roll Call`, `💬 Class Chat`, `🛡️ Gate Security`, and `👥 Staff HR`.
    - Real-time biometric punch-in status and 1-tap Peshgi advance request workflow.
- **Quality Gates:**
  - Turborepo production build clean across all workspace projects (`pnpm run build`: 7/7 packages successful).
  - 52 automated unit tests passing across `@school-os/api` (42 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

---

## Next Steps (Sprint 9 Roadmap: Natural Language Rule Builder & AI Fee Rules)
1. **Rule Engine & Grammar Parser:**
   - Define structured AST / schema for natural language billing rules (e.g. "Give 100% tuition concession to teacher children and 50% sibling discount to 3rd child").
2. **AI Prompt-to-Rule Compiler:**
   - LLM / deterministic parser converting administrator natural language prompts into executable fee batch rules.
3. **Simulation & Dry-Run Preview:**
   - Real-time impact preview on fee collection before minting challans.
4. **Approval & Lock Invariant:**
   - Guard fee rules against unauthorized tampering once batches are approved.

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
