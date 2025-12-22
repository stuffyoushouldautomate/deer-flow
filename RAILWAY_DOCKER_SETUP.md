# Railway + Docker Setup Guide

This project supports **both Docker (local) and Railpack (Railway)** deployments.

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

## Railway Deployment (Railpack)

Railway will use **Railpack** builder (not Docker) because:

1. **`railway.json` files** explicitly specify `"builder": "RAILPACK"`
2. Railway respects the builder setting in `railway.json`
3. Railpack is Railway's modern build system (replaces deprecated NIXPACKS)
4. Dockerfiles are kept for local development only

### Important: Force Railpack in Railway

**Railway prioritizes Dockerfile over railway.json.** If Railway detects a Dockerfile, it will use Docker instead of Railpack.

### Solution: Set Builder Explicitly in Railway

1. Go to your Railway project dashboard
2. For each service (Backend, Frontend, Rivet):
   - Click on the service
   - Go to **Settings** tab
   - Scroll to **Build** section
   - Set **Builder** to **"Railpack"** (not "Docker")
   - Save changes
3. Redeploy the service

This explicitly tells Railway to use Railpack even if Dockerfiles exist.

### Alternative: Remove Dockerfiles Temporarily

If setting builder in dashboard doesn't work:
1. Temporarily rename Dockerfiles (e.g., `Dockerfile` → `Dockerfile.local`)
2. Deploy to Railway
3. Rename back for local development

But the recommended approach is to set the builder explicitly in Railway service settings.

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

