# School OS — Engineering Progress & Context

## Active Phase
**PHASE 0: Discovery & Foundation**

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
- All 11 unit tests passed across `@school-os/api`, `@school-os/rbac`, and `@school-os/validation`.

### In Progress
- Initializing frontend portal stubs:
  - `apps/web` (Next.js 14+ App Router portal scaffold with Tailwind and English/Urdu RTL layout).
  - `apps/mobile` (Expo React Native scaffold with role switcher).

### Blocked
- None.

---

## Next 3 Tasks
1. Scaffold `apps/web` (Next.js App Router administrative portal) and `apps/mobile` (Expo React Native application).
2. Wire up Next.js authentication page & layout with `@school-os/ui-tokens` and `@school-os/i18n`.
3. Complete Phase 0 exit gate checklist and transition to Sprint 1 (Core Identity & Authentication).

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
