# School OS — Engineering Progress & Context

## Active Phase
**PHASE 3: Academics & Enterprise Scale — SPRINT 12 COMPLETE (Sprint 13 Ready)**

---

## Status Summary

### Done
- **Phase 0 & 1 Complete (Foundation & MVP):**
  - Monorepo, Postgres RLS, Argon2id auth, rotating JWTs, decoupled family SIS, dry-run CSV bulk import, 30-sec offline attendance with transactional outbox, integer Paisa double-entry finance, scope-guarded announcements, and DR backup/restore runbook.
- **Sprint 6: Native Moderated Messaging & Real-Time Communications (Zero-WhatsApp):**
  - Shared Types, database models, RLS policies, NestJS chat engine, web native chat UI, and mobile chat workspace with office-hour safeguards and teacher-only post mode enforcement.
- **Sprint 7: Campus Gate Security, Visitor Logging & Dismissal Passes:**
  - Short-lived cryptographic dismissal passes, single-use enforcement, authorized pickup photo & CNIC visual verification, gate guard terminal, and visitor logging.
- **Sprint 8: Staff HR, Biometric Sync & Payroll:**
  - Support staff & faculty registry (Ayahs, Guards, Sweepers, Canteen, Drivers, Labor, Teachers, Admins).
  - Biometric sync pipeline (ZKTeco/Hikvision payload ingest) with late penalty calculation (>15 min grace).
  - Salary advance (Peshgi) lifecycle with General Ledger disbursement entry (`1300-STAFF-ADVANCES` vs `1010-CASH`).
  - Deterministic monthly payroll run: Gross $-$ Absent Deductions $-$ Late Penalties $-$ Peshgi Installments $=$ Net Salary in integer Paisa.
  - Atomic Journal Entry on payroll approval: Debits `5010-SALARIES-EXP` == Credits (`2020-SALARIES-PAYABLE` + `1300-STAFF-ADVANCES`).
- **Sprint 9: Natural Language Rule Builder & AI Fee Exceptions (Prompt-to-Rules):**
  - Rule Parser & AST Compiler (`RulesParserService`), Dry-Run Simulation Engine (`RulesSimulationService`), and SHA-256 cryptographic batch locking (`RulesService`).
  - Interactive Web Rule Builder UI (`apps/web/src/app/rules/page.tsx`) and mobile verification tab.
- **Sprint 10: Academic Curriculum, Grading Schemes & Matric BISE Exam Engine:**
  - Standard Punjab/PCTB 7-Tier grading scale (A+, A, B, C, D, E, F) with bilingual Urdu/English remarks and GPA conversions.
  - Raw BISE Lahore gazette string tokenized parser for candidate result verification.
  - Terminal progress report card generator with section rank, and BISE candidate roll slip generator.
- **Sprint 11: Auto-Generated 3-Part Fee Challans, Campus Cash Desk & Parent Receipt Verification Queue:**
  - Standard 3-part bank deposit challan generator with Meezan Bank Cantonment branch parameters and barcode representation.
  - Over-The-Counter (OTC) cash desk with cash tendered/change calculator, printable cash receipt voucher (`CRV`), and balanced General Ledger journal entry (Debit `1010-CASH` vs Credit `1200-RECEIVABLES`).
  - Parent mobile receipt attachment simulator and Accounts Officer maker-checker verification queue.
- **Sprint 12: School Transport, Fleet, Route Management & Conductor Trip Manifest:**
  - **Shared Types & RBAC (`@school-os/shared-types`, `@school-os/rbac`):**
    - Added `Role.TRANSPORT_MANAGER`, `Role.DRIVER`.
    - Added permissions: `TRANSPORT_VIEW`, `TRANSPORT_MANAGE`, `ROUTE_MANAGE`, `VEHICLE_LOG_MANAGE`, `BUS_PASS_ISSUE`, `BUS_PASS_VIEW`.
    - Domain DTOs: `VehicleDto`, `TransportRouteDto`, `RouteStopDto`, `StudentBusPassDto`, `VehicleExpenseDto`, `TripLogDto`, `MarkTripManifestDto`.
  - **Database & Prisma Schema (`apps/api/prisma`):**
    - Added models: `Vehicle`, `TransportRoute`, `RouteStop`, `StudentTransportEnrollment`, `VehicleExpense`, `TransportTrip`.
    - PostgreSQL Row-Level Security (RLS) policies on `vehicles`, `transport_routes`, `student_transport_enrollments`, and `vehicle_expenses`.
  - **Backend API & Service (`@school-os/api`):**
    - `TransportService`:
      - Fleet registration and fitness expiry / MVE tracking.
      - Sequential stop network definition with distance/zone-tiered monthly fares in integer Paisa (e.g. Zone 1: Rs. 2,500 = 250,000 Paisa).
      - Strict vehicle seating capacity limit enforcement preventing over-allocation of bus passes.
      - Digital student bus pass generator with QR verification payload and transactional outbox event.
      - Balanced Double-Entry General Ledger journal posting for fuel and maintenance expenses: Debit `5030-TRANSPORT-EXP` == Credit `1010-CASH`.
      - Driver/Conductor daily trip boarding manifest logging.
    - `TransportController`: 8 REST endpoints guarded by JWT and RBAC.
    - 8 unit tests in `transport.service.spec.ts` (84 total unit tests passing monorepo-wide).
  - **Web Portal Transport Hub (`apps/web/src/app/transport/page.tsx`):**
    - 4 operational tabs:
      1. **🚌 Fleet & Vehicles Registry**: Vehicle cards (Isuzu 50-Seaters, Toyota Coasters, Hiace Vans), driver contact, fitness certificate countdown, and real-time seating capacity utilization bars.
      2. **🗺️ Routes & Stop Network**: Interactive route timeline showing sequential stops (`RA Bazar`, `Saddar`, `Askari 10`, `Cavalry Ground`), AM/PM timings, and allocated student passengers.
      3. **🎫 Student Bus Passes & Manifest**: Student transport registry, 1-click "Issue Bus Pass", daily morning pickup boarding check with live counters, and printable/digital Bus Pass card modal with QR code and Cantonment security seal.
      4. **⛽ Fleet Fuel & Expense Ledger**: Odometer logs, fuel slips (liters, rate, total Paisa), and real-time double-entry posting to General Ledger (`5030-TRANSPORT-EXP` vs `1010-CASH`).
  - **Mobile Workspace (`apps/mobile/App.tsx`):**
    - Added 8th workspace tab: `🚌 Transport` featuring live route progress card (`ROUTE-101: Morning Pickup in Progress`), assigned vehicle info (`LEA-26-8910`, Isuzu 50-Seater), driver/Ayah quick call buttons, digital Student Bus Pass card with QR code, and 1-tap boarding toggle.
- **Quality Gates:**
  - All workspace packages build cleanly (`pnpm run build`: 8/8 packages clean).
  - 84 automated unit tests passing across `@school-os/api` (76 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

---

## Next Steps (Sprint 13: Library Management, Catalog & Book Lending)
1. **Catalog & Barcode System:**
   - PCTB syllabus textbooks, Urdu/English literature, reference books, accession numbers, and barcode tags.
2. **Student & Faculty Book Lending Lifecycle:**
   - Checkout, return, reservation, loan duration enforcement (e.g. 14 days), and daily late fine calculation in integer Paisa.
3. **General Ledger Integration:**
   - Damaged/lost book penalty posting and book replacement procurement entries.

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
