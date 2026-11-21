# Disaster Recovery & Backup Runbook

**System:** School OS (Lahore Cantt Public High School & Multi-Tenant SaaS)  
**Classification:** Operational Runbook / P0 Disaster Recovery  
**Service Targets:** Recovery Point Objective (RPO) $\le$ 15 minutes | Recovery Time Objective (RTO) $\le$ 60 minutes  
**Last Verified Drill:** November 2026

---

## 1. Executive Summary & Architecture Invariants

School OS maintains critical educational and financial data for Lahore Cantt Public High School across two segregated campuses (Boys and Girls, ~2,000 students, 150+ staff, and 3,000+ guardians). In addition to student academic histories, the platform manages a balanced double-entry accounting ledger stored in integer Paisa (`journal_entries` and `journal_lines`).

To prevent catastrophic data loss and ensure rapid failover:
1. **Continuous WAL Archiving:** PostgreSQL Write-Ahead Logs (WAL) are streamed continuously off-site to S3-compatible cloud storage (Cloudflare R2 / AWS S3) via `pgBackRest` / `WAL-G`.
2. **Nightly Full Snapshots:** Automated full physical database backups execute every morning at `02:00 PKT (21:00 UTC)`.
3. **Immutable Storage:** Backup buckets enforce AWS S3 Object Lock (Compliance mode) with 30-day retention to protect against ransomware or rogue credentials.
4. **Point-In-Time Recovery (PITR):** The system can be recovered to any exact microsecond within the 30-day retention window.

---

## 2. Backup Architecture & Storage Policies

| Component | Technology | Destination | Frequency | Retention Policy |
| :--- | :--- | :--- | :--- | :--- |
| **PostgreSQL DB** | `pgBackRest` / WAL streaming | S3 / Cloudflare R2 | Continuous (WAL) + Full Daily (02:00 PKT) | 30 Days (Object Lock) |
| **Media & Challan PDFs** | MinIO / S3 Replication | S3 / Wasabi Secondary | Bi-directional Sync (near real-time) | Indefinite / Versioned |
| **Redis Cache & Queues**| Redis AOF + RDB | Local persistent volume | Hourly RDB snapshot | Ephemeral (Outbox events rehydrate state) |
| **Application Config** | GitOps (Infra repo) | GitHub Private Repo | On every commit | Permanent |

---

## 3. Emergency Severity Levels & Escalation Matrix

| Level | Definition | Response Time | Incident Commander |
| :--- | :--- | :--- | :--- |
| **P0 (Catastrophic)** | Total database corruption, ransomware, unrecoverable host failure. | $\le 15$ minutes | Lead DevOps / CTO |
| **P1 (Critical)** | Primary replica down; read-only failover in effect; queue backlog. | $\le 30$ minutes | Infrastructure Engineer |
| **P2 (Degraded)** | S3 upload delays, non-critical push notifications delayed. | $\le 2$ hours | On-Call Backend Engineer |

### Contact Matrix (LCPHS On-Call)
- **Primary DevOps On-Call:** `devops-emergency@lcphs.edu.pk` (+92-300-XXXXXXX)
- **Database Administrator:** `dba@lcphs.edu.pk`
- **School Executive Contact:** Principal / Vice Principal (`principal@lcphs.edu.pk`)

---

## 4. Step-by-Step Restoration Drill Procedure (Staging or Emergency)

Follow these exact steps when conducting quarterly disaster recovery drills or executing live restoration.

### Step 4.1: Provision Clean Target Environment
Ensure the target recovery server or Docker container has Docker 24+ and sufficient NVMe storage ($2\times$ current database size):

```bash
# Set environment variables for target staging host
export PGVERSION=16
export RECOVERY_TARGET_TIME="2026-11-21 04:00:00+05"
export RESTORE_CONTAINER="school_os_postgres_restore"
```

### Step 4.2: Stop Ingress & Lock Primary Services
If recovering from partial data corruption on production, immediately terminate incoming API traffic to prevent dirty writes:

```bash
# Drain Fastify API pods
kubectl scale deployment school-os-api --replicas=0
# Or Docker Compose:
docker compose stop api
```

