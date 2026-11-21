# School OS — Engineering Progress & Context

## Active Phase
**PHASE 3: Academics & Enterprise Scale — SPRINT 11 COMPLETE (Sprint 12: School Transport, Fleet & Route Management Next)**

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
  - **Pragmatic Real-World Pakistani School Payment Workflow (No External Gateway Credentials Required):**
    - Built a robust, end-to-end fee workflow accommodating institutional realities in Pakistan (cash counter desks, 3-part bank deposit challans, and parent banking app screenshot proofs).
  - **Shared Types (`@school-os/shared-types`):**
    - Modeled `ChallanDocumentDto`, `ChallanCopyType` (`BANK_COPY`, `SCHOOL_COPY`, `PARENT_COPY`), `ChallanFeeLineDto`, `CashDeskPaymentDto`, `CashReceiptVoucherDto`, and `PaymentVerificationQueueItem`.
  - **Backend API & Accounting Engine (`@school-os/api`):**
    - `ChallanGeneratorService`: Deterministic number-to-words converter in Pakistani Rupees (`numberToWordsPKR`), Urdu fee title localized mapper, and complete 3-part bank challan document builder with Meezan Bank Cantonment Branch details (Br Code: 0214, A/C: 0101-0103948291, IBAN: PK45MEZN0001010103948291) and barcode scanner strings.
    - `FinanceService.getChallanDocument`: Returns comprehensive 3-part challan data structure.
    - `FinanceService.processCashDeskPayment`: 1-click Over-The-Counter (OTC) cash collection desk that updates challan status to `PAID`, generates an official Cash Receipt Voucher (`CRV-202611-XXXX`), and posts an atomic balanced Double-Entry journal entry (Debit `1010-CASH`, Credit `1200-RECEIVABLES`).
    - `FinanceService.getVerificationQueue`: Real-time queue for Accounts Officers to review pending parent receipts with uploaded screenshot preview.
    - `FinanceService.verifyPayment`: Accounts Officer approves or rejects parent payment proof. Approving marks challan `PAID`, updates payment to `VERIFIED`, and posts balanced Double-Entry journal entry (Debit `1020-BANK` or `1010-CASH`, Credit `1200-RECEIVABLES`).
    - `FinanceController`: Exposed REST endpoints (`GET /finance/challans`, `GET /finance/challans/:id/document`, `POST /finance/payments/cash-desk`, `GET /finance/payments/queue`, `POST /finance/challans/:id/payments`, `PATCH /finance/payments/:id/verify`) guarded by JWT and RBAC.
    - 7 unit tests in `finance.service.spec.ts` (78 total unit tests passing monorepo-wide).
  - **Web Portal Finance Hub (`apps/web/src/app/finance/page.tsx`):**
    - 4 operational tabs:
      1. **🖨️ 3-Part Challans**: Batch configuration, active student challan listing, and printable 3-column modal (Bank Copy, School Copy, Parent Copy) with itemized fee table, amounts in figures and words, and cashier stamp boxes.
      2. **💵 OTC Cash Desk**: Quick search by Roll No or Challan No, cash tendered input, change calculator, 1-click cash collection, and official stamped digital receipt voucher modal (`CRV-XXXX`).
      3. **📱 Verification Queue**: Parent self-service screenshot upload simulator and Accounts Officer maker-checker verification queue with high-res proof screenshot inspector and 1-click approve/reject actions.
      4. **📊 General Ledger**: Live double-entry journal audit trail with balanced Debit/Credit validation tags.
  - **Mobile Workspace (`apps/mobile/App.tsx`):**
    - Added 7th workspace tab: `💳 Fees & Challans` with active student challan details, Meezan Bank deposit instructions, 3-part printable form preview alert, screenshot proof attachment simulator, and instant receipt verification badge.
- **Quality Gates:**
  - All workspace packages build cleanly (`pnpm run build`: 8/8 packages clean).
  - 78 automated unit tests passing across `@school-os/api` (68 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

---

## Next Steps (Sprint 12: School Transport, Fleet & Route Management)
1. **Vehicles & Driver Registry:**
   - Buses, coasters, vans, drivers, route conductors, fitness certificates, and fuel logs.
2. **Routes & Stop Allocations:**
   - Geofenced pickup/dropoff stops, morning/afternoon pickup sequences, and student bus pass issuance.
3. **Transport Billing & Ledger Invariants:**
   - Monthly transport fee head generation, distance-tiered fare calculation, and fuel expense journal entries.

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
