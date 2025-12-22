#!/bin/bash

# Script to set up new repository for Trade Pro
# Usage: ./REPO_SETUP.sh <your-github-username> <your-repo-name>

set -e

if [ -z "$1" ] || [ -z "$2" ]; then
  echo "Usage: ./REPO_SETUP.sh <github-username> <repo-name>"
  echo "Example: ./REPO_SETUP.sh myusername trade-pro"
  exit 1
fi

GITHUB_USER=$1
REPO_NAME=$2
REPO_URL="https://github.com/${GITHUB_USER}/${REPO_NAME}.git"

echo "🚀 Setting up Trade Pro repository..."
echo "Repository: ${REPO_URL}"
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
  echo "❌ Error: Not a git repository. Please initialize git first."
  exit 1
fi

# Remove old remote if it exists
if git remote get-url origin > /dev/null 2>&1; then
  echo "📦 Removing old remote..."
  git remote remove origin
fi

# Add new remote
echo "🔗 Adding new remote: ${REPO_URL}"
git remote add origin "${REPO_URL}"

# Verify remote
echo ""
echo "✅ Remote configured:"
git remote -v

echo ""
echo "📝 Next steps:"
echo "1. Create the repository on GitHub: https://github.com/new"
echo "2. Repository name: ${REPO_NAME}"
echo "3. DO NOT initialize with README, .gitignore, or license"
echo "4. Then run: git push -u origin $(git branch --show-current)"
echo ""
echo "Or if you've already created the repo, push now with:"
echo "  git push -u origin $(git branch --show-current)"

