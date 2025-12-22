"""API endpoints for AutoMem integration."""
from typing import List, Optional

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from src.integrations.automem import get_automem_client

router = APIRouter(prefix="/api/automem", tags=["automem"])


class ExportRequest(BaseModel):
    """Request model for exporting fine-tuning data."""
    filters: Optional[dict] = Field(None, description="Filters for conversation selection")
    format: str = Field("openai", description="Export format: openai, alpaca, or custom")


class ConversationStatsResponse(BaseModel):
    """Response model for conversation statistics."""
    total_conversations: int
    total_messages: int
    date_range: dict
    topics: List[str]


@router.get("/stats")
async def get_stats(thread_id: Optional[str] = Query(None, description="Optional thread ID filter")):
    """Get statistics about stored conversations."""
    client = get_automem_client()
    if not client:
        raise HTTPException(status_code=503, detail="AutoMem is not enabled")
    
    stats = await client.get_conversation_stats(thread_id)
    return stats


@router.get("/conversations/{thread_id}")
async def get_conversation(thread_id: str):
    """Retrieve a specific conversation."""
    client = get_automem_client()
    if not client:
        raise HTTPException(status_code=503, detail="AutoMem is not enabled")
    
    messages = await client.retrieve_conversation(thread_id)
    if messages is None:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    return {"thread_id": thread_id, "messages": messages}


class SearchRequest(BaseModel):
    """Request model for searching conversations."""
    query: str = Field(..., description="Search query")
    limit: int = Field(10, description="Maximum number of results")
    filters: Optional[dict] = Field(None, description="Additional filters")


@router.post("/search")
async def search_conversations(request: SearchRequest):
    """Search conversations by content or metadata."""
    client = get_automem_client()
    if not client:
        raise HTTPException(status_code=503, detail="AutoMem is not enabled")
    
    results = await client.search_conversations(request.query, request.limit, request.filters)
    return {"results": results}


@router.post("/export/finetuning")
async def export_for_finetuning(request: ExportRequest):
    """
    Export conversations in format suitable for fine-tuning.
    
    This endpoint exports conversations that can be used to fine-tune
    the AI model for better performance on trading card market research.
    """
    client = get_automem_client()
    if not client:
        raise HTTPException(status_code=503, detail="AutoMem is not enabled")
    
    examples = await client.export_for_finetuning(request.filters, request.format)
    return {
        "format": request.format,
        "count": len(examples),
        "examples": examples,
    }


@router.get("/health")
async def health_check():
    """Check AutoMem service health."""
    client = get_automem_client()
    if client and client.enabled:
        return {"status": "enabled", "url": client.base_url}
    return {"status": "disabled"}

