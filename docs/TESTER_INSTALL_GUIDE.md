# School OS — Tester Installation & Testing Guide

**Target Audience:** 10 to 12 Institutional Testers & Evaluators  
**App Version:** 1.0.0 (Staging Preview Build)  
**Platform:** Android APK (EAS Internal Distribution) & Web Portal  

---

## 1. Quick Install via QR Code (Mobile APK)

### How to Distribute to Your Testers:
1. Run EAS build command to generate an internal staging APK:
   ```bash
   cd apps/mobile
   eas build --profile staging --platform android
   ```
2. When the build completes, EAS provides a permanent download URL (e.g., `https://expo.dev/artifacts/eas/...apk`).
3. Generate a QR code using any terminal utility or free online QR generator:
   ```bash
   # CLI command to output QR in terminal:
   npx qrcode-terminal "https://expo.dev/artifacts/eas/YOUR_BUILD_ID.apk"
   ```
4. Print or display the QR code on a screen for your 10 to 12 testers to scan.

### Installation Steps for Testers:
1. Open the camera or any QR scanner app on your Android smartphone.
2. Scan the QR code and tap **Download APK**.
3. When downloaded, tap the notification or open **Downloads** -> tap `school-os-staging.apk`.
4. If Android displays *"Install unknown apps"*, tap **Settings** -> enable **Allow from this source** -> tap **Install**.
5. Open **School OS** on your home screen.

---

## 2. Tester Credentials & Roles

All testers use fake demo logins with zero real personal data. Refer to `docs/DEMO_LOGINS.md` for full credentials. All accounts use password: `DemoPassword123!`

| Role / Tester Persona | Phone Number | Focus Areas to Test |
|---|---|---|
| **Campus Admin (Boys)** | `03000000005` | Student admissions, sibling link confirmation, teacher allocations. |
| **Teacher (Boys Science)** | `03000000008` | 30-second roll call, airplane mode offline marking, timetable. |
| **Teacher (Girls Primary)**| `03000000009` | Attendance, homework circulars, office-hour parent chat. |
| **Accounts Officer** | `03000000007` | Fee challans, cash desk receipts (CRV), payment verification queue. |
| **Parent (Cross-Campus Siblings)** | `03000000010` | 2 children (Boys & Girls), 25% sibling concession, fee vouchers. |
| **Gate Guard** | `03000000012` | Dismissal gate pass scan, visitor CNIC log, emergency lockdown. |
| **Principal** | `03000000003` | Multi-campus analytics, staff payroll approval, circulars. |
| **Hostel Warden** | `03000000018` | Night curfew roll call, bed allocation, weekend outpasses. |
| **Librarian** | `03000000015` | Book accession scan, circulation desk, late fee fines. |
| **Transport Manager** | `03000000013` | Bus fleet tracking, route manifests, digital student bus passes. |

---

## 3. Step-by-Step Testing Scenarios

### Scenario 1: Teacher 30-Second Roll Call in Airplane Mode
1. Log in as Teacher (`03000000008` / `DemoPassword123!`).
2. Select Class: **Grade 9-A**.
3. Turn on **Airplane Mode** on your phone (disconnect Wi-Fi and mobile data).
4. Mark 2 students as Absent and 1 as Late. Tap **Save Attendance**.
5. Observe: App confirms records saved locally in SQLite (`PENDING_SYNC`).
6. **Force close the app** completely (swipe away from recent apps).
7. Reopen School OS.
8. Turn off Airplane Mode (reconnect to internet).
9. Observe: App detects network connectivity and automatically uploads the queue to the server (`SYNCED`).

### Scenario 2: Parent Fee Challan & Sibling Discount Review
1. Log in as Parent (`03000000010` / `DemoPassword123!`).
2. View Children tab: Confirm both elder son (Boys Campus) and younger daughter (Girls Campus) appear under one family code (`FAM-DEMO-001`).
3. Tap **Fee Challans**: Verify the younger child's tuition reflects the **25% cross-campus sibling concession**.
4. Check payment instruction: Internal reference number is displayed with manual bank verification notice.

### Scenario 3: Gate Guard Security & 15-Minute Expiration Drill
1. Log in as Gate Guard (`03000000012` / `DemoPassword123!`).
2. Have a Parent generate a Gate Pass (`DEMO-GP-...`).
3. Enter or scan the pass code within 15 minutes: Pass verifies successfully and shows student photo and authorized guardian pickup CNIC.
4. Attempt to use the same pass code a second time: System strictly rejects as `ALREADY_CONSUMED`.
5. Tap **Emergency Lockdown**: Confirm all exit gates lock down immediately.
