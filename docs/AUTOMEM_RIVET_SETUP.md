# AutoMem + Rivet Integration Setup

Complete guide for integrating AutoMem (memory storage) with Rivet (real-time state) for Trade Pro.

## Architecture Overview

```
┌─────────────┐
│   User      │
│  (Frontend) │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────┐
│      Python Backend (FastAPI)       │
│  ┌───────────────────────────────┐ │
│  │  LangGraph Multi-Agent System │ │
│  └───────────┬───────────────────┘ │
│              │                      │
│  ┌──────────▼──────────┐          │
│  │ ChatStreamManager    │          │
│  └───┬──────────────┬───┘          │
└──────┼──────────────┼──────────────┘
       │              │
       ▼              ▼
┌─────────────┐  ┌─────────────┐
│  Rivet      │  │  AutoMem    │
│ (Real-time) │  │ (Long-term) │
└─────────────┘  └─────────────┘
       │              │
       ▼              ▼
┌─────────────┐  ┌─────────────┐
│  Postgres   │  │  Fine-tune  │
│  (State)    │  │  Export     │
└─────────────┘  └─────────────┘
```

## System Roles

### Rivet (Real-Time State)
- **Purpose**: Active conversation state management
- **Storage**: Postgres (via Railway)
- **Use Case**: Track current research progress, plan updates, observations
- **Access**: Real-time via WebSocket/SSE

### AutoMem (Long-Term Memory)
- **Purpose**: Chat history storage for fine-tuning
- **Storage**: AutoMem service (separate database)
- **Use Case**: Collect conversations for model improvement
- **Access**: REST API for export and analysis

### Postgres/MongoDB (Primary Storage)
- **Purpose**: Primary conversation persistence
- **Storage**: Existing database
- **Use Case**: Chat history retrieval, backup
- **Access**: Direct database queries

## Railway Configuration

### Rivet Service (Already Set Up)

Your existing Rivet service on Railway:

```bash
PORT=6420
RIVET__AUTH__ADMIN_TOKEN=sABd1w7MdcmmPHAPnW7c1ceVtDP3RlmeMlOBceRpsXD
RIVET__POSTGRES__URL=${{Postgres.DATABASE_URL}}
FRONTEND_URL=https://your-frontend-domain.com
```

### AutoMem Service (New)

Create a new AutoMem service on Railway:

```bash
# AutoMem Configuration
PORT=8001
AUTOMEM_DATABASE_URL=${{Postgres.DATABASE_URL}}
AUTOMEM_API_KEY=your-secret-api-key
ENABLE_SEARCH=true
ENABLE_EXPORT=true
```

Or use a separate Postgres database for AutoMem:

```bash
AUTOMEM_DATABASE_URL=${{AutoMemPostgres.DATABASE_URL}}
```

## Backend Configuration

### Update `.env`

```bash
# Rivet Integration (Real-time State)
ENABLE_RIVET=true
RIVET_SERVER_URL=https://your-rivet-service.up.railway.app

# AutoMem Integration (Long-term Memory)
ENABLE_AUTOMEM=true
AUTOMEM_URL=https://your-automem-service.up.railway.app
AUTOMEM_API_KEY=your-automem-api-key
```

## Data Flow

### 1. Active Conversation (Real-Time)

```
User Message → LangGraph → Rivet (update state)
                      ↓
              Stream to Frontend
```

**Rivet tracks:**
- Current plan
- Research status
- Observations
- Resources found

### 2. Conversation Completion (Storage)

```
Conversation Ends → ChatStreamManager
                        ├─→ Postgres/MongoDB (primary)
                        ├─→ Rivet (final state)
                        └─→ AutoMem (for fine-tuning)
```

**AutoMem stores:**
- Complete conversation history
- Message metadata
- Quality metrics
- User feedback

### 3. Fine-Tuning Export

```
AutoMem → Export API → Fine-tuning Format
                           ↓
                    Model Training
```

## Integration Points

### Rivet Integration

Rivet is used for:
- Real-time state updates during research
- Plan tracking and updates
- Observation collection
- Status management

**Python Backend:**
```python
from src.integrations.rivet_client import get_rivet_client

rivet = get_rivet_client()
await rivet.update_plan(thread_id, plan)
await rivet.add_observation(thread_id, observation)
```

