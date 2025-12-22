"""AutoMem integration for chat memory storage and fine-tuning data collection."""
import json
import logging
from datetime import datetime
from typing import Dict, List, Optional, Any
from uuid import uuid4

import httpx
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, SystemMessage

from src.config.loader import get_bool_env, get_str_env

logger = logging.getLogger(__name__)


class AutoMemClient:
    """
    Client for AutoMem memory management system.
    
    AutoMem provides intelligent memory storage optimized for:
    - Chat history persistence
    - Fine-tuning data collection
    - Conversation context management
    - Long-term memory retrieval
    """
    
    def __init__(self, base_url: Optional[str] = None, api_key: Optional[str] = None):
        self.base_url = base_url or get_str_env("AUTOMEM_URL", "http://localhost:8001")
        self.api_key = api_key or get_str_env("AUTOMEM_API_KEY", "")
        self.enabled = get_bool_env("ENABLE_AUTOMEM", False)
        
        self.client = httpx.AsyncClient(
            base_url=self.base_url,
            timeout=30.0,
            headers={
                "Content-Type": "application/json",
                **({"Authorization": f"Bearer {self.api_key}"} if self.api_key else {}),
            }
        )
    
    async def store_conversation(
        self,
        thread_id: str,
        messages: List[Dict[str, Any]],
        metadata: Optional[Dict[str, Any]] = None
    ) -> bool:
        """
        Store a complete conversation in AutoMem.
        
        Args:
            thread_id: Unique conversation identifier
            messages: List of message dictionaries with role and content
            metadata: Optional metadata (user_id, topic, locale, etc.)
        
        Returns:
            bool: True if storage was successful
        """
        if not self.enabled:
            logger.debug("AutoMem is disabled, skipping conversation storage")
            return False
        
        try:
            payload = {
                "thread_id": thread_id,
                "messages": self._format_messages_for_automem(messages),
                "metadata": metadata or {},
                "timestamp": datetime.utcnow().isoformat(),
            }
            
            response = await self.client.post(
                "/api/memories/conversations",
                json=payload
            )
            response.raise_for_status()
            
            logger.info(f"Stored conversation {thread_id} in AutoMem")
            return True
            
        except Exception as e:
            logger.error(f"Failed to store conversation in AutoMem: {e}")
            return False
    
    async def store_message(
        self,
        thread_id: str,
        role: str,
        content: str,
        metadata: Optional[Dict[str, Any]] = None
    ) -> bool:
        """Store a single message incrementally."""
        if not self.enabled:
            return False
        
        try:
            payload = {
                "thread_id": thread_id,
                "role": role,
                "content": content,
                "metadata": metadata or {},
                "timestamp": datetime.utcnow().isoformat(),
            }
            
            response = await self.client.post(
                "/api/memories/messages",
                json=payload
            )
            response.raise_for_status()
            
            return True
            
        except Exception as e:
            logger.error(f"Failed to store message in AutoMem: {e}")
            return False
    
    async def retrieve_conversation(
        self,
        thread_id: str
    ) -> Optional[List[Dict[str, Any]]]:
        """Retrieve a conversation from AutoMem."""
        if not self.enabled:
            return None
        
        try:
            response = await self.client.get(f"/api/memories/conversations/{thread_id}")
            response.raise_for_status()
            data = response.json()
            return data.get("messages", [])
            
        except Exception as e:
            logger.error(f"Failed to retrieve conversation from AutoMem: {e}")
            return None
    
    async def search_conversations(
        self,
        query: str,
        limit: int = 10,
        filters: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """Search conversations by content or metadata."""
        if not self.enabled:
            return []
        
        try:
            payload = {
                "query": query,
                "limit": limit,
                "filters": filters or {},
            }
            
            response = await self.client.post(
                "/api/memories/search",
                json=payload
            )
            response.raise_for_status()
            data = response.json()
            return data.get("conversations", [])
            
        except Exception as e:
            logger.error(f"Failed to search conversations in AutoMem: {e}")
            return []
    
    async def export_for_finetuning(
        self,
        filters: Optional[Dict[str, Any]] = None,
        format: str = "openai"  # "openai", "alpaca", "custom"
    ) -> List[Dict[str, Any]]:
        """
        Export conversations in format suitable for fine-tuning.
        
        Formats:
        - openai: OpenAI fine-tuning format
        - alpaca: Alpaca instruction format
        - custom: Custom format for Trade Pro
        
        Args:
            filters: Optional filters (date_range, topic, quality_score, etc.)
            format: Export format type
        
        Returns:
            List of formatted conversation examples
        """
        if not self.enabled:
            return []
        
        try:
            payload = {
                "filters": filters or {},
                "format": format,
            }
            
            response = await self.client.post(
                "/api/memories/export/finetuning",
                json=payload
            )
            response.raise_for_status()
            data = response.json()
            return data.get("examples", [])
            
        except Exception as e:
            logger.error(f"Failed to export fine-tuning data from AutoMem: {e}")
            return []
    
    async def get_conversation_stats(
        self,
        thread_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """Get statistics about stored conversations."""
        if not self.enabled:
            return {}
        
        try:
            url = "/api/memories/stats"
            if thread_id:
                url += f"?thread_id={thread_id}"
            
            response = await self.client.get(url)
            response.raise_for_status()
            return response.json()
            
        except Exception as e:
            logger.error(f"Failed to get conversation stats from AutoMem: {e}")
            return {}
    
    def _format_messages_for_automem(
        self,
        messages: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """Format messages for AutoMem storage."""
        formatted = []
        
        for msg in messages:
            role = msg.get("role", "user")
            content = msg.get("content", "")
            
            # Handle different content formats
            if isinstance(content, list):
                # Extract text from content blocks
                text_parts = []
                for block in content:
                    if isinstance(block, dict):
                        if block.get("type") == "text":
                            text_parts.append(block.get("text", ""))
                        elif block.get("type") == "image":
                            # Store image reference
                            text_parts.append(f"[Image: {block.get('image_url', {}).get('url', '')}]")
                    else:
                        text_parts.append(str(block))
                content = " ".join(text_parts)
            
            formatted.append({
                "role": role,
                "content": str(content),
                "timestamp": msg.get("timestamp", datetime.utcnow().isoformat()),
            })
        
        return formatted
    
    async def close(self):
        """Close the HTTP client."""
        await self.client.aclose()


# Global instance
_automem_client: Optional[AutoMemClient] = None


def get_automem_client() -> Optional[AutoMemClient]:
    """Get the global AutoMem client instance."""
    global _automem_client
    if _automem_client is None:
        if get_bool_env("ENABLE_AUTOMEM", False):
            _automem_client = AutoMemClient()
    return _automem_client


async def store_chat_in_automem(
    thread_id: str,
    messages: List[Dict[str, Any]],
    metadata: Optional[Dict[str, Any]] = None
) -> bool:
    """
    Convenience function to store chat in AutoMem.
    
    This should be called after a conversation completes.
    """
    client = get_automem_client()
    if not client:
        return False
    
    return await client.store_conversation(thread_id, messages, metadata)

