# Rivet Railway Setup - Complete Guide

This guide covers deploying Rivet on Railway with your existing Postgres database for Trade Pro.

## Your Railway Configuration

### Rivet Service Environment Variables

Set these in Railway Rivet service settings:

```bash
PORT=6420
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD
RIVET__POSTGRES__URL=${{Postgres.DATABASE_URL}}
FRONTEND_URL=https://your-frontend-domain.com
```

**Important**: Railway automatically injects `${{Postgres.DATABASE_URL}}` when you link the Postgres service. You don't need to manually set the Postgres credentials.

### Postgres Service (Already Configured)

Your Postgres service has these variables (Railway manages these automatically):

```bash
DATABASE_URL="postgresql://postgres:YgpfwNJLfSHRorAMLnZFqqKzxLKMKoOo@${{RAILWAY_PRIVATE_DOMAIN}}:5432/railway"
POSTGRES_DB=railway
POSTGRES_USER=postgres
POSTGRES_PASSWORD=YgpfwNJLfSHRorAMLnZFqqKzxLKMKoOo
```

## Deployment Steps

### Step 1: Create Rivet Service in Railway

1. Go to Railway dashboard
2. **New Project** → **New Service** → **GitHub Repo**
3. Select your repository
4. Set **Root Directory** to: `rivet-server/`
5. Railway will auto-detect Node.js

### Step 2: Link Postgres Service

1. In Railway Rivet service settings
2. Go to **Variables** tab
3. Click **+ Reference Variable**
4. Select your Postgres service
5. Select `DATABASE_URL`
6. Railway will create: `RIVET__POSTGRES__URL=${{Postgres.DATABASE_URL}}`

### Step 3: Add Environment Variables

In Railway Rivet service, add:

```bash
PORT=6420
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD
FRONTEND_URL=https://your-frontend-domain.com
```

**Note**: `RIVET__POSTGRES__URL` is automatically set when you link Postgres.

### Step 4: Deploy

Railway will automatically:
1. Install dependencies (`npm install`)
2. Build TypeScript (`npm run build`)
3. Start server (`npm start`)
4. Expose on public domain

### Step 5: Get Public URL

After deployment, Railway provides a public URL like:
```
https://rivet-production.up.railway.app
```

Copy this URL for configuration.

## Backend Configuration

### Update `.env` file

Add these lines:

```bash
# Rivet Integration (Railway)
ENABLE_RIVET=true
RIVET_SERVER_URL=https://your-rivet-service.up.railway.app
```

Replace with your actual Railway Rivet service URL.

## Frontend Configuration

### Update `web/.env.local`

```bash
NEXT_PUBLIC_RIVET_URL=https://your-rivet-service.up.railway.app
```

## Testing Railway Deployment

### 1. Health Check

```bash
curl https://your-rivet-service.up.railway.app/health
```

Expected:
```json
{
  "status": "ok",
  "postgres": "configured",
  "timestamp": "2025-01-21T..."
}
```

### 2. Initialize Session

```bash
curl -X POST https://your-rivet-service.up.railway.app/api/session/test-123 \
  -H "Content-Type: application/json" \
  -d '{"initialize": true, "topic": "PSA 10 Charizard market analysis", "locale": "en-US"}'
```

### 3. Get Session State

```bash
curl https://your-rivet-service.up.railway.app/api/session/test-123
```

## Project Structure

```
rivet-server/
├── registry.ts          # Actor definitions
├── server.ts            # Hono server with Railway config
├── package.json         # Dependencies
├── tsconfig.json        # TypeScript config
├── railway.json         # Railway deployment config
└── README.md            # Rivet server docs
```

## Railway-Specific Features

### Automatic Postgres Connection

Railway handles Postgres connection automatically:
- No need to manually configure connection strings
- Railway injects `${{Postgres.DATABASE_URL}}` automatically
- Connection pooling handled by Rivet

### Public Domain

Railway provides:
- Automatic HTTPS
- Public domain (e.g., `your-service.up.railway.app`)
- Automatic DNS

### Environment Variables

Railway supports:
- Service-to-service references: `${{Service.VARIABLE}}`
- Automatic injection for linked services
- Secure variable storage

## Troubleshooting

### Issue: Rivet can't connect to Postgres

**Solution:**
1. Verify Postgres service is running in Railway
2. Check Postgres is linked to Rivet service
3. Verify `RIVET__POSTGRES__URL` shows `${{Postgres.DATABASE_URL}}`
4. Check Railway logs for connection errors

### Issue: CORS errors

**Solution:**
1. Set `FRONTEND_URL` in Railway to your frontend domain
2. Update `allowedOrigins` in `server.ts` if needed
3. Check browser console for specific CORS errors

### Issue: Service won't start

**Solution:**
1. Check Railway build logs for TypeScript errors
2. Verify all dependencies in `package.json`
3. Check `PORT` environment variable is set
4. Review Railway deployment logs

## Security Notes

1. **Admin Token**: Keep `RIVET__AUTH__ADMIN_TOKEN` secret
2. **HTTPS**: Railway provides automatic HTTPS
3. **CORS**: Configure allowed origins properly
4. **Postgres**: Railway handles connection security

## Next Steps

1. ✅ Deploy Rivet service to Railway
2. ✅ Get public URL from Railway dashboard
3. ✅ Update backend `.env` with `RIVET_SERVER_URL`
4. ✅ Update frontend `.env.local` with `NEXT_PUBLIC_RIVET_URL`
5. ✅ Set `ENABLE_RIVET=true` in backend `.env`
6. ✅ Test health check endpoint
7. ✅ Test session creation
8. ✅ Test integration with Python backend
9. ✅ Test real-time connections from frontend

## Files Created

- `rivet-server/registry.ts` - Actor definitions
- `rivet-server/server.ts` - Railway-configured server
- `rivet-server/package.json` - Dependencies
- `rivet-server/tsconfig.json` - TypeScript config
- `rivet-server/railway.json` - Railway deployment config
- `src/integrations/rivet_client.py` - Python client
- `docs/rivet_railway_setup.md` - Detailed setup guide
- `docs/rivet_railway_quickstart.md` - Quick start guide

All files are ready for Railway deployment!
