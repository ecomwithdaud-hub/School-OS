# School OS 🏫
> **Enterprise-Grade, Dual-Campus Multi-Tenant Educational Operating System**

School OS is an all-in-one educational platform engineered for dual-campus schools and multi-tenant institutions. It provides offline-first classroom attendance, automated fee challan generation, integer-Paisa double-entry general ledger accounting, gate security dismissal passes, parent-teacher messaging, staff biometric sync & payroll, and statutory regulatory compliance reporting.

---

## ⚡ Quickstart: Run Locally with Demo Seed

Run the entire system locally in under 3 minutes:

### 1. Prerequisites
- **Node.js:** `v20.0.0` or higher
- **pnpm:** `v10+` or `v12+` (`npm install -g pnpm`)
- **PostgreSQL 16** and **Redis 7** (local service or `docker compose up -d`)

### 2. Install & Setup Environment
```bash
# 1. Clone the repository
git clone https://github.com/ecomwithdaud-hub/School-OS.git
cd School-OS

# 2. Copy environment templates
cp .env.staging.example .env
cp apps/api/.env.staging.example apps/api/.env

# 3. Install all workspace dependencies
pnpm install
```

### 3. Database Migration & Idempotent Demo Seed
```bash
# Generate Prisma Client
pnpm --filter @school-os/api exec prisma generate

# Apply PostgreSQL database migrations
pnpm --filter @school-os/api exec prisma migrate deploy

# Apply PostgreSQL Row-Level Security (RLS) DDL policies
psql -d "postgresql://school_app:password@localhost:5432/school_os_staging?schema=public" -f apps/api/prisma/rls.sql

# Seed demo data (1 school, 2 campuses, 13 grades, 50 students, 21 role accounts)
pnpm --filter @school-os/api exec prisma db seed
```

### 4. Start Development Servers
```bash
# Starts API (port 4000), Web Portal (port 3000), and Mobile Metro Bundler
pnpm dev
```
- **Web Portal:** Open [http://localhost:3000](http://localhost:3000)
- **API Documentation (Swagger):** Open [http://localhost:4000/api/docs](http://localhost:4000/api/docs)
- **Health & Readiness Check:** [http://localhost:4000/api/v1/health/ready](http://localhost:4000/api/v1/health/ready)

---

## 🔑 Pre-Seeded Demo Logins

The demo seed generates **21 role accounts** (one login per role) using password: `DemoPassword123!`  
For the complete credentials matrix, see [docs/DEMO_LOGINS.md](file:///C:/Users/user/.gemini/antigravity/scratch/school-os/docs/DEMO_LOGINS.md).

| Role | Demo Phone Login | Primary Access Area |
|---|---|---|
| **Super Admin** | `03000000001` | System Administration & Multi-School Tenant Provisioning |
| **Board Member** | `03000000002` | Cantonment Board Regulatory Compliance & Financial Overview |
| **Principal** | `03000000003` | Institutional Dashboards, Circulars, Staff Payroll Approval |
| **Accounts Officer** | `03000000007` | Fee Challans, OTC Cash Desk (CRV), Bank Payment Verification |
| **Teacher (Boys)** | `03000000008` | 30-Sec Roll Call, Classroom Rosters, Offline Attendance Sync |
| **Teacher (Girls)** | `03000000009` | Attendance, Homework Notices, Office-Hour Parent Chat |
| **Parent (Cross-Campus)** | `03000000010` | 2 Sibling Children (Boys & Girls), 25% Sibling Discount |
| **Gate Guard** | `03000000012` | Dismissal Gate Pass Scan, Visitor Log, Emergency Lockdown |

---

## 🧪 Testing & CI Verification

```bash
# Run all automated unit and integration tests across monorepo (208+ tests)
pnpm test

# Run Hardcoded Sensitive Data CI Guard (ensures zero real PII or bank numbers)
pnpm guard:check

# Typecheck mobile application
pnpm --filter @school-os/mobile exec tsc --noEmit

# Build production web portal (prerenders all 24 routes)
pnpm --filter @school-os/web build
```

---

## 📚 Essential Documentation

- **Production Deployment Plan:** [docs/DEPLOYMENT_PLAN.md](file:///C:/Users/user/.gemini/antigravity/scratch/school-os/docs/DEPLOYMENT_PLAN.md)
- **Tester Guide & APK Flow:** [docs/TESTER_INSTALL_GUIDE.md](file:///C:/Users/user/.gemini/antigravity/scratch/school-os/docs/TESTER_INSTALL_GUIDE.md)
- **Privacy & Children's Data:** [docs/PRIVACY_NOTES.md](file:///C:/Users/user/.gemini/antigravity/scratch/school-os/docs/PRIVACY_NOTES.md)
- **Disaster Recovery Runbook:** [docs/runbooks/BACKUP_AND_RESTORE.md](file:///C:/Users/user/.gemini/antigravity/scratch/school-os/docs/runbooks/BACKUP_AND_RESTORE.md)
- **Deploy & Rollback SOPs:** [docs/runbooks/DEPLOY.md](file:///C:/Users/user/.gemini/antigravity/scratch/school-os/docs/runbooks/DEPLOY.md) | [docs/runbooks/ROLLBACK.md](file:///C:/Users/user/.gemini/antigravity/scratch/school-os/docs/runbooks/ROLLBACK.md)
