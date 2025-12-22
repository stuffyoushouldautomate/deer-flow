# Environment Variables Explained

This document explains the key environment variables in your `.env` file, particularly lines 26-30 which configure **Rivet** and **AutoMem** integrations.

## Lines 26-30 Overview

These lines configure two powerful integrations:

```bash
ENABLE_RIVET=true                                    # Line 26
RIVET_SERVER_URL=https://rivet-production-46c4...   # Line 27
ENABLE_AUTOMEM=true                                 # Line 28
AUTOMEM_URL=https://memory-service-production-9739... # Line 29
AUTOMEM_API_KEY=6cm9e06gb3w23wflgk0xu70haf7fom0c    # Line 30
```

---

## 🔄 Rivet (Real-Time State Management)

### What It Is
**Rivet** is an actor-based framework (similar to Cloudflare Durable Objects) that provides **real-time state management** for active conversations.

### Purpose
- **Real-time conversation state**: Tracks what's happening in an active chat session
- **Live updates**: Frontend gets instant updates when research status changes
- **Persistent actors**: Each conversation thread has its own persistent actor instance

### What It Does in Trade Pro

1. **Tracks Research Progress**:
   - Current plan steps
   - Which step is being executed
   - Research status (planning → researching → reporting → complete)
   - Observations and findings

2. **Powers the Loading Animation**:
   - The `DeepResearchLoader` component uses Rivet state to show:
     - Current task being worked on
     - Progress through research steps
     - Real-time status updates

3. **Frontend Integration**:
   - React hook `useRivetSession()` connects to Rivet
   - Gets live updates via WebSocket/SSE
   - Updates UI automatically when state changes

### Benefits

✅ **Better UX**: Users see real-time progress instead of waiting  
✅ **State Persistence**: Conversation state survives server restarts  
✅ **Scalable**: Each conversation is an isolated actor  
✅ **Real-time**: Frontend gets instant updates  

### How It Works

```
User sends message
    ↓
Python backend updates Rivet actor state
    ↓
Rivet broadcasts update to frontend
    ↓
Frontend React hook receives update
    ↓
UI updates automatically (loading animation, status, etc.)
```

### Configuration

- **ENABLE_RIVET**: Set to `true` to enable Rivet integration
- **RIVET_SERVER_URL**: Your Rivet server URL (deployed on Railway)

### Current Status
✅ **Active** - Your Rivet server is running on Railway and connected

---

## 🧠 AutoMem (Long-Term Memory & Fine-Tuning)

### What It Is
**AutoMem** is a memory management system designed for **chat history storage** and **fine-tuning data collection**.

### Purpose
- **Persistent chat storage**: All conversations are automatically stored
- **Fine-tuning data**: Export conversations in formats suitable for AI model fine-tuning
- **Intelligent search**: Search past conversations by content or metadata
- **Analytics**: Get statistics about stored conversations

### What It Does in Trade Pro

