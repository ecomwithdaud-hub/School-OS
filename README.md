# School OS — Smart School Operating System

> **All-in-One School Management Web Portal, Automated WhatsApp Office, and Synced Android Parent/Student App**

School OS replaces manual school office work with an integrated platform backed by a real relational database (**Prisma ORM + SQLite**, ready to switch to **PostgreSQL** for cloud production).

---

## Part 1: For Schools & End Users (What It Does)

### 1. Admin Web Dashboard (`/`)
- **Live School KPIs**: Real-time Total Receivable Fee, Monthly Fees Collection, Remaining Balance, Monthly Income & Expenses, Active Student Count, Fees Paid/Unpaid Overview, and Today's Attendance breakdown.
- **Student Registry (`/students`)**: Enroll new students, filter by class, search by name/roll number/admission number, and remove records.
- **Quick Income & Expense Ledger**: Record school income or expenses directly from the dashboard or `/finance`.

### 2. Automated WhatsApp Office Modules
- **Online Admission (`/admission`)**:
  - Public mobile-friendly admission form.
  - Auto-generates Application Numbers (e.g., `GVS-0147`), saves as `Pending`, and dispatches an instant WhatsApp confirmation to the parent.
  - Admin approval automatically creates the `Student` record and sends an "Admission Confirmed" WhatsApp message with Roll Number.
- **Fee Management, JazzCash / Easypaisa & PDF Receipts (`/finance`, `/pay/[invoiceId]`)**:
  - Generate student fee invoices with a pay page link. Parents pay with JazzCash, Easypaisa or bank transfer and the school office verifies the payment.
  - Send WhatsApp fee reminders, accept payment, and auto-generate & download **PDF Fee Receipts** (`/api/fees/receipt`).
- **Attendance & Auto Absent Alerts (`/attendance`)**:
  - Select class & date, mark `Present` / `Absent` / `Late` / `HalfDay` in one click.
  - Automatically dispatches WhatsApp absent alerts to parents (plus `/api/cron/attendance` scheduler endpoint).
- **Results & Report Card PDF (`/results`)**:
  - Public verification portal (Roll Number + Date of Birth / Class).
  - Admin can publish/unpublish results; parents can download **PDF Report Cards** (`/api/results/report-card`).
- **Bulk Notice Broadcast**:
  - Send 1-click WhatsApp broadcasts to All Parents, a Specific Class, or Specific Students, and sync notices to the mobile app.

### 3. Mobile App for Parents & Students (`apps/mobile`)
- Synced with the web backend via `/api/mobile/portal`.
- Features: Student Profile Card, Live Attendance Stats, Fee Challan & Online JazzCash / Easypaisa Payment, Daily Diary, Exam Results, Leave Application submission, Notice Board, and **OTA Auto-Updates** (`expo-updates`) so parents don't need to reinstall APKs for UI/feature updates.

---

## Part 2: For Developers & Programmers (Setup & Handover)

### Tech Stack
- **Monorepo**: `pnpm` workspaces + Turborepo
- **Web & REST API (`apps/web`)**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons
- **Database**: Prisma ORM (`@prisma/client` v6.19.3) + SQLite (`apps/web/prisma/dev.db`)
- **Mobile (`apps/mobile`)**: React Native + Expo (`expo-updates` enabled for OTA sync)
- **PDF Generation**: Pure TypeScript PDF 1.4 generator (`apps/web/src/utils/pdf/pdf.service.ts`)
- **WhatsApp Integration**: Meta WhatsApp Cloud API (`apps/web/src/services/whatsapp/whatsapp.service.ts`, runs in `SANDBOX_SIMULATOR` mode if tokens are omitted)
- **Legacy / Enterprise API (`apps/api`)**: NestJS + PostgreSQL Prisma schema (available for future multi-tenant microservices expansion)

### Repository Structure
```text
school-os/
├── apps/
│   ├── web/                    # Main Next.js 14 Web Portal + REST APIs + Prisma SQLite
│   │   ├── prisma/
│   │   │   ├── schema.prisma   # Relational schema (11 models)
│   │   │   └── dev.db          # Local SQLite database
│   │   └── src/
│   │       ├── app/            # Pages (/, /students, /finance, /attendance, /admission, /results, /pay/[invoiceId])
│   │       ├── app/api/        # REST APIs (/api/dashboard, /api/students, /api/admission, /api/fees, /api/attendance, /api/results, /api/notices, /api/whatsapp, /api/mobile/portal)
│   │       ├── lib/prisma.ts   # Prisma singleton + automatic idempotent seed
│   │       ├── modules/        # Business logic modules
│   │       ├── services/       # Meta WhatsApp Cloud API service
│   │       └── utils/pdf/      # Receipt & Report Card PDF generator
│   ├── mobile/                 # Expo React Native Android/iOS app
│   └── api/                    # Optional NestJS enterprise backend
├── packages/                   # Shared workspace packages (i18n, rbac, shared-types, ui-tokens, validation)
├── netlify.toml                # Netlify build config for apps/web
└── .github/workflows/          # CI/CD workflows (Expo OTA publish on push to main)
```

