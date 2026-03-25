"""
repo_routes.py – API endpoints for repository management.

POST /api/upload-repo
  Body: { "url": "https://github.com/user/repo" }
  Returns: repository metadata with status

GET /api/repos
  Returns: list of all imported repositories
"""

import asyncio
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from database import async_session
from models import Repository
from services.repo_service import clone_repo, ingest_repo
from sqlalchemy import select

router = APIRouter(prefix="/api", tags=["repos"])


class UploadRepoRequest(BaseModel):
    url: str


@router.post("/upload-repo")
async def upload_repo(body: UploadRepoRequest):
    """
    Accept a GitHub repo URL, clone it, and start indexing.
    """
    url = body.url.strip()
    if not url:
        raise HTTPException(400, "URL is required")

    # ── Create DB record ────────────────────────────────
    async with async_session() as session:
        repo = Repository(url=url, name=url.rstrip("/").split("/")[-1].replace(".git", ""))
        session.add(repo)
        await session.commit()
        await session.refresh(repo)
        repo_data = repo.to_dict()

    # ── Clone + Ingest in background ────────────────────
    # We run the heavy work in a thread so the API responds fast
    repo_id = repo_data["id"]

    async def _process():
        try:
            # Update status → cloning
            async with async_session() as s:
                r = await s.get(Repository, repo_id)
                r.status = "cloning"
                await s.commit()

            # Clone
            _name, repo_path = await asyncio.to_thread(clone_repo, url)

            # Update status → indexing
            async with async_session() as s:
                r = await s.get(Repository, repo_id)
                r.status = "indexing"
                await s.commit()

            # Ingest (chunk + embed + FAISS)
            chunk_count = await asyncio.to_thread(ingest_repo, repo_id, repo_path)

            # Update status → ready
            async with async_session() as s:
                r = await s.get(Repository, repo_id)
                r.status = "ready"
                await s.commit()

        except Exception as e:
            # Update status → error
            async with async_session() as s:
                r = await s.get(Repository, repo_id)
                if r:
                    r.status = "error"
                    await s.commit()
            print(f"[ERROR] Repo ingestion failed: {e}")

    asyncio.create_task(_process())

    return {"message": "Repository import started", "repo": repo_data}


@router.get("/repos")
async def list_repos():
    """List all imported repositories."""
    async with async_session() as session:
        result = await session.execute(
            select(Repository).order_by(Repository.created_at.desc())
        )
        repos = result.scalars().all()
        return [r.to_dict() for r in repos]


@router.get("/repos/{repo_id}")
async def get_repo(repo_id: str):
    """Get a single repository by ID."""
    async with async_session() as session:
        repo = await session.get(Repository, repo_id)
        if not repo:
            raise HTTPException(404, "Repository not found")
        return repo.to_dict()
