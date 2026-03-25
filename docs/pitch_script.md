# 🎤 GitChat – 2-Minute Pitch Script

---

**[SLIDE 1 – Problem]**

> "Every developer can write code. But very few truly understand how production systems work at scale."

When you look at a GitHub repo, you see functions, classes, variables – but you don't see the architecture decisions, the scaling strategies, or why things were built that way.

**The gap between writing code and understanding production-ready code is massive.**

---

**[SLIDE 2 – Solution]**

> "That's why we built **GitChat** – Chat Your Way Into Production-Ready Code."

GitChat lets you **import any GitHub repository** and **have a conversation** with it.

Ask questions like:
- "How is authentication handled?"
- "How would this handle 10 million users?"
- "Why is the like system built this way?"

And get back **real code snippets**, **simple explanations**, and **production-level scaling insights**.

---

**[SLIDE 3 – How It Works]**

Under the hood, GitChat uses a **RAG pipeline** – Retrieval-Augmented Generation:

1. **Clone** the repo
2. **Chunk** the code into searchable pieces
3. **Embed** each chunk using OpenAI embeddings
4. **Store** in a FAISS vector index
5. When you ask a question, we **retrieve** the most relevant code and feed it to GPT alongside your question

This means the AI doesn't hallucinate – it answers **based on the actual code**.

---

**[SLIDE 4 – Special Feature]**

Our standout feature: **"Explain Real-World Scaling"**

Even if a repo uses `likes = likes + 1`, GitChat will explain:
- ❌ Why this fails at scale
- ✅ How Instagram uses **distributed counters**
- ✅ Traffic splitting, aggregation, eventual consistency

We bridge the gap between academic code and **real production systems**.

---

**[SLIDE 5 – Demo]**

*[Show live demo: import a repo → ask a question → see AI response with code]*

---

**[SLIDE 6 – Tech Stack]**

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Python FastAPI
- **AI Engine**: OpenAI GPT-4o-mini + Embeddings
- **Vector DB**: FAISS
- **Database**: SQLite (easily swappable to PostgreSQL)

---

**[SLIDE 7 – Close]**

> "GitChat turns any GitHub repo into a **learning experience** and a **production-ready code review**."

Thank you! 🙏
