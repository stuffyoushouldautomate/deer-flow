#!/bin/bash

# Railway Setup Script
# Uses Railway Public API to set up services and environment variables

set -e

# Railway token and project ID must be provided via environment variables.
# This avoids hardcoding sensitive credentials in the script.
RAILWAY_TOKEN="${RAILWAY_TOKEN:?RAILWAY_TOKEN environment variable is required (Railway API token).}"
PROJECT_ID="${RAILWAY_PROJECT_ID:?RAILWAY_PROJECT_ID environment variable is required (Railway project ID).}"
API_URL="https://api.railway.app/graphql/v2"

echo "🚂 Railway Setup Script"
echo "======================"
echo ""

# Function to make GraphQL request
railway_query() {
  local query="$1"
  curl -s -X POST "$API_URL" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $RAILWAY_TOKEN" \
    -d "{\"query\": \"$query\"}"
}

# Function to get environment ID (usually production)
get_environment_id() {
  echo "📋 Fetching environments..."
  local response=$(railway_query "{ project(id: \\\"$PROJECT_ID\\\") { environments { edges { node { id name } } } } }")
  echo "$response" | python3 -c "
import sys, json
data = json.load(sys.stdin)
if 'data' in data and data['data'] and 'project' in data['data']:
    envs = data['data']['project'].get('environments', {}).get('edges', [])
    if envs:
        # Prefer production, otherwise use first
        for edge in envs:
            node = edge.get('node', {})
            if node.get('name', '').lower() == 'production':
                print(node['id'])
                sys.exit(0)
        print(envs[0]['node']['id'])
"
}

# Function to get services
get_services() {
  echo "📋 Fetching services..."
  local env_id="$1"
  railway_query "{ project(id: \\\"$PROJECT_ID\\\") { services { edges { node { id name } } } } }"
}

# Function to find service by name
find_service() {
  local service_name="$1"
  local env_id="$2"
  local response=$(get_services "$env_id")
  echo "$response" | python3 -c "
import sys, json
data = json.load(sys.stdin)
if 'data' in data and data['data'] and 'project' in data['data']:
    services = data['data']['project'].get('services', {}).get('edges', [])
    for edge in services:
        node = edge.get('node', {})
        if '$service_name' in node.get('name', '').lower():
            print(node['id'])
            sys.exit(0)
"
}

# Function to upsert variable
upsert_variable() {
  local service_id="$1"
  local env_id="$2"
  local var_name="$3"
  local var_value="$4"
  
  echo "  ✓ Setting $var_name"
  
  # Escape quotes in value
  var_value=$(echo "$var_value" | sed "s/\"/\\\\\"/g")
  
  local mutation="mutation { variableUpsert(input: { projectId: \\\"$PROJECT_ID\\\", environmentId: \\\"$env_id\\\", serviceId: \\\"$service_id\\\", name: \\\"$var_name\\\", value: \\\"$var_value\\\" }) { id name value } }"
  
  railway_query "$mutation" > /dev/null 2>&1
}

# Main setup
echo "Step 1: Getting environment ID..."
ENV_ID=$(get_environment_id)

if [ -z "$ENV_ID" ]; then
  echo "❌ Could not get environment ID. The token might not have sufficient permissions."
  echo ""
  echo "📝 Alternative: Connect GitHub repository manually:"
  echo "   1. Go to: https://railway.com/project/$PROJECT_ID"
  echo "   2. Click 'New' → 'GitHub Repo'"
  echo "   3. Select: stuffyoushouldautomate/deer-flow"
  echo "   4. Railway will auto-detect 3 services"
  echo ""
  exit 1
fi

echo "✓ Environment ID: $ENV_ID"
echo ""

# Check for services
echo "Step 2: Checking for services..."
BACKEND_SERVICE=$(find_service "backend" "$ENV_ID" || find_service "trade-chat" "$ENV_ID")
FRONTEND_SERVICE=$(find_service "frontend" "$ENV_ID" || find_service "web" "$ENV_ID")
RIVET_SERVICE=$(find_service "rivet" "$ENV_ID")

if [ -z "$BACKEND_SERVICE" ] || [ -z "$FRONTEND_SERVICE" ] || [ -z "$RIVET_SERVICE" ]; then
  echo "⚠️  Services not found. You need to connect GitHub repository first:"
  echo ""
  echo "   1. Go to: https://railway.com/project/$PROJECT_ID"
  echo "   2. Click 'New' → 'GitHub Repo'"
  echo "   3. Select: stuffyoushouldautomate/deer-flow"
  echo "   4. Railway will auto-detect services from railway.json files"
  echo ""
  echo "   After services are created, run this script again to set environment variables."
  exit 1
fi

echo "✓ Backend Service: $BACKEND_SERVICE"
echo "✓ Frontend Service: $FRONTEND_SERVICE"
echo "✓ Rivet Service: $RIVET_SERVICE"
echo ""

# Set Backend variables
echo "Step 3: Setting Backend environment variables..."
upsert_variable "$BACKEND_SERVICE" "$ENV_ID" "PORT" "8000"
upsert_variable "$BACKEND_SERVICE" "$ENV_ID" "DEBUG" "False"
upsert_variable "$BACKEND_SERVICE" "$ENV_ID" "APP_ENV" "production"
upsert_variable "$BACKEND_SERVICE" "$ENV_ID" "BASIC_MODEL__platform" "google_aistudio"
upsert_variable "$BACKEND_SERVICE" "$ENV_ID" "BASIC_MODEL__model" "gemini-2.5-flash"
upsert_variable "$BACKEND_SERVICE" "$ENV_ID" "BASIC_MODEL__api_key" "YOUR_GOOGLE_AI_API_KEY"
upsert_variable "$BACKEND_SERVICE" "$ENV_ID" "SEARCH_API" "tavily"
upsert_variable "$BACKEND_SERVICE" "$ENV_ID" "TAVILY_API_KEY" "YOUR_TAVILY_API_KEY"
upsert_variable "$BACKEND_SERVICE" "$ENV_ID" "ENABLE_RIVET" "true"
upsert_variable "$BACKEND_SERVICE" "$ENV_ID" "LANGGRAPH_CHECKPOINT_SAVER" "true"
echo ""

# Set Frontend variables
echo "Step 4: Setting Frontend environment variables..."
upsert_variable "$FRONTEND_SERVICE" "$ENV_ID" "PORT" "3000"
upsert_variable "$FRONTEND_SERVICE" "$ENV_ID" "SKIP_ENV_VALIDATION" "1"
upsert_variable "$FRONTEND_SERVICE" "$ENV_ID" "SKIP_TYPE_CHECK" "true"
upsert_variable "$FRONTEND_SERVICE" "$ENV_ID" "SKIP_LINT" "true"
echo ""

# Set Rivet variables
# NOTE: Do not hardcode real admin tokens here. Set RIVET__AUTH__ADMIN_TOKEN
# in Railway dashboard or pass a value via environment variables.
echo "Step 5: Setting Rivet environment variables..."
upsert_variable "$RIVET_SERVICE" "$ENV_ID" "PORT" "6420"
upsert_variable "$RIVET_SERVICE" "$ENV_ID" "RIVET__NAMESPACE" "trade"
upsert_variable "$RIVET_SERVICE" "$ENV_ID" "RIVET__AUTH__ADMIN_TOKEN" "YOUR_RIVET_ADMIN_TOKEN_HERE"
echo ""

echo "✅ Environment variables set!"
echo ""
echo "📝 Next steps:"
echo "   1. Update API keys in Railway dashboard:"
echo "      - BASIC_MODEL__api_key (Google AI Studio)"
echo "      - TAVILY_API_KEY"
echo "   2. After services deploy, update URLs:"
echo "      - Backend: RIVET_SERVER_URL"
echo "      - Frontend: NEXT_PUBLIC_API_URL, NEXT_PUBLIC_RIVET_URL"
echo "      - Rivet: FRONTEND_URL"
echo "   3. Create Postgres service and link to Backend and Rivet"
echo ""

