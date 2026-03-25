"""
config.py – Central configuration for the GitChat backend.
Reads environment variables from a .env file so secrets stay out of code.
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env file from the backend directory
load_dotenv(Path(__file__).parent / ".env")

# ── Gemini API ──────────────────────────────────────────
GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

# ── Database ────────────────────────────────────────────
DATABASE_URL: str = os.getenv(
    "DATABASE_URL",
    "sqlite+aiosqlite:///./gitchat.db",
)

# ── Repository storage ──────────────────────────────────
REPOS_DIR: Path = Path(os.getenv("REPOS_DIR", "./repos")).resolve()
REPOS_DIR.mkdir(parents=True, exist_ok=True)

# ── FAISS index storage ─────────────────────────────────
INDEX_DIR: Path = Path(os.getenv("INDEX_DIR", "./indices")).resolve()
INDEX_DIR.mkdir(parents=True, exist_ok=True)

# ── Gemini models ───────────────────────────────────────
EMBEDDING_MODEL: str = "models/text-embedding-004"
CHAT_MODEL: str = "gemini-2.0-flash"

# ── Chunking parameters ────────────────────────────────
CHUNK_SIZE: int = 800      # max tokens per chunk
CHUNK_OVERLAP: int = 100   # overlap between chunks
