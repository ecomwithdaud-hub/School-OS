#!/usr/bin/env bash
# ==============================================================================
# School OS — Automated Database Backup Script
# Creates a compressed, consistent logical backup of the PostgreSQL database.
# ==============================================================================
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/var/backups/school-os}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/school_os_${NODE_ENV:-staging}_${TIMESTAMP}.sql.gz"

mkdir -p "${BACKUP_DIR}"

if [ -z "${DATABASE_URL:-}" ]; then
  echo "Error: DATABASE_URL environment variable is not set." >&2
  exit 1
fi

echo "[$(date -Iseconds)] Starting PostgreSQL database backup..."
START_TIME=$(date +%s)

pg_dump "${DATABASE_URL}" \
  --format=plain \
  --clean \
  --if-exists \
  --no-owner \
  --no-privileges \
  | gzip > "${BACKUP_FILE}"

END_TIME=$(date +%s)
DURATION=$((END_TIME - START_TIME))
SIZE=$(du -h "${BACKUP_FILE}" | cut -f1)

echo "[$(date -Iseconds)] Backup completed in ${DURATION}s."
echo "File: ${BACKUP_FILE} (${SIZE})"

# Retain only the last 30 daily backups locally
find "${BACKUP_DIR}" -name "school_os_*.sql.gz" -mtime +30 -delete
echo "[$(date -Iseconds)] Pruned backups older than 30 days."
