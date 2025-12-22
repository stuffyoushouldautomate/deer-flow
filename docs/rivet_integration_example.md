# Rivet Integration - Quick Start Example

This document provides a practical example of integrating Rivet into DeerFlow, starting with a minimal implementation.

## Step 1: Setup Rivet Server

Create a new directory for the Rivet server:

```bash
mkdir rivet-server
cd rivet-server
npm init -y
npm install rivetkit @hono/node-server
npm install -D typescript @types/node tsx
```

## Step 2: Create Actor Registry

`rivet-server/registry.ts`:

```typescript
import { actor, setup } from "rivetkit";
import type { Plan, Resource } from "./types";

// Research Session Actor - Main actor for each research thread
export const researchSession = actor({
  state: {
    threadId: "",
    researchTopic: "",
    clarifiedTopic: "",
    observations: [] as string[],
    resources: [] as Resource[],
    planIterations: 0,
    currentPlan: null as Plan | null,
    finalReport: "",
    status: "idle" as "idle" | "coordinating" | "planning" | "researching" | "reporting" | "complete",
    locale: "en-US",
    autoAcceptedPlan: false,
  },
  actions: {
    // Initialize a new research session
    initialize: (c, data: { threadId: string; topic: string; locale?: string }) => {
      c.state.threadId = data.threadId;
      c.state.researchTopic = data.topic;
      c.state.locale = data.locale || "en-US";
      c.state.status = "coordinating";
      c.broadcast("sessionInitialized", {
        threadId: c.state.threadId,
        topic: c.state.researchTopic,
      });
      return c.state;
    },

    // Update research topic after clarification
    updateClarifiedTopic: (c, topic: string) => {
      c.state.clarifiedTopic = topic;
      c.broadcast("topicClarified", { topic });
      return c.state;
    },

    // Update current plan
    updatePlan: (c, plan: Plan) => {
      c.state.currentPlan = plan;
      c.state.planIterations++;
      c.broadcast("planUpdated", { plan });
      return c.state;
    },

    // Add observation from research
    addObservation: (c, observation: string) => {
      c.state.observations.push(observation);
      c.broadcast("observationAdded", { observation });
      return c.state;
    },

    // Add resource
    addResource: (c, resource: Resource) => {
      c.state.resources.push(resource);
      c.broadcast("resourceAdded", { resource });
      return c.state;
    },

    // Update status
    updateStatus: (c, status: typeof c.state.status) => {
      c.state.status = status;
      c.broadcast("statusChanged", { status });
      return c.state;
    },

    // Complete report
    completeReport: (c, report: string) => {
      c.state.finalReport = report;
      c.state.status = "complete";
      c.broadcast("reportComplete", { report });
      return c.state;
    },

    // Get current state
    getState: (c) => {
      return c.state;
    },
  },
});

// Setup registry
export const registry = setup({
  use: { researchSession },
});
```

## Step 3: Create Server

`rivet-server/server.ts`:

```typescript
import { registry } from "./registry";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { cors } from "hono/cors";

// Start Rivet
const { client } = registry.start();

const app = new Hono();

// CORS middleware
app.use("*", cors({
  origin: ["http://localhost:3000"],
  allowMethods: ["GET", "POST", "OPTIONS"],
  allowHeaders: ["Content-Type"],
}));

// Health check
app.get("/health", (c) => {
  return c.json({ status: "ok" });
});

// Get or create research session
app.post("/api/session/:threadId", async (c) => {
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
});

// Update session state (called from Python backend)
app.post("/api/session/:threadId/update", async (c) => {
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
  }
  
  return c.json({ success: true });
});

// Get session state
app.get("/api/session/:threadId", async (c) => {
  const threadId = c.req.param("threadId");
  const session = client.researchSession.getOrCreate([threadId]);
  const state = await session.getState();
  return c.json(state);
});

const port = 8080;
console.log(`Rivet server running on http://localhost:${port}`);

