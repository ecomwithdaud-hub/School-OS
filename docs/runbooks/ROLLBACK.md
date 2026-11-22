# Application & Database Rollback Runbook

**System:** School OS — Institutional Operations & SIS Platform  
**Classification:** Operational Runbook / P1 Release Incident Management  
**Target RTO:** $\le$ 15 minutes for application rollback | $\le$ 30 minutes for database restore  

---

## 1. Rollback Decision Matrix

Execute an immediate rollback if any of the following occur during or immediately following deployment:
1. `GET /api/v1/health/ready` or `/live` fails consecutively for $> 3$ minutes.
2. Error monitoring (Sentry / `/observability/alerts`) detects elevated 5xx error spikes ($> 2\%$ error rate).
3. Critical regression in fee billing, ledger postings, or attendance mark synchronization.
4. Database connection exhaustion or deadlock storms.

---

## 2. Scenario A: Application Code Rollback (Docker Compose / VPS)

If the database schema was not modified or the migration is backward-compatible:

```bash
cd /opt/school-os/app

# 1. Identify previous stable commit or tag
git log -n 5 --oneline
PREVIOUS_STABLE_COMMIT=$(git rev-parse HEAD~1)

# 2. Revert working tree to previous commit
git checkout "${PREVIOUS_STABLE_COMMIT}"

# 3. Rebuild and restart API & Worker containers
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build --no-deps api worker

# 4. Confirm health recovery
until curl -s http://localhost:4000/api/v1/health/ready | grep -q '"status":"ok"'; do
  echo "Waiting for previous API version to become ready..."
  sleep 2
done

echo ">>> Application rolled back successfully to ${PREVIOUS_STABLE_COMMIT} <<<"
```

---

## 3. Scenario B: Database Migration Rollback

If a migration introduced breaking schema changes or invalid constraints:

### Option B.1: Revert via Prisma Migration Down Script (If Non-Destructive)
If the migration only added tables, columns, or views:
```bash
# Apply inverse DDL manually or run specific rollback migration
docker run --rm \
  --network host \
  postgres:16-alpine psql "${DATABASE_URL}" -c "
    -- Example: Dropping non-essential added column
    ALTER TABLE students DROP COLUMN IF EXISTS temp_column;
  "
```

### Option B.2: Point-in-Time Recovery (PITR) to Pre-Deployment Snapshot
If data was altered or corrupted by destructive DDL:
```bash
# 1. Stop API to halt incoming writes
docker compose -f docker-compose.prod.yml stop api worker

# 2. Restore pre-deployment snapshot using the disaster recovery runbook
PRE_DEPLOY_BACKUP="/mnt/backups/pre_deploy_backup.sql.gz"

gunzip -c "${PRE_DEPLOY_BACKUP}" | docker run -i --rm --network host postgres:16-alpine psql "${DATABASE_URL}"

# 3. Verify ledger balance integrity
docker run --rm --network host postgres:16-alpine psql "${DATABASE_URL}" -c "
  SELECT sum(debit_paisa) - sum(credit_paisa) AS ledger_trial_balance FROM journal_lines;
"

# 4. Restart services on the previous stable code version
docker compose -f docker-compose.prod.yml up -d api worker
```

---

## 4. Scenario C: Web Portal Rollback (Vercel)

1. Open the **Vercel Dashboard** for `school-os-web`.
2. Navigate to the **Deployments** tab.
3. Locate the previous successful production deployment prior to the release.
4. Click the **...** menu on the right and select **Instant Rollback (Promote to Production)**.
5. Vercel automatically switches edge routing instantly ($< 5$ seconds) with zero DNS propagation latency.

---

## 5. Post-Rollback Review & Incident Actions
1. Confirm `/api/v1/health/ready` returns HTTP 200 with `"status":"ok"`.
2. Inspect `/api/v1/observability/alerts` to ensure no active alerts linger.
3. Save container logs: `docker compose logs --tail=1000 > /tmp/failed_deployment_logs.txt`.
4. Conduct an incident review before re-attempting deployment.
