# Railway Deployment Guide - Trade Automations Project

## Project Information
- **Project Name**: Trade Automations
- **Project ID**: `5692fd17-8c76-40da-b5a0-b97ebd610c0a`
- **URL**: https://railway.com/project/5692fd17-8c76-40da-b5a0-b97ebd610c0a

## Quick Deploy Options

### Option 1: Connect GitHub Repository (Recommended - Auto-detects services)

1. Go to Railway Dashboard: https://railway.com/project/5692fd17-8c76-40da-b5a0-b97ebd610c0a
2. Click **"New"** → **"GitHub Repo"**
3. Select your repository: `stuffyoushouldautomate/deer-flow`
4. Railway will automatically detect 3 services from `railway.json` files:
   - **Backend** (from root `railway.json` - uses Railpack builder)
   - **Frontend** (from `web/railway.json` - uses Railpack builder)
   - **Rivet Server** (from `rivet-server/railway.json` - uses Railpack builder)

**Note**: Railway uses Railpack builder (replaces deprecated NIXPACKS). Dockerfiles are kept for local development via docker-compose. Set builder to "Railpack" in Railway service settings if needed.

### Option 2: Manual Service Creation via Dashboard

1. Go to Railway Dashboard
2. For each service, click **"New"** → **"GitHub Repo"**:
   - **Backend**: Select repo, set root directory to `/` (or leave empty)
   - **Frontend**: Select repo, set root directory to `web/`
   - **Rivet**: Select repo, set root directory to `rivet-server/`

## Service Configuration

### 1. Postgres Service (Create First)

1. Click **"New"** → **"Database"** → **"Add PostgreSQL"**
2. Railway will create Postgres automatically
3. Note the service name (e.g., "Postgres")

### 2. Backend Service

**Environment Variables:**
```bash
PORT=8000
DEBUG=False
APP_ENV=production
NEXT_PUBLIC_API_URL=https://your-backend-service.up.railway.app/api
ALLOWED_ORIGINS=https://your-frontend-service.up.railway.app

# LLM Configuration (Google AI Studio - recommended for Railway)
BASIC_MODEL__platform=google_aistudio
BASIC_MODEL__model=gemini-2.5-flash
BASIC_MODEL__api_key=your_google_ai_api_key_here
# Get API key from: https://aistudio.google.com/app/apikey

# Alternative: Use OpenAI or other providers
# BASIC_MODEL__base_url=https://api.openai.com/v1
# BASIC_MODEL__model=gpt-4
# BASIC_MODEL__api_key=your_openai_api_key

# Search API
SEARCH_API=tavily
TAVILY_API_KEY=your_tavily_api_key_here
# Get API key from: https://app.tavily.com/home

# RAG Provider
RAG_PROVIDER=qdrant
QDRANT_LOCATION=https://qdrant-production-d6c8.up.railway.app:6333
QDRANT_COLLECTION=trade
QDRANT_EMBEDDING_PROVIDER=openai
QDRANT_EMBEDDING_BASE_URL=https://qdrant-production-d6c8.up.railway.app
QDRANT_EMBEDDING_MODEL=text-embedding-3-small
QDRANT_AUTO_LOAD_EXAMPLES=true

# Rivet Integration
ENABLE_RIVET=true
RIVET_SERVER_URL=https://your-rivet-service.up.railway.app

# AutoMem Integration
ENABLE_AUTOMEM=true
AUTOMEM_URL=https://memory-service-production-9739.up.railway.app
AUTOMEM_API_KEY=6cm9e06gb3w23wflgk0xu70haf7fom0c

# ElevenLabs TTS
ELEVENLABS_API_KEY=sk_ff3676577369ce33a95849133fe1a2ed823254a41f388a01
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
ELEVENLABS_MODEL=eleven_multilingual_v2

# LangSmith
LANGSMITH_TRACING=true
LANGSMITH_ENDPOINT=https://api.smith.langchain.com
LANGSMITH_API_KEY=your-langsmith-api-key
LANGSMITH_PROJECT=evaluators

# Checkpointing
LANGGRAPH_CHECKPOINT_SAVER=true
```

**Link Postgres:**
- Variables → **+ Reference Variable**
- Service: Postgres
- Variable: DATABASE_URL
- Name: `LANGGRAPH_CHECKPOINT_DB_URL`

### 3. Frontend Service

**Environment Variables:**
```bash
PORT=3000
NEXT_PUBLIC_API_URL=https://your-backend-service.up.railway.app/api
NEXT_PUBLIC_RIVET_URL=https://your-rivet-service.up.railway.app
SKIP_ENV_VALIDATION=1
SKIP_TYPE_CHECK=true
SKIP_LINT=true
```

### 4. Rivet Server Service

**Environment Variables:**
```bash
PORT=6420
RIVET__NAMESPACE=trade
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD
FRONTEND_URL=https://your-frontend-service.up.railway.app
```

**Link Postgres:**
- Variables → **+ Reference Variable**
- Service: Postgres
- Variable: DATABASE_URL
- Name: `RIVET__POSTGRES__URL`

## Deployment Steps

1. **Create Postgres Service** (if not exists)
2. **Deploy Backend Service**
   - Wait for deployment to complete
   - Get the public URL
3. **Deploy Frontend Service**
   - Wait for deployment to complete
   - Get the public URL
4. **Deploy Rivet Service**
   - Wait for deployment to complete
   - Get the public URL
5. **Update Environment Variables**
   - Update `NEXT_PUBLIC_API_URL` in Frontend with Backend URL
   - Update `RIVET_SERVER_URL` in Backend with Rivet URL
   - Update `NEXT_PUBLIC_RIVET_URL` in Frontend with Rivet URL
   - Update `FRONTEND_URL` in Rivet with Frontend URL
6. **Link Postgres to Backend and Rivet**
7. **Redeploy services** (to pick up new environment variables)

## Verification

After deployment, test each service:

```bash
# Backend Health
curl https://your-backend-service.up.railway.app/api/config

# Frontend
curl https://your-frontend-service.up.railway.app

# Rivet Health
curl https://your-rivet-service.up.railway.app/health

# Rivet Session Test
curl -X POST https://your-rivet-service.up.railway.app/api/session/test-123 \
  -H "Content-Type: application/json" \
  -d '{"initialize": true, "topic": "Test", "locale": "en-US"}'
```

## Troubleshooting

- **Services not detected**: Make sure `railway.json` files are in correct directories
- **Build failures**: Check logs in Railway dashboard
- **Environment variables**: Ensure all URLs are updated after services are deployed
- **Postgres connection**: Verify Postgres is linked correctly via Reference Variables

