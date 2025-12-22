"""Rivet client for updating actor state from Python backend."""
import httpx
import logging
import os
from typing import Dict, Any, Optional
from src.prompts.planner_model import Plan

logger = logging.getLogger(__name__)


class RivetClient:
    """Client for communicating with Rivet server."""
    
    def __init__(self, base_url: Optional[str] = None):
        # Get URL from environment or use default
        self.base_url = base_url or os.getenv(
            "RIVET_SERVER_URL", 
            "http://localhost:8080"
        )
        self.client = httpx.AsyncClient(
            base_url=self.base_url, 
            timeout=30.0,
            headers={
                "Content-Type": "application/json",
            }
        )
    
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

