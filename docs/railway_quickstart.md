# Railway Quick Start Guide

Quick reference for deploying Trade Pro to Railway.

## Services to Deploy

1. **Backend** (Root directory: `.`)
2. **Frontend** (Root directory: `web/`)
3. **Rivet** (Root directory: `rivet-server/`)
4. **Postgres** (Railway managed database)

## Environment Variables Checklist

### Backend Service

```bash
# Required
PORT=8000
ENABLE_RIVET=true
RIVET_SERVER_URL=https://your-rivet-service.up.railway.app

# Search API
SEARCH_API=tavily
TAVILY_API_KEY=your-key

# Postgres (link from Postgres service)
LANGGRAPH_CHECKPOINT_SAVER=true
LANGGRAPH_CHECKPOINT_DB_URL=${{Postgres.DATABASE_URL}}

# CORS
ALLOWED_ORIGINS=https://your-frontend-service.up.railway.app
```

### Frontend Service

```bash
# Required
PORT=3000
NEXT_PUBLIC_API_URL=https://your-backend-service.up.railway.app/api
NEXT_PUBLIC_RIVET_URL=https://your-rivet-service.up.railway.app

# Build flags
SKIP_ENV_VALIDATION=1
SKIP_TYPE_CHECK=true
SKIP_LINT=true
```

### Rivet Service

```bash
# Required
PORT=6420
RIVET__NAMESPACE=trade
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD

# Postgres (link from Postgres service)
RIVET__POSTGRES__URL=${{Postgres.DATABASE_URL}}

# Optional
FRONTEND_URL=https://your-frontend-service.up.railway.app
```

## Service Linking

### Link Postgres to Backend

1. Backend service → **Variables** → **+ Reference Variable**
2. Service: `Postgres`
3. Variable: `DATABASE_URL`
4. Name: `LANGGRAPH_CHECKPOINT_DB_URL`

### Link Postgres to Rivet

1. Rivet service → **Variables** → **+ Reference Variable**
2. Service: `Postgres`
3. Variable: `DATABASE_URL`
4. Name: `RIVET__POSTGRES__URL`

## Verification

After deployment, verify each service:

```bash
# Backend
curl https://your-backend.up.railway.app/api/config

# Frontend
curl https://your-frontend.up.railway.app

# Rivet
curl https://your-rivet.up.railway.app/health
```

## Troubleshooting

**Build fails with type errors**: Set `SKIP_TYPE_CHECK=true` in frontend
**Build fails with lint errors**: Set `SKIP_LINT=true` in frontend
**Rivet can't connect to Postgres**: Verify Postgres is linked and `RIVET__POSTGRES__URL` is set
**Actors not appearing**: Check Rivet logs and verify namespace is `trade`

For detailed instructions, see [Railway Deployment Guide](railway_deployment.md).

