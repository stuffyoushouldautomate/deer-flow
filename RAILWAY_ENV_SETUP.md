# Railway Environment Variables Setup Guide

## Quick Setup Steps

When Railway auto-detects your services, they deploy **without environment variables**. You need to add them manually in the Railway dashboard.

## How to Add Environment Variables in Railway

1. Go to your Railway project: https://railway.com/project/5692fd17-8c76-40da-b5a0-b97ebd610c0a
2. Click on each service
3. Go to the **Variables** tab
4. Click **+ New Variable** for each variable
5. Add the variables listed below for each service

---

## 1. Backend Service Environment Variables

**Service Name**: Usually `trade-chat` or similar

Add these variables one by one:

```bash
PORT=8000
DEBUG=False
APP_ENV=production

# API URLs (update after services deploy)
NEXT_PUBLIC_API_URL=https://your-backend-service.up.railway.app/api
ALLOWED_ORIGINS=https://your-frontend-service.up.railway.app

# LLM Configuration (Google AI Studio)
BASIC_MODEL__platform=google_aistudio
BASIC_MODEL__model=gemini-2.5-flash
BASIC_MODEL__api_key=your_google_ai_api_key_here
# Get API key: https://aistudio.google.com/app/apikey

# Search API
SEARCH_API=tavily
TAVILY_API_KEY=your_tavily_api_key_here
# Get API key: https://app.tavily.com/home

# Rivet Integration (update after Rivet deploys)
ENABLE_RIVET=true
RIVET_SERVER_URL=https://your-rivet-service.up.railway.app

# Checkpointing (link Postgres first, see below)
LANGGRAPH_CHECKPOINT_SAVER=true
```

**Link Postgres to Backend:**
1. In Backend service → **Variables** tab
2. Click **+ Reference Variable**
3. Service: Select your **Postgres** service
4. Variable: Select `DATABASE_URL`
5. Name: `LANGGRAPH_CHECKPOINT_DB_URL`
6. Click **Add**

---

## 2. Frontend Service Environment Variables

**Service Name**: Usually `web` or similar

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

---

## 3. Rivet Server Environment Variables

**Service Name**: Usually `rivet-server` or similar

```bash
PORT=6420
RIVET__NAMESPACE=trade
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD

# Frontend URL (update after Frontend deploys)
FRONTEND_URL=https://your-frontend-service.up.railway.app
```

**Link Postgres to Rivet:**
1. In Rivet service → **Variables** tab
2. Click **+ Reference Variable**
3. Service: Select your **Postgres** service
4. Variable: Select `DATABASE_URL`
5. Name: `RIVET__POSTGRES__URL`
6. Click **Add**

---

## 4. Postgres Service

**No environment variables needed!** Railway creates this automatically.

Just link it to Backend and Rivet services (see steps above).

---

## Setup Order (Recommended)

1. **Deploy all services first** (they'll deploy without env vars, that's OK)
2. **Get public URLs** for each service from Railway dashboard
3. **Create Postgres service** (if not auto-created)
4. **Add environment variables** to each service:
   - Start with Backend (add all vars except URLs)
   - Then Frontend (add all vars except URLs)
   - Then Rivet (add all vars except URLs)
5. **Link Postgres** to Backend and Rivet
6. **Update URLs** in environment variables:
   - Update `NEXT_PUBLIC_API_URL` in Frontend with Backend URL
   - Update `RIVET_SERVER_URL` in Backend with Rivet URL
   - Update `NEXT_PUBLIC_RIVET_URL` in Frontend with Rivet URL
   - Update `FRONTEND_URL` in Rivet with Frontend URL
   - Update `ALLOWED_ORIGINS` in Backend with Frontend URL
7. **Redeploy services** (Railway auto-redeploys when env vars change)

---

## Finding Service URLs in Railway

1. Go to your service in Railway dashboard
2. Click on the service
3. Go to **Settings** tab
4. Scroll to **Networking** section
5. Copy the **Public Domain** URL (e.g., `https://trade-chat-production-xxxx.up.railway.app`)

---

## Quick Copy-Paste Checklist

### Backend Service
- [ ] `PORT=8000`
- [ ] `DEBUG=False`
- [ ] `APP_ENV=production`
- [ ] `BASIC_MODEL__platform=google_aistudio`
- [ ] `BASIC_MODEL__model=gemini-2.5-flash`
- [ ] `BASIC_MODEL__api_key=your_key`
- [ ] `SEARCH_API=tavily`
- [ ] `TAVILY_API_KEY=your_key`
- [ ] `ENABLE_RIVET=true`
- [ ] `LANGGRAPH_CHECKPOINT_SAVER=true`
- [ ] Link Postgres → `LANGGRAPH_CHECKPOINT_DB_URL`
- [ ] Update `NEXT_PUBLIC_API_URL` (after deploy)
- [ ] Update `ALLOWED_ORIGINS` (after Frontend deploys)
- [ ] Update `RIVET_SERVER_URL` (after Rivet deploys)

### Frontend Service
- [ ] `PORT=3000`
- [ ] `SKIP_ENV_VALIDATION=1`
- [ ] `SKIP_TYPE_CHECK=true`
- [ ] `SKIP_LINT=true`
- [ ] Update `NEXT_PUBLIC_API_URL` (after Backend deploys)
- [ ] Update `NEXT_PUBLIC_RIVET_URL` (after Rivet deploys)

### Rivet Service
- [ ] `PORT=6420`
- [ ] `RIVET__NAMESPACE=trade`
- [ ] `RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD`
- [ ] Link Postgres → `RIVET__POSTGRES__URL`
- [ ] Update `FRONTEND_URL` (after Frontend deploys)

---

## Troubleshooting

**Services deploy but don't work:**
- Check that environment variables are set (not just in code)
- Verify URLs are correct (no trailing slashes)
- Check Railway logs for errors

**Postgres connection fails:**
- Make sure Postgres service is created
- Verify Postgres is linked via Reference Variables (not manual URL)
- Check that `LANGGRAPH_CHECKPOINT_SAVER=true` is set

**Rivet 404 errors:**
- Verify `RIVET__AUTH__ADMIN_TOKEN` is set correctly
- Check that `PORT=6420` is set
- Verify Rivet service is deployed and running

**Frontend build fails:**
- Add `SKIP_ENV_VALIDATION=1`
- Add `SKIP_TYPE_CHECK=true`
- Add `SKIP_LINT=true`

