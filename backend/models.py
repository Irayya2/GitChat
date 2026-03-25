"""
models.py – SQLAlchemy ORM models for GitChat.

Two tables:
  • Repository – tracks each imported GitHub repo
  • ChatMessage – stores the conversation history per repo
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import String, Text, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _new_id() -> str:
    return uuid.uuid4().hex


class Repository(Base):
    __tablename__ = "repositories"

    id: Mapped[str] = mapped_column(
        String(32), primary_key=True, default=_new_id
    )
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    status: Mapped[str] = mapped_column(
        String(20), default="cloning"
    )  # cloning → indexing → ready → error
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utcnow
    )

    messages: Mapped[list["ChatMessage"]] = relationship(
        back_populates="repository",
        cascade="all, delete-orphan",
        order_by="ChatMessage.created_at",
    )

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "url": self.url,
            "name": self.name,
            "status": self.status,
            "created_at": self.created_at.isoformat(),
        }


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id: Mapped[str] = mapped_column(
        String(32), primary_key=True, default=_new_id
    )
    repo_id: Mapped[str] = mapped_column(
        ForeignKey("repositories.id"), nullable=False
    )
    role: Mapped[str] = mapped_column(
        String(20), nullable=False
    )  # "user" or "assistant"
    content: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utcnow
    )

    repository: Mapped["Repository"] = relationship(
        back_populates="messages"
    )

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "repo_id": self.repo_id,
            "role": self.role,
            "content": self.content,
            "created_at": self.created_at.isoformat(),
        }
