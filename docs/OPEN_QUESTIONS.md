# School OS — Institutional Business Rules & Open Questions

> **Document Status:** Staging Pre-Deployment Configuration Register  
> **Audience:** Lahore Cantt Public High School (LCPHS) Administration, Accounts Directorate, Cantonment Board Education Committee, and Engineering Team  
> **Objective:** Institutional policy reconciliation. These items must be confirmed by school leadership before live production deployment. In staging, all figures and rules operate on conservative fallback defaults.

---

## 1. Fee Structure & Fee Heads Policy

| # | Domain | Question / Decision Needed | Current Staging Default | School Leadership Decision Required |
|---|---|---|---|---|
| 1.1 | **Tuition Tiers by Grade** | What is the exact monthly tuition per grade tier? Does it vary between Junior Wing (Playgroup to Gr 5), Middle Wing (Gr 6-8), and Senior Wing (Gr 9-10 Matric)? | Playgroup–Gr 5: Rs. 4,500 (450,000 Paisa)<br>Gr 6–8: Rs. 5,500 (550,000 Paisa)<br>Gr 9–10: Rs. 6,500 (650,000 Paisa) | [ ] Confirm exact PKR paisa rate per grade |
| 1.2 | **Mandatory vs. Optional Heads** | Which fee heads are compulsory across all students vs. charged only upon student selection? | Mandatory: Tuition, Utilities/Generator.<br>Optional/Segmented: Science Lab (Gr 9-10 only), Computer Lab, Board Registration (Matric only), Transport, Boarding/Hostel. | [ ] Sign-off on mandatory vs opt-in fee head list |
| 1.3 | **Annual Charges & Admission Fees** | Is there a one-time admission fee, a security deposit (refundable?), and an annual re-enrollment / paper fund charge at the beginning of each academic session? | Admission: Rs. 15,000 (1,500,000 Paisa)<br>Security: Rs. 5,000 (500,000 Paisa refundable)<br>Annual Fund: Rs. 3,000 (300,000 Paisa) in April | [ ] Confirm non-refundable vs refundable heads and refund conditions |
| 1.4 | **Summer Advance Collection** | Does the school bill June and July fees in advance in May (standard practice in Punjab/Cantonment schools), or billed monthly through the vacation? | 2-month summer advance fee billed in May challan. | [ ] Confirm summer billing policy (Advance vs Monthly) |

---

## 2. Concessions, Quotas & Scholarships Policy

| # | Category | Question / Decision Needed | Current Staging Default | School Leadership Decision Required |
|---|---|---|---|---|
| 2.1 | **Sibling Concessions** | How are sibling discounts structured across campuses (Boys & Girls)? Which child receives the discount? | 1st child: 0% discount (full fee)<br>2nd child: 25% discount on Tuition head<br>3rd+ child: 50% discount on Tuition head.<br>Discount applies to youngest siblings across campuses linked by `familyCode`. | [ ] Confirm % discount and eligible child order |
| 2.2 | **Armed Forces / Shuhada Quota** | What concession percentage is mandated for serving personnel, retired personnel, and Shuhada (martyrs) of the Armed Forces under Cantonment regulations? | Shuhada: 100% full waiver (Tuition + Labs)<br>Serving Personnel: 30% Tuition concession<br>Retired Personnel: 20% Tuition concession. | [ ] Confirm discount percentages and required service documentation |
| 2.3 | **Teaching & Administrative Staff Children** | What concession applies to biological children of full-time teaching and support staff? | 1st child: 100% Tuition waiver<br>2nd child: 50% Tuition waiver.<br>Utility and lab fees remain payable. | [ ] Confirm staff quota policy and limits per employee |
| 2.4 | **Need-Based & Orphan Concessions** | What are the qualification criteria, renewal periods, and maximum quota caps for need-based scholarships? | 100% or 50% waiver reviewed annually by the School Management Committee (SMC); capped at 5% of total enrolled student strength. | [ ] Confirm means-testing process and annual review board |

---

## 3. Challan Generation, Due Dates & Late Fine Invariants

