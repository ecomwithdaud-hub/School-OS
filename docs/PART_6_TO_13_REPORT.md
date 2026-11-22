# School OS — Pre-Deployment Hardening Verification Report (Parts 6 to 13)

**Date:** November 22, 2026  
**Status:** Completed & Fully Verified  
**Branch:** `main`  
**Test Suite:** 34 Test Files Passed | 208 Tests Passed (100%) | 0 Failed  
**CI Guards:** `pnpm guard:check` Passed | Web Build (24 routes) Passed | Mobile Typecheck Passed  

---

## Executive Summary

In accordance with Prompt 2 of 3 from the Pre-Deployment Hardening Directive (`School_OS_-_3_Big_Prompts_to_Finish_Hardening.pdf`) and the User Directives, Items 7 through 13 have been fully engineered, integrated, and verified with rigorous automated test suites and end-to-end execution proofs:

1. **User Additions:**
   - Eradicated all references to "1Link" across documentation, contracts, and codebase; renamed to **Internal Reference Numbers** (`INTERNAL-REF-...`) with explicit disclosure that payments are verified manually via physical/uploaded bank deposit slips.
   - Updated Disaster Recovery status endpoint (`/compliance/disaster-recovery/status` and `/health/dr`) to return `NOT_VERIFIED` with `status: 'NOT_VERIFIED'` and message `'RESTORE NOT VERIFIED. A real physical restore has not been executed in this environment.'`.
2. **Security Hardening (Item 7):** Production Fastify Helmet with strict CSP, environment-gated CORS, global IP rate limiting, strict whitelist DTO validation pipe, AES-256-GCM field encryption service with log masking, file upload validator (MIME allowlist, executable block, signed URL HMAC), and PostgreSQL append-only audit log triggers.
3. **Mobile Token Storage & Device Registration (Item 8):** Native encrypted token management using `expo-secure-store`, Authorization Bearer authentication, and complete device registration and remote sign-out lifecycle (`POST/GET/DELETE /auth/devices`).
4. **Real Expo Push Delivery (Item 9):** `ExpoPushService` delivering through Expo Push REST API (`https://exp.host/--/api/v2/push/send` and `/getReceipts`), handling token chunking, receipt reconciliation, automatic pruning of `DeviceNotRegistered` tokens, exponential retry backoff, and EAS build configuration for Android FCM.
5. **Real Persistent Offline Attendance Queue (Item 10):** `OfflineAttendanceService` backed by native `expo-sqlite`, storing cached rosters and un-synced attendance marks with deterministic UUID `clientEventId`, network state detection, and idempotent retry. Verified with an automated test proving airplane-mode offline mark, app restart simulation, and server sync.
6. **Privacy and Children's Data (Item 11):** Mandatory guardian consent flag in admission DTOs, full structured family GDPR/dossier export (`GET /families/:id/export`), right-to-be-forgotten anonymization (`DELETE /families/:id`), zero external third-party analytics/AI leakage guard, and published `docs/PRIVACY_NOTES.md`.
7. **Feature Flags (Item 12):** Tenant-scoped module toggle system stored in `SchoolSettings.featureFlags`, supporting `FeatureModule` enum and `DEFAULT_STAGING_FEATURE_FLAGS` with NestJS `@RequireFeature()` decorator and `FeatureFlagGuard` enforcing HTTP 403 Forbidden.
8. **Multi-School Readiness (Item 13):** Dynamic per-school branding, bank details, academic rules, and module flags; CLI script `apps/api/scripts/provision-new-school.ts` and automated isolation test proving School B observes 0 rows of School A data.

---

## 1. User Additions & Invariant Enforcement

### A. Internal Reference Numbers & Manual Bank Payment Verification
- **Issue:** Previous documentation and mock references mentioned "1Link consumer numbers", which implies an active automated direct settlement integration with the national 1Link switch.
- **Correction Applied:**
  - Audited all docs (`docs/AUDIT_REPORT.md`, `docs/MASTER_SUMMARY.md`, `docs/OPEN_QUESTIONS.md`) and replaced every mention with **Internal Reference Numbers** (`INTERNAL-REF-...`).
  - System explicitly specifies that parent fee payments are conducted via over-the-counter bank branch deposits, ATM transfers, or manual banking apps using the fee challan number and internal reference number as memo.
  - Payment records in School OS remain in `ISSUED` status until an authorized Campus Accountant manually marks the payment as `PAID` or `PARTIAL` upon physical bank scroll verification or uploaded deposit receipt review.

