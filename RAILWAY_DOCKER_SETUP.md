# Railway + Docker Setup Guide

This project supports **both Docker (local) and NIXPACKS (Railway)** deployments.

## Local Development (Docker)

Use Docker Compose for local development:

```bash
# Build and run with Docker
docker compose build
docker compose up
```

This uses:
- `Dockerfile` (backend)
- `web/Dockerfile` (frontend)

## Railway Deployment (NIXPACKS)

Railway will use **NIXPACKS** builder (not Docker) because:

1. **`railway.json` files** explicitly specify `"builder": "NIXPACKS"`
2. Railway respects the builder setting in `railway.json`
3. Dockerfiles are kept for local development only

### If Railway Still Uses Docker

If Railway detects Dockerfiles and tries to use Docker instead of NIXPACKS:

1. **Option 1: Set Builder in Railway Dashboard** (Recommended)
   - Go to your service in Railway
   - Settings → Build → Builder
   - Select **"NIXPACKS"** explicitly
   - Save and redeploy

2. **Option 2: Remove Dockerfiles from Root** (Temporary)
   - Railway prioritizes Dockerfile if found
   - You can temporarily rename them for Railway deployment
   - Keep them for local Docker usage

3. **Option 3: Use Service Settings**
   - In Railway service settings
   - Set `RAILWAY_DOCKERFILE_PATH` to empty or non-existent path
   - This forces Railway to use NIXPACKS

## Best Practice

**Recommended approach:**
- ✅ Keep Dockerfiles for local development
- ✅ Use `railway.json` with `"builder": "NIXPACKS"` for Railway
- ✅ Set builder explicitly in Railway service settings if needed
- ✅ Railway will use NIXPACKS as specified in `railway.json`

## File Structure

```
deer-flow/
├── Dockerfile              # For local Docker development
├── docker-compose.yml      # Local Docker Compose setup
├── railway.json            # Railway config (NIXPACKS)
├── web/
│   ├── Dockerfile          # For local Docker development
│   └── railway.json       # Railway config (NIXPACKS)
└── rivet-server/
    └── railway.json        # Railway config (NIXPACKS)
```

## Troubleshooting

**Railway using Docker instead of NIXPACKS:**
1. Check service settings → Builder is set to "NIXPACKS"
2. Verify `railway.json` has `"builder": "NIXPACKS"`
3. Try removing Dockerfile temporarily to test
4. Check Railway build logs for builder detection

**Local Docker not working:**
- Ensure Dockerfiles are named correctly
- Check `docker-compose.yml` references correct Dockerfile paths
- Verify Docker is installed and running