| # | Parameter | Question / Decision Needed | Current Staging Default | School Leadership Decision Required |
|---|---|---|---|---|
| 3.1 | **Monthly Mint Cycle** | On which day of the month are monthly fee challans finalized and distributed to parents? | Generated on the 1st of every calendar month at 00:01 AM. | [ ] Confirm monthly generation day |
| 3.2 | **Standard Due Date** | What is the standard payment deadline before late surcharges apply? | 10th of the calendar month (or next working day if the 10th is a Sunday/gazetted holiday). | [ ] Confirm due date day |
| 3.3 | **Late Payment Surcharge** | Is the late fine a fixed flat penalty or a daily accumulating charge? Is there a maximum cap? | Flat Rs. 300 (30,000 Paisa) applied on the 11th of the month. No additional daily surcharge. | [ ] Flat fee vs. Rs. X/day vs. percentage of tuition |
| 3.4 | **Defaulter & Struck-Off Rule** | After how many consecutive unpaid months is a student flagged for academic withholding or formal strike-off? | 2 consecutive unpaid months: Notice issued & portal access restricted.<br>3 consecutive months: Formal deregistration proceedings. | [ ] Confirm grace periods and re-admission penalty |
| 3.5 | **Payment Reconciliation & Banking** | Clarify payment routing: Is automated banking switch API integration planned in the future, or will parents continue uploading deposit slips / bank mobile app transfer screenshots for manual accounts verification? | Staging uses **Internal Reference Numbers** printed on standard 3-part bank challans. All bank/wallet transfers are verified **manually** by accounts officers upon screenshot upload. | [ ] Confirm whether banking switch corporate integration is desired in future |

---

## 4. Academic Grading Scales & Matriculation Invariants

| # | Domain | Question / Decision Needed | Current Staging Default | School Leadership Decision Required |
|---|---|---|---|---|
| 4.1 | **Grading Scale Structure** | Does the school use the 8-tier BISE Lahore Matriculation grading scale ($A^+$, $A$, $B$, $C$, $D$, $E$, $F$) or a custom GPA / percentage band for internal grades 1–8? | Internal Terms: Percentage + Letter Grades:<br>$\ge 80\% = A^+$, $\ge 70\% = A$, $\ge 60\% = B$, $\ge 50\% = C$, $\ge 40\% = D$, $< 40\% = F$. | [ ] Confirm internal exam grade boundaries |
| 4.2 | **Term Weightings** | How are First Term, Mid-Term, and Final Annual Exams weighted to calculate final promotional marks? | Term 1: 25%<br>Mid-Term: 25%<br>Final Annual: 50%<br>Passing threshold: 40% aggregate in each core subject. | [ ] Confirm annual promotional formula |
| 4.3 | **B-Form & National ID Validation** | Is NADRA B-Form / CNIC strictly mandatory for student admission registration, or can temporary registration proceed with a birth certificate? | NADRA B-Form is strictly validated with standard 13-digit format (`XXXXX-XXXXXXX-X`) for Matric students; birth certificate accepted provisionally for Junior Wing (Playgroup to Gr 1) for 60 days. | [ ] Confirm NADRA registration timeline rules |

---

## 5. Campus Operations, Shift Schedules & Communication Curfews

| # | Dimension | Question / Decision Needed | Current Staging Default | School Leadership Decision Required |
|---|---|---|---|---|
| 5.1 | **Campus Operating Hours** | What are the exact gates opening, assembly, and dismissal hours for Boys Campus and Girls Campus? | Boys Campus: 07:45 AM – 01:45 PM (Mon–Thu), 07:45 AM – 12:15 PM (Fri).<br>Girls Campus: 07:30 AM – 01:30 PM (Mon–Thu), 07:30 AM – 12:00 PM (Fri). | [ ] Confirm staggered entry/exit timings |
| 5.2 | **Parent-Teacher Communication Curfew** | What are the permissible hours during which teachers may receive parent messages or notifications via the mobile app? | Messages permitted between 08:00 AM and 05:00 PM on school working days only. Emergency broadcast alerts are exempt. | [ ] Confirm off-hours messaging policy |
| 5.3 | **Parent-Teacher Meeting (PTM) Slots** | How are PTM appointment slots allocated to prevent sibling overlap? | 15-minute contiguous slots per teacher; algorithmic zero-overlap scheduler automatically groups siblings within 45-minute parent visit windows. | [ ] Confirm PTM slot duration and buffer times |

