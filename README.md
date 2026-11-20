# School OS 🏫
> **Enterprise-grade, dual-campus educational operating system and operations platform.**
> Built for **Lahore Cantt Public High School (LCPHS)** with a scalable path to multi-tenant B2B SaaS.

---

## 🌟 Executive Overview

**School OS** digitizes and unifies academic, financial, administrative, security, and parent communication workflows for dual-campus and multi-tenant school ecosystems.

### Core Ecosystem
* **Boys & Girls Campus Topology:** Strict physical and data segregation for operational staff while providing parents with a unified single-login family dashboard across both campuses.
* **13 Grade Levels:** Playgroup, Nursery, Prep, and Grades 1 through 10 (Matriculation with Science, Computer Science, and Arts streams).
* **High-Frequency Daily Workflows:** 30-second offline-capable mobile attendance, transactional outbox absence alerts, deterministic integer-paisa fee calculations, double-entry financial ledger, and bilingual English/Urdu (RTL) interface.

---

## 🏗️ Architecture & Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Monorepo** | [Turborepo](https://turbo.build/) + [pnpm workspaces](https://pnpm.io/) | High-performance monorepo with strict TypeScript and shared packages |
| **Backend API** | [NestJS](https://nestjs.com/) (Fastify Adapter) | Modular monolith API (`/api/v1`) with versioned REST and WebSocket gateways |
| **Database** | [PostgreSQL 16](https://www.postgresql.org/) + [Prisma ORM](https://www.prisma.io/) | ACID compliant relational database with PostgreSQL Row-Level Security (RLS) |
| **Queues / Cache** | [Redis 7](https://redis.io/) + [BullMQ](https://bullmq.io/) | Asynchronous jobs: PDF rendering, push notifications, bulk CSV imports |
| **Web Portal** | [Next.js 14+](https://nextjs.org/) (App Router) + [Tailwind CSS](https://tailwindcss.com/) | High-density administrative portal for Leadership, Accounts, and Admins |
| **Mobile App** | [React Native](https://reactnative.dev/) + [Expo](https://expo.dev/) + [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) | Cross-platform app with dynamic workspaces and offline mutation queue |
| **Storage** | S3-Compatible ([Cloudflare R2](https://www.cloudflare.com/developer-platform/r2/) / [MinIO](https://min.io/)) | Private file storage with short-lived presigned URLs |

---

## 📂 Monorepo Layout

```
school-os/
├── apps/
│   ├── api/          # NestJS Backend API, BullMQ Workers & Prisma schema
│   ├── web/          # Next.js 14+ Administrative Web Portal
│   └── mobile/       # React Native Expo unified mobile application
├── packages/
│   ├── shared-types/ # Shared TypeScript interfaces, DTOs & event contracts
│   ├── validation/   # Zod validation schemas for forms and API payloads
│   ├── rbac/         # Role definitions, granular permission flags & policies
│   ├── i18n/         # Internationalization keys & translations (EN/UR RTL)
│   └── ui-tokens/    # Unified design tokens, role badges & color palette
├── docs/
│   ├── PROGRESS.md       # Live sprint status, completed tasks & test instructions
│   ├── OPEN_QUESTIONS.md # Business decision register with default placeholders
│   ├── decisions/        # Architecture Decision Records (ADRs)
│   └── runbooks/         # Disaster recovery, backup & release runbooks
├── docker-compose.yml    # Local PostgreSQL, Redis & MinIO services
├── turbo.json            # Monorepo build and test pipeline
└── pnpm-workspace.yaml   # Workspace package definitions
```

---

## 🛡️ Security, Tenancy & Invariants

1. **Dual-Layer Tenancy Isolation:**
   - Every tenant row enforces `school_id NOT NULL`. Campus-owned rows enforce `campus_id NOT NULL`.
   - PostgreSQL **Row-Level Security (RLS)** enforces tenant boundaries directly inside database transactions.
   - Deny-by-default RBAC guards on all API controllers.
   - Mandatory CI negative tests to guarantee zero cross-campus data leakage.
2. **Financial Integrity:**
   - Money is strictly calculated and stored in **integer paisa** (`BIGINT`). Zero floating-point representation.
   - Full **double-entry journal accounting** with balanced debit and credit entries ($\sum \text{debit} == \sum \text{credit}$). Posted transactions are immutable; adjustments require formal reversing entries.
3. **Decoupled Family Model:**
   - Siblings across both campuses are linked via an independent `family_id` entity (not fragile father CNIC anchors), supporting diverse family guardianship structures.
4. **Offline Resilience:**
   - Classroom attendance features client event IDs (`client_event_id`) with local SQLite queuing to prevent duplicate writes during network drops.

---

## 🚀 Getting Started

### Prerequisites
* **Node.js**: `v22.0.0` or higher (tested on Node `v24.21.0`)
* **Package Manager**: `pnpm` (`v10+` or `v12+`)
* **Docker & Docker Compose** (for local PostgreSQL and Redis)

### Quickstart Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ecomwithdaud-hub/School-OS.git
   cd School-OS
   ```

2. **Start backing services:**
   ```bash
   docker-compose up -d
   ```

3. **Install dependencies:**
   ```bash
   pnpm install
   ```

4. **Run development mode:**
   ```bash
   pnpm run dev
   ```

5. **Run test suites & leakage tests:**
   ```bash
   pnpm run test
   ```

---

## 📋 Phased Delivery Roadmap

* **Phase 0: Discovery & Foundation (Active)**
  Monorepo setup, strict TypeScript config, PostgreSQL RLS proof-of-concept, and RBAC matrix.
* **Phase 1: MVP — Run the School Day (Sprints 1–5)**
  Auth & Identity, Student SIS, Offline Attendance with push alerts, Deterministic Fee Engine & Challan PDFs, Double-Entry Ledger, and Pilot Web/Mobile releases.
* **Phase 2: Operations & Engagement (Sprints 6–10)**
  AI rule parsing, homework feeds, moderated native chat, gate/pickup passes, and staff HR/payroll.
* **Phase 3: Academics & Expansion (Sprints 11+)**
  Exams & BISE Matric result cards, inventory, payment gateways, and multi-school SaaS provisioning.

---

## 📜 Governance & License
Proprietary software developed by **Zepra Tech** for **Lahore Cantt Public High School (LCPHS)**.  
All rights reserved.
