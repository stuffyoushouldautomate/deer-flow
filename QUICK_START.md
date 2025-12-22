# Quick Start Guide

## For New Repository Setup

1. **Create GitHub repo** (don't initialize with files)
2. **Run setup script:**
   ```bash
   ./REPO_SETUP.sh yourusername your-repo-name
   ```
3. **Commit and push:**
   ```bash
   git add .
   git commit -m "Initial commit: Trade Pro platform"
   git push -u origin main
   ```
4. **Connect to Railway** and configure services

See `SETUP_NEW_REPO.md` for detailed instructions.

## For Local Development

```bash
# Install Python dependencies
uv sync

# Install frontend dependencies
cd web && pnpm install

# Start development servers
./bootstrap.sh -d
```

## For Railway Deployment

See `docs/railway_deployment.md` for complete Railway setup guide.