---

## 6. Cantonment Board Statutory Invariants

| # | Statutory Metric | Regulatory Requirement | Staging Invariant Target | Action Required |
|---|---|---|---|---|
| 6.1 | **Student-Teacher Ratio (STR)** | Cantonment Board Education Reg. Rule 14(a) mandates STR $\le 30:1$. | Monitored at $\le 25:1$ across both campuses. Staging reports 80 full-time faculty for 2,000 students. | [ ] Provide verified sanctioned headcount roster |
| 6.2 | **Mandatory Concession Quota** | Cantonment Board Education Reg. Rule 21(c) mandates $\ge 10.0\%$ concession beneficiaries. | Monitored at $\ge 12.0\%$ (240 beneficiaries out of 2,000 enrolled). | [ ] Validate concession beneficiary register |
| 6.3 | **Civil Defence & Fire Fitness** | Annual clearance certificate issued by Cantonment Executive Office & Station Headquarters Engineers. | Hardcoded demo dates in staging. Requires annual inspection certificate upload in production. | [ ] Upload physical clearance certificate upon inspection |

---

## 7. Technical Infrastructure & Mobile Architecture Implementation Plan

### 7.1 Real Push Notifications Delivery (Expo Push API)
* **Current State:** Staging simulates push delivery by recording event payloads to backend audit logs.
* **Architecture Plan for Production:**
  1. Store Expo Push Tokens (`ExponentPushToken[...]`) securely in PostgreSQL under `devices` / `user_push_tokens` table with device UUID, platform (Android/iOS), and timestamp.
  2. Implement an `ExpoPushService` using `@expo/server-sdk` with retry logic, chunking (up to 100 tickets per HTTP post to `https://exp.host/--/api/v2/push/send`), and receipt polling.
  3. Support critical high-priority notification channels: Fee Challan Issued, Emergency Campus Closure, Attendance Deficit Warning, and Exam Roll Slip Available.
  4. Never call push delivery "done" without automated end-to-end receipt verification tests.

### 7.2 Persistent Mobile Offline Attendance Queue (`expo-sqlite`)
* **Current State:** Mobile offline attendance uses in-memory React component state, which resets if the mobile app process terminates or restarts.
* **Architecture Plan for Production:**
  1. Integrate physical embedded SQLite database via `expo-sqlite` on the mobile device.
  2. Schema:
     ```sql
     CREATE TABLE IF NOT EXISTS offline_attendance_queue (
       id TEXT PRIMARY KEY,
       tenant_id TEXT NOT NULL,
       session_id TEXT NOT NULL,
       student_id TEXT NOT NULL,
       status TEXT NOT NULL, -- PRESENT, ABSENT, LATE, LEAVE
       timestamp TEXT NOT NULL,
       synced_at TEXT,
       retry_count INTEGER DEFAULT 0
     );
     ```
  3. App bootstrap lifecycle hook queries `offline_attendance_queue WHERE synced_at IS NULL` to ensure pending swipes survive app kill, reboot, or device battery exhaustion.
  4. Background sync worker with exponential backoff flushes batches to `POST /api/v1/attendance/batch` when network connectivity is restored (`NetInfo` listener).
  5. Deterministic idempotent deduplication on backend to guarantee zero double-marking.

### 7.3 Disaster Recovery Verification (Physical PostgreSQL Drill)
* **Current State:** The DR health endpoint explicitly returns `automatedDrDrillStatus: 'NOT_VERIFIED'` and `lastBackupTimestamp: null` in compliance with pre-deployment honesty invariants.
* **Architecture Plan for Production:**
  1. Execute a real containerized cold-storage restore drill against an isolated secondary PostgreSQL container (`test_restore_db`).
  2. Measure actual Recovery Time Objective (RTO) in seconds and verify WAL Recovery Point Objective (RPO).
  3. Validate cryptographic SHA-256 tenant digital seals before and after restoration.
  4. Only update `automatedDrDrillStatus` to `'PASSED'` when a physical restore drill exits with code 0 and table checksums match byte-for-byte.