### AutoMem Integration

AutoMem is used for:
- Storing completed conversations
- Exporting fine-tuning data
- Searching past conversations
- Analytics and statistics

**Automatic Storage:**
- Conversations are automatically stored when they complete
- No code changes needed (already integrated)

**Manual Export:**
```python
from src.integrations.automem import get_automem_client

automem = get_automem_client()
examples = await automem.export_for_finetuning(
    filters={"quality_score": {"min": 0.8}},
    format="openai"
)
```

## API Endpoints

### Rivet Endpoints

- `POST /api/session/{threadId}` - Initialize/update session
- `GET /api/session/{threadId}` - Get session state
- `POST /api/session/{threadId}/update` - Update state

### AutoMem Endpoints

- `GET /api/automem/stats` - Get statistics
- `GET /api/automem/conversations/{thread_id}` - Get conversation
- `POST /api/automem/search` - Search conversations
- `POST /api/automem/export/finetuning` - Export for fine-tuning
- `GET /api/automem/health` - Health check

## Fine-Tuning Workflow

### 1. Collect Data

Let conversations accumulate over time. AutoMem automatically stores all completed conversations.

### 2. Filter High-Quality Conversations

```bash
curl -X POST http://localhost:8000/api/automem/export/finetuning \
  -H "Content-Type: application/json" \
  -d '{
    "format": "openai",
    "filters": {
      "quality_score": {"min": 0.8},
      "message_count": {"min": 4},
      "completion_status": "complete"
    }
  }'
```

### 3. Export and Validate

Export conversations in OpenAI format, validate quality, and prepare for training.

### 4. Fine-Tune Model

Use exported data to fine-tune your model for better trading card market research.

### 5. Deploy and Iterate

Deploy improved model and continue collecting data for future iterations.

## Best Practices

### 1. Separate Concerns

- **Rivet**: Real-time state (active conversations)
- **AutoMem**: Long-term storage (completed conversations)
- **Database**: Primary persistence (backup and retrieval)

### 2. Quality Filtering

Only export high-quality conversations:
- Minimum message count
- Quality score threshold
- Completion status
- User feedback (if available)

### 3. Privacy and Security

- Anonymize user data before export
- Remove sensitive information
- Get user consent for fine-tuning
- Secure API keys

### 4. Regular Exports

Set up scheduled exports:
- Weekly exports for incremental improvements
- Monthly exports for major model updates
- Quarterly reviews of data quality

## Monitoring

### Rivet Health

```bash
curl https://your-rivet-service.up.railway.app/health
```

### AutoMem Health

```bash
curl http://localhost:8000/api/automem/health
```

### Statistics

```bash
# Overall stats
curl http://localhost:8000/api/automem/stats

# Thread-specific stats
curl http://localhost:8000/api/automem/stats?thread_id=abc123
```

## Troubleshooting

### Rivet Connection Issues

1. Verify `RIVET_SERVER_URL` is correct
2. Check Railway Rivet service is running
3. Verify Postgres is linked to Rivet service
4. Check CORS configuration

### AutoMem Storage Issues

1. Verify `ENABLE_AUTOMEM=true`
2. Check AutoMem service is running
3. Verify API key is correct
4. Review logs for storage errors

### Export Issues

1. Ensure conversations exist in AutoMem
2. Check filter criteria
3. Verify export format is supported
4. Review AutoMem service logs

## Next Steps

1. ✅ Rivet service deployed on Railway
2. ✅ AutoMem service deployed on Railway
3. ✅ Backend `.env` configured
4. ✅ Test Rivet integration
5. ✅ Test AutoMem storage
6. ✅ Collect conversation data
7. ✅ Export fine-tuning data
8. ✅ Fine-tune model
9. ✅ Deploy improved model
10. ✅ Iterate and improve

## Summary

This architecture provides:

- **Real-Time State**: Rivet for active conversation tracking
- **Long-Term Storage**: AutoMem for fine-tuning data collection
- **Primary Persistence**: Database for backup and retrieval
- **Fine-Tuning Pipeline**: Export and improve model over time

All systems work together to provide:
1. Better user experience (real-time updates)
2. Continuous improvement (fine-tuning data)
3. Reliable storage (multiple backups)
4. Model optimization (data-driven improvements)

