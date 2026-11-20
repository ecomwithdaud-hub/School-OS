# 001. Core Architecture and Technology Stack

- **Status:** Accepted
- **Date:** 2026-11-21
- **Deciders:** Daud Lashari (Zepra Tech), Lead Systems Architect

## Context
School OS is an enterprise-grade school operations and information system initially tailored for Lahore Cantt Public High School (LCPHS) with two campuses (Boys Campus and Girls Campus), ~2,000 students, 150+ staff, and 3,000+ guardians. The system must support high-volume morning attendance, real-time absence alerts, complex multi-campus family billing, offline capability for classrooms with unstable connectivity, and complete English/Urdu localization with RTL layout support.

## Decision
1. **Monorepo Architecture:**
   - Unified monorepo powered by **Turborepo** and **pnpm workspaces**.
   - Shared packages for types (`@school-os/shared-types`), validation (`@school-os/validation`), role-based access control (`@school-os/rbac`), and localization (`@school-os/i18n`).

2. **Backend API & Processing:**
   - **NestJS** modular monolith with **Fastify** adapter for high-throughput, low-latency REST endpoints (`/api/v1/...`).
   - Separate worker process running from the same codebase utilizing **BullMQ** on top of **Redis 7** (with AOF persistence) for asynchronous processing: PDF generation, bulk CSV imports, notifications, and scheduled jobs.

3. **Database & Storage:**
   - **PostgreSQL 16+** as the authoritative relational source of truth with Prisma ORM for application queries.
   - Database-level Row-Level Security (RLS) policies enforced in conjunction with NestJS application guards.
   - S3-compatible private object storage (Cloudflare R2 for production, MinIO for local development) with short-lived signed URLs.

4. **Web Administration Portal:**
   - **Next.js 14+ (App Router)** with TypeScript, Tailwind CSS, shadcn/ui primitives, TanStack Query, and TanStack Table.
   - Dedicated workflows for School Leadership, Campus Admins, Accounts Office, and Teachers.

5. **Mobile Application:**
   - **React Native with Expo** (single unified cross-platform binary).
   - Role-switching dynamic workspaces (Parent/Guardian, Teacher, Support Staff, Gate Guard).
   - **Expo SQLite** local database for offline queueing of attendance and critical mutations.

6. **Financial Invariant:**
   - All financial amounts are stored as integer **paisa** (`BIGINT` in PostgreSQL, string/bigint in JS/TS) to prevent IEEE-754 floating-point inaccuracies.
   - Full double-entry journal model with immutable balanced transactions ($\sum\text{debits} == \sum\text{credits}$).

## Consequences
- **Positive:** Maximum code reuse between web, mobile, and backend; single source of truth for validation schemas and RBAC permissions; high operational resilience.
- **Negative:** Requires strict monorepo dependency boundaries and disciplined pnpm workspace management.
