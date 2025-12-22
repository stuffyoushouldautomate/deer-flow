# Railway Service Setup Guide

## Current Services
You have 2 services created:
- **Trade Backend** (offline)
- **Trade App Frontend** (offline)

## Step 1: Connect Services to GitHub Repository

### For "Trade Backend" Service:

1. Click on **Trade Backend** service
2. Go to **Settings** tab
3. Under **Source**, click **Connect Repo** (or **Change Source**)
4. Select: `stuffyoushouldautomate/deer-flow`
5. Set **Root Directory**: Leave empty (or `/`) - this is the root directory
6. Railway will use `railway.json` from root for configuration

### For "Trade App Frontend" Service:

1. Click on **Trade App Frontend** service
2. Go to **Settings** tab
3. Under **Source**, click **Connect Repo** (or **Change Source**)
4. Select: `stuffyoushouldautomate/deer-flow`
5. Set **Root Directory**: `web` - this tells Railway to use the `web/` directory
6. Railway will use `web/railway.json` for configuration

## Step 2: Create Rivet Service

You also need a Rivet service:

1. In Railway dashboard, click **New** → **GitHub Repo**
2. Select: `stuffyoushouldautomate/deer-flow`
3. Set **Root Directory**: `rivet-server`
4. Railway will use `rivet-server/railway.json` for configuration
5. Name it: **Trade Rivet** (or similar)

## Step 3: Create Postgres Service

1. Click **New** → **Database** → **Add PostgreSQL**
2. Railway will create it automatically
3. Note the service name (usually "Postgres")

## Step 4: Configure Environment Variables

After services are connected and deploying, add environment variables:

### Trade Backend Service Variables

Go to **Trade Backend** → **Variables** tab, add:

```bash
PORT=8000
DEBUG=False
APP_ENV=production

# LLM Configuration
BASIC_MODEL__platform=google_aistudio
BASIC_MODEL__model=gemini-2.5-flash
BASIC_MODEL__api_key=your_google_ai_api_key_here
# Get from: https://aistudio.google.com/app/apikey

# Search API
SEARCH_API=tavily
TAVILY_API_KEY=your_tavily_api_key_here
# Get from: https://app.tavily.com/home

# Rivet Integration (update after Rivet deploys)
ENABLE_RIVET=true
RIVET_SERVER_URL=https://your-rivet-service.up.railway.app

# Checkpointing
LANGGRAPH_CHECKPOINT_SAVER=true
```

**Link Postgres:**
- Click **+ Reference Variable**
- Service: **Postgres**
- Variable: `DATABASE_URL`
- Name: `LANGGRAPH_CHECKPOINT_DB_URL`

### Trade App Frontend Service Variables

Go to **Trade App Frontend** → **Variables** tab, add:

```bash
PORT=3000

# API URLs (update after services deploy)
NEXT_PUBLIC_API_URL=https://your-backend-service.up.railway.app/api
NEXT_PUBLIC_RIVET_URL=https://your-rivet-service.up.railway.app

# Build flags
SKIP_ENV_VALIDATION=1
SKIP_TYPE_CHECK=true
SKIP_LINT=true
```

### Trade Rivet Service Variables

Go to **Trade Rivet** → **Variables** tab, add:

```bash
PORT=6420
RIVET__NAMESPACE=trade
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD

# Frontend URL (update after Frontend deploys)
FRONTEND_URL=https://your-frontend-service.up.railway.app
```

**Link Postgres:**
- Click **+ Reference Variable**
- Service: **Postgres**
- Variable: `DATABASE_URL`
- Name: `RIVET__POSTGRES__URL`

## Step 5: Update URLs After Deployment

Once all services are deployed, get their public URLs from **Settings** → **Networking**:

1. **Backend URL**: Update in Frontend as `NEXT_PUBLIC_API_URL`
2. **Rivet URL**: Update in Backend as `RIVET_SERVER_URL` and in Frontend as `NEXT_PUBLIC_RIVET_URL`
3. **Frontend URL**: Update in Rivet as `FRONTEND_URL` and in Backend as `ALLOWED_ORIGINS`

## Quick Checklist

- [ ] Trade Backend connected to GitHub repo (root directory: `/`)
- [ ] Trade App Frontend connected to GitHub repo (root directory: `web`)
- [ ] Trade Rivet service created (root directory: `rivet-server`)
- [ ] Postgres service created
- [ ] All environment variables added
- [ ] Postgres linked to Backend and Rivet
- [ ] URLs updated after deployment

## Troubleshooting

**Service shows "offline":**
- Make sure GitHub repo is connected
- Check that root directory is correct
- Verify `railway.json` exists in the correct location

**Build fails:**
- Check build logs in Railway dashboard
- Verify environment variables are set
- For Frontend: Make sure `SKIP_ENV_VALIDATION=1` is set

**Services not deploying:**
- Check that GitHub repo is public or Railway has access
- Verify `railway.json` files are correct
- Check Railway build logs for errors

