# Railway Deployment Guide

Complete guide for deploying Trade Pro (DeerFlow) to Railway with all services.

## Overview

This guide covers deploying:
- **Backend API** (Python FastAPI)
- **Frontend Web UI** (Next.js)
- **Rivet Server** (State management)
- **AutoMem Service** (Memory storage)
- **Postgres Database** (Checkpointing & Rivet storage)

## Prerequisites

1. Railway account: https://railway.app
2. GitHub repository connected to Railway
3. API keys configured (see Configuration section)

## Railway Project Setup

### Step 1: Create Railway Project

1. Go to Railway dashboard
2. Click **New Project**
3. Select **Deploy from GitHub repo**
4. Choose your repository

### Step 2: Add Services

Railway will auto-detect services based on `railway.json` files. You need to create these services:

#### Service 1: Backend API

1. **New Service** → **GitHub Repo**
2. Select your repository
3. Railway will auto-detect Python
4. **Root Directory**: Leave as root (`.`)
5. Railway will use `railway.json` for configuration

**Environment Variables:**
```bash
PORT=8000
# Copy all variables from your .env file
# See Configuration section below
```

#### Service 2: Frontend Web UI

1. **New Service** → **GitHub Repo**
2. Select your repository
3. Railway will auto-detect Node.js
4. **Root Directory**: `web/`
5. Railway will use `web/railway.json` for configuration

**Environment Variables:**
```bash
PORT=3000
NEXT_PUBLIC_API_URL=https://your-backend-service.up.railway.app/api
NEXT_PUBLIC_RIVET_URL=https://your-rivet-service.up.railway.app
SKIP_ENV_VALIDATION=1
SKIP_TYPE_CHECK=true
SKIP_LINT=true
```

#### Service 3: Postgres Database

1. **New Service** → **Database** → **Add Postgres**
2. Railway automatically creates database
3. Note the `DATABASE_URL` - you'll reference this

**No configuration needed** - Railway manages this automatically.

#### Service 4: Rivet Server

1. **New Service** → **GitHub Repo**
2. Select your repository
3. **Root Directory**: `rivet-server/`
4. Railway will use `rivet-server/railway.json` for configuration

**Environment Variables:**
```bash
PORT=6420
RIVET__NAMESPACE=trade
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD
FRONTEND_URL=https://your-frontend-service.up.railway.app
```

**Link Postgres:**
1. In Rivet service → **Variables** tab
2. Click **+ Reference Variable**
3. Select Postgres service
4. Select `DATABASE_URL`
5. Railway creates: `RIVET__POSTGRES__URL=${{Postgres.DATABASE_URL}}`

#### Service 5: AutoMem Service (Optional)

If you have a separate AutoMem service:

1. **New Service** → **GitHub Repo** (or external service)
2. Configure AutoMem service
3. Get the public URL

**Environment Variables in Backend:**
```bash
ENABLE_AUTOMEM=true
AUTOMEM_URL=https://your-automem-service.up.railway.app
AUTOMEM_API_KEY=your-api-key
```

## Configuration

### Backend Environment Variables

Copy these to your Backend service in Railway:

```bash
# Application
PORT=8000
DEBUG=False
APP_ENV=production

# API Configuration
NEXT_PUBLIC_API_URL=https://your-backend-service.up.railway.app/api
ALLOWED_ORIGINS=https://your-frontend-service.up.railway.app

# LLM Configuration (Google AI Studio - recommended)
# Use double underscore format: BASIC_MODEL__{key}
BASIC_MODEL__platform=google_aistudio
BASIC_MODEL__model=gemini-2.5-flash
BASIC_MODEL__api_key=your_google_ai_api_key_here
# Get API key from: https://aistudio.google.com/app/apikey

# Alternative: Use OpenAI via environment variables
# BASIC_MODEL__base_url=https://api.openai.com/v1
# BASIC_MODEL__model=gpt-4o
# BASIC_MODEL__api_key=your_openai_api_key

# Search API
SEARCH_API=tavily
TAVILY_API_KEY=your_tavily_api_key_here
# Get API key from: https://app.tavily.com/home

# Rivet Integration
ENABLE_RIVET=true
RIVET_SERVER_URL=https://your-rivet-service.up.railway.app

# AutoMem Integration (if enabled)
ENABLE_AUTOMEM=true
AUTOMEM_URL=https://your-automem-service.up.railway.app
AUTOMEM_API_KEY=your-automem-key

# LangSmith (optional)
LANGSMITH_TRACING=true
LANGSMITH_ENDPOINT=https://api.smith.langchain.com
LANGSMITH_API_KEY=your-langsmith-key
LANGSMITH_PROJECT=your-project-id

# Checkpointing (link Postgres)
LANGGRAPH_CHECKPOINT_SAVER=true
LANGGRAPH_CHECKPOINT_DB_URL=${{Postgres.DATABASE_URL}}
```