1. **Automatic Storage**:
   - When a conversation completes, it's automatically stored in AutoMem
   - Runs in background (non-blocking, won't slow down chat)
   - Stores complete conversation history with metadata

2. **Fine-Tuning Data Collection**:
   - Collects high-quality conversations for model improvement
   - Exports in formats like OpenAI, Alpaca, or custom formats
   - Filters conversations by quality, date, topic, etc.

3. **Search & Analytics**:
   - Search past conversations: "Find all conversations about Charizard"
   - Get statistics: total conversations, messages, date ranges
   - Analyze conversation patterns

### Benefits

✅ **Model Improvement**: Collect data to fine-tune your AI model  
✅ **Better Responses**: Use past conversations to improve future ones  
✅ **Analytics**: Understand what users are asking about  
✅ **Search**: Find specific conversations quickly  
✅ **Non-Intrusive**: Runs in background, doesn't affect performance  

### How It Works

```
Conversation completes
    ↓
ChatStreamManager stores in Postgres/MongoDB (primary storage)
    ↓
Also stores in AutoMem (for fine-tuning)
    ↓
AutoMem indexes and stores conversation
    ↓
Later: Export conversations for fine-tuning
```

### Configuration

- **ENABLE_AUTOMEM**: Set to `true` to enable AutoMem integration
- **AUTOMEM_URL**: Your AutoMem service URL (deployed on Railway)
- **AUTOMEM_API_KEY**: API key for authenticating with AutoMem service

### Current Status
✅ **Active** - Your AutoMem service is running on Railway and connected

---

## 🏗️ Architecture: How They Work Together

```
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
│  (State)    │  │  Export      │
└─────────────┘  └─────────────┘
```

### Three-Layer Storage Strategy

1. **Rivet (Real-Time)**: Active conversation state
   - Tracks current research progress
   - Updates frontend in real-time
   - Cleared when conversation ends

2. **Postgres/MongoDB (Primary)**: Main conversation storage
   - Complete conversation history
   - Used for chat history retrieval
   - Backup and primary persistence

3. **AutoMem (Long-Term)**: Fine-tuning data collection
   - Stores conversations for model improvement
   - Enables search and analytics
   - Exports for fine-tuning

---

## 📊 Use Cases & Benefits

### Rivet Use Cases

1. **Loading Animation**: Show real-time progress during research
2. **Status Updates**: "Currently researching step 3 of 5..."
3. **Plan Tracking**: Show which research steps are complete
4. **Real-time Feedback**: User sees updates instantly

### AutoMem Use Cases

1. **Fine-Tuning**: Export conversations to improve AI model
2. **Search**: "Find all conversations about PSA 10 cards"
3. **Analytics**: "How many users asked about Charizard this month?"
4. **Quality Improvement**: Use high-quality conversations to train better models

---

## 🚀 How to Use

### Rivet (Already Active)
- ✅ Already configured and working
- Frontend automatically connects via `useRivetSession()` hook
- No additional setup needed

### AutoMem (Already Active)
- ✅ Already configured and working
- Conversations are automatically stored
- To export for fine-tuning:

```bash
# Export conversations for fine-tuning
curl -X POST http://localhost:8000/api/automem/export/finetuning \
  -H "Content-Type: application/json" \
  -d '{
    "format": "openai",
    "filters": {
      "date_range": {
        "start": "2025-01-01",
        "end": "2025-01-31"
      }
    }
  }'
```

### Search Conversations

```bash
# Search past conversations
curl -X POST http://localhost:8000/api/automem/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Charizard",
    "limit": 10
  }'
```

### Get Statistics

```bash
# Get conversation statistics
curl http://localhost:8000/api/automem/stats
```

---

## ⚙️ Configuration Options

### Disable Rivet
If you want to disable Rivet (not recommended):
```bash
ENABLE_RIVET=false
```

### Disable AutoMem
If you want to disable AutoMem:
```bash
ENABLE_AUTOMEM=false
```

### Local Development
For local development, you can use local URLs:
```bash
RIVET_SERVER_URL=http://localhost:6420
AUTOMEM_URL=http://localhost:8001
```

---

## 🔍 Monitoring & Debugging

### Check Rivet Status
```bash
curl https://rivet-production-46c4.up.railway.app/health
```

### Check AutoMem Status
```bash
curl http://localhost:8000/api/automem/health
```

### View Rivet State (Frontend)
Open browser DevTools → React DevTools → Check `useRivetSession()` hook state

---

## 📈 Future Benefits

### Short-Term
- ✅ Real-time loading animations
- ✅ Better user experience
- ✅ Conversation history storage

### Long-Term
- 🎯 **Model Fine-Tuning**: Use collected conversations to improve AI responses
- 🎯 **Better Understanding**: Analyze what users are asking about
- 🎯 **Personalization**: Use past conversations to personalize responses
- 🎯 **Quality Improvement**: Continuously improve AI based on real usage data

---

## 🎯 Summary

**Rivet** = Real-time state management for active conversations  
**AutoMem** = Long-term storage and fine-tuning data collection  

Both are **already active** and working together to:
1. Provide better UX (real-time updates)
2. Store conversation history
3. Enable future model improvements through fine-tuning

You don't need to do anything - they're working automatically! 🚀

