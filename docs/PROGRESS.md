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

### In Progress
- Scaffolding shared workspace packages:
  - `packages/shared-types`
  - `packages/rbac`
  - `packages/validation`
  - `packages/i18n`
  - `packages/ui-tokens`
- Scaffolding core applications:
  - `apps/api` (NestJS modular monolith + Prisma + RLS baseline)
  - `apps/web` (Next.js 14+ App Router administrative portal)
  - `apps/mobile` (React Native Expo unified app)

### Blocked
- None.

---

## Next 3 Tasks
1. Scaffolding and compiling `packages/shared-types`, `packages/rbac`, and `packages/validation`.
2. Initializing `apps/api` with NestJS Fastify adapter and base Prisma schema with PostgreSQL Row-Level Security (RLS) policies.
3. Implementing automated unit and RLS leakage tests to verify campus isolation before Phase 1.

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
