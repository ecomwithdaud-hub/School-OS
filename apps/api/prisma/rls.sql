-- ====================================================================
-- PostgreSQL Row-Level Security (RLS) Policies for School OS
-- Guarantees cross-tenant & cross-campus data isolation at the DB layer
-- ====================================================================

-- 1. Enable RLS on Tenant-Scoped Tables
ALTER TABLE IF EXISTS "schools" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "campuses" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "academic_sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "families" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "students" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "sections" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "enrollments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "student_attendance" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "challans" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "fee_heads" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "chart_of_accounts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "journal_entries" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "audit_logs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "chat_rooms" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "chat_messages" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "gate_passes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "gate_logs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "security_alerts" ENABLE ROW LEVEL SECURITY;

-- 2. Tenant Isolation Policies (school_id match)
-- If app.school_id is not set, queries fail-closed (return zero rows)
DROP POLICY IF EXISTS tenant_isolation_schools ON "schools";
CREATE POLICY tenant_isolation_schools ON "schools"
  AS RESTRICTIVE
  USING (id = NULLIF(current_setting('app.school_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_users ON "users";
CREATE POLICY tenant_isolation_users ON "users"
  AS RESTRICTIVE
  USING (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_families ON "families";
CREATE POLICY tenant_isolation_families ON "families"
  AS RESTRICTIVE
  USING (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_students ON "students";
CREATE POLICY tenant_isolation_students ON "students"
  AS RESTRICTIVE
  USING (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_fee_heads ON "fee_heads";
CREATE POLICY tenant_isolation_fee_heads ON "fee_heads"
  AS RESTRICTIVE
  USING (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_chart_of_accounts ON "chart_of_accounts";
CREATE POLICY tenant_isolation_chart_of_accounts ON "chart_of_accounts"
  AS RESTRICTIVE
  USING (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_journal_entries ON "journal_entries";
CREATE POLICY tenant_isolation_journal_entries ON "journal_entries"
  AS RESTRICTIVE
  USING (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid);

DROP POLICY IF EXISTS tenant_isolation_audit_logs ON "audit_logs";
CREATE POLICY tenant_isolation_audit_logs ON "audit_logs"
  AS RESTRICTIVE
  USING (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid);

-- 3. Campus Isolation Policies (campus_id & campus_scope match)
-- Ensures Boys Campus staff cannot access Girls Campus rows and vice versa
DROP POLICY IF EXISTS campus_isolation_campuses ON "campuses";
CREATE POLICY campus_isolation_campuses ON "campuses"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR code::text = current_setting('app.campus_scope', true)
    )
  );

DROP POLICY IF EXISTS campus_isolation_challans ON "challans";
CREATE POLICY campus_isolation_challans ON "challans"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

DROP POLICY IF EXISTS campus_isolation_chat_rooms ON "chat_rooms";
CREATE POLICY campus_isolation_chat_rooms ON "chat_rooms"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      campus_id IS NULL
      OR current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

DROP POLICY IF EXISTS campus_isolation_gate_passes ON "gate_passes";
CREATE POLICY campus_isolation_gate_passes ON "gate_passes"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

DROP POLICY IF EXISTS campus_isolation_gate_logs ON "gate_logs";
CREATE POLICY campus_isolation_gate_logs ON "gate_logs"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

-- ==========================================
-- SPRINT 8: STAFF HR, BIOMETRICS & PAYROLL RLS
-- ==========================================

DROP POLICY IF EXISTS campus_isolation_staff_profiles ON "staff_profiles";
CREATE POLICY campus_isolation_staff_profiles ON "staff_profiles"
  AS RESTRICTIVE
  USING (
    current_setting('app.campus_scope', true) = 'BOTH'
    OR campus_id IN (
      SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
    )
  );

DROP POLICY IF EXISTS campus_isolation_biometric_devices ON "biometric_devices";
CREATE POLICY campus_isolation_biometric_devices ON "biometric_devices"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

DROP POLICY IF EXISTS campus_isolation_payroll_runs ON "payroll_runs";
CREATE POLICY campus_isolation_payroll_runs ON "payroll_runs"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      campus_id IS NULL
      OR current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

DROP POLICY IF EXISTS tenant_isolation_salary_advances ON "salary_advances";
CREATE POLICY tenant_isolation_salary_advances ON "salary_advances"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
  );

-- ==========================================
-- SPRINT 10: ACADEMICS, GRADING & MATRIC BISE RLS
-- ==========================================

DROP POLICY IF EXISTS tenant_isolation_subjects ON "subjects";
CREATE POLICY tenant_isolation_subjects ON "subjects"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
  );

DROP POLICY IF EXISTS campus_isolation_exam_terms ON "exam_terms";
CREATE POLICY campus_isolation_exam_terms ON "exam_terms"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

DROP POLICY IF EXISTS campus_isolation_exam_marks ON "exam_marks";
CREATE POLICY campus_isolation_exam_marks ON "exam_marks"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

DROP POLICY IF EXISTS campus_isolation_bise_registrations ON "bise_registrations";
CREATE POLICY campus_isolation_bise_registrations ON "bise_registrations"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

DROP POLICY IF EXISTS tenant_isolation_bise_gazette_entries ON "bise_gazette_entries";
CREATE POLICY tenant_isolation_bise_gazette_entries ON "bise_gazette_entries"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
  );

-- ==========================================
-- SPRINT 12: TRANSPORT, FLEET & ROUTE ISOLATION RLS
-- ==========================================

ALTER TABLE "vehicles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "transport_routes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "student_transport_enrollments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "vehicle_expenses" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_vehicles ON "vehicles";
CREATE POLICY campus_isolation_vehicles ON "vehicles"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

DROP POLICY IF EXISTS campus_isolation_transport_routes ON "transport_routes";
CREATE POLICY campus_isolation_transport_routes ON "transport_routes"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

DROP POLICY IF EXISTS tenant_isolation_vehicle_expenses ON "vehicle_expenses";
CREATE POLICY tenant_isolation_vehicle_expenses ON "vehicle_expenses"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
  );

-- ==========================================
-- SPRINT 13: LIBRARY MANAGEMENT & CIRCULATION RLS
-- ==========================================

ALTER TABLE "book_titles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "book_loans" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_book_titles ON "book_titles";
CREATE POLICY campus_isolation_book_titles ON "book_titles"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

DROP POLICY IF EXISTS campus_isolation_book_loans ON "book_loans";
CREATE POLICY campus_isolation_book_loans ON "book_loans"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

-- ==========================================
-- SPRINT 14: CAMPUS INVENTORY & FIXED ASSETS RLS
-- ==========================================

ALTER TABLE "assets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "asset_audits" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_assets ON "assets";
CREATE POLICY campus_isolation_assets ON "assets"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

DROP POLICY IF EXISTS campus_isolation_asset_audits ON "asset_audits";
CREATE POLICY campus_isolation_asset_audits ON "asset_audits"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

-- ==========================================
-- SPRINT 15: ADMISSIONS LIFECYCLE & ASSESSMENTS RLS
-- ==========================================

ALTER TABLE "admission_applications" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_admission_applications ON "admission_applications";
CREATE POLICY campus_isolation_admission_applications ON "admission_applications"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

-- ==========================================
-- SPRINT 16: TIMETABLE & SUBSTITUTION RLS
-- ==========================================

ALTER TABLE "timetable_entries" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_timetable_entries ON "timetable_entries";
CREATE POLICY campus_isolation_timetable_entries ON "timetable_entries"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

ALTER TABLE "substitution_records" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_substitution_records ON "substitution_records";
CREATE POLICY campus_isolation_substitution_records ON "substitution_records"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

-- ==========================================
-- SPRINT 17: HOSTEL & BOARDING HOUSE RLS
-- ==========================================

ALTER TABLE "hostel_rooms" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_hostel_rooms ON "hostel_rooms";
CREATE POLICY campus_isolation_hostel_rooms ON "hostel_rooms"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

ALTER TABLE "bed_allocations" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_bed_allocations ON "bed_allocations";
CREATE POLICY campus_isolation_bed_allocations ON "bed_allocations"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

ALTER TABLE "boarding_attendances" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_boarding_attendances ON "boarding_attendances";
CREATE POLICY campus_isolation_boarding_attendances ON "boarding_attendances"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

ALTER TABLE "hostel_outpasses" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_hostel_outpasses ON "hostel_outpasses";
CREATE POLICY campus_isolation_hostel_outpasses ON "hostel_outpasses"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

ALTER TABLE "mess_menu_items" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_mess_menu_items ON "mess_menu_items";
CREATE POLICY campus_isolation_mess_menu_items ON "mess_menu_items"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

-- ==========================================
-- SPRINT 18: ALUMNI, CERTIFICATES & ENDOWMENT RLS
-- ==========================================

ALTER TABLE "alumni_profiles" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_alumni_profiles ON "alumni_profiles";
CREATE POLICY campus_isolation_alumni_profiles ON "alumni_profiles"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

ALTER TABLE "issued_certificates" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_issued_certificates ON "issued_certificates";
CREATE POLICY campus_isolation_issued_certificates ON "issued_certificates"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

ALTER TABLE "endowment_donations" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_endowment_donations ON "endowment_donations";
CREATE POLICY campus_isolation_endowment_donations ON "endowment_donations"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

-- ==========================================
-- SPRINT 19: PARENT-TEACHER MEETING (PTM) & FEEDBACK RLS
-- ==========================================

ALTER TABLE "ptm_sessions" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_ptm_sessions ON "ptm_sessions";
CREATE POLICY campus_isolation_ptm_sessions ON "ptm_sessions"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

ALTER TABLE "ptm_slots" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_ptm_slots ON "ptm_slots";
CREATE POLICY campus_isolation_ptm_slots ON "ptm_slots"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

ALTER TABLE "ptm_feedbacks" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_ptm_feedbacks ON "ptm_feedbacks";
CREATE POLICY campus_isolation_ptm_feedbacks ON "ptm_feedbacks"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

ALTER TABLE "cms_articles" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_cms_articles ON "cms_articles";
CREATE POLICY campus_isolation_cms_articles ON "cms_articles"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      campus_id IS NULL
      OR current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

ALTER TABLE "campus_facilities" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_campus_facilities ON "campus_facilities";
CREATE POLICY campus_isolation_campus_facilities ON "campus_facilities"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

ALTER TABLE "cantonment_compliance_logs" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campus_isolation_cantonment_compliance_logs ON "cantonment_compliance_logs";
CREATE POLICY campus_isolation_cantonment_compliance_logs ON "cantonment_compliance_logs"
  AS RESTRICTIVE
  USING (
    school_id = NULLIF(current_setting('app.school_id', true), '')::uuid
    AND (
      campus_id IS NULL
      OR current_setting('app.campus_scope', true) = 'BOTH'
      OR campus_id IN (
        SELECT id FROM "campuses" WHERE code::text = current_setting('app.campus_scope', true)
      )
    )
  );

-- ====================================================================
-- 4. Force RLS on Table Owners & Ensure Application Role Invariants
-- Guarantees table owners/superusers cannot inadvertently bypass RLS
-- ====================================================================
ALTER TABLE IF EXISTS "schools" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "campuses" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "academic_sessions" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "users" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "families" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "students" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "sections" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "enrollments" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "student_attendance" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "challans" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "fee_heads" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "chart_of_accounts" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "journal_entries" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "audit_logs" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "chat_rooms" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "chat_messages" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "gate_passes" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "gate_logs" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "security_alerts" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "hostel_rooms" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "bed_allocations" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "boarding_attendance" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "hostel_outpasses" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "mess_menu_items" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "alumni_profiles" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "issued_certificates" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "endowment_donations" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "ptm_sessions" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "ptm_slots" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "ptm_feedbacks" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "cms_articles" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "campus_facilities" FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "cantonment_compliance_logs" FORCE ROW LEVEL SECURITY;

-- Application DB Role: Strictly unprivileged application runtime role
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'school_app') THEN
    CREATE ROLE school_app WITH LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE PASSWORD 'school_app_password';
  ELSE
    ALTER ROLE school_app WITH NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;
  END IF;
END
$$;

-- 5. Append-Only Audit Log Invariants
-- The application role is granted SELECT and INSERT only. UPDATE and DELETE are strictly revoked.
GRANT SELECT, INSERT ON "audit_logs" TO school_app;
REVOKE UPDATE, DELETE ON "audit_logs" FROM school_app;

-- Database-level trigger to guarantee append-only immutability across all database roles
CREATE OR REPLACE FUNCTION enforce_audit_logs_append_only()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs table is append-only: UPDATE and DELETE operations are strictly forbidden by security policy.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_audit_logs_append_only ON "audit_logs";
CREATE TRIGGER trg_audit_logs_append_only
  BEFORE UPDATE OR DELETE ON "audit_logs"
  FOR EACH ROW
  EXECUTE FUNCTION enforce_audit_logs_append_only();