---

### Local Development Setup (3 Minutes)

#### 1. Prerequisites
- **Node.js** `v20+`
- **pnpm** `v10+` (`npm install -g pnpm`)

#### 2. Clone & Install
```bash
git clone https://github.com/ecomwithdaud-hub/School-OS.git
cd School-OS
pnpm install
```

#### 3. Configure Environment Variables
Create `apps/web/.env` from `apps/web/.env.example`:
```env
DATABASE_URL="file:./dev.db"

# Meta WhatsApp Cloud API (optional — runs in SANDBOX_SIMULATOR mode if empty)
WHATSAPP_TOKEN=""
WHATSAPP_PHONE_NUMBER_ID=""
WHATSAPP_VERIFY_TOKEN="green_valley_verify_secret"

# School Fee Payment Config (JazzCash / Easypaisa / bank transfer)
JAZZCASH_ACCOUNT_NUMBER=""
JAZZCASH_ACCOUNT_TITLE=""
EASYPAISA_ACCOUNT_NUMBER=""
EASYPAISA_ACCOUNT_TITLE=""
BANK_NAME=""
BANK_ACCOUNT_TITLE=""
BANK_ACCOUNT_NUMBER=""
BANK_IBAN=""
```

#### 4. Initialize Database & Run
```bash
# Push Prisma schema & generate client
cd apps/web
npx prisma db push
npx prisma generate

# Build & start production server (or use `pnpm dev` for hot-reload)
pnpm --filter @school-os/web build
pnpm --filter @school-os/web start
```
Open **[http://localhost:3000](http://localhost:3000)**. On the first request, `ensureSeeded()` in `apps/web/src/lib/prisma.ts` automatically populates initial seed data (6 demo students, fee structures, 4 invoices, sample attendance, results, notices, and diary entries) if the database is empty.

---

### Production Deployment Guide

#### Important: Database Persistence in Production
- **VPS / Railway / Render (with persistent disk)**: SQLite (`file:./dev.db`) works out of the box.
- **Serverless (Netlify / Vercel)**: Serverless containers have an ephemeral `/tmp` filesystem. Before deploying to production on Netlify/Vercel for a live school, switch `provider = "sqlite"` in `apps/web/prisma/schema.prisma` to `provider = "postgresql"` and point `DATABASE_URL` to a managed PostgreSQL database (e.g., **Neon** or **Supabase**), then run `npx prisma db push`.

#### Deploying Web Portal to Netlify
1. Connect this GitHub repository in Netlify (uses root `netlify.toml`: `pnpm --filter @school-os/web build`, publish `apps/web/.next`).
2. Add environment variables (`DATABASE_URL`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN`, `JAZZCASH_ACCOUNT_NUMBER`, `EASYPAISA_ACCOUNT_NUMBER`, `BANK_ACCOUNT_NUMBER`) in **Site Settings → Environment Variables**.
3. Ensure Site Password Protection is disabled if parents/students need public access to `/admission` and `/results`.

#### Mobile App (APK & OTA Auto-Updates)
- Set `EXPO_PUBLIC_WEB_API_URL="https://your-live-domain.com"` in `apps/mobile/.env`.
- Build APK via EAS:
  ```bash
  cd apps/mobile
  npx eas build --platform android --profile preview
  ```
- Push instant OTA updates without rebuilding APK (requires `EXPO_TOKEN` secret in GitHub Actions or local EAS login):
  ```bash
  cd apps/mobile
  npx eas update --branch preview --message "Sync latest updates"
  ```

---

### Quick Verification Checklist
```bash
# 1. Build Web Portal & Generate Prisma Client
pnpm --filter @school-os/web build

# 2. Verify Live Endpoints (when server is running on port 3000)
curl http://localhost:3000/api/dashboard
curl http://localhost:3000/api/students
curl http://localhost:3000/api/fees
curl http://localhost:3000/api/mobile/portal
```
