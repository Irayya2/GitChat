"""
main.py – FastAPI Application Entry Point for GitChat Backend.

Run with:
    cd backend
    uvicorn main:app --reload --port 8000
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import init_db
from routes.repo_routes import router as repo_router
from routes.chat_routes import router as chat_router
from routes.history_routes import router as history_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle."""
    # ── Startup: create DB tables ───────────────────────
    await init_db()
    print("✅ Database initialized")
    yield
    # ── Shutdown ────────────────────────────────────────
    print("👋 Shutting down GitChat backend")


app = FastAPI(
    title="GitChat API",
    description="Chat with any GitHub repository using AI",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS (allow frontend dev server) ───────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Mount route modules ────────────────────────────────
app.include_router(repo_router)
app.include_router(chat_router)
app.include_router(history_router)


@app.get("/")
async def root():
    return {
        "name": "GitChat API",
        "version": "1.0.0",
        "docs": "/docs",
    }
