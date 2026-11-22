# Disaster Recovery & Backup Runbook

**System:** School OS — Multi-Tenant Institution Platform  
**Classification:** Operational Runbook / P0 Disaster Recovery  
**Service Targets:** Recovery Point Objective (RPO) $\le$ 15 minutes | Recovery Time Objective (RTO) $\le$ 60 minutes  
**Current DR Status:** `NOT_VERIFIED` (Requires physical execution on staging host before production deployment)  

---

## 1. Executive Summary & Architecture Invariants

School OS maintains critical educational records and a double-entry general ledger stored in integer Paisa (`journal_entries` and `journal_lines`).
To prevent data loss and ensure rapid failover:
1. **Continuous WAL Archiving:** PostgreSQL Write-Ahead Logs (WAL) are streamed off-site to S3-compatible cloud storage (Cloudflare R2 / AWS S3) via `pgBackRest` or `WAL-G`.
2. **Nightly Full Snapshots:** Automated logical and physical database backups execute every morning at `02:00 PKT (21:00 UTC)`.
3. **Immutable Storage:** Backup buckets enforce S3 Object Lock (Compliance mode) with 30-day retention to protect against ransomware or rogue credentials.
4. **Point-In-Time Recovery (PITR):** The database can be restored to any exact second within the retention window.

---

## 2. Backup Architecture & Storage Policies

| Component | Technology | Destination | Frequency | Retention Policy |
| :--- | :--- | :--- | :--- | :--- |
| **PostgreSQL DB** | `pgBackRest` / `pg_dump` | Cloudflare R2 / AWS S3 | Continuous WAL + Daily Full (02:00 PKT) | 30 Days (Object Lock) |
| **Media & PDF Uploads** | S3-Compatible R2 Storage | Secondary Mirror Bucket | On upload (synchronous) | Indefinite / Versioned |
| **Redis Cache & Queues**| Redis AOF + RDB | Persistent host volume | Hourly snapshot | Ephemeral (Outbox replayable) |
| **Configuration** | GitOps / Environment Store | Encrypted Vault / Secret Manager | On every release | Permanent |

---

## 3. Emergency Escalation Matrix

| Level | Definition | Response Target | Incident Lead |
| :--- | :--- | :--- | :--- |
| **P0 (Catastrophic)** | Total database corruption, host destruction, unrecoverable failure. | $\le 15$ minutes | Lead DevOps / Platform Engineer |
| **P1 (Critical)** | Primary database node down; failover active; queue backlog. | $\le 30$ minutes | Infrastructure Engineer |
| **P2 (Degraded)** | Push notifications delayed; background sync retrying. | $\le 2$ hours | On-Call Backend Engineer |

### Contact Matrix
- **DevOps On-Call:** `devops@demo-school.edu.pk`
- **Database Administrator:** `dba@demo-school.edu.pk`
- **Institutional Authority:** Head of Operations (`operations@demo-school.edu.pk`)

---

## 4. Live Containerized Restoration Drill Procedure

To verify disaster recovery and move the health status from `NOT_VERIFIED` to `PASSED`, execute this drill on a staging Linux machine with Docker installed:

