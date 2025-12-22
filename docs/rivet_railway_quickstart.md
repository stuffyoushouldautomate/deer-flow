# Rivet Railway Quick Start

Quick setup guide for deploying Rivet on Railway with your existing Postgres database.

## Railway Setup

### 1. Create Rivet Service in Railway

1. Go to Railway dashboard
2. Create new service → Deploy from GitHub (or connect your repo)
3. Set root directory to `rivet-server/`
4. Railway will auto-detect Node.js and install dependencies

### 2. Link Postgres Service

1. In Railway, ensure you have a Postgres service running
2. In Rivet service settings, link the Postgres service
3. Railway will automatically inject `${{Postgres.DATABASE_URL}}`

### 3. Configure Environment Variables

In Railway Rivet service, add these environment variables:

```bash
PORT=6420
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD
RIVET__POSTGRES__URL=${{Postgres.DATABASE_URL}}
FRONTEND_URL=https://your-frontend-domain.com
```

**Important**: Railway automatically provides `${{Postgres.DATABASE_URL}}` when Postgres is linked. You don't need to set it manually.

### 4. Deploy

Railway will:
- Install dependencies (`npm install`)
- Build the TypeScript (`npm run build`)
- Start the server (`npm start`)
- Expose on public domain

## Backend Configuration

### Update `.env` file

Add these lines to your `.env` file:

```bash
# Rivet Integration (Railway)
ENABLE_RIVET=true
RIVET_SERVER_URL=https://your-rivet-service.up.railway.app
```

Replace `your-rivet-service.up.railway.app` with your actual Railway Rivet service URL (found in Railway dashboard).

## Frontend Configuration

### Update `web/.env.local`

```bash
NEXT_PUBLIC_RIVET_URL=https://your-rivet-service.up.railway.app
```

## Testing

### 1. Health Check

```bash
curl https://your-rivet-service.up.railway.app/health
```

Should return:
```json
{
  "status": "ok",
  "postgres": "configured",
  "timestamp": "2025-01-21T..."
}
```

### 2. Test Session Creation

```bash
curl -X POST https://your-rivet-service.up.railway.app/api/session/test-123 \
  -H "Content-Type: application/json" \
  -d '{"initialize": true, "topic": "Test research", "locale": "en-US"}'
```

## Railway Service URLs

Railway provides two types of URLs:

1. **Public URL**: `https://your-service.up.railway.app`
   - Use this for external access (frontend, Python backend)
   - Accessible from the internet

2. **Private URL**: `your-service.railway.internal`
   - Use this for service-to-service communication within Railway
   - Faster, no external routing

For Trade Pro integration:
- **Python Backend**: Use public URL (`RIVET_SERVER_URL`)
- **Frontend**: Use public URL (`NEXT_PUBLIC_RIVET_URL`)
- **Rivet → Postgres**: Railway handles this automatically via `${{Postgres.DATABASE_URL}}`

## Troubleshooting

### Rivet Can't Connect to Postgres

1. **Check Postgres is linked**: In Railway, ensure Postgres service is linked to Rivet service
2. **Verify environment variable**: Check that `RIVET__POSTGRES__URL` shows `${{Postgres.DATABASE_URL}}` in Railway
3. **Check Railway logs**: View logs in Railway dashboard for connection errors
4. **Test Postgres connection**: Verify Postgres service is running and accessible

### CORS Errors

1. **Update FRONTEND_URL**: Set `FRONTEND_URL` in Railway to your frontend domain
2. **Check allowed origins**: Verify your frontend URL is in the allowed origins list
3. **Check browser console**: Look for specific CORS error messages

### Service Not Starting

1. **Check build logs**: Railway shows build output - look for TypeScript errors
2. **Verify dependencies**: Ensure `package.json` has all required dependencies
3. **Check port**: Ensure `PORT` environment variable is set (Railway may override this)

## Production Checklist

- [ ] Rivet service deployed on Railway
- [ ] Postgres service linked to Rivet
- [ ] Environment variables configured
- [ ] Health check endpoint responding
- [ ] Backend `.env` updated with Rivet URL
- [ ] Frontend `.env.local` updated with Rivet URL
- [ ] CORS configured for production domain
- [ ] Tested session creation
- [ ] Tested state updates from Python backend
- [ ] Tested real-time connections from frontend

## Next Steps

1. Deploy Rivet to Railway
2. Get the public URL from Railway dashboard
3. Update backend `.env` with `RIVET_SERVER_URL`
4. Update frontend `.env.local` with `NEXT_PUBLIC_RIVET_URL`
5. Enable Rivet in backend: `ENABLE_RIVET=true`
6. Test the integration end-to-end

