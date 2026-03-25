"""
history_routes.py – API endpoint to retrieve chat history.

GET /api/get-history/{repo_id}
  Returns: list of chat messages for the given repo, oldest first.
"""

from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from database import async_session
from models import Repository, ChatMessage

router = APIRouter(prefix="/api", tags=["history"])


@router.get("/get-history/{repo_id}")
async def get_history(repo_id: str):
    """Return all chat messages for a repository, ordered by time."""
    async with async_session() as session:
        # Verify repo exists
        repo = await session.get(Repository, repo_id)
        if not repo:
            raise HTTPException(404, "Repository not found")

        result = await session.execute(
            select(ChatMessage)
            .where(ChatMessage.repo_id == repo_id)
            .order_by(ChatMessage.created_at.asc())
        )
        messages = result.scalars().all()
        return [m.to_dict() for m in messages]
