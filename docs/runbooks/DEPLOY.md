# Production & Staging Deployment Runbook

**System:** School OS — Institutional Operations & SIS Platform  
**Target Environments:** Single-Server VPS (Docker Compose + Caddy) & Hybrid (Vercel Frontend + VPS Backend)  
**Classification:** Standard Operating Procedure (SOP) / Release Engineering  

---

## 1. Prerequisites & Target Server Sizing

### Minimum Host Requirements (Staging & Production)
- **OS:** Ubuntu 22.04 LTS or 24.04 LTS x86_64 / arm64
- **Compute:** 4 vCPUs, 8 GB RAM, 80 GB NVMe SSD (Hetzner CPX31, DigitalOcean, or AWS t4g.xlarge)
- **Software Installed:**
  - Docker 24+ & Docker Compose v2 (`sudo apt install docker.io docker-compose-plugin`)
  - Git (`sudo apt install git`)
  - `curl`, `jq`, `gzip`
  - Ports open: 80 (HTTP), 443 (HTTPS), 22 (SSH)

---

## 2. Step-by-Step Deployment Procedure

### Step 2.1: Clone Repository & Create Release Directory
```bash
sudo mkdir -p /opt/school-os
sudo chown -R $USER:$USER /opt/school-os
cd /opt/school-os

git clone https://github.com/ecomwithdaud-hub/School-OS.git app
cd app
git checkout main
```

### Step 2.2: Configure Production Environment Secrets
Copy `.env.production.example` and provide verified production values:
```bash
cp .env.production.example .env.production

# Edit configuration with real production database, Redis, and cryptographic secrets
nano .env.production
```

Mandatory production variables to verify before proceeding:
- `DATABASE_URL`: Valid PostgreSQL connection string with SSL (`sslmode=require`).
- `REDIS_URL`: Authenticated Redis URL.
- `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`: Generated via `openssl rand -base64 48`.
- `FIELD_ENCRYPTION_KEY`: 32-byte hexadecimal key generated via `openssl rand -hex 32`.
- `ALLOWED_ORIGINS`: Comma-separated allowlist matching your production web domain.

### Step 2.3: Execute Database Schema Migrations & RLS Policies
```bash
# Export environment
export $(grep -v '^#' .env.production | xargs)

# 1. Apply Prisma migrations
docker run --rm \
  --network host \
  -v $(pwd)/apps/api:/workspace/apps/api \
  -e DATABASE_URL="${DATABASE_URL}" \
  node:20-alpine sh -c "cd /workspace/apps/api && npm install -g pnpm && pnpm install && pnpm prisma migrate deploy"

# 2. Apply PostgreSQL Row-Level Security (RLS) DDL and Triggers
# Note: Ensure school_app role exists on the database
docker run --rm \
  --network host \
  -v $(pwd)/apps/api/prisma/rls.sql:/rls.sql \
  postgres:16-alpine psql "${DATABASE_URL}" -f /rls.sql
```

### Step 2.4: Seed Initial Data (Staging vs. Production)
- **Staging:** Run `pnpm --filter @school-os/api prisma db seed` to populate demo campuses, teachers, students, and 21 standard role logins.
- **Production:** DO NOT run demo seed. Instead, use the tenant provisioning script to initialize the school institution:
```bash
# Run tenant provisioning CLI for the real school
docker run --rm \
  --network host \
  -v $(pwd):/workspace \
  -e DATABASE_URL="${DATABASE_URL}" \
  node:20-alpine sh -c "cd /workspace/apps/api && npx ts-node scripts/provision-new-school.ts 'Your School Name' 'SCH_CODE' 'admin_phone_number'"
```

### Step 2.5: Build & Launch Services via Docker Compose
```bash
# Build and start all services in detached mode
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build

# Verify running containers
docker compose -f docker-compose.prod.yml ps
```

### Step 2.6: Verify Health Probes
```bash
# Liveness probe
curl -f http://localhost:4000/api/v1/health/live | jq .

# Readiness probe (verifies database connectivity)
curl -f http://localhost:4000/api/v1/health/ready | jq .

# Startup probe
curl -f http://localhost:4000/api/v1/health/startup | jq .
```

---

## 3. Web Portal Deployment (Vercel)

If hosting the Next.js web application on Vercel:
1. Connect the GitHub repository to Vercel.
2. Set Root Directory to `apps/web`.
3. Framework Preset: `Next.js`.
4. Build Command: `pnpm run build`.
5. Configure Environment Variables:
   - `NEXT_PUBLIC_API_URL`: `https://api.your-domain.edu.pk/api/v1`
6. Deploy and assign production domain.
