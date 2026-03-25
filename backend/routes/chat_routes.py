"""
chat_routes.py – API endpoints for the AI chat engine.

POST /api/ask-question
  Body: { "repo_id": "abc123", "question": "How does routing work?" }
  Returns: { "answer": "...", "user_message": {...}, "assistant_message": {...} }

POST /api/chat
  Body: { "question": "...", "repo_url": "..." }
  Returns: { "answer": "..." }
  (General chat without RAG — used by frontend for quick questions)
"""

import asyncio
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from database import async_session
from models import Repository, ChatMessage
from services.chat_service import ask, ask_general

router = APIRouter(prefix="/api", tags=["chat"])


class AskRequest(BaseModel):
    repo_id: str
    question: str


class ChatRequest(BaseModel):
    question: str
    repo_url: Optional[str] = ""


@router.post("/ask-question")
async def ask_question(body: AskRequest):
    """
    Accept a question about a repo, run RAG pipeline, return answer.
    Also saves both messages to the database for history.
    """
    # ── Validate repo exists and is ready ───────────────
    async with async_session() as session:
        repo = await session.get(Repository, body.repo_id)
        if not repo:
            raise HTTPException(404, "Repository not found")
        if repo.status != "ready":
            raise HTTPException(
                400,
                f"Repository is not ready yet (status: {repo.status}). Please wait.",
            )

    # ── Run RAG pipeline (heavy, so run in thread) ──────
    answer = await asyncio.to_thread(ask, body.repo_id, body.question)

    # ── Save messages to DB ─────────────────────────────
    async with async_session() as session:
        user_msg = ChatMessage(
            repo_id=body.repo_id,
            role="user",
            content=body.question,
        )
        assistant_msg = ChatMessage(
            repo_id=body.repo_id,
            role="assistant",
            content=answer,
        )
        session.add(user_msg)
        session.add(assistant_msg)
        await session.commit()
        await session.refresh(user_msg)
        await session.refresh(assistant_msg)

        return {
            "answer": answer,
            "user_message": user_msg.to_dict(),
            "assistant_message": assistant_msg.to_dict(),
        }


@router.post("/chat")
async def general_chat(body: ChatRequest):
    """
    General chat endpoint — calls Gemini directly without RAG.
    Used by the frontend for general architecture questions.
    """
    answer = await asyncio.to_thread(
        ask_general, body.question, body.repo_url or ""
    )
    return {"answer": answer}
