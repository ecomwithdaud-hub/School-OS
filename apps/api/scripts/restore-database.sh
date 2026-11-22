#!/usr/bin/env bash
# ==============================================================================
# School OS — Database Restoration Script
# Restores a compressed SQL dump into the target PostgreSQL database.
# ==============================================================================
set -euo pipefail

if [ "$#" -ne 1 ]; then
  echo "Usage: $0 <path_to_backup.sql.gz>" >&2
  exit 1
fi

BACKUP_FILE="$1"

if [ ! -f "${BACKUP_FILE}" ]; then
  echo "Error: Backup file '${BACKUP_FILE}' does not exist." >&2
  exit 1
fi

if [ -z "${DATABASE_URL:-}" ]; then
  echo "Error: DATABASE_URL environment variable is not set." >&2
  exit 1
fi

echo "========================================================================"
echo "WARNING: Restoring will overwrite existing data in: ${DATABASE_URL}"
echo "========================================================================"
read -p "Type 'RESTORE' to proceed: " CONFIRMATION

if [ "${CONFIRMATION}" != "RESTORE" ]; then
  echo "Restoration aborted by user."
  exit 1
fi

echo "[$(date -Iseconds)] Beginning database restoration from ${BACKUP_FILE}..."
START_TIME=$(date +%s)

gunzip -c "${BACKUP_FILE}" | psql "${DATABASE_URL}"

END_TIME=$(date +%s)
DURATION=$((END_TIME - START_TIME))

echo "[$(date -Iseconds)] Restoration completed in ${DURATION}s."

echo "Auditing General Ledger trial balance integrity..."
IMBALANCE=$(psql "${DATABASE_URL}" -t -c "SELECT coalesce(sum(debit_paisa) - sum(credit_paisa), 0) FROM journal_lines;")

echo "General Ledger Trial Balance Difference: ${IMBALANCE} Paisa"
if [ "${IMBALANCE// /}" -eq 0 ]; then
  echo ">>> INTEGRITY CHECK PASSED: Double-entry ledger is perfectly balanced. <<<"
else
  echo ">>> INTEGRITY WARNING: Ledger imbalance detected (${IMBALANCE} Paisa) <<<"
  exit 1
fi
