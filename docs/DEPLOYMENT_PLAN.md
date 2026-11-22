# School OS — Non-Expert Owner's Production Deployment Plan

**Target Audience:** School Owner, Board Members & Non-Technical Administrators  
**Purpose:** Plain-English, step-by-step master plan for launching School OS into staging and production  
**Estimated Operating Cost:** ~$27 – $40 / month (approx. Rs. 8,000 – 12,000 PKR/month)  

---

## 1. How School OS Works (High-Level Architecture)

School OS consists of three coordinated pieces:
1. **The Core Engine (Backend API & Database):**
   - Runs on a single Linux cloud server (VPS).
   - Manages student records, attendance sync, double-entry financial ledger (in integer Paisa), and role permissions.
   - Uses PostgreSQL (database) and Redis (caching and background job queues).
2. **The Web Portal (Browser Interface for Staff & Principal):**
   - Runs on Vercel's global network.
   - 24 pre-built dashboards for Admissions, Attendance, Fees, Examination, HR, Inventory, Transport, and Cantonment Board Compliance.
3. **The Mobile App (Android APK & iOS for Teachers, Parents & Guards):**
   - Built with Expo React Native.
   - Works offline in classrooms with local SQLite storage; syncs automatically when network reconnects.

---

## 2. Required External Accounts Checklist

Before deploying, create the following free/starter accounts:

