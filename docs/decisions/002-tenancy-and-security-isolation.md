# 002. Tenancy, Campus Isolation, and Family Linkage Model

- **Status:** Accepted
- **Date:** 2026-11-21
- **Deciders:** Daud Lashari (Zepra Tech), Lead Systems Architect

## Context
Lahore Cantt Public High School operates two separate physical campuses: Boys Campus and Girls Campus.
Staff (Teachers, Campus Admins, Gate Guards, Ayahs) must be strictly confined to their assigned campus. A teacher at the Boys Campus must never be able to read or mutate attendance or records of students in the Girls Campus.
Conversely, families frequently have sons enrolled in the Boys Campus and daughters in the Girls Campus. Parents require a unified view across both campuses under a single authenticated account.

Earlier designs (v1) attempted to anchor sibling relationships to `father_cnic`. This fails in single-mother households, legal guardianships, or cases where parents lack a National Identity Card.

## Decision
1. **Decoupled Family Entity:**
   - Introduced a dedicated `families` table.
   - Both `students` and `guardians` link to `family_id`.
   - `student_guardians` provides a many-to-many relationship with explicit granular permissions (`can_pickup`, `can_view_fees`, `is_primary`).
   - Cross-campus sibling discounts and unified parent dashboards operate via `family_id` without requiring shared CNICs.

2. **Dual-Layer Multi-Tenancy & Campus Scoping:**
   - **Database Layer (RLS):** Every tenant table carries `school_id NOT NULL`. Campus-specific tables also carry `campus_id NOT NULL`.
   - PostgreSQL Row-Level Security (RLS) is enabled on all tenant tables. Every database transaction sets session context:
     ```sql
     SET LOCAL app.school_id = '...';
     SET LOCAL app.campus_scope = 'BOYS' | 'GIRLS' | 'BOTH';
     ```
   - Normal application database roles do not have `BYPASSRLS`. If context is missing, queries fail-closed.
   - **Application Layer:** NestJS guards and interceptors inject tenancy and campus constraints on all ORM queries and reject cross-campus requests before reaching the database.

3. **Mandatory CI Leakage Testing:**
   - Every domain module must include automated negative tests demonstrating that a Boys Campus user receives a 403 / 404 / empty result when attempting to access Girls Campus resources, and that cross-school leakage is completely blocked.

## Consequences
- Guaranteed regulatory and privacy compliance for minors.
- Robust cross-campus sibling management without fragile identity assumptions.
- Zero risk of cross-campus data leakage even in the event of an application logic flaw.