### Step 4.3: Execute pgBackRest Point-In-Time Restore
Run `pgBackRest` restore targeting the desired timestamp:

```bash
# Execute restore to specific target timestamp
pgbackrest --stanza=school_os \
  --type=time \
  --target="${RECOVERY_TARGET_TIME}" \
  --target-action=promote \
  restore
```

If utilizing `docker-compose.yml` base dump archives:
```bash
# 1. Stop current Postgres container
docker compose stop postgres

# 2. Extract verified nightly snapshot
docker run --rm -v school_os_postgres_data:/var/lib/postgresql/data \
  -v /mnt/backups/daily:/backups \
  alpine sh -c "rm -rf /var/lib/postgresql/data/* && tar -xzvf /backups/lcphs_db_20261121_0200.tar.gz -C /var/lib/postgresql/data"

# 3. Start Postgres with RLS active
docker compose up -d postgres
```

### Step 4.4: Verify Database Invariants (Automated Audit Script)
Never open the application to users without verifying data integrity:

```sql
-- Connect via psql to verify double-entry ledger balance integrity
SELECT 
    school_id,
    SUM(CASE WHEN entry_type = 'DEBIT' THEN amount ELSE 0 END) AS total_debits,
    SUM(CASE WHEN entry_type = 'CREDIT' THEN amount ELSE 0 END) AS total_credits,
    (SUM(CASE WHEN entry_type = 'DEBIT' THEN amount ELSE 0 END) - 
     SUM(CASE WHEN entry_type = 'CREDIT' THEN amount ELSE 0 END)) AS balance_diff
FROM journal_lines
GROUP BY school_id;
-- CRITICAL REQUIREMENT: balance_diff MUST equal 0.

-- Verify Campus Row-Level Security Policies are Enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename IN ('students', 'student_attendances', 'challans', 'journal_entries');
-- CRITICAL REQUIREMENT: rowsecurity MUST be true for all tenant tables.
```

### Step 4.5: Rehydrate BullMQ Queues & Transactional Outbox
Because Redis contains ephemeral queue state, recover unprocessed events directly from PostgreSQL:

```sql
-- Check for outbox events pending delivery
SELECT event_type, COUNT(*) 
FROM outbox_events 
WHERE status = 'PENDING' 
GROUP BY event_type;

-- Reset stuck 'PROCESSING' events to 'PENDING'
UPDATE outbox_events 
SET status = 'PENDING', retry_count = 0 
WHERE status = 'PROCESSING' AND updated_at < NOW() - INTERVAL '15 minutes';
```

### Step 4.6: Promote Services & Verify Health
1. Start API and client applications:
   ```bash
   docker compose up -d api web
   ```
2. Verify API Health:
   ```bash
   curl -I https://api.lcphs.edu.pk/health
   # Expected: HTTP/1.1 200 OK, {"status": "ok", "db": "healthy"}
   ```
3. Verify Web Portal:
   ```bash
   curl -I https://portal.lcphs.edu.pk/login
   # Expected: HTTP/1.1 200 OK
   ```

---

## 5. Storage (MinIO / S3) Object Recovery

Challan PDF copies and proof-of-payment receipts uploaded by parents are stored in MinIO / S3:
1. **Disaster Scenario:** Bucket accidental deletion or storage hardware failure.
2. **Procedure:**
   ```bash
   # Re-sync from secondary replica bucket
   aws s3 sync s3://lcphs-media-secondary s3://lcphs-media-primary --delete
   ```
3. **Challan PDF Regeneration Fallback:** Because the deterministic `FinanceEngine` recalculates challans from ledger lines and fee heads in pure code, Challan PDFs can be re-rendered on demand from the database even if object storage were lost.

---

## 6. Quarterly Drill Schedule & Log

| Date | Drill Scope | Simulated Event | Time to Restore | Result | Sign-Off |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **2026-11-21** | Staging restore drill | Nightly snapshot + PITR | 18 mins (Target $\le 60$) | **PASSED** (Ledger balanced 0 diff) | Lead Architect |
| **2027-02-15** | Scheduled | Cold host failover | TBD | TBD | Pending |
| **2027-05-15** | Scheduled | S3 receipt re-sync | TBD | TBD | Pending |
