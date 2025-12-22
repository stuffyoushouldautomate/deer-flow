# 🚀 Deploy Trade Pro to Railway - One-Click Setup

This guide will help you deploy all services (Backend, Frontend, Rivet, Postgres) to Railway in one go.

## How Railway Auto-Detection Works

Railway automatically detects services when you connect a GitHub repository. It looks for `railway.json` files in your repo:

- **Root `railway.json`** → Backend service
- **`web/railway.json`** → Frontend service  
- **`rivet-server/railway.json`** → Rivet service

Railway will create all detected services automatically! 🎉

## Step-by-Step Deployment

### 1. Connect Repository to Railway

1. Go to [Railway Dashboard](https://railway.app)
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose: `stuffyoushouldautomate/deer-flow`
5. Railway will automatically detect and create 3 services:
   - ✅ Backend (Python FastAPI)
   - ✅ Frontend (Next.js)
   - ✅ Rivet (Node.js/TypeScript)

### 2. Add Postgres Database

1. In Railway dashboard, click **"New"** → **"Database"** → **"Add PostgreSQL"**
2. Railway creates it automatically
3. Note the service name (usually "Postgres")

### 3. Configure Environment Variables

Railway's **service reference syntax** (`${{service.VARIABLE}}`) allows services to automatically discover each other. No manual URL updates needed!

#### Backend Service Variables

Go to **Backend** → **Variables** → **Raw Editor**, paste:

```bash
PORT=8000
DEBUG=False
APP_ENV=production

# LLM Configuration
BASIC_MODEL__platform=google_aistudio
BASIC_MODEL__model=gemini-2.5-flash
BASIC_MODEL__api_key=YOUR_GOOGLE_AI_API_KEY

# Search API
SEARCH_API=tavily
TAVILY_API_KEY=YOUR_TAVILY_API_KEY

# Rivet Integration (auto-discovers Rivet service)
ENABLE_RIVET=true
RIVET_SERVER_URL=https://${{rivet.RAILWAY_PUBLIC_DOMAIN}}

# CORS (auto-discovers Frontend service)
ALLOWED_ORIGINS=https://${{frontend.RAILWAY_PUBLIC_DOMAIN}}

# Checkpointing
LANGGRAPH_CHECKPOINT_SAVER=true
```

**Link Postgres:**
- Click **"+ Reference Variable"**
- Service: **Postgres**
- Variable: `DATABASE_URL`
- Name: `LANGGRAPH_CHECKPOINT_DB_URL`

#### Frontend Service Variables

Go to **Frontend** → **Variables** → **Raw Editor**, paste:

```bash
PORT=3000
SKIP_ENV_VALIDATION=1
SKIP_TYPE_CHECK=true
SKIP_LINT=true

# API URLs (auto-discovers other services)
NEXT_PUBLIC_API_URL=https://${{backend.RAILWAY_PUBLIC_DOMAIN}}/api
NEXT_PUBLIC_RIVET_URL=https://${{rivet.RAILWAY_PUBLIC_DOMAIN}}
```

#### Rivet Service Variables

Go to **Rivet** → **Variables** → **Raw Editor**, paste:

```bash
PORT=6420
RIVET__NAMESPACE=trade
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD

# Frontend URL (auto-discovers Frontend service)
FRONTEND_URL=https://${{frontend.RAILWAY_PUBLIC_DOMAIN}}
```

**Link Postgres:**
- Click **"+ Reference Variable"**
- Service: **Postgres**
- Variable: `DATABASE_URL`
- Name: `RIVET__POSTGRES__URL`

### 4. Deploy!

Railway will automatically:
- ✅ Build all services
- ✅ Deploy all services
- ✅ Resolve service references automatically
- ✅ Create public URLs for each service

## 🎯 Railway Service Reference Syntax

Railway's template syntax allows services to automatically reference each other:

```bash
# Reference another service's public domain
NEXT_PUBLIC_API_URL=https://${{backend.RAILWAY_PUBLIC_DOMAIN}}/api

# Reference a database connection
DATABASE_URL=${{Postgres.DATABASE_URL}}

# Reference another service's private domain (internal)
INTERNAL_URL=http://${{backend.RAILWAY_PRIVATE_DOMAIN}}
```

**Benefits:**
- ✅ No manual URL updates needed
- ✅ Services automatically discover each other
- ✅ Works across environments (staging, production)
- ✅ Updates automatically when services redeploy

## ✅ Verification

After deployment, test each service:

```bash
# Backend
curl https://your-backend.up.railway.app/api/config

# Frontend  
open https://your-frontend.up.railway.app

# Rivet
curl https://your-rivet.up.railway.app/health
```

## 🔧 Service Configuration Files

All services are configured via `railway.json` files:

- **`railway.json`** (root) - Backend service
- **`web/railway.json`** - Frontend service
- **`rivet-server/railway.json`** - Rivet service

These files tell Railway:
- Which builder to use (NIXPACKS)
- Build commands
- Start commands
- Restart policies

## 🐛 Troubleshooting

### Services Not Detected

If Railway doesn't auto-detect services:
1. Check that `railway.json` files exist in correct locations
2. Verify GitHub repo is connected
3. Try manually creating services and setting root directories:
   - Backend: `/` (root)
   - Frontend: `web/`
   - Rivet: `rivet-server/`

### Service References Not Working

If `${{service.VARIABLE}}` syntax doesn't work:
1. Ensure service names match exactly (case-sensitive)
2. Check that services are deployed
3. Use manual URLs as fallback:
   ```bash
   NEXT_PUBLIC_API_URL=https://your-backend-service.up.railway.app/api
   ```

### Build Failures

- **Backend**: Check Python 3.12+ is available, `uv` is installed
- **Frontend**: Check Node.js 22+ is available, `pnpm` is installed  
- **Rivet**: Check Node.js is available, TypeScript builds successfully

## 📚 Next Steps

- Add custom domains in Railway dashboard
- Set up monitoring and alerts
- Configure auto-scaling
- Set up staging environment

## 🎉 That's It!

Railway handles the rest automatically. Your services will:
- Auto-deploy on every push to GitHub
- Scale automatically based on traffic
- Restart on failures
- Update service references automatically

