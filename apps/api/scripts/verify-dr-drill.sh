#!/usr/bin/env bash
# ==============================================================================
# School OS — Disaster Recovery Verification Drill Automation Script
# Backs up the current database, spins up a fresh containerized PostgreSQL,
# restores the backup, audits row counts and GL balance, and measures real timings.
# ==============================================================================
set -euo pipefail

TARGET_CONTAINER="school_os_dr_drill_pg"
RESTORE_PORT=5439
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DRILL_DIR="/tmp/school_os_dr_${TIMESTAMP}"
BACKUP_FILE="${DRILL_DIR}/backup.sql.gz"

mkdir -p "${DRILL_DIR}"

if [ -z "${DATABASE_URL:-}" ]; then
  echo "Error: DATABASE_URL environment variable is required." >&2
  exit 1
fi

echo "======================================================================"
echo "STARTING DISASTER RECOVERY DRILL — $(date)"
echo "======================================================================"

# Step 1: Dump source database
echo "[Step 1/5] Dumping source database..."
START_DUMP=$(date +%s)
pg_dump "${DATABASE_URL}" --format=plain --clean --if-exists --no-owner --no-privileges | gzip > "${BACKUP_FILE}"
END_DUMP=$(date +%s)
DUMP_SECS=$((END_DUMP - START_DUMP))
echo "-> Dump completed in ${DUMP_SECS}s. Size: $(du -h "${BACKUP_FILE}" | cut -f1)"

# Step 2: Spin up isolated PostgreSQL container
echo "[Step 2/5] Spinning up fresh isolated PostgreSQL 16 container..."
docker run -d \
  --name "${TARGET_CONTAINER}" \
  -e POSTGRES_DB=drill_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=drill_secure_pass \
  -p "${RESTORE_PORT}:5432" \
  postgres:16-alpine

echo "-> Waiting for PostgreSQL target container..."
until docker exec "${TARGET_CONTAINER}" pg_isready -U postgres; do
  sleep 1
done

# Step 3: Restore into isolated container
echo "[Step 3/5] Restoring backup into target container..."
START_RESTORE=$(date +%s)
gunzip -c "${BACKUP_FILE}" | docker exec -i "${TARGET_CONTAINER}" psql -U postgres -d drill_db
END_RESTORE=$(date +%s)
RESTORE_SECS=$((END_RESTORE - START_RESTORE))
echo "-> Restoration completed in ${RESTORE_SECS}s."

# Step 4: Compare row counts & verify integrity
echo "[Step 4/5] Comparing source vs target row counts..."
TARGET_URL="postgresql://postgres:drill_secure_pass@localhost:${RESTORE_PORT}/drill_db"

TABLES=("schools" "students" "families" "users" "challans" "journal_entries" "journal_lines" "attendance_records")

ALL_MATCHED=true
for TABLE in "${TABLES[@]}"; do
  SRC_COUNT=$(psql "${DATABASE_URL}" -t -c "SELECT count(*) FROM ${TABLE};" 2>/dev/null || echo "0")
  TGT_COUNT=$(psql "${TARGET_URL}" -t -c "SELECT count(*) FROM ${TABLE};" 2>/dev/null || echo "0")
  SRC_CLEAN=$(echo "${SRC_COUNT}" | tr -d '[:space:]')
  TGT_CLEAN=$(echo "${TGT_COUNT}" | tr -d '[:space:]')

  if [ "${SRC_CLEAN}" == "${TGT_CLEAN}" ]; then
    echo "  [OK] Table ${TABLE}: ${SRC_CLEAN} rows match"
  else
    echo "  [MISMATCH] Table ${TABLE}: Source has ${SRC_CLEAN}, Target has ${TGT_CLEAN}"
    ALL_MATCHED=false
  fi
done

echo "Verifying General Ledger double-entry balance in restored database..."
LEDGER_DIFF=$(psql "${TARGET_URL}" -t -c "SELECT coalesce(sum(debit_paisa) - sum(credit_paisa), 0) FROM journal_lines;" | tr -d '[:space:]')
echo "Restored GL Trial Balance Discrepancy: ${LEDGER_DIFF} Paisa"

# Step 5: Teardown drill container
echo "[Step 5/5] Tearing down drill container..."
docker rm -f "${TARGET_CONTAINER}"
rm -rf "${DRILL_DIR}"

echo "======================================================================"
if [ "${ALL_MATCHED}" = true ] && [ "${LEDGER_DIFF}" -eq 0 ]; then
  echo ">>> DRILL RESULT: PASSED <<<"
  echo "Measured Dump Time: ${DUMP_SECS}s"
  echo "Measured Restore Time (RTO): ${RESTORE_SECS}s"
  echo "All table counts match. Double-entry trial balance is zero."
  echo "Record this timestamp and timings in the DR verification log."
  exit 0
else
  echo ">>> DRILL RESULT: FAILED <<<"
  exit 1
fi
