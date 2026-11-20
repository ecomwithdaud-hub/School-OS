# School OS — Engineering Progress & Context

## Active Phase
**PHASE 0: Discovery & Foundation**

---

## Status Summary

### Done
- Cloned empty repository and validated branch configuration (`main`).
- Verified local runtime environments: Node.js (v24.21.0), pnpm (12.21.0), Git (2.55.0).
- Configured monorepo root structure: `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, root `package.json`, and `.gitignore`.
- Established operational governance: `docs/PROGRESS.md`, `docs/OPEN_QUESTIONS.md`, and Architecture Decision Records (ADRs).
- Added `docker-compose.yml` for local PostgreSQL 16, Redis 7, and MinIO storage.
- Built, compiled, and tested shared workspace packages:
  - `@school-os/shared-types`: Tenancy, RBAC roles, Family/Guardian model, Attendance, and Double-entry Ledger structures.
  - `@school-os/rbac`: Role-to-permission matrix and campus-boundary isolation guards.
  - `@school-os/validation`: Zod schemas for Pakistani mobile phones, idempotent attendance submissions, and balanced double-entry journals.
  - `@school-os/i18n`: Bilingual English/Urdu translations and RTL direction helpers.
  - `@school-os/ui-tokens`: Role badges, status indicators, and campus theme palettes.
- All 10 initial unit tests passed across the workspace via Turborepo & Vitest.

### In Progress
- Scaffolding `apps/api` (NestJS modular monolith + Fastify adapter + Prisma schema with PostgreSQL Row-Level Security policies).
- Configuring initial Prisma database migrations and LCPHS seed script (Boys Campus & Girls Campus, 13 grade levels).

### Blocked
- None.

---

## Next 3 Tasks
1. Initialize `apps/api` with NestJS Fastify adapter and base modular architecture.
2. Formulate `apps/api/prisma/schema.prisma` with tenant tables, integer paisa financial fields, and PostgreSQL RLS policies.
3. Implement LCPHS seed data script and automated RLS isolation tests.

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
