#!/bin/bash

# Setup script for DeerFlow - Install uv and Python 3.12+

set -e

echo "🦌 DeerFlow Setup Script"
echo "========================"
echo ""

# Step 1: Install uv
echo "📦 Step 1: Installing uv package manager..."
if command -v uv &> /dev/null; then
    echo "✅ uv is already installed"
    uv --version
else
    echo "Installing uv..."
    curl -LsSf https://astral.sh/uv/install.sh | sh
    
    # Add uv to PATH for current session
    export PATH="$HOME/.local/bin:$PATH"
    source $HOME/.local/bin/env 2>/dev/null || true
    
    # Check if installation was successful
    if command -v uv &> /dev/null; then
        echo "✅ uv installed successfully"
        uv --version
    else
        echo "⚠️  uv may need to be added to PATH"
        echo "   Add this to your ~/.zshrc: export PATH=\"\$HOME/.local/bin:\$PATH\""
        echo "   Then run: source ~/.zshrc"
        exit 1
    fi
fi

echo ""
echo "🐍 Step 2: Installing Python 3.12+ using uv..."
# uv will automatically install Python 3.12+ if needed
cd "$(dirname "$0")"

echo ""
echo "📚 Step 3: Installing project dependencies with uv sync..."
uv sync

echo ""
echo "✅ Setup complete!"
echo ""
echo "To activate the virtual environment, run:"
echo "  source .venv/bin/activate"
echo ""
echo "Or use uv to run commands directly:"
echo "  uv run python main.py"
echo "  uv run server.py"

