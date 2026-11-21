# School OS — Demo Logins & Seed Dataset Reference

This document provides credentials and architectural reference for the idempotent demo dataset in School OS.

> [!NOTE]
> All credentials in this file are strictly intended for local demonstration, automated testing, and development environments. The seed script explicitly refuses to execute when `NODE_ENV === 'production'`.

---

## 1. Authentication Credentials (1 Login Per Role)

All demo accounts use the standard demo password:
**Password:** `DemoPassword123!`
*(Development fallback OTP: `123456`)*

| # | Role | Scope | Campus | Phone Number | Password | Description / Intended Use |
|---|---|---|---|---|---|---|
| 1 | `SUPER_ADMIN` | `BOTH` | Multi-Campus | `03000000001` | `DemoPassword123!` | System configuration, database backups, disaster recovery |
| 2 | `PRINCIPAL` | `BOTH` | Multi-Campus | `03000000002` | `DemoPassword123!` | Executive oversight, academic metrics, cantonment compliance |
| 3 | `CAMPUS_ADMIN` | `BOYS` | Boys Campus | `03000000003` | `DemoPassword123!` | Boys campus administration, admissions confirmation |
| 4 | `CAMPUS_ADMIN` | `GIRLS` | Girls Campus | `03000000004` | `DemoPassword123!` | Girls campus administration, admissions confirmation |
| 5 | `ACCOUNTS_OFFICER`| `BOTH` | Multi-Campus | `03000000005` | `DemoPassword123!` | Fee batch generation, fee collection, GL vouchers, payroll |
| 6 | `TEACHER` | `BOYS` | Boys Campus | `03000000006` | `DemoPassword123!` | Attendance marking, homework, timetable, exam marks entry |
| 7 | `TEACHER` | `GIRLS` | Girls Campus | `03000000007` | `DemoPassword123!` | Attendance marking, homework, timetable, exam marks entry |
| 8 | `PARENT` | `BOTH` | Cross-Campus | `03000000008` | `DemoPassword123!` | Family portal (children in both Boys & Girls campuses) |
| 9 | `GATE_GUARD` | `BOYS` | Boys Campus | `03000000009` | `DemoPassword123!` | QR / code gate pass verification, visitor logging, emergency lockdown |
| 10 | `SUPPORT_STAFF` | `BOYS` | Boys Campus | `03000000010` | `DemoPassword123!` | Janitorial / auxiliary staff operations, salary advance requests |
| 11 | `LIBRARIAN` | `BOYS` | Boys Campus | `03000000011` | `DemoPassword123!` | Accession cataloging, circulation, overdue fine double-entry |
| 12 | `HOSTEL_WARDEN` | `BOYS` | Boys Campus | `03000000012` | `DemoPassword123!` | Bed allocation, night curfew roll-call, outpass authorization |
| 13 | `TRANSPORT_MANAGER`| `BOTH` | Multi-Campus | `03000000013` | `DemoPassword123!` | Route planning, vehicle tracking, maintenance, bus pass minting |
| 14 | `ADMISSIONS_OFFICER`| `BOTH` | Multi-Campus | `03000000014` | `DemoPassword123!` | Lead intake, applicant testing, merit lists, sibling suggestion |
| 15 | `ALUMNI_OFFICER` | `BOTH` | Multi-Campus | `03000000015` | `DemoPassword123!` | Alumni registration, leaving certificates, endowment ledger |
| 16 | `STUDENT` | `BOYS` | Boys Campus | `03000000016` | `DemoPassword123!` | Senior student portal (Grade 10 Matric Science) |
| 17 | `BOARD_MEMBER` | `BOTH` | Multi-Campus | `03000000017` | `DemoPassword123!` | Read-only governance and financial audit analytics |
| 18 | `VICE_PRINCIPAL` | `BOYS` | Boys Campus | `03000000018` | `DemoPassword123!` | Academic scheduling, faculty substitutions, disciplinary logs |
| 19 | `ACADEMIC_COORDINATOR`| `BOTH` | Multi-Campus | `03000000019` | `DemoPassword123!` | Curriculum syllabus milestones, exam paper moderation |
| 20 | `ESTATE_MANAGER` | `BOTH` | Multi-Campus | `03000000020` | `DemoPassword123!` | Asset tagging, depreciation runs, facility maintenance |
| 21 | `DRIVER` | `BOYS` | Boys Campus | `03000000021` | `DemoPassword123!` | Bus route stop logging, fleet incident reports |

---

## 2. Seed Data Invariants & Composition

The idempotent seed (`apps/api/prisma/seed.ts`) generates:
1. **Institution:**
   - 1 School: `Demo Public High School` (Code: `DEMO`).
   - 2 Campuses: `Demo School - Boys Campus` and `Demo School - Girls Campus`.
   - `SchoolSettings` row containing all brand colors, fake bank details (`PK00FAKB0000000000000000`, `0000-0000000000`), inspector titles, and statutory compliance ratios.
2. **Academic Structure:**
   - 13 Grade Tiers (`PG`, `NUR`, `PREP`, `G1` through `G10`).
   - Sections `A` in all grades; Sections `B` in Matric Grades 9 & 10 (Science Bio, Computer Science, and Arts).
3. **Faculty & Staff:**
   - 10 Subject Teachers (`Demo Teacher 01` to `Demo Teacher 10`).
   - Staff profiles with deterministic integer paisa payroll bases.
4. **Families & Sibling Graph:**
   - 30 Families (`FAM-DEMO-001` to `FAM-DEMO-030`).
   - **Cross-Campus Sibling Family 1 (`FAM-DEMO-001`):** Contains `Demo Student 01` (Boys Campus, Grade 9-A) and `Demo Student 02` (Girls Campus, Grade 7-A), managed under Guardian User `03000000008`.
   - **Cross-Campus Sibling Family 2 (`FAM-DEMO-002`):** Contains `Demo Student 03` (Boys Campus, Grade 5-A) and `Demo Student 04` (Girls Campus, Grade 3-A).
   - ~50 Students enrolled across all 13 grade levels with non-PII fake CNICs (`00000-0000000-XX`).
5. **Fee Lifecycle:**
   - Challans across all states:
     - `CHL-2026-00001`: `PAID` with verified bank payment.
     - `CHL-2026-00002`: `PARTIAL` with verified cash payment.
     - `CHL-2026-00003`: `OVERDUE` (past grace period).
     - `CHL-2026-00004`: `ISSUED` with uploaded proof awaiting manual verification (`PENDING_VERIFY`).
     - `CHL-2026-00005`: `ISSUED` (unpaid).
6. **Attendance & Double-Entry Ledger:**
   - Past 5 days of deterministic attendance records with unique offline UUID `clientEventId`.
   - Balanced Chart of Accounts (Assets, Liabilities, Revenues, Expenses).
