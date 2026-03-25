"""
repo_service.py – Repository Ingestion System

Two main jobs:
  1. clone_repo()  – git-clone a GitHub URL into local storage
  2. ingest_repo() – walk the cloned files, chunk them, embed with
                     Google Gemini, and store in a FAISS vector index
"""

import os
import shutil
import json
from pathlib import Path

import faiss
import numpy as np
import tiktoken
from git import Repo as GitRepo
import google.generativeai as genai

import config

# ── Configure Gemini ────────────────────────────────────
genai.configure(api_key=config.GEMINI_API_KEY)

# ── Helpers ─────────────────────────────────────────────

# File extensions we actually want to index (source code / docs)
INDEXABLE_EXTENSIONS = {
    ".py", ".js", ".ts", ".tsx", ".jsx", ".java", ".go", ".rs",
    ".c", ".cpp", ".h", ".hpp", ".cs", ".rb", ".php", ".swift",
    ".kt", ".scala", ".md", ".txt", ".yaml", ".yml", ".json",
    ".toml", ".cfg", ".ini", ".html", ".css", ".scss", ".sql",
    ".sh", ".bash", ".zsh", ".dockerfile", ".env",
}

# Max file size to read (skip huge generated files)
MAX_FILE_BYTES = 100_000  # 100 KB

tokenizer = tiktoken.encoding_for_model("gpt-4o-mini")


def _count_tokens(text: str) -> int:
    """Return token count for a piece of text."""
    return len(tokenizer.encode(text, disallowed_special=()))


def _chunk_text(text: str, filepath: str) -> list[dict]:
    """
    Split a file's text into overlapping chunks of ~CHUNK_SIZE tokens.
    Each chunk carries metadata: file path + chunk index.
    """
    tokens = tokenizer.encode(text, disallowed_special=())
    chunks: list[dict] = []
    start = 0
    idx = 0

    while start < len(tokens):
        end = start + config.CHUNK_SIZE
        chunk_tokens = tokens[start:end]
        chunk_text = tokenizer.decode(chunk_tokens)
        chunks.append({
            "text": chunk_text,
            "file": filepath,
            "chunk_index": idx,
        })
        start += config.CHUNK_SIZE - config.CHUNK_OVERLAP
        idx += 1

    return chunks


def _embed_texts(texts: list[str]) -> np.ndarray:
    """
    Call Google Gemini Embeddings API in batches and return an (N, dim) numpy array.
    """
    all_embeddings: list[list[float]] = []
    batch_size = 100  # Gemini supports up to 100 texts per request

    for i in range(0, len(texts), batch_size):
        batch = texts[i : i + batch_size]
        result = genai.embed_content(
            model=config.EMBEDDING_MODEL,
            content=batch,
            task_type="retrieval_document",
        )
        # result['embedding'] is a list of lists when multiple inputs are given
        embeddings = result['embedding']
        if isinstance(embeddings[0], float):
            # Single text — wrap in list
            all_embeddings.append(embeddings)
        else:
            all_embeddings.extend(embeddings)

    return np.array(all_embeddings, dtype="float32")


def _embed_query(text: str) -> np.ndarray:
    """
    Embed a single query text using retrieval_query task type
    (optimized for queries rather than documents).
    """
    result = genai.embed_content(
        model=config.EMBEDDING_MODEL,
        content=text,
        task_type="retrieval_query",
    )
    return np.array([result['embedding']], dtype="float32")


# ── Public API ──────────────────────────────────────────

def clone_repo(url: str) -> tuple[str, Path]:
    """
    Clone a GitHub repo into the REPOS_DIR.

    Returns:
        (repo_name, repo_path)
    """
    # Extract repo name from URL, e.g. "expressjs/express" → "express"
    repo_name = url.rstrip("/").split("/")[-1].replace(".git", "")
    repo_path = config.REPOS_DIR / repo_name

    # If already cloned, remove and re-clone for freshness
    if repo_path.exists():
        shutil.rmtree(repo_path, ignore_errors=True)

    GitRepo.clone_from(url, str(repo_path), depth=1)  # shallow clone
    return repo_name, repo_path


def ingest_repo(repo_id: str, repo_path: Path) -> int:
    """
    Walk every source file, chunk it, embed chunks, build a FAISS index.

    The index and chunk metadata are saved to INDEX_DIR/<repo_id>/.

    Returns:
        Number of chunks indexed.
    """
    all_chunks: list[dict] = []

    for root, _dirs, files in os.walk(repo_path):
        # Skip hidden dirs (.git, .github, etc.)
        parts = Path(root).relative_to(repo_path).parts
        if any(p.startswith(".") for p in parts):
            continue

        for fname in files:
            fpath = Path(root) / fname
            if fpath.suffix.lower() not in INDEXABLE_EXTENSIONS:
                continue
            if fpath.stat().st_size > MAX_FILE_BYTES:
                continue

            try:
                text = fpath.read_text(encoding="utf-8", errors="ignore")
            except Exception:
                continue

            if not text.strip():
                continue

            rel = str(fpath.relative_to(repo_path)).replace("\\", "/")
            chunks = _chunk_text(text, rel)
            all_chunks.extend(chunks)

    if not all_chunks:
        return 0

    # ── Embed all chunks ────────────────────────────────
    texts = [c["text"] for c in all_chunks]
    embeddings = _embed_texts(texts)

    # ── Build FAISS index (Inner Product → cosine after L2-norm) ──
    dim = embeddings.shape[1]
    faiss.normalize_L2(embeddings)
    index = faiss.IndexFlatIP(dim)
    index.add(embeddings)

    # ── Persist to disk ─────────────────────────────────
    index_dir = config.INDEX_DIR / repo_id
    index_dir.mkdir(parents=True, exist_ok=True)
    faiss.write_index(index, str(index_dir / "index.faiss"))

    # Save chunk metadata (text, file, chunk_index)
    with open(index_dir / "chunks.json", "w", encoding="utf-8") as f:
        json.dump(all_chunks, f, ensure_ascii=False)

    return len(all_chunks)


def search_chunks(repo_id: str, query: str, top_k: int = 6) -> list[dict]:
    """
    Given a user query, embed it and retrieve the top-k most relevant
    code chunks from the FAISS index for the given repo.
    """
    index_dir = config.INDEX_DIR / repo_id

    # Load FAISS index
    index = faiss.read_index(str(index_dir / "index.faiss"))

    # Load chunk metadata
    with open(index_dir / "chunks.json", "r", encoding="utf-8") as f:
        all_chunks = json.load(f)

    # Embed the query (use retrieval_query task type)
    query_emb = _embed_query(query)
    faiss.normalize_L2(query_emb)

    # Search
    scores, indices = index.search(query_emb, top_k)
    results = []
    for score, idx in zip(scores[0], indices[0]):
        if idx < 0:
            continue
        chunk = all_chunks[idx].copy()
        chunk["score"] = float(score)
        results.append(chunk)

    return results
