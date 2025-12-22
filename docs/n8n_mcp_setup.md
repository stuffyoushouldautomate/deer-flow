# n8n MCP Server Integration

Guide for integrating your n8n MCP server with Trade Pro.

## Your n8n MCP Server

**URL**: `https://n8n-production-3ccd.up.railway.app/mcp/trade`

**Alternative URL** (from your Cursor config): `https://n8n-production-3ccd.up.railway.app/mcp-server/http`

**Authentication**: Bearer token (JWT)

> **Note**: Make sure your n8n workflow is **active** for the production URL to work. The workflow must be activated using the toggle in the n8n editor.

## Configuration Options

### Option 1: Direct HTTP/SSE Connection (Recommended)

Use the direct URL with `streamable_http` or `sse` transport:

```json
{
  "mcpServers": {
    "n8n-trade": {
      "url": "https://n8n-production-3ccd.up.railway.app/mcp/trade",
      "transport": "streamable_http",
      "headers": {
        "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI3YWQ5Njk5YS05ZTUzLTQyNzgtYjM3Zi01MTJlZTgwZDIyMDgiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwiaWF0IjoxNzY2MjkyMjQyfQ.wzEf63h9m9inVwZQQLuxHY0sYmkjVJnmBwsZut8whN0"
      }
    }
  }
}
```

### Option 2: Using supergateway (Current Cursor Setup)

Your current Cursor setup uses `supergateway` which works for Cursor's MCP integration. For Trade Pro, you can use either:

**A. Direct URL (simpler):**
```json
{
  "mcpServers": {
    "n8n-trade": {
      "url": "https://n8n-production-3ccd.up.railway.app/mcp/trade",
      "transport": "streamable_http",
      "headers": {
        "Authorization": "Bearer YOUR_TOKEN"
      }
    }
  }
}
```

**B. supergateway approach (if needed):**
```json
{
  "mcpServers": {
    "n8n-trade": {
      "command": "npx",
      "args": [
        "-y",
        "supergateway",
        "--streamableHttp",
        "https://n8n-production-3ccd.up.railway.app/mcp/trade",
        "--header",
        "authorization:Bearer YOUR_TOKEN"
      ]
    }
  }
}
```

## Adding to Trade Pro

### Step 1: Enable MCP in Environment

Make sure MCP is enabled in your `.env`:

```bash
ENABLE_MCP_SERVER_CONFIGURATION=true
```

### Step 2: Add via Settings UI

1. Go to Settings in Trade Pro
2. Navigate to the MCP tab
3. Click "Add MCP Server"
4. Paste the JSON configuration above
5. The app will automatically discover available tools

### Step 3: Configure Tools

After adding, you can:
- Enable/disable specific tools
- Choose which agents can use the tools (researcher, coder, or both)
- Set tool descriptions

## Testing the Connection

You can test the connection using the API endpoint:

```bash
curl -X POST http://localhost:8000/api/mcp/server/metadata \
  -H "Content-Type: application/json" \
  -d '{
    "transport": "streamable_http",
    "url": "https://n8n-production-3ccd.up.railway.app/mcp/trade",
    "headers": {
      "Authorization": "Bearer YOUR_TOKEN"
    }
  }'
```

This will return a list of available tools from your n8n server.

## Available Transports

Trade Pro supports:
- `stdio` - For command-based MCP servers
- `sse` - Server-Sent Events
- `streamable_http` - HTTP-based streaming (recommended for n8n)

## Security Notes

- Store your Bearer token securely
- Consider using environment variables for tokens
- The token in your Cursor config should be kept private
- Rotate tokens regularly

## Troubleshooting

### Connection Issues

1. **404 Error - Workflow Not Active**
   - **Symptom**: `{"code":404,"message":"The requested webhook \"GET trade\" is not registered."}`
   - **Solution**: 
     - Go to n8n editor
     - Find your workflow with the `/mcp/trade` webhook
     - Toggle the workflow to **Active** (top-right of editor)
     - Production URLs only work when workflow is active

2. **Check URL**: Verify the URL is accessible
   ```bash
   # Test with POST (MCP uses POST)
   curl -X POST https://n8n-production-3ccd.up.railway.app/mcp/trade \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
   ```

3. **Check Transport**: Make sure you're using the correct transport type
   - n8n typically uses `streamable_http` or `sse`
   - Try both if one doesn't work

4. **Check Headers**: Verify the Authorization header format
   - Should be: `Bearer <token>` (capital B)
   - Not: `bearer <token>` or just `<token>`
   - Header key should be exactly: `Authorization`

5. **URL Path Differences**
   - Your Cursor config uses: `/mcp-server/http`
   - You mentioned: `/mcp/trade`
   - Use whichever path your n8n workflow is configured for

### Tool Discovery Issues

- Check n8n server logs in Railway dashboard
- Verify the MCP endpoint is correctly configured in n8n workflow
- Ensure the token has proper permissions
- Make sure the workflow is **active** (not just saved)

### Common n8n MCP Setup Issues

1. **Webhook Node Configuration**:
   - Path should match: `/mcp/trade` or `/mcp-server/http`
   - Method should be: `POST`
   - Authentication: Bearer token (if required)

2. **MCP Response Format**:
   - n8n must return proper MCP JSON-RPC format
   - Check n8n workflow returns correct structure

3. **Railway Deployment**:
   - Verify n8n service is running
   - Check Railway logs for errors
   - Ensure public domain is accessible

## Next Steps

1. Add the server configuration
2. Test tool discovery
3. Enable tools for your agents
4. Use tools in research workflows

Your n8n MCP server will then be available to the research agents!

