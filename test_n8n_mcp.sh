#!/bin/bash

echo "🧪 Testing n8n MCP Connection"
echo "================================"
echo ""

# Test 1: Check if Trade Pro backend is running
echo "1. Checking Trade Pro backend..."
if curl -s http://localhost:8000/api/config > /dev/null; then
  echo "   ✅ Backend is running on http://localhost:8000"
else
  echo "   ❌ Backend is not running. Please start it first."
  exit 1
fi

echo ""

# Test 2: Test n8n endpoint directly
echo "2. Testing n8n MCP endpoint directly..."
RESPONSE=$(curl -s -X POST https://n8n-production-3ccd.up.railway.app/mcp/trade \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI3YWQ5Njk5YS05ZTUzLTQyNzgtYjM3Zi01MTJlZTgwZDIyMDgiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwiaWF0IjoxNzY2MjkyMjQyfQ.wzEf63h9m9inVwZQQLuxHY0sYmkjVJnmBwsZut8whN0" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}')

if echo "$RESPONSE" | grep -q "404"; then
  echo "   ⚠️  n8n workflow is not active!"
  echo "   Response: $RESPONSE"
  echo ""
  echo "   💡 Solution: Go to n8n editor and activate the workflow"
else
  echo "   ✅ n8n endpoint is accessible"
  echo "   Response: $RESPONSE" | head -5
fi

echo ""

# Test 3: Test through Trade Pro API
echo "3. Testing through Trade Pro MCP API..."
MCP_RESPONSE=$(curl -s -X POST http://localhost:8000/api/mcp/server/metadata \
  -H "Content-Type: application/json" \
  -d '{
    "transport": "streamable_http",
    "url": "https://n8n-production-3ccd.up.railway.app/mcp/trade",
    "headers": {
      "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI3YWQ5Njk5YS05ZTUzLTQyNzgtYjM3Zi01MTJlZTgwZDIyMDgiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwiaWF0IjoxNzY2MjkyMjQyfQ.wzEf63h9m9inVwZQQLuxHY0sYmkjVJnmBwsZut8whN0"
    }
  }')

if echo "$MCP_RESPONSE" | grep -q "detail"; then
  echo "   Response: $MCP_RESPONSE"
  if echo "$MCP_RESPONSE" | grep -q "disabled"; then
    echo ""
    echo "   ⚠️  MCP is not enabled!"
    echo "   💡 Solution: Set ENABLE_MCP_SERVER_CONFIGURATION=true in .env"
  fi
else
  echo "   ✅ MCP connection successful!"
  echo "   Tools discovered:"
  echo "$MCP_RESPONSE" | python3 -m json.tool 2>/dev/null | head -20 || echo "$MCP_RESPONSE" | head -10
fi

echo ""
echo "================================"
echo "✅ Testing complete!"
echo ""
echo "Next steps:"
echo "1. If n8n workflow is not active, activate it in n8n editor"
echo "2. If MCP is disabled, add ENABLE_MCP_SERVER_CONFIGURATION=true to .env"
echo "3. Add the n8n server via Settings → MCP tab in Trade Pro"
