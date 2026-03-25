"""
database.py – Async SQLAlchemy engine + session factory.
Uses SQLite by default (great for local dev, easy to swap to PostgreSQL).
"""

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase

from config import DATABASE_URL

# ── Engine ──────────────────────────────────────────────
engine = create_async_engine(
    DATABASE_URL,
    echo=False,                   # set True to see SQL in console
    connect_args={"check_same_thread": False},  # needed for SQLite
)

# ── Session factory ─────────────────────────────────────
async_session = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)

# ── Base class for ORM models ───────────────────────────
class Base(DeclarativeBase):
    pass


async def init_db() -> None:
    """Create all tables if they don't exist yet."""
    async with engine.begin() as conn:
        from models import Repository, ChatMessage  # noqa: F401
        await conn.run_sync(Base.metadata.create_all)
