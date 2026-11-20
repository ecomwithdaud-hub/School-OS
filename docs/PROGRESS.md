# School OS — Engineering Progress & Context

## Active Phase
**PHASE 0: Discovery & Foundation**

---

## Status Summary

# School OS — Engineering Progress & Context

## Active Phase
**PHASE 0: Discovery & Foundation — COMPLETE (Ready for Sprint 1: Identity & Authentication)**

---

## Status Summary

### Done
- Cloned empty repository and validated branch configuration (`main`).
- Verified local runtime environments: Node.js (v24.21.0), pnpm (12.21.0), Git (2.55.0).
- Configured monorepo root structure: `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, root `package.json`, and `.gitignore`.
- Established operational governance: `docs/PROGRESS.md`, `docs/OPEN_QUESTIONS.md`, and Architecture Decision Records (ADRs: 001 and 002).
- Added `docker-compose.yml` for local PostgreSQL 16, Redis 7, and MinIO storage.
- Built, compiled, and tested shared workspace packages:
  - `@school-os/shared-types`: Tenancy, RBAC roles, Family/Guardian model, Attendance, and Double-entry Ledger structures.
  - `@school-os/rbac`: Role-to-permission matrix and campus-boundary isolation guards.
  - `@school-os/validation`: Zod schemas for Pakistani mobile phones, idempotent attendance submissions, and balanced double-entry journals.
  - `@school-os/i18n`: Bilingual English/Urdu translations and RTL direction helpers.
  - `@school-os/ui-tokens`: Role badges, status indicators, and campus theme palettes.
- Initialized `@school-os/api`:
  - NestJS modular monolith with Fastify adapter.
  - Swagger OpenAPI specification endpoint configured at `/api/docs`.
  - Comprehensive `schema.prisma` covering dual-campus tenancy, decoupled families, attendance, transactional outbox, and integer paisa double-entry finance.
  - PostgreSQL Row-Level Security (RLS) policies file (`prisma/rls.sql`).
  - LCPHS comprehensive seed script (`prisma/seed.ts`) covering Boys Campus, Girls Campus, 13 grade levels, fee heads, chart of accounts, and core role users.
  - Generated Prisma Client v6.19.3.
- Initialized `@school-os/web`:
  - Next.js 14+ App Router administrative portal.
  - Dual-campus overview dashboard with Tailwind CSS.
  - Bilingual login screen supporting instant English and Urdu (RTL) localization toggle.
  - Production build compiled and verified with zero errors.
- Initialized `@school-os/mobile`:
  - Expo React Native mobile application scaffold.
  - Workspace role switcher for Parent, Teacher, Campus Admin, and Gate Guard.
- Monorepo compilation verified via Turborepo (`pnpm run build`: 7/7 successful).
- All 11 automated unit tests passed across `@school-os/api`, `@school-os/rbac`, and `@school-os/validation` (`pnpm run test`: 8/8 successful).

### In Progress
- Phase 0 Exit Review and handover to Sprint 1 (Core Identity, Authentication, and Session Management).

### Blocked
- None.

---

## Next 3 Tasks (Sprint 1 Roadmap)
1. Implement NestJS Authentication Module (`apps/api/src/modules/auth`) with Argon2id password hashing, rotating JWT refresh tokens, and OTP generation.
2. Build NestJS RBAC and Tenancy Interceptors/Guards to automatically inject PostgreSQL RLS session variables on all requests.
3. Connect Next.js login page to API `/api/v1/auth/login` and verify session token persistence.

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