serve({
  fetch: app.fetch,
  port,
});
```

## Step 4: Python Client Wrapper

`src/integrations/rivet_client.py`:

```python
"""Rivet client for updating actor state from Python backend."""
import httpx
import logging
from typing import Dict, Any, Optional
from src.prompts.planner_model import Plan

logger = logging.getLogger(__name__)


class RivetClient:
    """Client for communicating with Rivet server."""
    
    def __init__(self, base_url: str = "http://localhost:8080"):
        self.base_url = base_url
        self.client = httpx.AsyncClient(base_url=base_url, timeout=30.0)
    
    async def initialize_session(
        self,
        thread_id: str,
        topic: str,
        locale: str = "en-US"
    ) -> Dict[str, Any]:
        """Initialize a new research session."""
        try:
            response = await self.client.post(
                f"/api/session/{thread_id}",
                json={"initialize": True, "topic": topic, "locale": locale}
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Failed to initialize session: {e}")
            return {}
    
    async def update_plan(
        self,
        thread_id: str,
        plan: Plan
    ) -> bool:
        """Update the current plan in the session."""
        try:
            # Convert Plan to dict
            plan_dict = plan.model_dump() if hasattr(plan, 'model_dump') else plan.dict()
            
            response = await self.client.post(
                f"/api/session/{thread_id}/update",
                json={"action": "updatePlan", "plan": plan_dict}
            )
            response.raise_for_status()
            return True
        except Exception as e:
            logger.error(f"Failed to update plan: {e}")
            return False
    
    async def add_observation(
        self,
        thread_id: str,
        observation: str
    ) -> bool:
        """Add an observation to the session."""
        try:
            response = await self.client.post(
                f"/api/session/{thread_id}/update",
                json={"action": "addObservation", "observation": observation}
            )
            response.raise_for_status()
            return True
        except Exception as e:
            logger.error(f"Failed to add observation: {e}")
            return False
    
    async def update_status(
        self,
        thread_id: str,
        status: str
    ) -> bool:
        """Update the session status."""
        try:
            response = await self.client.post(
                f"/api/session/{thread_id}/update",
                json={"action": "updateStatus", "status": status}
            )
            response.raise_for_status()
            return True
        except Exception as e:
            logger.error(f"Failed to update status: {e}")
            return False
    
    async def complete_report(
        self,
        thread_id: str,
        report: str
    ) -> bool:
        """Mark the report as complete."""
        try:
            response = await self.client.post(
                f"/api/session/{thread_id}/update",
                json={"action": "completeReport", "report": report}
            )
            response.raise_for_status()
            return True
        except Exception as e:
            logger.error(f"Failed to complete report: {e}")
            return False
    
    async def get_session_state(
        self,
        thread_id: str
    ) -> Optional[Dict[str, Any]]:
        """Get the current session state."""
        try:
            response = await self.client.get(f"/api/session/{thread_id}")
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Failed to get session state: {e}")
            return None
    
    async def close(self):
        """Close the HTTP client."""
        await self.client.aclose()


# Global instance (optional, can use dependency injection)
_rivet_client: Optional[RivetClient] = None


def get_rivet_client() -> Optional[RivetClient]:
    """Get the global Rivet client instance."""
    global _rivet_client
    if _rivet_client is None:
        from src.config.loader import get_bool_env, get_str_env
        if get_bool_env("ENABLE_RIVET", False):
            base_url = get_str_env("RIVET_SERVER_URL", "http://localhost:8080")
            _rivet_client = RivetClient(base_url=base_url)
    return _rivet_client
```

## Step 5: Integrate into LangGraph Nodes

Modify `src/graph/nodes.py` to use Rivet:

```python
# Add at the top
from src.integrations.rivet_client import get_rivet_client

# In coordinator_node
async def coordinator_node(state: State, config: RunnableConfig):
    rivet = get_rivet_client()
    thread_id = config.get("configurable", {}).get("thread_id", "")
    
    # Initialize session if first time
    if rivet and thread_id:
        research_topic = state.get("research_topic", "")
        locale = state.get("locale", "en-US")
        await rivet.initialize_session(thread_id, research_topic, locale)
        await rivet.update_status(thread_id, "coordinating")
    
    # ... existing coordinator logic ...
    
    return Command(update=state, goto="planner")

# In planner_node
async def planner_node(state: State, config: RunnableConfig):
    rivet = get_rivet_client()
    thread_id = config.get("configurable", {}).get("thread_id", "")
    
    # ... existing planner logic ...
    
    # Update plan in Rivet
    if rivet and thread_id and current_plan:
        await rivet.update_plan(thread_id, current_plan)
        await rivet.update_status(thread_id, "planning")
    
    return Command(update=state, goto="research_team")

# In reporter_node
async def reporter_node(state: State, config: RunnableConfig):
    rivet = get_rivet_client()
    thread_id = config.get("configurable", {}).get("thread_id", "")
    
    # ... existing reporter logic ...
    
    # Complete report in Rivet
    if rivet and thread_id and final_report:
        await rivet.complete_report(thread_id, final_report)
        await rivet.update_status(thread_id, "complete")
    
    return Command(update=state, goto=END)
```

## Step 6: Frontend Integration

`web/src/core/rivet/client.ts`:

```typescript
import { createClient } from "rivetkit/client";
import type { registry } from "../../../rivet-server/registry";

const RIVET_URL = process.env.NEXT_PUBLIC_RIVET_URL || "http://localhost:8080";

export const rivetClient = createClient<typeof registry>(RIVET_URL);

export async function connectToResearchSession(threadId: string) {
  const session = rivetClient.researchSession.getOrCreate([threadId]);
  const connection = session.connect();
  
  // Set up event listeners
  connection.on("sessionInitialized", (data) => {
    console.log("Session initialized:", data);
  });
  
  connection.on("planUpdated", (data) => {
    // Update plan in UI
    console.log("Plan updated:", data.plan);
  });
  
  connection.on("observationAdded", (data) => {
    // Append observation
    console.log("Observation added:", data.observation);
  });
  
  connection.on("statusChanged", (data) => {
    // Update status indicator
    console.log("Status changed:", data.status);
  });
  
  connection.on("reportComplete", (data) => {
    // Show complete report
    console.log("Report complete:", data.report);
  });
  
  return connection;
}
```

## Step 7: Environment Configuration

Add to `.env`:

```bash
# Rivet Integration
ENABLE_RIVET=false  # Set to true to enable Rivet
RIVET_SERVER_URL=http://localhost:8080
```

Add to `web/.env.local`:

```bash
NEXT_PUBLIC_RIVET_URL=http://localhost:8080
```

## Step 8: Running the System

1. **Start Rivet Server:**
```bash
cd rivet-server
npx tsx --watch server.ts
```

2. **Start Python Backend:**
```bash
# Already running, but ensure ENABLE_RIVET=true in .env
uv run server.py --reload
```

3. **Start Frontend:**
```bash
cd web
pnpm dev
```

## Testing

Test the integration:

```bash
# Health check
curl http://localhost:8080/health

# Initialize session
curl -X POST http://localhost:8080/api/session/test-123 \
  -H "Content-Type: application/json" \
  -d '{"initialize": true, "topic": "Test research", "locale": "en-US"}'

# Get session state
curl http://localhost:8080/api/session/test-123
```

## Next Steps

1. **Add More Events**: Extend the actor to broadcast more granular events
2. **Error Handling**: Add comprehensive error handling
3. **Persistence**: Configure Rivet to use PostgreSQL/MongoDB for persistence
4. **Authentication**: Add authentication if needed
5. **Monitoring**: Add logging and monitoring

## Benefits of This Approach

1. ✅ **Gradual Migration**: Can run alongside existing system
2. ✅ **Type Safety**: TypeScript provides type safety
3. ✅ **Real-time Updates**: Bidirectional communication
4. ✅ **Persistent State**: State survives server restarts
5. ✅ **Scalable**: Easy to scale horizontally