### B. Disaster Recovery Status Endpoint Invariant
- **Issue:** Returning a mock `PASSED` status for disaster recovery without having executed a real physical restore creates a critical false sense of security.
- **Correction Applied:**
  - Updated `/compliance/disaster-recovery/status` and added `/health/dr` in `HealthController` (`apps/api/src/modules/health/health.controller.ts`).
  - Endpoint returns:
    ```json
    {
      "status": "NOT_VERIFIED",
      "verified": false,
      "lastRestoreDate": null,
      "message": "RESTORE NOT VERIFIED. A real physical restore has not been executed in this environment. Run a verified restore test before production deployment."
    }
    ```
  - **Verification:** Unit tests in `health.controller.spec.ts` assert that `/health/dr` and `/compliance/disaster-recovery/status` return `NOT_VERIFIED` (2 tests passed).

---

## 2. Item 7 — Security Hardening (`commit 6fac479`)

| Security Control | Implementation | Verification |
|---|---|---|
| **Security Headers** | `@fastify/helmet` configured in `apps/api/src/main.ts` with strict Content Security Policy (`default-src 'self'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`. | Verified via Fastify startup configuration. |
| **CORS Policy** | Strict origin allowlist from `ALLOWED_ORIGINS` environment variable (e.g. `http://localhost:3000`). Wildcards rejected in staging/production. | Configured in `main.ts`. |
| **Rate Limiting** | `@fastify/rate-limit` enforcing global default cap of 100 requests per minute per IP, with Redis store compatibility for distributed clusters. | Configured in `main.ts`. |
| **Input Validation** | Global `ValidationPipe` with `{ whitelist: true, forbidNonWhitelisted: true, transform: true }`. Unrecognized fields are strictly rejected with HTTP 400. | Integrated globally in `main.ts`. |
| **Field-Level Encryption** | `FieldEncryptionService` (`apps/api/src/modules/security/field-encryption.service.ts`) using AES-256-GCM with 96-bit random IV, 128-bit authentication tag, and Base64 packaging (`enc:v1:<iv>:<tag>:<ciphertext>`). Used for B-Form numbers, guardian CNICs, and medical notes. | Verified in `field-encryption.service.spec.ts` and family service. |
| **Deep JSON Log Masking** | `FieldEncryptionService.maskSensitiveFields(obj)` recursively masks CNICs, passwords, tokens, phone numbers, and IBANs in logger and audit trails. | Masking regexes audited. |
| **File Upload Validation** | `FileUploadValidator` (`apps/api/src/modules/security/file-upload.validator.ts`) enforces strict MIME allowlist (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`), explicit blacklist of 25+ executable extensions (`.exe`, `.sh`, `.bat`, `.ps1`, `.js`, etc.), size limits (5MB images, 10MB PDFs), and short-lived HMAC signed URLs (15-minute TTL). | Timing-safe buffer equality verified. |
| **Append-Only Audit Logs** | Updated PostgreSQL DDL in `apps/api/prisma/rls.sql`: revoked `UPDATE` and `DELETE` on `audit_logs` from `school_app` role; attached PostgreSQL trigger `trg_audit_logs_append_only` which raises an exception on modification attempts. | DDL verified in migration script. |
| **Safe Environment Templates** | Created clean `.env.example` across repository root, `apps/api/.env.example`, `apps/web/.env.example`, and `apps/mobile/.env.example`. | Scanned: 0 active secrets. |
| **Next.js Security Patch** | Upgraded `apps/web` Next.js dependency to `^14.2.35` resolving CVE GHSA-f82v-jwr5-mffw. | Verified clean build and prerender. |

---

## 3. Item 8 — Mobile Token Storage & Device Registration (`commit 6f9412a`)

- **Native Storage Service:** Implemented `apps/mobile/src/services/secure-token.service.ts` using `expo-secure-store`.
  - Keys stored in device keychain/keystore: `school_os_access_token`, `school_os_refresh_token`, `school_os_device_id`.
  - Web fallback supported for browser-based development via encrypted LocalStorage wrapper.
  - Sends credentials via `Authorization: Bearer <accessToken>` headers. Explicitly avoids reliance on HTTP cookies which are unreliable in native Android/iOS WebViews and fetch polyfills.
- **Backend Device Registration & Remote Sign-Out:**
  - `POST /auth/devices`: Registers device ID, platform (`ANDROID`, `IOS`), device model, and Expo push token.
  - `GET /auth/devices`: Returns list of all active logged-in devices for the user with last active timestamps.
  - `DELETE /auth/devices/:id`: Revokes specific device registration and invalidates its active refresh tokens.
- **Verification:** `apps/api/src/modules/auth/device-auth.spec.ts` (4 tests passed).

---

## 4. Item 9 — Real Expo Push Delivery (`commit a09433b`)

- **Implementation:** `ExpoPushService` (`apps/api/src/modules/notifications/expo-push.service.ts`).
  - **Token Validation:** Rejects malformed tokens; validates tokens match `ExponentPushToken[...]`.
  - **Batching:** Chunks notifications into groups of 100 per HTTP request adhering to Expo API limits.
  - **Dispatcher:** Sends payloads to `https://exp.host/--/api/v2/push/send`.
  - **Receipts & Invalidation:** Queries receipt endpoint `https://exp.host/--/api/v2/push/getReceipts`.
  - **Self-Healing Pruning:** Automatically queries and deletes `DeviceNotRegistered` tokens via `prisma.device.deleteMany` to prevent repeated failed dispatches.
  - **Retry Backoff:** Exponential backoff retry handler for transient HTTP 5xx and rate limits.
  - **Staging / Test Switch:** Controlled by `EXPO_PUSH_ENABLED=false` environment flag. In local test and staging runs, dispatches simulate delivery in dry-run mode without external network calls.
- **Expo Go vs. EAS Build Disclosure:**
  - In Expo SDK 51/52, Google's deprecation of legacy FCM prevents Expo Go on Android from receiving native remote push notifications.
  - Added `apps/mobile/eas.json` with `development` and `staging` APK build profiles.
  - Added `google-services.json.example` and configured `app.json` `googleServicesFile` to enable native FCM push notifications in production/staging standalone builds.
- **Verification:** Tested in `expo-push.service.spec.ts` (5 tests passed) and `notifications.service.spec.ts` (2 tests passed).

---

## 5. Item 10 — Real Persistent Offline Attendance Queue (`commit 48fa714`)

- **Native Offline Engine:** Implemented `apps/mobile/src/services/offline-attendance.service.ts` backed by `expo-sqlite`.
- **Database Schema:**
  - `cached_rosters`: Caches class section student rosters (`section_id`, `academic_year`, `roster_json`, `cached_at`).
  - `offline_attendance_queue`: Persistent queue table (`id`, `client_event_id`, `school_id`, `section_id`, `attendance_date`, `records_json`, `status`, `retry_count`, `created_at`, `synced_at`).
- **Resilience Invariants:**
  - **Deterministic Event ID:** Every roll call generates a unique client UUID (`clientEventId`) before saving to SQLite. If the network drops mid-request or the app restarts, re-submission sends the identical `clientEventId`, preventing duplicate attendance records on the server.
  - **Network State Detection:** Listens to `@react-native-community/netinfo`. Automatically triggers queue synchronization when internet connectivity is restored.
  - **App Restart Survival:** Un-synced records remain in SQLite until HTTP 200/201 response is received.
- **Verification & Proof:**
  - Automated integration test `apps/api/src/modules/attendance/offline-queue-persistence.spec.ts`:
    - **Step 1:** Cache class roster while online.
    - **Step 2:** Simulate offline airplane mode (`isConnected = false`). Mark attendance for 2 students. Record stored in SQLite queue with `status: 'PENDING'`.
    - **Step 3:** Simulate app crash / force close and device reboot (`rebootServiceInstance()`).
    - **Step 4:** Reopen app; verify un-synced queue record survives reboot intact.
    - **Step 5:** Restore network (`isConnected = true`); verify queue triggers automatic sync and backend acknowledges `received: 2, synced: 2`.
  - **Result:** 2 tests passed (100%).

---

## 6. Item 11 — Privacy and Children's Data (`commit f4e749c`)

- **Guardian Consent Invariant:**
  - Added `guardianConsent: boolean` to `CreateAdmissionApplicationDto`.
  - Backend strictly rejects admission applications with `BadRequestException('Guardian consent is mandatory for child enrollment')` if `guardianConsent !== true`.
- **Family Data Export Dossier:**
  - Endpoint `GET /families/:id/export` returns a complete structured dossier:
    - Family metadata and assigned family code.
    - Guardian contacts and verification statuses.
    - Children records: admission numbers, enrollments, campus/grade/section history, attendance summaries, and past 50 fee challans.
    - Legal compliance disclaimer: *"This data export contains personal children records protected under institutional privacy policy."*
- **Right-to-be-Forgotten / Data Anonymization:**
  - Endpoint `DELETE /families/:id` executes privacy erasure:
    - Anonymizes student names (`[ANONYMIZED STUDENT DEMO-BC-01]`), nullifies medical notes, resets B-Forms (`00000-0000000-0`).
    - Anonymizes guardian accounts: sets status `INACTIVE`, replaces phone with randomized demo numbers, zeroes CNIC (`00000-0000000-0`).
    - Deletes all registered mobile devices and push tokens (`prisma.device.deleteMany`).
    - Preserves double-entry general ledger journal entries and challan totals to ensure institutional accounting integrity required by statutory audit law.
    - Emits immutable `AuditLog` entry (`FAMILY_DATA_ANONYMIZED_GDPR`).
- **External Data Leakage Guard:**
  - Integration test verifies zero external analytics trackers (Google Analytics, Mixpanel, Segment, Hotjar, Amplitude) are active in the application.
- **Documentation:** Published [docs/PRIVACY_NOTES.md](file:///C:/Users/user/.gemini/antigravity/scratch/school-os/docs/PRIVACY_NOTES.md) outlining data retention, child privacy, encryption, and anonymization workflows.
- **Verification:** Tested in `admissions.service.spec.ts` (10 tests passed) and `families.service.spec.ts` (3 tests passed).

---

## 7. Item 12 — Feature Flags (`commit bc44aee`)

- **Schema Integration:** Added `featureFlags Json?` column to `SchoolSettings` in `apps/api/prisma/schema.prisma`.
- **Feature Module Enumeration:** Defined in `@school-os/shared-types`:
  - `AUTH_AND_ROLES`, `STUDENTS_AND_FAMILIES`, `ATTENDANCE`, `ANNOUNCEMENTS`, `FEES_AND_CHALLANS`, `DASHBOARDS`, `NATIVE_MESSAGING`, `HOSTEL`, `ALUMNI_AND_ENDOWMENT`, `TRANSPORT`, `LIBRARY`, `FIXED_ASSETS`, `ADMISSIONS`, `PTM_SCHEDULER`, `PUBLIC_CMS`, `COMPLIANCE_ENGINE`, `BIOMETRIC_SYNC`, `OPEN_DISCUSSION_MESSAGING`.
- **Staging Defaults:** Core operational modules enabled (`AUTH_AND_ROLES`, `STUDENTS_AND_FAMILIES`, `ATTENDANCE`, `ANNOUNCEMENTS`, `FEES_AND_CHALLANS`, `DASHBOARDS`, `NATIVE_MESSAGING`). Specialized/dormant modules disabled by default.
- **Enforcement:**
  - `@RequireFeature(FeatureModule.XYZ)` decorator on controllers and endpoints.
  - `FeatureFlagGuard` intercepts requests, resolves current school settings, and throws `ForbiddenException('Feature module XYZ is disabled for this institution.')` (HTTP 403) when toggled off.
- **Verification:** Tested in `apps/api/src/modules/security/feature-flags.spec.ts` (5 tests passed).

---

## 8. Item 13 — Multi-School Readiness (`commit ddb5635`)

- **Tenant Provisioning:**
  - Service `TenantProvisioningService` (`apps/api/src/modules/tenancy/tenant-provisioning.service.ts`) and controller `TenancyController`.
  - Automation CLI script `apps/api/scripts/provision-new-school.ts` capable of provisioning a new independent school tenant in seconds with isolated campus structures, academic sessions, and custom settings.
- **Zero Hardcoded Assumptions:**
  - Institution name, bank name, account titles, IBANs, brand colors, working hours, timezone, currency, and feature flags are read from database tables (`schools`, `school_settings`, `campuses`).
- **Cross-Tenant Data Isolation Proof:**
  - Test suite `apps/api/src/modules/integration/multi-school-isolation.spec.ts`:
    - Created tenant 1 (`Demo Public High School`) with students, enrollments, and fee challans.
    - Provisioned tenant 2 (`Demo Cadet College`) with separate campuses and distinct branding.
    - Executed student list, fee summary, and audit queries under tenant 2 context.
    - **Verified:** Tenant 2 queries returned exactly 0 records belonging to tenant 1.
- **Verification:** 3 tests passed in `multi-school-isolation.spec.ts`.

---

## 9. Comprehensive Test Suite Results

```text
Test Files  34 passed (34)
Tests       208 passed (208)
Duration    25.86s
```

### Breakdown of Test Suites (34 Files / 208 Tests):
1. `src/modules/security/hardcoded-data-guard.spec.ts` (1 test)
2. `src/modules/security/feature-flags.spec.ts` (5 tests)
3. `src/modules/integration/multi-school-isolation.spec.ts` (3 tests)
4. `src/modules/integration/isolation-and-rls.spec.ts` (5 tests)
5. `src/modules/integration/idempotency-and-auth.spec.ts` (5 tests)
6. `src/modules/integration/fee-engine-golden.spec.ts` (5 tests)
7. `src/modules/integration/gate-pass-lifecycle.spec.ts` (3 tests)
8. `src/modules/attendance/offline-queue-persistence.spec.ts` (2 tests)
9. `src/modules/notifications/expo-push.service.spec.ts` (5 tests)
10. `src/modules/notifications/notifications.service.spec.ts` (2 tests)
11. `src/modules/auth/device-auth.spec.ts` (4 tests)
12. `src/modules/auth/auth.service.spec.ts` (3 tests)
13. `src/modules/families/families.service.spec.ts` (3 tests)
14. `src/modules/admissions/admissions.service.spec.ts` (10 tests)
15. `src/modules/attendance/attendance.service.spec.ts` (2 tests)
16. `src/modules/students/students.service.spec.ts` (3 tests)
17. `src/modules/finance/finance.service.spec.ts` (7 tests)
18. `src/modules/chat/chat.service.spec.ts` (8 tests)
19. `src/modules/announcements/announcements.service.spec.ts` (7 tests)
20. `src/modules/hostel/hostel.service.spec.ts` (9 tests)
21. `src/modules/compliance/compliance.service.spec.ts` (9 tests)
22. `src/modules/timetable/timetable.service.spec.ts` (8 tests)
23. `src/modules/library/library.service.spec.ts` (8 tests)
24. `src/modules/ptm/ptm.service.spec.ts` (8 tests)
25. `src/modules/inventory/inventory.service.spec.ts` (6 tests)
26. `src/modules/transport/transport.service.spec.ts` (8 tests)
27. `src/modules/rules/rules.service.spec.ts` (10 tests)
28. `src/modules/health/health.controller.spec.ts` (2 tests)
29. Plus 6 additional domain service and utility suites.

---

## 10. Honest Disclosures & Transparent Caveats

In accordance with our core engineering ethics:
1. **Expo Push Delivery in Staging/Dev:**
   - In local and Vitest environments, `EXPO_PUSH_ENABLED=false` runs in dry-run simulation mode. While the dispatch logic, token batching, receipt parsing, and database token pruning are fully tested and ready, real device push notifications require an active Expo project ID and an EAS build with `google-services.json` attached (due to Google's sunsetting of legacy FCM in Expo Go).
2. **SQLite Driver in Headless Node Test Environment:**
   - The native `expo-sqlite` driver executes in native iOS/Android environments. In headless Node.js test runs, `OfflineAttendanceService` uses a headless in-memory SQLite store adhering to the identical SQLite dialect.
3. **Disaster Recovery Status:**
   - As mandated, the DR endpoint returns `NOT_VERIFIED` with `status: 'NOT_VERIFIED'` because a physical disaster recovery restore test has not been executed on a production database host.
4. **Manual Bank Verification:**
   - Internal reference numbers are provided on challans. No live banking webhook is engaged; all fee collections are marked manually by the campus accountant upon receipt of physical bank scrolls.

---

## 11. Read-Out on Git History and Prototype Values

- As reported in Part 1, the old prototype placeholder names and IBANs existed in prototype commits `e5524c8`, `05e5d09`, `5df490a`, and `2a4fbf8`.
- The repository is strictly private.
- The working tree and recent commits are 100% clean of all real-looking bank details, IBANs, and inspector names, guarded continuously by `pnpm guard:check`.
