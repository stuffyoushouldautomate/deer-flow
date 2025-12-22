import { registry } from "./registry";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { cors } from "hono/cors";

// Start Rivet with Railway Postgres
// Railway automatically injects ${{Postgres.DATABASE_URL}}
const postgresUrl = process.env.RIVET__POSTGRES__URL || process.env.DATABASE_URL;

if (!postgresUrl) {
  console.warn("Warning: No Postgres URL configured. Rivet will use file-based storage.");
}

// Configure Rivet with namespace and Postgres
const namespace = process.env.RIVET__NAMESPACE || "trade";
const adminToken = process.env.RIVET__AUTH__ADMIN_TOKEN;

// Build Rivet configuration
const rivetConfig: any = {
  namespace: namespace,
};

// Add Postgres if configured
if (postgresUrl) {
  rivetConfig.postgres = {
    url: postgresUrl,
  };
}

// Add admin token if configured (for Rivet Cloud/Inspector authentication)
if (adminToken) {
  rivetConfig.auth = {
    adminToken: adminToken,
  };
}

// Start Rivet - returns client for actor access
const { client } = registry.start(rivetConfig);

const app = new Hono();

// CORS middleware - allow your frontend domains
// When credentials are included, we must return the exact origin string, not a boolean
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  process.env.FRONTEND_URL,
  process.env.NEXT_PUBLIC_API_URL?.replace("/api", ""),
].filter(Boolean); // Remove undefined values

app.use("*", cors({
  origin: (origin) => {
    // If no origin (e.g., mobile apps, Postman), allow localhost
    if (!origin) {
      return "http://localhost:3000";
    }
    
    // Check if origin exactly matches any allowed origin
    const exactMatch = allowedOrigins.find(allowed => origin === allowed);
    if (exactMatch) {
      return exactMatch; // Return exact origin string for credentials
    }
    
    // Also check for localhost variations
    if (origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:")) {
      return origin; // Return the exact origin
    }
    
    // For production, check if origin matches any allowed production domain
    const productionMatch = allowedOrigins.find(allowed => 
      allowed && origin.includes(allowed.replace("http://", "").replace("https://", ""))
    );
    
    return productionMatch || null; // Return exact match or deny
  },
  allowMethods: ["GET", "POST", "OPTIONS", "PUT", "DELETE"],
  allowHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  credentials: true,
  exposeHeaders: ["Content-Length", "Content-Type"],
}));

// Health check
app.get("/health", (c) => {
  return c.json({ 
    status: "ok",
    postgres: postgresUrl ? "configured" : "not configured",
    namespace: namespace,
    timestamp: new Date().toISOString(),
  });
});

// Metadata endpoint for namespace (fixes 404 errors)
app.get("/metadata", (c) => {
  // Always return the configured namespace, not the query parameter
  // This ensures consistency with the Rivet server configuration
  return c.json({
    namespace: namespace, // Always return the configured namespace
    actors: Object.keys(registry.use), // List registered actors dynamically
  });
});

// Get or create research session
app.post("/api/session/:threadId", async (c) => {
  try {
    const threadId = c.req.param("threadId");
    const body = await c.req.json();
    
    const session = client.researchSession.getOrCreate([threadId]);
    
    if (body.initialize) {
      await session.initialize({
        threadId,
        topic: body.topic || "",
        locale: body.locale || "en-US",
      });
    }
    
    const state = await session.getState();
    return c.json(state);
  } catch (error) {
    console.error("Error in /api/session/:threadId POST:", error);
    return c.json({ error: "Failed to initialize session" }, 500);
  }
});

// Update session state (called from Python backend)
app.post("/api/session/:threadId/update", async (c) => {
  try {
    const threadId = c.req.param("threadId");
    const body = await c.req.json();
    
    const session = client.researchSession.getOrCreate([threadId]);
    
    // Update based on action type
    if (body.action === "updatePlan") {
      await session.updatePlan(body.plan);
    } else if (body.action === "addObservation") {
      await session.addObservation(body.observation);
    } else if (body.action === "updateStatus") {
      await session.updateStatus(body.status);
    } else if (body.action === "completeReport") {
      await session.completeReport(body.report);
    } else if (body.action === "addResource") {
      await session.addResource(body.resource);
    } else if (body.action === "updateClarifiedTopic") {
      await session.updateClarifiedTopic(body.topic);
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error in /api/session/:threadId/update:", error);
    return c.json({ error: "Failed to update session" }, 500);
  }
});

// Get session state
app.get("/api/session/:threadId", async (c) => {
  try {
    const threadId = c.req.param("threadId");
    const session = client.researchSession.getOrCreate([threadId]);
    const state = await session.getState();
    return c.json(state);
  } catch (error) {
    console.error("Error in /api/session/:threadId GET:", error);
    return c.json({ error: "Failed to get session state" }, 500);
  }
});

// List all sessions (admin endpoint)
app.get("/api/sessions", async (c) => {
  try {
    // This would require additional Rivet API to list all sessions
    // For now, return empty array
    return c.json({ sessions: [] });
  } catch (error) {
    console.error("Error in /api/sessions:", error);
    return c.json({ error: "Failed to list sessions" }, 500);
  }
});

const port = process.env.PORT || 6420;
console.log(`🚀 Rivet server starting on port ${port}`);
console.log(`📊 Postgres: ${postgresUrl ? "✅ Configured" : "⚠️  Not configured (using file storage)"}`);
console.log(`📦 Namespace: ${namespace}`);
console.log(`🔑 Admin Token: ${adminToken ? "✅ Configured" : "⚠️  Not configured"}`);
console.log(`🌐 CORS origins: ${allowedOrigins.join(", ")}`);

// Start the server with Hono
serve({
  fetch: app.fetch,
  port: Number(port),
});

