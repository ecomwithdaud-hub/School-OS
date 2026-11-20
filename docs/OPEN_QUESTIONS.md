# School OS — Open Business Questions & Decision Register

> **Operating Rule (Coding Agent Directive):**
> The engineering team and coding agent must never invent business rules. If a fee structure, fine grace period, discount percentage, grading scheme, or operational policy is missing, it is documented below with an explicit placeholder default. The affected production workflow remains governed by this register until formal sign-off.

---

| # | Domain | Open Question | Required Decision Maker | Temporary Safe Default / Fallback | Status |
|---|---|---|---|---|---|
| **1** | **Pilot Scope** | Which specific grades, sections, teachers, and parent cohorts will participate in the Phase 1 pilot? | Owner + Principal (LCPHS) | Grades 6–8 (Boys Campus) and Grades 6–8 (Girls Campus), 2 sections each. | `OPEN` |
| **2** | **Localization & Comms** | What are the exact default language policies for SMS vs In-App alerts? Who pays for SMS gateway volume? | School Leadership | System defaults to English UI with toggle to Urdu; push notifications bilingual (EN/UR); SMS disabled by default unless urgent absence alert. | `OPEN` |
| **3** | **Auth & Phone Sharing** | How to handle siblings whose parents share a single mobile number or families where guardians lack CNICs? | Owner + Admissions | Phone number is unique per school account. Multiple children associate under single `family_id`. Nullable CNIC with encrypted B-Form/custom guardian ID. | `RESOLVED_IN_SCHEMA` |
| **4** | **Student & Guardian Fields** | What are the mandatory admission form fields required by the LCPHS registrar? | Admissions Office | Required: Full Name, Gender, Date of Birth, Admission No, Admission Date. Optional: Blood Group, Medical Notes. | `OPEN` |
| **5** | **Fee Rules & Concessions** | What are the exact fee heads (Tuition, Lab, Exam, Library), sibling discount percentages, and late fine tiers? | Accounts Office | Tuition standard by grade, 25% discount on 2nd sibling (younger child), Rs. 300 late fee after 10th of each month. (Integer paisa). | `OPEN` |
| **6** | **Attendance Policy** | What is the daily attendance lock time, late arrival cutoff, and permitted correction window? | Principal (LCPHS) | Daily cutoff 09:00 AM. After 09:30 AM, status is locked; edits require Administrator override with reason and audit log. | `OPEN` |
| **7** | **Academic Calendar** | Exact session start/end dates, term boundaries, gazetted holidays, and smog closure contingency rules. | Academic Office | Academic Session: April 1 to March 31. Smog closures treated as remote assignment days. | `OPEN` |
| **8** | **Data Privacy & Retention** | What is the retention period for visitor logs, guardian pickup history, and audit records? | School Legal / Adviser | Financial records: 7 years immutable. Attendance: 5 years. Temporary gate QR tokens: 15 minutes TTL. Audit logs: Permanent. | `OPEN` |
| **9** | **SMS & Payment Providers** | Which Pakistani SMS gateway (e.g., Telenor, Jazz, Zong API) and payment channels are authorized? | Owner + Accounts | SMS Gateway: Mock/Staging provider adapter. Payments: Offline bank deposit/receipt upload verified in portal for Phase 1. | `OPEN` |
| **10** | **Hosting Infrastructure** | Managed database (AWS RDS / Supabase / DigitalOcean) vs Self-hosted VPS with WAL archiving? | Owner (Zepra Tech) | Staging: Single VPS / Docker Compose with automated daily backup. Production: Managed PostgreSQL with point-in-time recovery. | `OPEN` |
| **11** | **Support Staff Check-in** | What percentage of non-teaching staff (Ayahs, Guards, Sweepers) possess smartphones? | School Admin | Dual-mode: Guard-station tablet with QR scan badge for staff without smartphones; mobile self-check-in for smartphone users. | `OPEN` |
| **12** | **B2B Multi-School SaaS** | When to enable full multi-tenant school onboarding and subscription billing? | CEO (Zepra Tech) | Phase 3. Architecture preserves `school_id` across all records, but multi-school self-serve onboarding is deferred until school 1 is stable. | `DEFERRED_PHASE_3` |
