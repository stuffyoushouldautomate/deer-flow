# Railway One-Click Deployment Guide

This guide will help you deploy Trade Pro (DeerFlow) to Railway with all services in one click.

## 🚀 Quick Deploy (One-Click)

### Option 1: Deploy from GitHub Template (Recommended)

1. **Fork or Clone the Repository**
   - Go to: `https://github.com/stuffyoushouldautomate/deer-flow`
   - Fork the repository to your GitHub account

2. **Deploy to Railway**
   - Go to [Railway](https://railway.app)
   - Click **"New Project"**
   - Select **"Deploy from GitHub repo"**
   - Choose your repository: `stuffyoushouldautomate/deer-flow`
   - Railway will automatically detect all services from `railway.json` files

3. **Railway Auto-Detection**
   Railway will automatically create these services:
   - ✅ **Backend** (from root `railway.json`)
   - ✅ **Frontend** (from `web/railway.json`)
   - ✅ **Rivet Server** (from `rivet-server/railway.json`)

4. **Add Postgres Database**
   - In Railway dashboard, click **"New"** → **"Database"** → **"Add PostgreSQL"**
   - Railway will create it automatically

5. **Configure Environment Variables**
   See the sections below for each service.

## 📋 Service Configuration

### Step 1: Postgres Database

Railway creates this automatically. No configuration needed.

**Note the service name** (usually "Postgres") - you'll reference it when linking to other services.

### Step 2: Backend Service

Go to **Backend** service → **Variables** tab, add:

```bash
# Server Configuration
PORT=8000
DEBUG=False
APP_ENV=production

# LLM Configuration (Google AI Studio - recommended)
BASIC_MODEL__platform=google_aistudio
BASIC_MODEL__model=gemini-2.5-flash
BASIC_MODEL__api_key=YOUR_GOOGLE_AI_API_KEY
# Get from: https://aistudio.google.com/app/apikey

# Search API
SEARCH_API=tavily
TAVILY_API_KEY=YOUR_TAVILY_API_KEY
# Get from: https://app.tavily.com/home

# Rivet Integration (uses Railway service reference - auto-updates)
ENABLE_RIVET=true
RIVET_SERVER_URL=https://${{rivet.RAILWAY_PUBLIC_DOMAIN}}
# Railway automatically resolves this to the Rivet service URL

# CORS (uses Railway service reference - auto-updates)
ALLOWED_ORIGINS=https://${{frontend.RAILWAY_PUBLIC_DOMAIN}}
# Railway automatically resolves this to the Frontend service URL

# Checkpointing (link Postgres)
LANGGRAPH_CHECKPOINT_SAVER=true
```

**Link Postgres:**
- Click **"+ Reference Variable"**
- Service: **Postgres**
- Variable: `DATABASE_URL`
- Name: `LANGGRAPH_CHECKPOINT_DB_URL`

### Step 3: Frontend Service

Go to **Frontend** service → **Variables** tab, add:

```bash
# Server Configuration
PORT=3000

# API URLs (update after services deploy)
NEXT_PUBLIC_API_URL=https://${{backend.RAILWAY_PUBLIC_DOMAIN}}/api
NEXT_PUBLIC_RIVET_URL=https://${{rivet.RAILWAY_PUBLIC_DOMAIN}}

# Build Optimization
SKIP_ENV_VALIDATION=1
SKIP_TYPE_CHECK=true
SKIP_LINT=true
```

**Note:** Railway's template syntax `${{service.RAILWAY_PUBLIC_DOMAIN}}` automatically references other services' URLs.

### Step 4: Rivet Service

Go to **Rivet** service → **Variables** tab, add:

```bash
# Server Configuration
PORT=6420
RIVET__NAMESPACE=trade
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD

# Frontend URL (update after Frontend deploys)
FRONTEND_URL=https://${{frontend.RAILWAY_PUBLIC_DOMAIN}}
# Or manually: https://your-frontend-service.up.railway.app
```

**Link Postgres:**
- Click **"+ Reference Variable"**
- Service: **Postgres**
- Variable: `DATABASE_URL`
- Name: `RIVET__POSTGRES__URL`

## 🔄 Deployment Flow

1. **Railway auto-detects services** from `railway.json` files
2. **Services build and deploy** automatically
3. **Get service URLs** from Railway dashboard (Settings → Networking)
4. **Update environment variables** with actual URLs (or use Railway's template syntax)
5. **Redeploy services** if needed (Railway auto-redeploys on variable changes)

## 🎯 Railway Template Syntax

Railway supports referencing other services using template syntax:

```bash
# Reference another service's public domain
NEXT_PUBLIC_API_URL=https://${{backend.RAILWAY_PUBLIC_DOMAIN}}/api

# Reference another service's private domain (internal)
INTERNAL_API_URL=http://${{backend.RAILWAY_PRIVATE_DOMAIN}}/api

# Reference a database connection
DATABASE_URL=${{Postgres.DATABASE_URL}}
```

This allows services to automatically discover each other without manual URL updates.

## ✅ Verification Checklist

After deployment, verify each service:

- [ ] **Backend**: `curl https://your-backend.up.railway.app/api/config`
- [ ] **Frontend**: Visit `https://your-frontend.up.railway.app`
- [ ] **Rivet**: `curl https://your-rivet.up.railway.app/health`
- [ ] **Postgres**: Linked to Backend and Rivet services

## 🐛 Troubleshooting

### Services Not Detecting Each Other

If services can't find each other:
1. Check that all services are deployed
2. Use Railway's template syntax: `${{service.RAILWAY_PUBLIC_DOMAIN}}`
3. Or manually set URLs after getting them from Railway dashboard

### Build Failures

- **Backend**: Check Python version (3.12+), ensure `uv` is available
- **Frontend**: Check Node.js version (22+), ensure `pnpm` is installed
- **Rivet**: Check Node.js version, ensure TypeScript builds successfully

### Environment Variables Not Working

- Ensure variables are set in the correct service
- Check for typos in variable names
- Use Railway's "Raw Editor" to paste `.env` file contents

## 📚 Additional Resources

- [Railway Documentation](https://docs.railway.app)
- [Railway Variables Guide](https://docs.railway.com/guides/variables)
- [Railway Multi-Service Projects](https://blog.railway.com/p/multi-service-templates)