| Service / Provider | Purpose | Recommended Tier | Estimated Cost | Setup Link |
|---|---|---|---|---|
| **Hetzner Cloud** (or DigitalOcean) | Hosts the Backend API, PostgreSQL DB & Redis | **CPX31** (4 vCPU, 8 GB RAM, 80 GB SSD) | ~$16.00 / month | [hetzner.com/cloud](https://www.hetzner.com/cloud) |
| **Domain Registrar** (Namecheap or Cloudflare) | School domain name (e.g. `school-os.edu.pk` or `.com`) | Standard registration | ~$12.00 / year (~$1/mo) | [cloudflare.com/products/registrar](https://www.cloudflare.com/products/registrar/) |
| **Vercel** | Hosts the fast Web Portal | **Hobby** (Free) or **Pro** ($20/mo) | $0.00 – $20.00 / mo | [vercel.com](https://vercel.com) |
| **Expo (EAS)** | Builds the mobile APK and sends push notifications | **Free** (Hobby) | $0.00 / month | [expo.dev](https://expo.dev) |
| **Cloudflare R2** | Stores student photos, signed gate passes & PDF challans | Free Tier (10 GB storage, zero egress fee) | $0.00 / month | [cloudflare.com/developer-platform/r2](https://www.cloudflare.com/developer-platform/r2/) |
| **Sentry** | Alerts developers if any error occurs | Developer Tier (5,000 free errors/mo) | $0.00 / month | [sentry.io](https://sentry.io) |
| **Pakistani SMS Gateway** (Optional) | Branded SMS alerts for absentees | Pay-as-you-go (~Rs. 1.20 per SMS) | ~$10.00 / month | [telenor.com.pk](https://www.telenor.com.pk) or Twilio |
| **Google Play Console** (Optional) | Official Play Store release | One-time developer fee | $25.00 one-time | [play.google.com/console](https://play.google.com/console) |
| **Apple Developer** (Optional) | Official iOS App Store release | Annual subscription | $99.00 / year | [developer.apple.com](https://developer.apple.com) |

> [!TIP]
> **Total Monthly Operating Cost:** For a standard school with 1,500 students, your monthly cloud infrastructure bill will be approximately **$27 to $38 USD per month** (under Rs. 11,000 PKR), which is dramatically lower than traditional proprietary ERP subscriptions.

---

## 3. Environment Variables & Secret Keys Dictionary

Store these securely. Never share or paste production secrets into public chats or version control.

### A. Core Server Secrets (`.env.production`)
- `NODE_ENV`: Set to `production`.
- `PORT`: Set to `4000`.
- `DATABASE_URL`: PostgreSQL connection string (`postgresql://school_app:<password>@postgres:5432/school_os_production?schema=public`).
- `REDIS_URL`: Redis connection string (`redis://:<password>@redis:6379/0`).
- `JWT_ACCESS_SECRET`: Cryptographic secret for login sessions (generate with `openssl rand -base64 48`).
- `JWT_REFRESH_SECRET`: Cryptographic secret for mobile app persistent token refresh (generate with `openssl rand -base64 48`).
- `FIELD_ENCRYPTION_KEY`: **32-byte hexadecimal AES-256 key** used to encrypt B-Form numbers, guardian CNICs, and student medical notes in the database (generate with `openssl rand -hex 32`).
- `STORAGE_SIGNING_SECRET`: Secret key used to generate 15-minute expiring download links for fee challan PDFs and gate passes.
- `ALLOWED_ORIGINS`: Comma-separated allowlist of web domains allowed to communicate with the API (e.g. `https://portal.your-school.edu.pk`).
- `EXPO_PUSH_ENABLED`: Set to `true` to enable real push notifications on phones.
- `EXPO_ACCESS_TOKEN`: Expo push token from your Expo dashboard.
- `SENTRY_DSN`: Sentry project URL for automated error alerts.

### B. Web Portal Variables (`apps/web/.env.production`)
- `NEXT_PUBLIC_API_URL`: Public address of your backend API (e.g. `https://api.your-school.edu.pk/api/v1`).

---

## 4. Step-by-Step Staging Launch Plan (Day 1)

### Phase 1: Server Setup (30 minutes)
1. Order a **Hetzner CPX31 VPS** (Ubuntu 22.04 LTS).
2. Point your DNS records:
   - `api.your-school.edu.pk` $\rightarrow$ Server IP
   - `portal.your-school.edu.pk` $\rightarrow$ `cname.vercel-dns.com`
3. Connect to your server via SSH:
   ```bash
   ssh root@your-server-ip
   ```
4. Install Docker and clone the repository:
   ```bash
   apt update && apt install -y docker.io docker-compose-plugin git curl
   git clone https://github.com/ecomwithdaud-hub/School-OS.git /opt/school-os
   cd /opt/school-os
   ```

### Phase 2: Start Services (15 minutes)
1. Copy the staging configuration:
   ```bash
   cp .env.staging.example .env.production
   nano .env.production # Fill in domain and generate secrets
   ```
2. Start the Docker containers:
   ```bash
   docker compose -f docker-compose.prod.yml up -d --build
   ```
3. Run database migrations and seed demo data:
   ```bash
   docker exec -it school_os_api npx prisma migrate deploy
   docker exec -it school_os_api npx ts-node prisma/seed.ts
   ```
4. Verify healthcheck:
   ```bash
   curl http://localhost:4000/api/v1/health/ready
   # Output: {"status":"ok","ready":true,"database":"connected"}
   ```

### Phase 3: Launch Web Portal on Vercel (10 minutes)
1. Log into [vercel.com](https://vercel.com).
2. Click **Add New Project** $\rightarrow$ Select your GitHub repo.
3. Set Root Directory to `apps/web`.
4. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL`: `https://api.your-school.edu.pk/api/v1`
5. Click **Deploy**. Vercel will build and assign your custom domain.

### Phase 4: Build Mobile APK for Android (15 minutes)
1. On your local machine or server:
   ```bash
   cd apps/mobile
   eas build --profile staging --platform android
   ```
2. Download the resulting `.apk` file or use the QR code generated by EAS.

---

## 5. Tester Checklist for 10 to 12 Testers (Using Demo Data)

Distribute the APK to your test group and assign each tester one persona from `docs/DEMO_LOGINS.md` (all passwords: `DemoPassword123!`):

| Tester # | Persona / Role | What to Test | Success Criteria |
|---|---|---|---|
| **Tester 1** | **Principal** (`03000000003`) | Open web dashboard. Review attendance charts, cash desk balance, and fee collection summaries. | Metrics render in under 1 second. |
| **Tester 2** | **Accounts Officer** (`03000000007`) | Create a student fee challan. Record a cash payment of Rs. 6,500 at the OTC cash desk. Verify Cash Receipt Voucher (`CRV`). | Ledger balances: Debit Cash == Credit Receivables. |
| **Tester 3** | **Boys Teacher** (`03000000008`) | Turn on phone **Airplane Mode**. Mark roll call for Grade 9-A. Force-close app. Reopen app. Turn off Airplane mode. | Attendance queue survives reboot; syncs automatically once online. |
| **Tester 4** | **Girls Teacher** (`03000000009`) | Mark Grade 6 attendance. Post a class circular announcement for homework. | Absent students flagged; circular appears on parent devices. |
| **Tester 5** | **Parent (2 Kids)** (`03000000010`) | Check fee challans for both children (Boys & Girls campus). Verify sibling concession. | 25% concession applied to younger child. |
| **Tester 6** | **Parent (Single)** (`03000000011`) | Generate digital dismissal Gate Pass for afternoon pickup. | 15-minute countdown timer starts with security QR. |
| **Tester 7** | **Gate Guard** (`03000000012`) | Scan Tester 6's gate pass code. Confirm authorized guardian photo and CNIC. Try scanning same code again. | First scan approves; second scan rejects as already consumed. |
| **Tester 8** | **Hostel Warden** (`03000000018`) | Mark 9:00 PM boarding curfew roll call. Issue weekend home outpass. | Outpass generates departure time log. |
| **Tester 9** | **Librarian** (`03000000015`) | Issue book loan to student. Log return with 3 days overdue. | Late fee calculated at Rs. 10/day (1,000 Paisa). |
| **Tester 10** | **Transport Manager** (`03000000013`) | Check morning bus route manifest. Verify student bus pass validity. | QR scan confirms student route allocation. |
| **Tester 11** | **Campus Admin** (`03000000005`) | Confirm a suggested sibling admission application link. | Concession quota converts to `SIBLING_CONCESSION`. |
| **Tester 12** | **Board Member** (`03000000002`) | View Station Headquarters Cantonment Board compliance metrics dashboard. | Student-to-Teacher Ratio $\le 30:1$; 10% concession quota verified. |

---

## 6. What You (The Owner) Need to Provide to Go Live

When you are ready to transition from Staging to Production with real school data:
1. **Registered Domain:** Domain pointing to your Hetzner VPS and Vercel.
2. **Hetzner Cloud VPS Account:** Server credentials to host the backend.
3. **Official School Settings:** Official school name, address, campus names, official bank account title, branch name, and IBAN for fee challans.
4. **Google Play / Apple Accounts (If distributing via official app stores):** Alternatively, Android APK direct distribution via QR code requires zero store fees.
5. **Decisions on Optional Features:** Whether you want SMS integration enabled immediately or push notifications only.