### Frontend Environment Variables

```bash
PORT=3000
NEXT_PUBLIC_API_URL=https://your-backend-service.up.railway.app/api
NEXT_PUBLIC_RIVET_URL=https://your-rivet-service.up.railway.app
SKIP_ENV_VALIDATION=1
SKIP_TYPE_CHECK=true
SKIP_LINT=true
```

### LLM Configuration

Create `conf.yaml` file in your repository root:

```yaml
BASIC_MODEL:
  base_url: "https://api.openai.com/v1"
  model: "gpt-4o"
  api_key: "your-openai-key"
  max_retries: 3
  token_limit: 128000
```

Railway will use this file automatically.

## Service Linking

### Link Postgres to Backend

1. In Backend service → **Variables** tab
2. Click **+ Reference Variable**
3. Select Postgres service
4. Select `DATABASE_URL`
5. Variable name: `LANGGRAPH_CHECKPOINT_DB_URL`
6. Railway creates: `LANGGRAPH_CHECKPOINT_DB_URL=${{Postgres.DATABASE_URL}}`

### Link Postgres to Rivet

1. In Rivet service → **Variables** tab
2. Click **+ Reference Variable**
3. Select Postgres service
4. Select `DATABASE_URL`
5. Variable name: `RIVET__POSTGRES__URL`
6. Railway creates: `RIVET__POSTGRES__URL=${{Postgres.DATABASE_URL}}`

## Deployment Process

### Automatic Deployment

Railway automatically deploys when you:
1. Push to your GitHub repository
2. Update environment variables
3. Trigger manual redeploy

### Manual Deployment

1. Go to service in Railway dashboard
2. Click **Deploy** → **Redeploy**

## Verifying Deployment

### Backend Health Check

```bash
curl https://your-backend-service.up.railway.app/api/config
```

Should return configuration JSON.

### Frontend Check

Visit: `https://your-frontend-service.up.railway.app`

Should load the Trade Pro landing page.

### Rivet Health Check

```bash
curl https://your-rivet-service.up.railway.app/health
```

Should return:
```json
{
  "status": "ok",
  "postgres": "configured",
  "namespace": "trade",
  "timestamp": "..."
}
```

### Rivet UI

Visit: `https://your-rivet-service.up.railway.app/ui/ns/trade`

Should show Rivet dashboard with actors.

## Custom Domains

Railway provides default domains, but you can add custom domains:

1. Go to service → **Settings** → **Domains**
2. Click **Generate Domain** or **Add Custom Domain**
3. Update environment variables with new domain

## Monitoring

### Logs

View logs in Railway dashboard:
- Go to service → **Deployments** → Click deployment → **View Logs**

### Metrics

Railway provides:
- CPU usage
- Memory usage
- Network traffic
- Request metrics

## Troubleshooting

### Build Failures

**Issue**: TypeScript errors during build
**Solution**: Set `SKIP_TYPE_CHECK=true` in frontend environment variables

**Issue**: ESLint errors during build
**Solution**: Set `SKIP_LINT=true` in frontend environment variables

### Connection Issues

**Issue**: Backend can't connect to Rivet
**Solution**: 
1. Verify `RIVET_SERVER_URL` is correct
2. Check Rivet service is running
3. Verify CORS settings in Rivet service

**Issue**: Rivet can't connect to Postgres
**Solution**:
1. Verify Postgres service is linked
2. Check `RIVET__POSTGRES__URL` is set
3. Verify Postgres service is running

### Port Issues

**Issue**: Service won't start
**Solution**: 
- Backend: Set `PORT=8000` (or use `$PORT` env var)
- Frontend: Set `PORT=3000` (or use `$PORT` env var)
- Rivet: Set `PORT=6420` (or use `$PORT` env var)

## Cost Optimization

### Resource Limits

Set resource limits in Railway:
1. Go to service → **Settings** → **Resources**
2. Set CPU and Memory limits
3. Railway will scale automatically

### Auto-Sleep

Railway services auto-sleep after inactivity. First request may be slow.

## Security

### Environment Variables

- Never commit `.env` files
- Use Railway's environment variable management
- Rotate API keys regularly

### CORS

Configure `ALLOWED_ORIGINS` in backend:
```bash
ALLOWED_ORIGINS=https://your-frontend-domain.com
```

### Authentication

Consider adding authentication for production:
- API key authentication
- OAuth integration
- Rate limiting

## Next Steps

1. ✅ Deploy all services to Railway
2. ✅ Configure environment variables
3. ✅ Link Postgres to services
4. ✅ Test all endpoints
5. ✅ Set up custom domains
6. ✅ Configure monitoring
7. ✅ Set up CI/CD (optional)

## Support

For issues:
1. Check Railway logs
2. Verify environment variables
3. Check service health endpoints
4. Review this guide

