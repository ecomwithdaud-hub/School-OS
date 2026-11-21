# School OS — Engineering Progress & Context

## Active Phase
**PHASE 2: Engagement & Gate Operations — SPRINT 7 COMPLETE (Ready for Sprint 8: Staff HR, Biometric Sync & Payroll)**

---

## Status Summary

### Done
- **Phase 0 & 1 Complete (Foundation & MVP):**
  - Monorepo, Postgres RLS, Argon2id auth, rotating JWTs, decoupled family SIS, dry-run CSV bulk import, 30-sec offline attendance with transactional outbox, integer Paisa double-entry finance, scope-guarded announcements, and DR backup/restore runbook.
- **Sprint 6: Native Moderated Messaging & Real-Time Communications (Zero-WhatsApp):**
  - Shared Types, database models, RLS policies, NestJS chat engine, web native chat UI, and mobile chat workspace with office-hour safeguards and teacher-only post mode enforcement.
- **Sprint 7: Campus Gate Security, Visitor Logging & Dismissal Passes:**
  - **Shared Types & RBAC:**
    - Defined `GatePassType` (`DISMISSAL_PICKUP`, `EARLY_LEAVE`, `VISITOR`), `GatePassStatus` (`ACTIVE`, `USED`, `EXPIRED`, `REVOKED`), `SecurityAlertType`, `AlertResolutionStatus`, `GatePassDto`, `GateLogDto`, and `SecurityAlertDto` in `@school-os/shared-types`.
    - Added permissions `GATE_PASS_CREATE`, `GATE_PASS_VERIFY`, `GATE_LOG_VIEW`, `GATE_LOG_MANAGE`, and `SECURITY_ALERT_MANAGE` in `@school-os/shared-types/roles.ts` and configured matrix in `@school-os/rbac/matrix.ts` across `CAMPUS_ADMIN`, `PRINCIPAL`, `GATE_GUARD`, `PARENT`, and `TEACHER`.
  - **Database Models & RLS:**
    - Added `GatePass`, `GateLog`, and `SecurityAlert` models to Prisma schema with relationships to `School`, `Campus`, `User`, `Student`, `Family`, and `AuthorizedPickup`.
    - Generated Prisma Client and added PostgreSQL RLS policies in `apps/api/prisma/rls.sql` guaranteeing zero leakage between Boys and Girls campus gate terminals.
  - **Gate Security Backend (`@school-os/api`):**
    - `GateService` implementing cryptographic pass code generation (`LCPHS-GP-...`), single-use enforcement, 30-minute default expiration, parent authorization verification against family links, and early departure outbox event dispatch (`STUDENT_EARLY_DISMISSAL`).
    - Gate guard verification workflow with visual photo/CNIC mismatch rejection and automated security alerts (`EXPIRED_PASS`, `UNAUTHORIZED_ENTRY`, `MISMATCH_PICKUP`).
    - General visitor movement logging (entry and exit timestamps with CNIC and vehicle recording).
    - `GateController` exposing secure endpoints guarded by `JwtAuthGuard` and `RbacGuard`.
  - **Web Gate Terminal (`apps/web/src/app/gate/page.tsx`):**
    - Real-time Gate Guard scan terminal with fast pass verification, authorized pickup photo & CNIC preview card, active pass monitoring, visitor registration modal, and daily movement log with 1-click exit recording.
    - Updated portal navigation hub (`/`) to integrate the `/gate` terminal.
  - **Mobile Gate Guard Mode (`apps/mobile/App.tsx`):**
    - 3-way workspace navigation: Roll Call, Class Chat, and Gate Security Terminal.
    - Live QR pass scanning simulation and verified pickup authorization cards.
- **Quality Gates:**
  - Turborepo production build clean across all workspace projects (`pnpm run build`: 7/7 packages successful).
  - 43 automated unit tests passing across `@school-os/api` (33 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

---

## Next Steps (Sprint 8 Roadmap: Staff HR, Biometric Sync & Payroll)
1. **Staff HR Registry & Contract Profiles:**
   - Support staff profiles (Ayahs, Gate Guards, Sweepers, Canteen staff) alongside academic faculty.
   - Shift definitions (Morning, Evening, Security Shifts) and contractual base pay.
2. **Biometric Integration & Staff Attendance:**
   - Multi-device biometric punch sync ingest (ZK/Hikvision sync payload adapter).
   - Late arrival and leave deductions calculation engine.
3. **Salary Advance (Peshgi) & Monthly Payroll Ledger:**
   - Advance requests and approval workflows.
   - Deterministic payroll generation with double-entry ledger entries in integer Paisa (base salary + allowances - deductions - peshgi).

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
