#!/bin/bash
# Railway Deployment Script for Trade Automations Project
# Project ID: 5692fd17-8c76-40da-b5a0-b97ebd610c0a

set -e

echo "🚀 Railway Deployment Script"
echo "=============================="
echo ""

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found. Install it with: npm i -g @railway/cli"
    exit 1
fi

echo "✅ Railway CLI found"
echo ""

# Link to project
echo "📌 Linking to Railway project..."
railway link --project 5692fd17-8c76-40da-b5a0-b97ebd610c0a

echo ""
echo "📋 Deployment Options:"
echo ""
echo "Option 1: Connect GitHub Repository (Recommended)"
echo "  1. Go to: https://railway.com/project/5692fd17-8c76-40da-b5a0-b97ebd610c0a"
echo "  2. Click 'New' → 'GitHub Repo'"
echo "  3. Select: https://github.com/bytedance/deer-flow"
echo "  4. Railway will auto-detect 3 services from railway.json files"
echo ""
echo "Option 2: Manual Service Creation"
echo "  See RAILWAY_DEPLOYMENT_GUIDE.md for detailed instructions"
echo ""
echo "⚠️  Note: Railway CLI requires interactive prompts for service creation."
echo "   The easiest way is to connect via GitHub repository in the web dashboard."
echo ""

# Check if services exist
echo "🔍 Checking existing services..."
railway status

echo ""
echo "📝 Next Steps:"
echo "  1. Create Postgres service in Railway dashboard"
echo "  2. Connect GitHub repo or create services manually"
echo "  3. Configure environment variables (see RAILWAY_DEPLOYMENT_GUIDE.md)"
echo "  4. Link Postgres to Backend and Rivet services"
echo ""

