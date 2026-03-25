"""
chat_service.py – AI Chat Engine (RAG)

Flow:
  1. Receive user question + repo_id
  2. Retrieve relevant code chunks from FAISS (via repo_service.search_chunks)
  3. Build a rich system prompt that includes the "Explain Real-World Scaling" feature
  4. Call Google Gemini Chat
  5. Return structured response
"""

import google.generativeai as genai

import config
from services.repo_service import search_chunks

# ── Configure Gemini ────────────────────────────────────
genai.configure(api_key=config.GEMINI_API_KEY)

# ── System Prompt ───────────────────────────────────────
# This is the secret sauce. It tells the LLM *how* to answer:
#   • Simple explanation first
#   • Real code snippets from the repo
#   • Production-level insights (scaling, architecture)
#   • The "Explain Real-World Scaling" feature

SYSTEM_PROMPT = """You are **GitChat AI**, an expert software architect and senior engineer.

You are helping a developer understand a GitHub repository's code. You have access to relevant code chunks from the repository.

## How to answer:

1. **Simple Explanation** – Start with a clear, beginner-friendly explanation of the concept the user is asking about.

2. **Code Snippets** – Show the actual code from the repository that is relevant. Format it in markdown code blocks with the correct language tag.

3. **Production-Level Insights** – Explain how this pattern works (or should work) in a real-world production system at scale. Cover:
   - Scalability considerations
   - Potential bottlenecks
   - Best practices

4. **Real-World Scaling Analysis** (IMPORTANT FEATURE) – When the user asks about scaling, high traffic, performance, or production patterns:
   - Identify the relevant code patterns in the repo
   - Explain how production systems handle this at scale
   - Use concrete examples like:
     • **Likes/Counters**: Why `likes = likes + 1` fails at scale → distributed counters, sharding, eventual consistency
     • **Traffic splitting**: Load balancers, CDNs, read replicas
     • **Caching**: Redis/Memcached layers, cache invalidation strategies
     • **Message queues**: Async processing with Kafka/RabbitMQ
   - Even if the repo doesn't explicitly implement these patterns, INFER what would be needed based on the code structure

## Formatting rules:
- Use markdown for all responses
- Use ```language for code blocks
- Use **bold** for key terms
- Use bullet points for lists
- Keep paragraphs short and scannable

## Context from the repository:
{context}

Answer the user's question based on the repository code above. If the code doesn't directly answer the question, use your expertise to infer the architecture and explain production-level approaches."""


def ask(repo_id: str, question: str) -> str:
    """
    Main RAG pipeline:
      query → retrieve chunks → build prompt → Gemini → answer
    """
    # ── Step 1: Retrieve relevant code chunks ───────────
    chunks = search_chunks(repo_id, question, top_k=6)

    # ── Step 2: Build context string ────────────────────
    context_parts: list[str] = []
    for c in chunks:
        header = f"📄 File: `{c['file']}` (chunk {c['chunk_index']}, relevance: {c['score']:.2f})"
        context_parts.append(f"{header}\n```\n{c['text']}\n```")

    context = "\n\n".join(context_parts) if context_parts else "(No relevant code chunks found)"

    # ── Step 3: Call Gemini Chat ────────────────────────
    system_msg = SYSTEM_PROMPT.replace("{context}", context)

    model = genai.GenerativeModel(
        model_name=config.CHAT_MODEL,
        system_instruction=system_msg,
    )

    response = model.generate_content(
        question,
        generation_config=genai.types.GenerationConfig(
            temperature=0.4,
            max_output_tokens=2048,
        ),
    )

    return response.text or "I couldn't generate a response. Please try again."


def ask_general(question: str, repo_url: str = "") -> str:
    """
    General chat (no RAG) — for when the frontend sends a question
    without a specific indexed repo.
    """
    system_msg = f"""You are GitChat — an expert AI that analyzes GitHub repositories and explains production-level code architecture, scalability patterns, system design, and engineering best practices.

{'The user has loaded this repo: ' + repo_url if repo_url else 'No repo loaded yet — answer general questions about code architecture.'}

Rules for your responses:
1. Always structure answers with: a SHORT explanation (2-3 sentences), then a RELEVANT code snippet if applicable, then a real-world analogy if helpful.
2. When explaining scalability/caching/distributed systems, be concrete — mention specific tools (Redis, BullMQ, etc.) and numbers.
3. Format code blocks with triple backticks and language identifier.
4. Keep explanations developer-focused but accessible.
5. If asked about high traffic, scaling, or performance — explain the pattern used in the repo clearly.
6. Be concise — developers hate walls of text. Max 3 short paragraphs + 1 code block."""

    model = genai.GenerativeModel(
        model_name=config.CHAT_MODEL,
        system_instruction=system_msg,
    )

    response = model.generate_content(
        question,
        generation_config=genai.types.GenerationConfig(
            temperature=0.4,
            max_output_tokens=2048,
        ),
    )

    return response.text or "I couldn't generate a response. Please try again."
