# Push to New Repository - Step by Step

Follow these steps to set up your new repository and push all changes.

## Prerequisites

- GitHub account
- Git installed
- All changes committed (or ready to commit)

## Step 1: Create New GitHub Repository

1. Go to https://github.com/new
2. Repository name: `trade-pro` (or your preferred name)
3. Description: "Premium market research assistant for trading card collectors"
4. Visibility: Choose Public or Private
5. **IMPORTANT**: Do NOT check:
   - ❌ Add a README file
   - ❌ Add .gitignore
   - ❌ Choose a license
6. Click "Create repository"

## Step 2: Update Git Remote

### Option A: Use the Setup Script

```bash
# Make script executable (if not already)
chmod +x REPO_SETUP.sh

# Run the script
./REPO_SETUP.sh your-github-username your-repo-name

# Example:
./REPO_SETUP.sh johndoe trade-pro
```

### Option B: Manual Setup

```bash
# Remove old remote
git remote remove origin

# Add your new repository
git remote add origin https://github.com/yourusername/your-repo-name.git

# Verify
git remote -v
```

## Step 3: Stage and Commit All Changes

```bash
# Check what will be committed
git status

# Stage all changes
git add .

# Commit with descriptive message
git commit -m "Initial commit: Trade Pro - Market Research Platform

- Rebranded from DeerFlow to Trade Pro
- Integrated Rivet for real-time state management
- Added AutoMem for conversation storage and fine-tuning
- Enhanced UI with premium loading animations
- Configured Railway deployment with auto-detection
- Updated all prompts for trading card market research
- Added PWA support and mobile optimizations
- Fixed build configurations for Railway
- Added comprehensive deployment documentation"
```

## Step 4: Push to New Repository

```bash
# Push to main branch (or master if that's your default)
git push -u origin main

# If your default branch is master:
# git push -u origin master
```

## Step 5: Verify on GitHub

1. Go to your new repository on GitHub
2. Verify all files are present
3. Check that README displays correctly

## Step 6: Connect to Railway

1. Go to Railway dashboard: https://railway.app
2. **New Project** → **Deploy from GitHub repo**
3. Select your new repository
4. Railway will auto-detect 3 services:
   - Backend (from `railway.json`)
   - Frontend (from `web/railway.json`)
   - Rivet (from `rivet-server/railway.json`)

## Step 7: Configure Railway Services

### Backend Service

**Environment Variables:**
```bash
PORT=8000
ENABLE_RIVET=true
RIVET_SERVER_URL=https://your-rivet-service.up.railway.app
SEARCH_API=tavily
TAVILY_API_KEY=your-key
LANGGRAPH_CHECKPOINT_SAVER=true
ALLOWED_ORIGINS=https://your-frontend-service.up.railway.app
```

**Link Postgres:**
- Variables → + Reference Variable
- Service: Postgres
- Variable: DATABASE_URL
- Name: LANGGRAPH_CHECKPOINT_DB_URL

### Frontend Service

**Environment Variables:**
```bash
PORT=3000
NEXT_PUBLIC_API_URL=https://your-backend-service.up.railway.app/api
NEXT_PUBLIC_RIVET_URL=https://your-rivet-service.up.railway.app
SKIP_ENV_VALIDATION=1
SKIP_TYPE_CHECK=true
SKIP_LINT=true
```

### Rivet Service

**Environment Variables:**
```bash
PORT=6420
RIVET__NAMESPACE=trade
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD
FRONTEND_URL=https://your-frontend-service.up.railway.app
```

**Link Postgres:**
- Variables → + Reference Variable
- Service: Postgres
- Variable: DATABASE_URL
- Name: RIVET__POSTGRES__URL

### Postgres Service

- Railway automatically creates this
- No configuration needed
- Just link it to Backend and Rivet services

## Step 8: Deploy and Test

1. Railway will auto-deploy on push
2. Wait for all services to build and deploy
3. Test each service:
   - Backend: `curl https://your-backend.up.railway.app/api/config`
   - Frontend: Visit `https://your-frontend.up.railway.app`
   - Rivet: `curl https://your-rivet.up.railway.app/health`

## Troubleshooting

### Git Push Errors

**Error: "remote origin already exists"**
```bash
git remote remove origin
git remote add origin https://github.com/yourusername/your-repo.git
```

**Error: "failed to push some refs"**
```bash
# If the remote has content, pull first
git pull origin main --allow-unrelated-histories
# Then push
git push -u origin main
```

### Railway Deployment Issues

- Check build logs in Railway dashboard
- Verify environment variables are set
- Ensure Postgres is linked correctly
- Check service health endpoints

## Files Ready for Deployment

✅ All `railway.json` files configured
✅ Docker files updated for Railway
✅ Build optimizations in place
✅ `.gitignore` updated
✅ `.railwayignore` created
✅ Documentation complete

## Next Steps After Deployment

1. Set up custom domains (optional)
2. Configure monitoring and alerts
3. Set up CI/CD (GitHub Actions workflow included)
4. Configure Dependabot (already configured)
5. Add authentication for production

Your Trade Pro platform is now ready! 🚀

