# School OS — Engineering Progress & Context

## Active Phase
**PHASE 1 (MVP: Run the School Day) — 100% COMPLETE & VERIFIED (Ready for Phase 2: Engagement & Operations)**

---

## Status Summary

### Done
- **Repository & Governance Setup:**
  - Cloned empty repository and validated branch configuration (`main`).
  - Configured monorepo root structure: `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, root `package.json`, and `.gitignore`.
  - Established operational governance: `docs/PROGRESS.md`, `docs/OPEN_QUESTIONS.md`, and Architecture Decision Records (ADRs: 001 and 002).
  - Added `docker-compose.yml` for local PostgreSQL 16, Redis 7, and MinIO storage.
- **Shared Workspace Packages:**
  - `@school-os/shared-types`: Tenancy, RBAC roles, Family/Guardian model, Attendance, Finance/Double-entry Ledger, and Announcements structures.
  - `@school-os/rbac`: Role-to-permission matrix and campus-boundary isolation guards.
  - `@school-os/validation`: Zod schemas for Pakistani mobile phones, bulk CSV import validation, idempotent attendance submissions, and balanced double-entry journals.
  - `@school-os/i18n`: Bilingual English/Urdu translations and RTL direction helpers.
  - `@school-os/ui-tokens`: Role badges, status indicators, and campus theme palettes.
- **Backend API & Tenancy Engine (`@school-os/api`):**
  - NestJS modular monolith with Fastify adapter and Swagger OpenAPI endpoint at `/api/docs`.
  - Comprehensive `schema.prisma` covering dual-campus tenancy, decoupled families, attendance, transactional outbox, and integer paisa double-entry finance.
  - PostgreSQL Row-Level Security (RLS) policies file (`prisma/rls.sql`).
  - LCPHS comprehensive seed script (`prisma/seed.ts`) covering Boys Campus, Girls Campus, 13 grade levels, fee heads, chart of accounts, and core role users.
- **Sprint 1: Core Identity, Authentication & Tenancy Enforcement:**
  - Implemented `AuthService` with Argon2id password verification, Pakistani phone normalization, and OTP login support.
  - Enforced rotating JWT refresh tokens with SHA-256 cryptographic hashing and automatic session revocation upon token reuse detection.
  - Built `JwtAuthGuard` and `RbacGuard` for deny-by-default route authorization.
  - Implemented `AuditInterceptor` recording mutating operations into `audit_logs`.
- **Sprint 2: People, Students & Decoupled Family Registry (SIS):**
  - Implemented `StudentsModule` with campus-scoped student listing, student detail view, and single-student enrollment.
  - Implemented `FamiliesModule` demonstrating decoupled family linkages across Boys and Girls campuses without relying on `father_cnic`.
  - Built bulk CSV import engine with **Dry-Run Validation mode**: parses rows, performs row-level Zod checks, detects in-file duplicates, and produces structured error reports without touching the database.
  - Built web administrative directory (`apps/web/src/app/students/page.tsx`) with campus filter switcher (Boys/Girls/All), live search, and dry-run CSV import modal.
- **Sprint 3: 30-Second Mobile Attendance & Transactional Outbox:**
  - Built `AttendanceModule` with fast roll-call API, explicit database rows for each student, and daily lock time enforcement (cutoff 09:30 AM).
  - Implemented administrative override with mandatory audit reasoning and student absence correction broadcast (`STUDENT_ABSENCE_CORRECTED`).
  - Implemented offline idempotency using UUID `client_event_id` to guarantee network reconnect retries never duplicate attendance records.
  - Built **Transactional Outbox Pattern**: marks and `OutboxEvent` (`STUDENT_ABSENT`) are committed in the same database transaction.
  - Built `NotificationsModule` with outbox worker simulation resolving guardian device push tokens.
  - Built Web Attendance Oversight Dashboard (`apps/web/src/app/attendance/page.tsx`) showing live present/absent stats and outbox push delivery logs.
  - Upgraded Expo Mobile App (`apps/mobile/App.tsx`) with 30-second teacher roll call screen, offline SQLite queue simulation, and instant status toggling.
- **Sprint 4: Fees Core, Deterministic Engine & Double-Entry Ledger:**
  - Built `FinanceEngine` using pure integer arithmetic (`paisa`), eliminating IEEE-754 floating-point inaccuracies.
  - Implemented cross-campus sibling concessions (eldest pays 100%, younger siblings in family cohort receive 25% discount).
  - Built idempotent batch challan minting (`idempotencyKey` prevents duplicate minting upon retries).
  - Enforced **Double-Entry General Ledger Invariant**: every minted fee batch posts an accrual journal entry (Debit: Receivables `1200`, Credit: Revenue `4010` & `4020`), guaranteeing $\sum \text{debits} == \sum \text{credits}$.
  - Built payment receipt upload and accounts verification queue: approving payment transitions challan status (`ISSUED` -> `PARTIAL` -> `PAID`) and posts a balanced cash receipt journal entry (Debit: Bank `1020`, Credit: Receivables `1200`).
  - Built Accounts Web Portal (`apps/web/src/app/finance/page.tsx`) with interactive batch rule builder, live cohort preview, general ledger inspector, and payment verification queue.
- **Sprint 5: Pilot Hardening, Announcements & Phase 1 Exit Verification:**
  - Built `AnnouncementsModule` with campus-scoped RBAC permissions (`BOYS`, `GIRLS`, `BOTH`) preventing unauthorized cross-campus broadcasting.
  - Integrated transactional outbox with urgent priority event creation (`ANNOUNCEMENT_BROADCAST`) for instant mobile push delivery.
  - Built Announcements Web Interface (`apps/web/src/app/announcements/page.tsx`) with broadcast composer, urgent notice flashing indicators, campus pills, and bilingual support.
  - Updated portal navigation hub (`apps/web/src/app/page.tsx`) linking all Phase 1 operational modules (`/students`, `/attendance`, `/finance`, `/announcements`).
  - Authored comprehensive Disaster Recovery & Backup Runbook (`docs/runbooks/backup-and-restore.md`) detailing automated daily PostgreSQL WAL archiving (pgBackRest/WAL-G to Cloudflare R2 / S3), RPO $\le 15$ min, RTO $\le 60$ min, staging restore drill procedures, and double-entry balance audit queries.
  - Hardened unit tests with fake local timers ensuring deterministic attendance lock verification across all timezones.
- **Quality Gates:**
  - Turborepo production build clean across all workspace projects (`pnpm run build`: 7/7 packages successful).
  - 28 automated unit tests passing across `@school-os/api`, `@school-os/rbac`, and `@school-os/validation` (`pnpm run test`: 8/8 targets successful).

---

## Phase 1 Exit Criteria Checklist (Consolidated Blueprint v3)

- [x] **Tenancy & Isolation:** Dual campuses (Boys & Girls) strictly partitioned via PostgreSQL Row-Level Security policies.
- [x] **Decoupled Family Model:** Sibling relationships anchored to `family_id` via guardian phone, never relying on `father_cnic`.
- [x] **Bulk Student Onboarding:** CSV import with pre-commit dry-run validation reporting row-level errors.
- [x] **Offline-Capable Attendance:** 30-second roll call with UUID `client_event_id` idempotency and 09:30 AM lock cutoff.
- [x] **Transactional Outbox:** Absence and announcement notifications committed atomically in the same database transaction as business state.
- [x] **Deterministic Finance Engine:** Integer paisa calculations, cross-campus sibling discounts (25%), and lab fee rules.
- [x] **Double-Entry Ledger Invariant:** Balanced accrual and cash receipt journal entries ($\sum \text{debits} == \sum \text{credits}$).
- [x] **Emergency Communications:** One-way announcements with campus scope guards and urgent broadcast dispatch.
- [x] **Disaster Recovery:** Documented WAL archiving, PITR procedures, and automated staging drill runbook.

---

## Next Steps (Phase 2 Roadmap: Engagement & Gate Operations)
1. **Sprint 6: Native Chat & Parent-Teacher Messaging:**
   - Real-time WebSockets / SSE channels with role-based restrictions (teacher-parent, admin-staff).
   - Rate limiting and profanity filtering.
2. **Sprint 7: Gate Security & Visitor / Dismissal Passes:**
   - QR code digital pickup passes for authorized guardians.
   - Gate Guard mobile workflow with real-time pass validation.
3. **Sprint 8: Staff HR, Biometric Sync & Payroll:**
   - Staff clock-in integration, shift tracking, and integer paisa payroll ledger posting.
4. **Sprint 9: Natural Language Rule Builder (AI Prompt-to-Rules):**
   - Natural language fee rule generation with AST validation and human-in-the-loop approval.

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
