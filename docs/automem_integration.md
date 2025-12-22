# AutoMem Integration Guide

AutoMem provides intelligent memory management for Trade Pro, optimized for chat history storage and fine-tuning data collection.

## Overview

AutoMem integration enables:
- **Persistent Chat Storage**: All conversations are automatically stored
- **Fine-Tuning Data Collection**: Export conversations in formats suitable for model fine-tuning
- **Intelligent Search**: Search past conversations by content or metadata
- **Analytics**: Get statistics about stored conversations
- **Optimization**: Use collected data to improve AI performance over time

## Architecture

```
User Chat → LangGraph → ChatStreamManager → [Postgres/MongoDB] + [AutoMem]
                                                      ↓
                                            Fine-Tuning Export
```

AutoMem runs alongside your existing database storage:
- **Primary Storage**: Postgres/MongoDB (existing)
- **Memory Storage**: AutoMem (for fine-tuning and advanced features)

## Setup

### 1. Configure AutoMem Service

Add to `.env`:

```bash
# AutoMem Configuration
ENABLE_AUTOMEM=true
AUTOMEM_URL=http://localhost:8001
AUTOMEM_API_KEY=your-api-key-here
```

For Railway deployment:
```bash
AUTOMEM_URL=https://your-automem-service.up.railway.app
AUTOMEM_API_KEY=${{AutoMem.API_KEY}}
```

### 2. AutoMem Service Endpoints

AutoMem should provide these endpoints:

- `POST /api/memories/conversations` - Store complete conversation
- `POST /api/memories/messages` - Store single message
- `GET /api/memories/conversations/{thread_id}` - Retrieve conversation
- `POST /api/memories/search` - Search conversations
- `POST /api/memories/export/finetuning` - Export for fine-tuning
- `GET /api/memories/stats` - Get statistics

### 3. Integration Points

AutoMem is automatically integrated at:

1. **Chat Completion**: When a conversation finishes, it's stored in AutoMem
2. **Message Streaming**: Messages can be stored incrementally (optional)
3. **Export API**: `/api/automem/export/finetuning` for data export

## Usage

### Automatic Storage

Conversations are automatically stored when they complete. No code changes needed.

### Export Fine-Tuning Data

```bash
# Export in OpenAI format
curl -X POST http://localhost:8000/api/automem/export/finetuning \
  -H "Content-Type: application/json" \
  -d '{
    "format": "openai",
    "filters": {
      "date_range": {
        "start": "2025-01-01",
        "end": "2025-01-31"
      },
      "quality_score": {"min": 0.8}
    }
  }'
```

### Search Conversations

```bash
curl "http://localhost:8000/api/automem/search?query=Charizard&limit=10"
```

### Get Statistics

```bash
curl http://localhost:8000/api/automem/stats
```

## Fine-Tuning Formats

### OpenAI Format

```json
{
  "messages": [
    {"role": "user", "content": "What's the value of PSA 10 Charizard?"},
    {"role": "assistant", "content": "A PSA 10 Charizard from Base Set..."}
  ]
}
```

### Alpaca Format

```json
{
  "instruction": "Analyze trading card market value",
  "input": "PSA 10 Charizard",
  "output": "A PSA 10 Charizard from Base Set..."
}
```

### Custom Format (Trade Pro)

```json
{
  "thread_id": "abc123",
  "topic": "Trading card market research",
  "messages": [...],
  "metadata": {
    "locale": "en-US",
    "report_style": "academic",
    "quality_score": 0.95
  }
}
```

## Integration with Rivet

AutoMem works alongside Rivet:

- **Rivet**: Real-time state management for active conversations
- **AutoMem**: Long-term storage and fine-tuning data collection

Both systems complement each other:
- Rivet handles active session state
- AutoMem stores completed conversations for analysis

## Best Practices

### 1. Quality Filtering

Only export high-quality conversations for fine-tuning:

```python
filters = {
    "quality_score": {"min": 0.8},
    "message_count": {"min": 4},  # At least 2 exchanges
    "completion_status": "complete"
}
```

### 2. Privacy Considerations

- Anonymize user data before export
- Remove sensitive information (API keys, personal data)
- Get user consent for fine-tuning data usage

### 3. Regular Exports

Set up scheduled exports for fine-tuning:

```bash
# Weekly export script
curl -X POST http://localhost:8000/api/automem/export/finetuning \
  -H "Content-Type: application/json" \
  -d '{
    "format": "openai",
    "filters": {
      "date_range": {
        "start": "last_week"
      }
    }
  }' > finetuning_data_$(date +%Y%m%d).jsonl
```

### 4. Data Validation

Before fine-tuning, validate exported data:

- Check message quality
- Ensure proper formatting
- Verify conversation completeness
- Remove duplicates

## API Reference

### GET `/api/automem/stats`

Get statistics about stored conversations.

**Query Parameters:**
- `thread_id` (optional): Filter by specific thread

**Response:**
```json
{
  "total_conversations": 1234,
  "total_messages": 5678,
  "date_range": {
    "start": "2025-01-01",
    "end": "2025-01-31"
  }
}
```

### GET `/api/automem/conversations/{thread_id}`

Retrieve a specific conversation.

**Response:**
```json
{
  "thread_id": "abc123",
  "messages": [
    {"role": "user", "content": "..."},
    {"role": "assistant", "content": "..."}
  ]
}
```

### POST `/api/automem/search`

Search conversations.

**Query Parameters:**
- `query`: Search query string
- `limit`: Maximum results (default: 10)
- `filters`: JSON filters (optional)

**Response:**
```json
{
  "results": [
    {
      "thread_id": "abc123",
      "relevance_score": 0.95,
      "snippet": "..."
    }
  ]
}
```

### POST `/api/automem/export/finetuning`

Export conversations for fine-tuning.

**Request Body:**
```json
{
  "format": "openai",
  "filters": {
    "date_range": {"start": "2025-01-01", "end": "2025-01-31"},
    "quality_score": {"min": 0.8}
  }
}
```

**Response:**
```json
{
  "format": "openai",
  "count": 100,
  "examples": [...]
}
```

## Troubleshooting

### AutoMem Not Storing Conversations

1. Check `ENABLE_AUTOMEM=true` in `.env`
2. Verify AutoMem service is running
3. Check AutoMem URL is correct
4. Review logs for connection errors

### Export Returns Empty Results

1. Verify conversations exist in AutoMem
2. Check filter criteria aren't too restrictive
3. Ensure date range includes stored conversations

### Performance Issues

1. AutoMem storage is async and non-blocking
2. If AutoMem is slow, it won't affect chat performance
3. Consider rate limiting for exports

## Next Steps

1. **Deploy AutoMem Service**: Set up AutoMem on Railway or your infrastructure
2. **Enable Integration**: Set `ENABLE_AUTOMEM=true` in `.env`
3. **Collect Data**: Let conversations accumulate over time
4. **Export Periodically**: Export high-quality conversations for fine-tuning
5. **Fine-Tune Model**: Use exported data to improve AI performance
6. **Iterate**: Continue collecting and fine-tuning for continuous improvement

## Integration with Rivet

For optimal setup:

1. **Rivet**: Handles real-time state for active conversations
2. **AutoMem**: Stores completed conversations for long-term analysis
3. **Postgres/MongoDB**: Primary storage (existing)

All three systems work together:
- Rivet provides real-time state management
- AutoMem enables fine-tuning data collection
- Database provides primary persistence

This architecture gives you:
- Real-time conversation state (Rivet)
- Long-term storage (Database)
- Fine-tuning capabilities (AutoMem)

