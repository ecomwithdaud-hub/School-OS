# School OS — Engineering Progress & Context

## Active Phase
**PHASE 0: Discovery & Foundation**

---

## Status Summary

# School OS — Engineering Progress & Context

## Active Phase
**PHASE 1 (MVP: Run the School Day) — SPRINT 1 COMPLETE (Ready for Sprint 2: People, Students & Families)**

---

## Status Summary

### Done
- **Repository & Governance Setup:**
  - Cloned empty repository and validated branch configuration (`main`).
  - Configured monorepo root structure: `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, root `package.json`, and `.gitignore`.
  - Established operational governance: `docs/PROGRESS.md`, `docs/OPEN_QUESTIONS.md`, and Architecture Decision Records (ADRs: 001 and 002).
  - Added `docker-compose.yml` for local PostgreSQL 16, Redis 7, and MinIO storage.
- **Shared Workspace Packages:**
  - `@school-os/shared-types`: Tenancy, RBAC roles, Family/Guardian model, Attendance, and Double-entry Ledger structures.
  - `@school-os/rbac`: Role-to-permission matrix and campus-boundary isolation guards.
  - `@school-os/validation`: Zod schemas for Pakistani mobile phones, idempotent attendance submissions, and balanced double-entry journals.
  - `@school-os/i18n`: Bilingual English/Urdu translations and RTL direction helpers.
  - `@school-os/ui-tokens`: Role badges, status indicators, and campus theme palettes.
- **Backend API & Tenancy Engine (`@school-os/api`):**
  - NestJS modular monolith with Fastify adapter and Swagger OpenAPI endpoint at `/api/docs`.
  - Comprehensive `schema.prisma` covering dual-campus tenancy, decoupled families, attendance, transactional outbox, and integer paisa double-entry finance.
  - PostgreSQL Row-Level Security (RLS) policies file (`prisma/rls.sql`).
  - LCPHS comprehensive seed script (`prisma/seed.ts`) covering Boys Campus, Girls Campus, 13 grade levels, fee heads, chart of accounts, and core role users.
  - Generated Prisma Client v6.19.3.
- **Sprint 1: Core Identity, Authentication & Tenancy Enforcement:**
  - Implemented `AuthService` with Argon2id password verification, Pakistani phone normalization, and OTP login support.
  - Enforced rotating JWT refresh tokens with SHA-256 cryptographic hashing and automatic session revocation upon token reuse detection.
  - Built `JwtAuthGuard` and `RbacGuard` for deny-by-default route authorization.
  - Implemented `AuditInterceptor` recording mutating operations into `audit_logs`.
  - Auth endpoints deployed: `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`.
- **Frontend Applications:**
  - `@school-os/web`: Next.js 14+ App Router portal with dual-campus dashboard, bilingual English/Urdu RTL login page, and session token persistence.
  - `@school-os/mobile`: Expo React Native cross-platform application with dynamic role switcher.
- **Quality Gates:**
  - Turborepo production build clean across all workspace projects (`pnpm run build`: 7/7).
  - 14 automated unit tests passing across `@school-os/api`, `@school-os/rbac`, and `@school-os/validation` (`pnpm run test`: 8/8).

### In Progress
- Sprint 2 Planning: People, Students & Decoupled Family Registry (SIS).

### Blocked
- None.

---

## Next 3 Tasks (Sprint 2 Roadmap)
1. Build `StudentsModule` and `FamiliesModule` in `@school-os/api` with decoupled sibling links across Boys and Girls campuses.
2. Implement bulk student/family CSV import parser with row-level validation, dry-run simulation mode, and detailed error reports.
3. Build the Web Admin Students & Families management table with search, campus filters, and multi-guardian permission badges.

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
