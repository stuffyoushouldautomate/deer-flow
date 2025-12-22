# Railway Redeploy Instructions

## Current Status
✅ Code pushed to GitHub: `stuffyoushouldautomate/deer-flow`
✅ Dockerfile cache mount issue fixed
✅ Railway project linked: Trade Automations

## Option 1: Auto-Deploy via GitHub (Recommended)

If you've already connected the GitHub repository to Railway:

1. **Railway will automatically detect the new push** and start building
2. Go to Railway Dashboard: https://railway.com/project/5692fd17-8c76-40da-b5a0-b97ebd610c0a
3. Check the "Deployments" tab to see build progress
4. All 3 services should rebuild automatically

## Option 2: Connect GitHub Repository (If Not Done Yet)

1. Go to Railway Dashboard: https://railway.com/project/5692fd17-8c76-40da-b5a0-b97ebd610c0a
2. Click **"New"** → **"GitHub Repo"**
3. Select: `stuffyoushouldautomate/deer-flow`
4. Railway will auto-detect 3 services:
   - **Backend** (from root `railway.json`)
   - **Web** (from `web/railway.json`)
   - **Rivet Server** (from `rivet-server/railway.json`)
5. Railway will automatically start building and deploying

## Option 3: Manual Redeploy via Dashboard

If services already exist:

1. Go to Railway Dashboard
2. For each service (Backend, Web, Rivet Server):
   - Click on the service
   - Go to **"Deployments"** tab
   - Click **"Redeploy"** button
   - Or click **"Settings"** → **"Redeploy"**

## Option 4: Trigger via Railway CLI

If services are already created, you can trigger redeploy:

```bash
# Link to project
railway link --project 5692fd17-8c76-40da-b5a0-b97ebd610c0a

# For each service directory, trigger deploy
cd /Users/dev/deer-flow && railway up
cd /Users/dev/deer-flow/web && railway up  
cd /Users/dev/deer-flow/rivet-server && railway up
```

## Verify Deployment

After deployment, check:

1. **Backend Health**: 
   ```bash
   curl https://your-backend-service.up.railway.app/api/config
   ```

2. **Frontend**: 
   ```bash
   curl https://your-frontend-service.up.railway.app
   ```

3. **Rivet Health**: 
   ```bash
   curl https://your-rivet-service.up.railway.app/health
   ```

## What Was Fixed

- ✅ Added `id=uv-cache` to Docker cache mounts
- ✅ Cache mount format now: `--mount=type=cache,id=uv-cache,target=/root/.cache/uv`
- ✅ This fixes Railway build error about cache mount format

## Next Steps

1. Connect GitHub repo if not already connected
2. Wait for Railway to auto-deploy (or manually trigger)
3. Check build logs for any errors
4. Verify all services are running
5. Test endpoints