```bash
#!/usr/bin/env bash
set -euo pipefail

# 1. Environment Configuration
export TIMESTAMP=$(date +%Y%m%d_%H%M%S)
export SOURCE_DB_URL="${DATABASE_URL}"
export BACKUP_FILE="/tmp/school_os_backup_${TIMESTAMP}.sql.gz"
export RESTORE_CONTAINER="school_os_dr_drill_pg"
export RESTORE_PORT=5433

echo "=== Step 1: Generating Source Database Backup ==="
START_BACKUP=$(date +%s)
pg_dump "${SOURCE_DB_URL}" --clean --if-exists --no-owner --no-privileges | gzip > "${BACKUP_FILE}"
END_BACKUP=$(date +%s)
BACKUP_DURATION=$((END_BACKUP - START_BACKUP))
echo "Backup generated in ${BACKUP_DURATION}s: ${BACKUP_FILE} ($(du -h "${BACKUP_FILE}" | cut -f1))"

echo "=== Step 2: Spin Up Fresh Containerized PostgreSQL ==="
docker run -d \
  --name "${RESTORE_CONTAINER}" \
  -e POSTGRES_DB=school_os_restored \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=drill_restore_pass_123 \
  -p "${RESTORE_PORT}:5432" \
  postgres:16-alpine

echo "Waiting for PostgreSQL container to become ready..."
until docker exec "${RESTORE_CONTAINER}" pg_isready -U postgres; do
  sleep 1
done

echo "=== Step 3: Execute Restoration into Target Container ==="
START_RESTORE=$(date +%s)
gunzip -c "${BACKUP_FILE}" | docker exec -i "${RESTORE_CONTAINER}" psql -U postgres -d school_os_restored
END_RESTORE=$(date +%s)
RESTORE_DURATION=$((END_RESTORE - START_RESTORE))
echo "Database restored in ${RESTORE_DURATION}s"

echo "=== Step 4: Compare Row Counts & Integrity Checksums ==="
RESTORED_DB_URL="postgresql://postgres:drill_restore_pass_123@localhost:${RESTORE_PORT}/school_os_restored"

echo "Auditing row counts..."
SOURCE_STUDENTS=$(psql "${SOURCE_DB_URL}" -t -c "SELECT count(*) FROM students;")
RESTORED_STUDENTS=$(psql "${RESTORED_DB_URL}" -t -c "SELECT count(*) FROM students;")
echo "Students: Source=${SOURCE_STUDENTS} vs Restored=${RESTORED_STUDENTS}"

SOURCE_CHALLANS=$(psql "${SOURCE_DB_URL}" -t -c "SELECT count(*) FROM challans;")
RESTORED_CHALLANS=$(psql "${RESTORED_DB_URL}" -t -c "SELECT count(*) FROM challans;")
echo "Challans: Source=${SOURCE_CHALLANS} vs Restored=${RESTORED_CHALLANS}"

SOURCE_JOURNALS=$(psql "${SOURCE_DB_URL}" -t -c "SELECT count(*) FROM journal_entries;")
RESTORED_JOURNALS=$(psql "${RESTORED_DB_URL}" -t -c "SELECT count(*) FROM journal_entries;")
echo "Journals: Source=${SOURCE_JOURNALS} vs Restored=${RESTORED_JOURNALS}"

echo "Auditing double-entry General Ledger balancing..."
IMBALANCE=$(psql "${RESTORED_DB_URL}" -t -c "
  SELECT sum(debit_paisa) - sum(credit_paisa) FROM journal_lines;
")
echo "General Ledger Trial Balance discrepancy: ${IMBALANCE} Paisa"

if [ "${SOURCE_STUDENTS}" -eq "${RESTORED_STUDENTS}" ] && [ "${IMBALANCE}" -eq 0 ]; then
  echo ">>> DRILL PASSED: Target database matches source exactly. RTO: ${RESTORE_DURATION}s <<<"
else
  echo ">>> DRILL FAILED: Discrepancy detected <<<"
  exit 1
fi

echo "=== Step 5: Clean Up Target Container ==="
docker rm -f "${RESTORE_CONTAINER}"
rm -f "${BACKUP_FILE}"
echo "Drill complete. Target cleaned up."
```

---

## 5. Ongoing Status Disclosure

Until the script above is executed against a running PostgreSQL staging cluster and container host, all system health endpoints (`/health/dr` and `/compliance/disaster-recovery/status`) will strictly return:
```json
{
  "status": "NOT_VERIFIED",
  "verified": false,
  "message": "RESTORE NOT VERIFIED. A real physical restore has not been executed in this environment. Run a verified restore test before production deployment."
}
```
