# School OS — Engineering Progress & Context

## Active Phase
**PHASE 2 COMPLETE: Operations & Engagement (Sprints 6, 7, 8 & 9 100% Complete & Verified)**
*Ready for Phase 3: Academics, BISE Matric Examination Engine, External Payment Gateways & Enterprise SaaS Multi-Tenancy.*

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
  - **Shared Types & RBAC:**
    - Defined `FeeRuleActionType`, `RulePredicateField`, `RulePredicateOperator`, `RuleCondition`, `FeeRuleAction`, `FeeRuleItem`, `CompiledRuleSet`, `RuleImpactBreakdown`, `SampleStudentImpact`, and `RuleSimulationResult` in `@school-os/shared-types`.
    - Added permissions `FEE_RULE_COMPILE`, `FEE_RULE_SIMULATE`, `FEE_RULE_APPROVE` in `@school-os/shared-types/roles.ts` and assigned to `PRINCIPAL`, `CAMPUS_ADMIN`, and `ACCOUNTS_OFFICER` in `@school-os/rbac`.
  - **Prisma Schema Update:**
    - Added `rulesHash String? @map("rules_hash") @db.VarChar(64)` to `FeeBatch` model for cryptographic tamper-proofing.
  - **Rule Engine & AST Backend (`@school-os/api`):**
    - `RulesParserService`: Compiles natural language prompts (staff children concessions, multi-tier sibling discounts, early childhood lab waivers, matric science scholarships, campus concessions) into validated, prioritized AST rule sets with plain-text explanation.
    - `RulesSimulationService`: Pure dry-run cohort simulation evaluating active students with chronological sibling ranks (`dateOfBirth` sorting), staff parentage detection, and grade tiers, projecting gross revenue, concessions, and net realization without minting challans.
    - `RulesService`: Deterministic SHA-256 hash generation (`computeRulesHash`), tamper-proof batch locking on approval, and immutable state enforcement.
    - `RulesController`: Guarded REST endpoints (`/rules/compile`, `/rules/simulate`, `/rules/batch/:id/approve`, `/rules/batch/:id`).
    - 10 automated test suites in `rules.service.spec.ts`.
  - **Web Portal Rule Builder Dashboard (`apps/web/src/app/rules/page.tsx`):**
    - Responsive bilingual (English/Urdu) rule composer with institutional quick-load templates.
    - Interactive AST rule tree inspector with priority badges and condition chips.
    - Cohort simulation dashboard featuring revenue KPIs, rule-by-rule breakdown, and sample student impact table in integer Paisa (`Rs.`).
    - Cryptographic approval seal panel with SHA-256 hash display.
    - Navigation link added to homepage grid (`/`).
  - **Mobile Workspace (`apps/mobile/App.tsx`):**
    - Added 5th workspace tab: `🧠 Fee Rules` displaying active policy rules, dry-run realization summaries, and SHA-256 ledger seal verification for school administrators.
- **Quality Gates:**
  - Turborepo production build clean across all 8 workspace projects (`pnpm run build`: 8/8 successful).
  - 62 automated unit tests passing across `@school-os/api` (52 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

---

## Next Steps (Phase 3 Roadmap: Academics, Matric BISE & SaaS Expansion)
1. **Sprint 10: Academic Curriculum, Grading Schemes & Matric BISE Exam Engine:**
   - Playgroup to Grade 8 continuous assessment, Grade 9-10 BISE Lahore Matric board exam tracking, marks entry, gazette parsing, roll number slip generator, and report card print engine.
2. **Sprint 11: Multi-Channel Fee Payments & Digital Gateways:**
   - 1Link 1Bill invoice slip generation, Kuickpay, Easypaisa, JazzCash, Meezan Bank OTC challans with automated reconciliation webhooks.
3. **Sprint 12: SaaS Multi-Tenancy Hardening & Billing:**
   - Multi-school onboarding, custom domain routing, SaaS subscription plans, and platform-wide monitoring.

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
