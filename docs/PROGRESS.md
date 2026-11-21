# School OS — Engineering Progress & Context

## Active Phase
**PHASE 2: Engagement & Gate Operations — SPRINT 6 COMPLETE (Ready for Sprint 7: Gate Security & Visitor / Dismissal Passes)**

---

## Status Summary

### Done
- **Phase 0 & 1 Complete (Foundation & MVP):**
  - Monorepo, Postgres RLS, Argon2id auth, rotating JWTs, decoupled family SIS, dry-run CSV bulk import, 30-sec offline attendance with transactional outbox, integer Paisa double-entry finance, scope-guarded announcements, and DR backup/restore runbook.
- **Sprint 6: Native Moderated Messaging & Real-Time Communications (Zero-WhatsApp):**
  - **Shared Types & RBAC:** Added chat room, participant, message, and report models. Defined permissions `CHAT_ROOM_CREATE`, `CHAT_ROOM_VIEW`, `CHAT_MESSAGE_SEND`, and `CHAT_MODERATE` in `@school-os/shared-types` and assigned granular role matrices in `@school-os/rbac`.
  - **Database Models & RLS:** Added `ChatRoom`, `ChatParticipant`, `ChatMessage`, and `MessageReport` tables with PostgreSQL Row-Level Security policies enforcing school and campus boundary isolation.
  - **Backend Chat Engine (`@school-os/api`):**
    - `ChatService` supporting auto-provisioning of section class groups (`Boys Grade 9-A Official`, etc.).
    - Posting mode enforcement: in `TEACHERS_ONLY` mode, parent and student replies are strictly blocked to prevent spam and maintain authoritative broadcast integrity.
    - Mute and office-hours safeguards: blocks muted participants and detects out-of-hours messages in 1-on-1 direct channels.
    - Moderation controls: moderators can delete inappropriate messages (`[Message deleted by moderator]`), pin/unpin messages, and update channel post mode.
    - Content reporting: users can report abusive or commercial content for administrative action.
    - Zero-WhatsApp Privacy Invariant: parent and student phone numbers are never exposed in chat rosters or message streams.
  - **Web Portal Native Chat (`apps/web/src/app/chat/page.tsx`):**
    - Split-pane interface: channel list with campus chips, role badges, post mode tags, and unread counts.
    - Active stream with teacher badges, moderator delete/report action bars, pinned message banner, and responsive composer.
    - Role Preview switcher (Teacher/Mod vs Parent/Student vs Campus Admin) for real-time verification of `TEACHERS_ONLY` posting restrictions.
    - Operations hub updated on home page (`/`) linking to `/chat`.
  - **Mobile App Workspace (`apps/mobile/App.tsx`):**
    - Added bottom tab bar toggling between **30-Sec Attendance** and **Class Chat (Zero-WhatsApp)**.
    - Full mobile chat stream with post mode toggle, teacher badges, and role-enforced composer.
- **Quality Gates:**
  - Turborepo production build clean across all workspace projects (`pnpm run build`: 7/7 packages successful).
  - 36 automated unit tests passing across `@school-os/api` (26 tests), `@school-os/validation` (6 tests), and `@school-os/rbac` (4 tests).

---

## Next Steps (Sprint 7 Roadmap: Campus Gate & Visitor / Dismissal Passes)
1. **Gate Security Models & Schema:**
   - Implement `GatePass`, `VisitorLog`, and `AuthorizedPickup` verification records.
2. **Short-Lived Digital Passes:**
   - Single-use hashed QR codes generated from guardian mobile apps for student early dismissal or regular pickup.
3. **Gate Guard Workflow:**
   - Mobile Gate Mode for guards: scan pass, verify guardian photo/CNIC against authorized pickup registry, log timestamp, and record entry/exit.
4. **Security Escalation & Audit Trail:**
   - Rate-limiting pass verification attempts; flag expired or mismatched passes with real-time alerts to Campus Admin.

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
