# School OS: Privacy, Data Protection & Children's Data Governance

**Document Version:** 1.0.0 (Pre-Deployment Hardening Baseline)  
**Applicability:** All Tenanted Schools, Administrative Users, Guardians, and Software Operators  
**Statutory Notice & Legal Disclaimer:**  
> [!IMPORTANT]
> **MANDATORY LEGAL COUNSEL REQUIREMENT:**  
> This system is engineered with robust technical safeguards (field-level encryption, append-only audit logging, decoupled guardians, and granular RBAC). However, before loading **any real Pakistani citizen personal data, children's records, or NADRA CNIC/B-Form numbers** into production, the school administration and governing board **must obtain independent legal advice from a licensed Pakistani legal counsel** regarding compliance with the **Prevention of Electronic Crimes Act (PECA 2016)**, relevant provisions of the **Personal Data Protection Bill (PDPB)**, Cantonment Board statutory record-keeping directives, and applicable High Court/Supreme Court judicial jurisprudence on minor privacy and biometrics.

---

## 1. Inventory of Personal Data Stored

| Category | Specific Data Elements | Database Table | Encryption / Protection Level |
| :--- | :--- | :--- | :--- |
| **Students (Children)** | Full name, gender, date of birth, admission number, roll number, photo URL, room allocation | `students`, `enrollments` | Stored in PostgreSQL with Row-Level Security (RLS). |
| **Sensitive Minor Identifiers** | NADRA B-Form Number (13 digits), Medical Notes, Serious Allergies, Blood Group | `students`, `admissions` | **AES-256-GCM field-level encryption** in database; masked in logs and audit JSON (`XXXXX-******-X`). |
| **Guardians & Parents** | Father/Mother/Guardian name, Pakistani CNIC (13 digits), mobile phone number, residential address, emergency contact | `guardians`, `users` | CNIC encrypted with **AES-256-GCM**; phone validated via E.164 regex; masked in logs. |
| **Gate Visitors** | Visitor Name, Visitor CNIC, Vehicle Registration Number, Host Contact | `gate_logs` | CNIC encrypted with **AES-256-GCM**; passes auto-expire after 15 minutes. |
| **Biometric & Attendance** | Student & staff daily punch logs, arrival/departure timestamps, device ID | `student_attendance`, `staff_attendance` | Deterministic UUID deduplication (`clientEventId`). Raw biometric templates remain on physical clocks; only timestamps and employee/student codes are ingested. |
| **Financial & Challan Data** | Billing month, fee breakdown, concession quota category, deposit slip photos, transaction reference | `challans`, `challan_lines`, `journal_entries` | Financial amounts strictly in integer Paisa. Payment slips stored in private buckets accessible only via **15-minute short-lived HMAC-signed URLs**. |

---

## 2. Access Control Matrix: Who Can See What?

Access is restricted strictly through hierarchical Role-Based Access Control (RBAC) enforced by NestJS guards (`JwtAuthGuard`, `RbacGuard`, `@RequirePermission`) and PostgreSQL Row-Level Security:

1. **Guardians / Parents:**
   * Can ONLY view their **own enrolled children**, their assigned fee challans, their children's daily attendance, and targeted school announcements.
   * Cross-family queries fail-closed (return 403 Forbidden or 404 Not Found).
2. **Subject & Class Teachers:**
   * Can view the roster, roll numbers, and names of students assigned to their specific class sections.
   * **CANNOT** view student fee ledger balances, parent income/concession categories, or unassigned sections.
3. **Campus Administrators:**
   * Scoped strictly to their campus (`BOYS` or `GIRLS`). A Boys Campus Admin has zero visibility into Girls Campus students or attendance.
4. **Accounts Officers:**
   * Can view fee challans, concessions, and payment deposit proofs for reconciliation.
   * **CANNOT** view student academic report cards, disciplinary remarks, or medical details.
5. **Super Admin & Board Members:**
   * Full aggregate institutional visibility for Cantonment Board compliance and governance.

---

## 3. Data Retention & Archival Policies

School OS enforces configurable per-school retention policies:
* **Academic & Enrollment Records:** Retained permanently or for a minimum of **10 years** following student graduation/leaving certificate issuance, in compliance with BISE and Cantonment Board regulatory inspection standards.
* **Daily Attendance & Biometric Punches:** Retained for **3 academic sessions**, after which granular punches may be archived into aggregated semester attendance summaries.
* **Gate Passes & Sentry Logs:** Dynamic QR passes expire after **15 minutes**. Daily visitor gate logs are archived after **12 months**.
* **Financial Ledger & Vouchers:** General Ledger journal entries and fee challan records are permanent double-entry financial archives retained for statutory financial and tax audit compliance.
* **Audit Logs:** Immutable, append-only logs (`audit_logs`) where `school_app` database role has **no UPDATE or DELETE privileges**.

---

## 4. Guardian Consent & Rights of Data Subjects

### A. Guardian Consent at Admission
Under School OS policy, every student admission application requires an explicit boolean record:
* Field: `guardianConsent: true`
* Captured with timestamp and client IP address.
* Applications lacking affirmative consent are rejected with HTTP 400 Bad Request by the admissions engine.

### B. Family Data Export (Right to Access / Data Portability)
Guardians or administrators can request a complete export of the family dossier via:
* `GET /api/v1/families/:id/export`
* Returns a complete JSON export of all guardian profiles, student academic enrollments, attendance history, and fee transactions.

### C. Account & Data Deletion Path (Right to be Forgotten)
When a family departs the institution and requests erasure:
* Endpoint: `DELETE /api/v1/families/:id`
* **Anonymization Execution:**
  * Student names are replaced with `[ANONYMIZED STUDENT <AdmissionNo>]`.
  * NADRA B-Form is overwritten with zeroed placeholder `00000-0000000-0`.
  * Medical notes and allergies are permanently wiped (`null`).
  * Guardian names and phone numbers are anonymized and marked `DEACTIVATED`.
  * Mobile device push tokens are deleted immediately.
  * Financial voucher balances are retained to satisfy statutory audit laws without associating living personal PII.
  * An immutable entry is written to `audit_logs` recording `FAMILY_DATA_ANONYMIZED_GDPR`.

---

## 5. Absolute Prohibition on Third-Party Data Transmission

* **Zero Student Personal Data Leaves the Platform:**
  * No student personal details, names, CNIC, or grades are ever transmitted to any external analytics service (no Google Analytics, no Mixpanel, no Facebook Pixel).
  * The Natural Language Rule Builder uses a **deterministic local heuristic tokenizer and AST compiler**—it **does NOT call OpenAI, Google Gemini, Anthropic, or any LLM API**.
  * Push notifications are sent via Expo Push API using device push tokens only; push notification payloads contain only necessary notification titles and student first names or event descriptions.
